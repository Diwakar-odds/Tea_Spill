import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Define the incoming webhook payload type
interface WebhookPayload {
  type: 'INSERT';
  table: string;
  record: {
    id: string;
    user_id: string;
    type: string;
    spill_id?: string;
    spill_title?: string;
    actor_id?: string;
    actor_name?: string;
    created_at: string;
  };
  schema: 'public';
}

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

// Note: You must place your Firebase Server Key in Supabase Secrets as FIREBASE_SERVER_KEY
const firebaseServerKey = Deno.env.get("FIREBASE_SERVER_KEY");

serve(async (req) => {
  try {
    // Webhooks send POST requests
    if (req.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }

    const payload: WebhookPayload = await req.json();
    console.log(`[push-notifier] Received notification insertion: ${payload.record.id}`);

    const recipientUserId = payload.record.user_id;
    if (!recipientUserId) {
      return new Response('No user_id in record', { status: 400 });
    }

    // Initialize Supabase Admin Client
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch the user's push tokens
    const { data: tokens, error } = await supabase
      .from('user_push_tokens')
      .select('token, platform')
      .eq('user_id', recipientUserId);

    if (error || !tokens || tokens.length === 0) {
      console.log(`[push-notifier] No push tokens found for user ${recipientUserId}`);
      return new Response('No tokens found', { status: 200 });
    }

    // Build the notification title and body
    let title = "Tea Spill";
    let body = "You have a new notification";

    if (payload.record.type === 'message') {
      title = `${payload.record.actor_name || 'Someone'} sent you a message`;
      body = "Tap to open chat";
    } else if (payload.record.type === 'comment') {
      title = `${payload.record.actor_name || 'Someone'} commented on your tea`;
      body = payload.record.spill_title ? `"${payload.record.spill_title}"` : "Tap to read";
    } else if (payload.record.type === 'reaction') {
      title = `${payload.record.actor_name || 'Someone'} reacted to your tea`;
      body = payload.record.spill_title ? `"${payload.record.spill_title}"` : "Tap to view";
    } else if (payload.record.type === 'share') {
      title = `${payload.record.actor_name || 'Someone'} shared some tea with you`;
      body = payload.record.spill_title ? `"${payload.record.spill_title}"` : "Tap to see";
    }

    const fcmTokens = tokens.filter(t => t.platform === 'android' || t.platform === 'ios' || !t.platform).map(t => t.token);
    
    // Dispatch to FCM
    if (fcmTokens.length > 0 && firebaseServerKey) {
      console.log(`[push-notifier] Dispatching to ${fcmTokens.length} FCM devices...`);
      
      const fcmPayload = {
        registration_ids: fcmTokens,
        notification: {
          title,
          body,
          sound: "default",
          icon: "@mipmap/ic_launcher", // default capacitor icon
          click_action: "FCM_PLUGIN_ACTIVITY"
        },
        data: {
          url: "/"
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
      console.log("[push-notifier] FCM Response:", responseData);
    } else if (fcmTokens.length > 0 && !firebaseServerKey) {
       console.log("[push-notifier] Warning: FIREBASE_SERVER_KEY is not set. Could not send push.");
    }

    return new Response(JSON.stringify({ success: true, dispatchedTo: fcmTokens.length }), {
      headers: { "Content-Type": "application/json" },
    });

  } catch (err) {
    console.error("[push-notifier] Error:", err.message);
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
});
