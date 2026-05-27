import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// 🔄 TEA SPILL — REBUILT PUSH NOTIFIER
interface WebhookPayload {
  type: 'INSERT';
  table: string;
  record: {
    id: string;
    user_id: string; // The person receiving the notification
    actor_id: string; // The person who triggered it
    type: string;
    reference_id?: string;
    title?: string;
    body?: string;
    read: boolean;
    created_at: string;
  };
  schema: 'public';
}

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const firebaseServerKey = Deno.env.get("FIREBASE_SERVER_KEY");

serve(async (req) => {
  try {
    if (req.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }

    const payload: WebhookPayload = await req.json();
    console.log(`[push-notifier] 🔔 New notification triggered for User: ${payload.record.user_id}`);

    const recipientUserId = payload.record.user_id;
    if (!recipientUserId) {
      console.warn('[push-notifier] ❌ No user_id in record. Skipping.');
      return new Response('No user_id in record', { status: 400 });
    }

    // Initialize Supabase Admin Client (bypasses RLS)
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch the recipient's push tokens
    const { data: tokens, error } = await supabase
      .from('user_push_tokens')
      .select('token, platform')
      .eq('user_id', recipientUserId);

    if (error) {
      console.error(`[push-notifier] ❌ DB error fetching tokens:`, error);
      return new Response(JSON.stringify({ error: 'DB error' }), { status: 500 });
    }

    if (!tokens || tokens.length === 0) {
      console.log(`[push-notifier] ⚠️ User ${recipientUserId} has no registered push tokens. Skipping push.`);
      return new Response(JSON.stringify({ message: 'No tokens' }), { status: 200 });
    }

    const title = payload.record.title || 'Tea Spill ☕';
    const body = payload.record.body || 'You have a new notification';

    const fcmTokens = tokens.map(t => t.token);

    if (fcmTokens.length > 0 && firebaseServerKey) {
      console.log(`[push-notifier] 🚀 Sending FCM Push to ${fcmTokens.length} device(s)...`);

      const fcmPayload = {
        registration_ids: fcmTokens,
        notification: {
          title,
          body,
          sound: "default",
          icon: "@mipmap/ic_launcher",
          click_action: "FCM_PLUGIN_ACTIVITY"
        },
        data: {
          type: payload.record.type,
          reference_id: payload.record.reference_id || ""
        }
      };

      const response = await fetch("https://fcm.googleapis.com/fcm/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `key=${firebaseServerKey}`
        },
        body: JSON.stringify(fcmPayload)
      });

      const responseData = await response.json();
      console.log("[push-notifier] ✅ FCM API response:", JSON.stringify(responseData));

      return new Response(JSON.stringify({ success: true, fcm: responseData }), {
        headers: { "Content-Type": "application/json" },
      });
    } else if (!firebaseServerKey) {
      console.error("[push-notifier] ❌ FIREBASE_SERVER_KEY secret is missing! Cannot send push.");
      return new Response(JSON.stringify({ error: 'FIREBASE_SERVER_KEY not configured' }), { status: 500 });
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { "Content-Type": "application/json" },
    });

  } catch (err) {
    console.error("[push-notifier] 💥 Unhandled error:", err.message);
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
});
