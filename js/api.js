/* ═══════════════════════════════════════════════════
   TEA SPILL ☕ — Supabase API Layer
   Auth, verification, moderation, reactions, reports.
   ═══════════════════════════════════════════════════ */

'use strict';

export const API = {
  SUPABASE_URL: '',
  SUPABASE_KEY: '',
  ALLOW_INSECURE_DB_FALLBACK: false,

  client: null,
  session: null,
  isLive: false,

  _readRuntimeConfig() {
    const runtime =
      typeof window.TEA_SPILL_CONFIG === 'object' && window.TEA_SPILL_CONFIG
        ? window.TEA_SPILL_CONFIG
        : {};

    return {
      supabaseUrl: runtime.SUPABASE_URL || '',
      supabaseKey: runtime.SUPABASE_KEY || '',
      allowInsecureFallback: !!runtime.ALLOW_INSECURE_DB_FALLBACK
    };
  },

  init() {
    const cfg = this._readRuntimeConfig();
    this.SUPABASE_URL = cfg.supabaseUrl;
    this.SUPABASE_KEY = cfg.supabaseKey;
    this.ALLOW_INSECURE_DB_FALLBACK = cfg.allowInsecureFallback;

    try {
      if (typeof supabase === 'undefined') {
        console.warn('[API] Supabase SDK not loaded. Running in Local Mode.');
        return;
      }

      if (this.SUPABASE_URL && this.SUPABASE_KEY) {
        this.client = supabase.createClient(this.SUPABASE_URL, this.SUPABASE_KEY);
        this.isLive = true;
        console.log('[API] Connected to Supabase Cloud Database.');
      } else {
        console.warn('[API] Runtime config missing. Running in Local Mode.');
      }
    } catch (e) {
      console.warn('[API] Failed to initialize Supabase SDK.', e);
    }
  },

  setSession(session) {
    this.session = session || null;
  },

  subscribeToLiveNotifications(userId, callback) {
    console.log('[API Realtime] Attempting to subscribe for user:', userId);
    console.log('[API Realtime] isLive:', this.isLive, 'client exists:', !!this.client);
    if (!this.isLive || !this.client || !userId) {
      console.warn('[API Realtime] Aborting subscription. Missing requirements.');
      return;
    }

    const channelName = 'notifications:' + userId;

    // 1. Unsubscribe from any previous zombie channels first
    this.client.removeChannel(this.client.channel(channelName));

    // 2. Create fresh subscription
    const channel = this.client.channel(channelName);
    
    channel.on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: 'user_id=eq.' + userId
      },
      (payload) => {
        console.log('✅ [API Realtime] New notification arrived:', payload.new);
        if (typeof callback === 'function' && payload.new) {
          callback({
            title: payload.new.title || 'Tea Spill',
            body: payload.new.body || 'You have a new notification',
            type: payload.new.type,
            reference_id: payload.new.reference_id
          });
        }
      }
    ).subscribe((status, err) => {
      if (status === 'SUBSCRIBED') {
        console.log('✅ [API Realtime] Successfully connected and listening for notifications!');
      } else {
        console.warn('⚠️ [API Realtime] Channel status changed:', status, err || '');
      }
    });
  },

  async showLoginScreen() {
    if (!this.isLive) {
      console.error('[API] Cannot sign in without Supabase connection.');
      return false;
    }

    const loginScreen = document.getElementById('login-screen');
    if (!loginScreen) return false;

    document.getElementById('sidebar').style.display = 'none';
    document.getElementById('main-content').style.display = 'none';
    document.getElementById('bottom-nav').style.display = 'none';
    loginScreen.classList.remove('hidden');
    loginScreen.classList.add('visible');

    loginScreen.innerHTML = `
      <div class="onboarding-card" style="text-align:center; padding: 40px 30px;">
        <div style="font-size:3rem;margin-bottom:12px">☕</div>
        <h1 style="font-size:1.4rem;font-weight:900;margin-bottom:10px;background:var(--gradient-primary);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">Join the Tea Spill</h1>
        <p style="color:var(--text-tertiary);font-size:0.9rem;margin-bottom:20px;">Use your student email to sign in or register.<br><span style="color:var(--primary);font-size:0.8rem;font-weight:600;">(Use an .edu or .edu.in email for instant access!)</span></p>
        
        <form id="email-auth-form" style="display:flex; flex-direction:column; gap:12px; text-align:left;">
          <input type="email" id="auth-email" placeholder="Student Email" required style="padding:10px; border-radius:10px; border:1px solid var(--border-default); background:var(--bg-input); color:white;" />
          <input type="password" id="auth-password" placeholder="Password" required style="padding:10px; border-radius:10px; border:1px solid var(--border-default); background:var(--bg-input); color:white;" />
          
          <button type="submit" id="auth-submit-btn" class="btn btn-primary btn-glow" style="padding: 12px 18px; border-radius: 20px; font-weight: 700; margin-top:8px;">
            Sign In / Register
          </button>
        </form>
        <p id="auth-error-msg" style="color:var(--rose); font-size:0.8rem; margin-top:12px; display:none;"></p>
      </div>
    `;

    const form = document.getElementById('email-auth-form');
    const submitBtn = document.getElementById('auth-submit-btn');
    const errorMsg = document.getElementById('auth-error-msg');
    
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const email = document.getElementById('auth-email').value;
      const password = document.getElementById('auth-password').value;
      if (!email || !password) return;

      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Connecting... ☕';
      errorMsg.style.display = 'none';

      try {
        // Attempt to sign in first
        const { data: signInData, error: signInError } = await this.client.auth.signInWithPassword({
          email,
          password
        });
        
        if (signInError) {
          // If sign in fails, maybe they don't have an account, attempt to sign up
          if (signInError.message.includes('Invalid login credentials')) {
             const redirectTo = window.location.origin + '/app.html';
             const { data: signUpData, error: signUpError } = await this.client.auth.signUp({
                email,
                password,
                options: {
                  emailRedirectTo: redirectTo
                }
             });
             
             if (signUpError) {
               throw signUpError;
             } else {
               // Signed up successfully, but might need email confirmation. 
               // For simplicity, reload or show message depending on Supabase settings.
               if (signUpData.session) {
                 window.location.reload();
               } else {
                 errorMsg.innerText = 'Registration successful! Check your email to confirm.';
                 errorMsg.style.display = 'block';
                 submitBtn.disabled = false;
                 submitBtn.innerHTML = 'Sign In / Register';
               }
               return;
             }
          } else {
            throw signInError;
          }
        } else {
          // Sign in success
          window.location.reload();
        }
      } catch (err) {
        console.error('[API Auth] Fail:', err);
        errorMsg.innerText = err.message || 'Authentication failed.';
        errorMsg.style.display = 'block';
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Sign In / Register';
      }
    });

    return true;
  },

  async signOut() {
    this.setSession(null);

    // 1. Server-side: revoke ALL sessions (scope: 'global') so even other
    //    devices / WebView cookie jars are invalidated.
    if (this.isLive && this.client) {
      try {
        await this.client.auth.signOut({ scope: 'global' });
      } catch (e) {
        console.warn('[API] Signout RPC error (ignored):', e);
      }
    }

    // 2. Nuke every Supabase and app key from localStorage.
    //    Iterate backwards so index shifting doesn't skip keys.
    if (typeof localStorage !== 'undefined') {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith('sb-') || key.startsWith('teaspill_') || key.startsWith('ts_'))) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
    }

    // 3. Clear sessionStorage (hybrid takeover flags, etc.)
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.clear();
    }

    // 4. Capacitor WebView: clear cookies so the auth cookie jar is wiped.
    try {
      const cap = window.Capacitor;
      if (cap && cap.isNativePlatform && cap.isNativePlatform()) {
        // Capacitor HTTP plugin can clear cookies
        if (cap.Plugins && cap.Plugins.CapacitorCookies) {
          await cap.Plugins.CapacitorCookies.clearAllCookies();
        }
      }
    } catch (e) {
      console.warn('[API] Cookie clear skipped:', e);
    }

    // 5. Hard redirect — use replace() so the back button can't resurrect the old session.
    window.location.replace(window.location.pathname || 'app.html');
  },

  async getUserSession() {
    if (!this.isLive) {
      console.warn('[API] App is running without cloud connection.');
      return null;
    }

    const {
      data: { session },
      error
    } = await this.client.auth.getSession();

    if (error || !session) {
      this.setSession(null);
      return null;
    }

    this.setSession(session);
    return session;
  },

  async getCurrentUserId() {
    if (!this.isLive) return null;
    if (this.session && this.session.user && this.session.user.id) return this.session.user.id;

    const { data, error } = await this.client.auth.getUser();
    if (error || !data || !data.user) return null;

    if (!this.session) this.session = {};
    this.session.user = data.user;
    return data.user.id;
  },

  /* ─── Notifications ─── */

  async getNotifications() {
    if (!this.isLive || !this.client) return [];
    const authId = await this.getCurrentUserId();
    if (!authId) return [];

    const { data, error } = await this.client
      .from('notifications')
      .select('id, type, reference_id, title, body, read, created_at, actor_id')
      .eq('user_id', authId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      console.error('[API] Failed to fetch notifications:', error);
      return [];
    }
    return data || [];
  },

  async getUnreadNotificationCount() {
    if (!this.isLive || !this.client) return 0;
    const authId = await this.getCurrentUserId();
    if (!authId) return 0;

    const { count, error } = await this.client
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', authId)
      .eq('read', false);

    if (error) {
      console.error('[API] Failed to fetch unread notification count:', error);
      return 0;
    }
    return count || 0;
  },

  async pushNotification(targetUserId, type, referenceId, title, body) {
    if (!this.isLive || !this.client) return;
    const actorId = await this.getCurrentUserId();
    if (!actorId) return;
    if (targetUserId === actorId) return; // Don't notify yourself

    try {
      await this.client.from('notifications').insert({
        user_id: targetUserId,
        actor_id: actorId,
        type,
        reference_id: referenceId,
        title,
        body,
        read: false
      });
    } catch (e) {
      console.error('[API] Failed to push notification:', e);
    }
  },

  async registerPushToken(token) {
    if (!this.isLive || !this.client) return;
    const userId = await this.getCurrentUserId();
    if (!userId) return;
    try {
      // Upsert the push token
      await this.client.from('user_push_tokens').upsert({ user_id: userId, token: token }, { onConflict: 'user_id' });
      console.log('[API] Push token registered');
    } catch (e) {
      console.error('[API] Failed to register push token:', e);
    }
  },

  subscribeToLiveNotifications(userId, callback) {
    if (!this.isLive || !this.client) return;
    this.client.channel('custom-notifications-channel')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
        (payload) => {
          callback(payload.new);
        }
      )
      .subscribe();
  },

  subscribeToChatChannel(chatId, messageCallback, typingCallback) {
    if (!this.isLive || !this.client) return null;
    const channel = this.client.channel(`messages-${chatId}`, {
      config: {
        broadcast: { ack: false },
      },
    })
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `chat_id=eq.${chatId}` },
        (payload) => {
          if (messageCallback) messageCallback(payload.new);
        }
      )
      .on(
        'broadcast',
        { event: 'typing' },
        (payload) => {
          if (typingCallback) typingCallback(payload.payload);
        }
      )
      .subscribe();
    return channel;
  },

  async broadcastTyping(channel, userId) {
    if (!this.isLive || !channel) return;
    await channel.send({
      type: 'broadcast',
      event: 'typing',
      payload: { userId: userId }
    });
  },

  subscribeToFriendships(callback) {
    if (!this.isLive || !this.client) return null;
    const channel = this.client.channel(`friendships-updates`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'friendships' },
        (payload) => {
          // Check if it involves us
          this.getCurrentUserId().then(authId => {
             const row = payload.new || payload.old;
             if (row && (row.requester_id === authId || row.addressee_id === authId)) {
               callback(payload);
             }
          });
        }
      )
      .subscribe();
    return channel;
  },

  _normalizeUsername(value) {
    return String(value || '')
      .trim()
      .replace(/\s+/g, '_')
      .replace(/[^a-zA-Z0-9_]/g, '')
      .slice(0, 32);
  },

  async _buildDefaultUsername() {
    let candidate = '';

    if (
      this.session &&
      this.session.user &&
      this.session.user.user_metadata &&
      this.session.user.user_metadata.tea_profile
    ) {
      candidate = this.session.user.user_metadata.tea_profile.alias || '';
    }

    if (!candidate && typeof Storage !== 'undefined' && Storage.getUser) {
      const local = await Storage.getUser();
      candidate = local && local.alias ? local.alias : '';
    }

    if (!candidate && this.session && this.session.user && this.session.user.email) {
      const emailPrefix = String(this.session.user.email).split('@')[0] || '';
      candidate = `user_${emailPrefix}`;
    }

    const normalized = this._normalizeUsername(candidate);
    return normalized || `user_${Math.random().toString(36).slice(2, 11)}`;
  },

  async getUserProfileById(userId) {
    if (!this.isLive || !this.client || !userId) return null;
    const cols = 'id, auth_id, username, real_name, college_name, department, section, dob, id_url, tea_points, verification_status, is_admin, created_at, preferences';
    const { data, error } = await this.client
      .from('users')
      .select(cols)
      .or(`auth_id.eq.${userId},id.eq.${userId}`)
      .maybeSingle();

    if (error) {
      console.error('[API] getUserProfileById error:', error);
      return null;
    }
    return data;
  },

  async getOrCreateUserProfile(userId) {
    if (!this.isLive || !this.client) return null;

    const authId = userId || (await this.getCurrentUserId());
    if (!authId) return null;

    const cols =
      'id, auth_id, username, real_name, college_name, department, section, dob, id_url, tea_points, verification_status, is_admin, created_at, preferences';
    const { data: existing, error: fetchError } = await this.client
      .from('users')
      .select(cols)
      .eq('auth_id', authId)
      .maybeSingle();

    if (fetchError) {
      console.error('[API Auth] getOrCreateUserProfile fetch error:', fetchError);
      return null;
    }

    if (existing) return existing;

    const username = await this._buildDefaultUsername();

    let isEdu = false;
    if (this.session && this.session.user && this.session.user.email) {
      const email = String(this.session.user.email).toLowerCase();
      if (email.endsWith('.edu') || email.endsWith('.edu.in')) {
        isEdu = true;
      }
    }

    const { data: created, error: createError } = await this.client
      .from('users')
      .insert([
        {
          auth_id: authId,
          username,
          tea_points: 0,
          verification_status: isEdu ? 'verified' : 'unverified'
        }
      ])
      .select(cols)
      .maybeSingle();

    if (createError) {
      if (createError.code === '23505') {
        const { data: retry, error: retryError } = await this.client
          .from('users')
          .select(cols)
          .eq('auth_id', authId)
          .maybeSingle();

        if (retryError) {
          console.error('[API Auth] getOrCreateUserProfile retry fetch error:', retryError);
          return null;
        }

        return retry || null;
      }

      console.error('[API Auth] getOrCreateUserProfile create error:', createError);
      return null;
    }

    return created || null;
  },

  async getMyProfile(userId) {
    if (!this.isLive || !this.client) return null;
    return this.getOrCreateUserProfile(userId);
  },

  async syncUserPreferences(prefs) {
    if (!this.isLive || !this.client) return false;
    const authId = await this.getCurrentUserId();
    if (!authId) return false;

    // Use maybeSingle and only update if auth_id matches
    const { error } = await this.client
      .from('users')
      .update({ preferences: prefs })
      .eq('auth_id', authId);
    
    if (error) {
      console.error('[API] Failed to sync user preferences:', error);
      return false;
    }
    return true;
  },

  /* ─── CHATS & MESSAGES ─── */

  async getChats() {
    if (!this.isLive || !this.client) return [];
    const authId = await this.getCurrentUserId();
    if (!authId) return [];

    const { data, error } = await this.client
      .from('chats')
      .select('id, participant_1, participant_2, updated_at')
      .or(`participant_1.eq.${authId},participant_2.eq.${authId}`)
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('[API] Failed to fetch chats:', error);
      return [];
    }
    return data || [];
  },

  async getOrCreateChat(otherUserId) {
    if (!this.isLive || !this.client) return null;
    const authId = await this.getCurrentUserId();
    if (!authId || !otherUserId) return null;

    // Supabase RLS allows us to see our chats.
    const { data: existing, error } = await this.client
      .from('chats')
      .select('id')
      .or(`and(participant_1.eq.${authId},participant_2.eq.${otherUserId}),and(participant_1.eq.${otherUserId},participant_2.eq.${authId})`)
      .maybeSingle();

    if (existing) return existing;

    // Create new
    const { data: created, error: createError } = await this.client
      .from('chats')
      .insert([{ participant_1: authId, participant_2: otherUserId }])
      .select('id')
      .maybeSingle();

    if (createError) {
      console.error('[API] Failed to create chat:', createError);
      return null;
    }
    return created;
  },

  async getMessages(chatId) {
    if (!this.isLive || !this.client) return [];
    
    const { data, error } = await this.client
      .from('messages')
      .select('id, chat_id, sender_id, text, read, created_at')
      .eq('chat_id', chatId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('[API] Failed to fetch messages:', error);
      return [];
    }
    return data || [];
  },

  async sendMessage(chatId, text) {
    if (!this.isLive || !this.client) return null;
    const authId = await this.getCurrentUserId();
    if (!authId) return null;

    const { data, error } = await this.client
      .from('messages')
      .insert([{ chat_id: chatId, sender_id: authId, text }])
      .select('*')
      .maybeSingle();

    if (error) {
      console.error('[API] Failed to send message:', error);
      return null;
    }

    // Update chat updated_at
    this.client.from('chats').update({ updated_at: new Date().toISOString() }).eq('id', chatId).then();

    return data;
  },

  async markMessagesAsRead(chatId, otherUserId) {
    if (!this.isLive || !this.client) return;
    const authId = await this.getCurrentUserId();
    if (!authId) return;

    await this.client
      .from('messages')
      .update({ read: true })
      .eq('chat_id', chatId)
      .eq('sender_id', otherUserId)
      .eq('read', false);
  },

  subscribeToChatChannel(chatId, onMessage, onTyping) {
    if (!this.isLive || !this.client) return null;

    const channel = this.client.channel(`chat_${chatId}`);

    // Listen for new messages inserted into the database
    channel.on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'messages', filter: `chat_id=eq.${chatId}` },
      (payload) => {
        if (onMessage) onMessage(payload.new);
      }
    );

    // Listen for real-time typing broadcasts
    channel.on(
      'broadcast',
      { event: 'typing' },
      (payload) => {
        if (onTyping) onTyping(payload.payload);
      }
    );

    channel.subscribe();
    return channel;
  },

  broadcastTyping(channel, userId) {
    if (channel && channel.state === 'joined') {
      channel.send({
        type: 'broadcast',
        event: 'typing',
        payload: { userId }
      });
    }
  },

  /* ─── FRIENDSHIPS ─── */

  async getFriendships() {
    if (!this.isLive || !this.client) return [];
    const authId = await this.getCurrentUserId();
    if (!authId) return [];

    const { data, error } = await this.client
      .from('friendships')
      .select('id, requester_id, addressee_id, status, created_at')
      .or(`requester_id.eq.${authId},addressee_id.eq.${authId}`);

    if (error) {
      console.error('[API] Failed to fetch friendships:', error);
      return [];
    }
    return data || [];
  },

  async sendFriendRequest(otherUserId) {
    if (!this.isLive || !this.client) return false;
    const authId = await this.getCurrentUserId();
    if (!authId || authId === otherUserId) return false;

    try {
      // First, check if a row already exists (e.g. after unfriend/decline)
      const { data: existing } = await this.client
        .from('friendships')
        .select('id, status')
        .or(`and(requester_id.eq.${authId},addressee_id.eq.${otherUserId}),and(requester_id.eq.${otherUserId},addressee_id.eq.${authId})`)
        .maybeSingle();

      if (existing) {
        // Safe workaround for RLS "cannot update requester_id" error:
        // Delete the old row entirely before inserting the fresh one.
        await this.client.from('friendships').delete().eq('id', existing.id);
      }

      // Insert fresh row
      const { error } = await this.client
        .from('friendships')
        .insert([{ requester_id: authId, addressee_id: otherUserId, status: 'pending' }]);
      if (error) throw error;

      return true;
    } catch (err) {
      console.error('[API] Failed to send friend request:', err);
      return false;
    }
  },

  async updateFriendshipStatus(otherUserId, status) {
    if (!this.isLive || !this.client) return false;
    const authId = await this.getCurrentUserId();
    if (!authId) return false;

    try {
      const { error } = await this.client
        .from('friendships')
        .update({ status })
        .or(`and(requester_id.eq.${authId},addressee_id.eq.${otherUserId}),and(requester_id.eq.${otherUserId},addressee_id.eq.${authId})`);
      if (error) throw error;
      return true;
    } catch (err) {
      console.error('[API] Failed to update friendship status:', err);
      return false;
    }
  },

  async deleteFriendship(otherUserId) {
    if (!this.isLive || !this.client) return false;
    const authId = await this.getCurrentUserId();
    if (!authId) return false;

    try {
      const { error } = await this.client
        .from('friendships')
        .delete()
        .or(`and(requester_id.eq.${authId},addressee_id.eq.${otherUserId}),and(requester_id.eq.${otherUserId},addressee_id.eq.${authId})`);
      if (error) throw error;
      return true;
    } catch (err) {
      console.error('[API] Failed to delete friendship:', err);
      return false;
    }
  },

  async _requireAdmin() {
    const userId = await this.getCurrentUserId();
    if (!userId) return false;
    const verif = await this.checkVerificationStatus(userId);
    return !!verif.isAdmin;
  },

  async _callAdminRpc(functionName, params, insecureFallbackFn) {
    try {
      const { data, error } = await this.client.rpc(functionName, params);
      if (!error) return { ok: true, data };

      console.error(`[API] RPC ${functionName} failed:`, error);

      if (this.ALLOW_INSECURE_DB_FALLBACK && typeof insecureFallbackFn === 'function') {
        const fallbackOk = await insecureFallbackFn();
        return { ok: !!fallbackOk, data: null, fallback: true };
      }

      return { ok: false, error };
    } catch (err) {
      console.error(`[API] RPC ${functionName} exception:`, err);
      return { ok: false, error: err };
    }
  },

  async checkVerificationStatus(userId) {
    if (!this.isLive) {
      const status = localStorage.getItem('teaspill_verification') || 'unverified';
      return { status, isAdmin: false };
    }

    const authId = userId || (await this.getCurrentUserId());
    if (!authId) return { status: 'unverified', isAdmin: false };

    const { data, error } = await this.client
      .from('users')
      .select('verification_status, is_admin')
      .eq('auth_id', authId)
      .maybeSingle();

    if (error) {
      console.error('[API Auth] checkVerificationStatus Error:', error);
      return { status: 'unverified', isAdmin: false };
    }

    if (!data) {
      const profile = await this.getOrCreateUserProfile(authId);
      if (!profile) return { status: 'unverified', isAdmin: false };
      return {
        status: profile.verification_status || 'unverified',
        isAdmin: !!profile.is_admin
      };
    }

    return {
      status: data.verification_status || 'unverified',
      isAdmin: !!data.is_admin
    };
  },

  async getAdminUsers(status = 'all') {
    if (!this.isLive || !this.client) return [];
    const isAdmin = await this._requireAdmin();
    if (!isAdmin) return [];

    try {
      const params = status && status !== 'all' ? { p_status: status } : {};
      const { data, error } = await this.client.rpc('get_admin_users', params);
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error('[API] getAdminUsers error:', err);

      if (!this.ALLOW_INSECURE_DB_FALLBACK) return [];

      let query = this.client.from('users').select('*').order('created_at', { ascending: false });
      if (status && status !== 'all') query = query.eq('verification_status', status);
      const { data, error } = await query;
      if (error) {
        console.error('[API] getAdminUsers fallback failed:', error);
        return [];
      }
      return data || [];
    }
  },

  async searchUsers(query) {
    if (!this.isLive || !this.client || !query) return [];

    // Sanitize LIKE/ILIKE special characters to prevent wildcard injection
    const sanitized = String(query).replace(/[%_\\]/g, c => '\\' + c);
    
    const { data, error } = await this.client
      .from('users')
      .select('id, auth_id, username, real_name, college_name, id_url, preferences')
      .or(`username.ilike.%${sanitized}%,real_name.ilike.%${sanitized}%`)
      .limit(10);
      
    if (error) {
      console.warn('[API] searchUsers error:', error);
      return [];
    }
    
    return (data || []).map(u => ({
      id: u.auth_id || u.id,
      alias: u.username || u.real_name || 'Unknown',
      collegeName: u.college_name || '',
      aliasEmoji: (u.preferences && u.preferences.aliasEmoji) ? u.preferences.aliasEmoji : '👤'
    }));
  },

  async setUserVerificationStatus(authId, status) {
    if (!this.isLive || !authId) return false;

    const allowed = ['verified', 'rejected', 'pending', 'banned'];
    if (!allowed.includes(status)) return false;

    const isAdmin = await this._requireAdmin();
    if (!isAdmin) return false;

    const result = await this._callAdminRpc(
      'admin_set_user_status',
      { p_target_auth_id: authId, p_status: status },
      async () => {
        const { error } = await this.client
          .from('users')
          .update({ verification_status: status })
          .eq('auth_id', authId);
        return !error;
      }
    );

    return result.ok;
  },

  async submitVerificationDetails(userId, dob, idFilePath, realName, collegeName, department, section) {
    if (!this.isLive) {
      localStorage.setItem('teaspill_verification', 'pending');
      return true;
    }

    const { data: existingUser, error: existingError } = await this.client
      .from('users')
      .select('id, verification_status')
      .eq('auth_id', userId)
      .maybeSingle();

    if (existingError) {
      console.error('[API Auth] Failed to check existing profile:', existingError);
      alert('Could not load your profile. Please try again.');
      return false;
    }

    const persistedUsername = this._buildDefaultUsername();

    // Check email for auto-verification
    let assignedStatus = 'pending';
    try {
      const { data: userData } = await this.client.auth.getUser();
      if (userData && userData.user && userData.user.email) {
        const email = userData.user.email.toLowerCase();
        if (email.endsWith('.edu') || email.endsWith('.edu.in')) {
          assignedStatus = 'verified';
        }
      }
    } catch (e) {
      console.warn('Could not auto-verify email', e);
    }

    let result;
    if (existingUser) {
      if (existingUser.verification_status !== 'unverified') {
        alert('Warning: An identity is already registered for this account.');
        return false;
      }

      result = await this.client
        .from('users')
        .update({
          username: persistedUsername,
          dob,
          id_url: idFilePath,
          real_name: realName,
          college_name: collegeName,
          department,
          section,
          verification_status: assignedStatus
        })
        .eq('auth_id', userId);
    } else {
      result = await this.client.from('users').insert([
        {
          auth_id: userId,
          username: persistedUsername,
          tea_points: 0,
          dob,
          id_url: idFilePath,
          real_name: realName,
          college_name: collegeName,
          department,
          section,
          verification_status: assignedStatus
        }
      ]);
    }

    if (result.error) {
      if (result.error.code === '23505') {
        console.warn('[API Auth] Profile already exists, ignoring duplicate insert.');
        return 'pending'; // Cannot be sure if instant verify was valid on existing
      }
      console.error('[API Auth] Failed to submit verification:', result.error);
      alert('Database Update Error: ' + result.error.message);
      return false;
    }

    localStorage.setItem('teaspill_verification', assignedStatus);
    return assignedStatus;
  },

  async uploadCollegeId(file) {
    if (!file) return null;

    if (!this.isLive) {
      return 'verification_ids/local-dev-id.png';
    }

    if (!file.type || !file.type.startsWith('image/')) {
      alert('Please upload an image file only.');
      return null;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('File too large. Maximum allowed size is 10MB.');
      return null;
    }

    const rawExt = (file.name.split('.').pop() || 'jpg').toLowerCase();
    const safeExt = rawExt.replace(/[^a-z0-9]/g, '').slice(0, 6) || 'jpg';
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${safeExt}`;
    const filePath = `verification_ids/${fileName}`;

    const { error: uploadError } = await this.client.storage
      .from('verification_ids')
      .upload(filePath, file, { upsert: false });

    if (uploadError) {
      console.error('[API Auth] Upload failed:', uploadError);
      return null;
    }

    // Store private path. Admins resolve this to a short-lived signed URL when needed.
    return filePath;
  },

  async uploadSpillImage(file) {
    if (!file) return null;
    if (!this.isLive || !this.client) return null;

    if (!file.type || !file.type.startsWith('image/')) {
      console.warn('[API Spill] Non-image file rejected.');
      return null;
    }

    if (file.size > 5 * 1024 * 1024) {
      console.warn('[API Spill] File too large.');
      return null;
    }

    const authId = await this.getCurrentUserId();
    if (!authId) return null;

    const rawExt = (file.name.split('.').pop() || 'jpg').toLowerCase();
    const safeExt = rawExt.replace(/[^a-z0-9]/g, '').slice(0, 6) || 'jpg';
    const filePath = `${authId}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${safeExt}`;

    const { error: uploadError } = await this.client.storage
      .from('spill_media')
      .upload(filePath, file, { upsert: false, contentType: file.type || 'image/jpeg' });

    if (uploadError) {
      console.error('[API Spill] Upload failed:', uploadError);
      return null;
    }

    const { data } = this.client.storage.from('spill_media').getPublicUrl(filePath);
    return data && data.publicUrl ? data.publicUrl : null;
  },

  async resolveVerificationUrl(idReference, expiresIn = 300) {
    if (!idReference) return null;
    const ref = String(idReference).trim();
    if (!ref) return null;

    if (!this.isLive || !this.client) return null;

    const candidatePaths = [];
    const addCandidate = (value) => {
      if (!value) return;
      const cleaned = String(value).replace(/^\/+/, '').trim();
      if (!cleaned) return;
      if (cleaned.startsWith('verification_ids/')) {
        const withoutBucketPrefix = cleaned.slice('verification_ids/'.length);
        if (withoutBucketPrefix) candidatePaths.push(withoutBucketPrefix);
        candidatePaths.push(cleaned);
      } else {
        candidatePaths.push(cleaned);
        candidatePaths.push(`verification_ids/${cleaned}`);
      }
    };

    if (/^https?:\/\//i.test(ref)) {
      try {
        const parsed = new URL(ref);
        const path = decodeURIComponent(parsed.pathname || '');

        const netlifyMatch = path.match(/\/verification_ids\/(.+)$/i);
        if (netlifyMatch && netlifyMatch[1]) {
          // Legacy Netlify links usually map to plain object keys.
          addCandidate(netlifyMatch[1]);
        }

        const storagePublicMatch = path.match(/\/storage\/v1\/object\/public\/verification_ids\/(.+)$/i);
        if (storagePublicMatch && storagePublicMatch[1]) {
          addCandidate(storagePublicMatch[1]);
        }

        const storageSignMatch = path.match(/\/storage\/v1\/object\/sign\/verification_ids\/(.+)$/i);
        if (storageSignMatch && storageSignMatch[1]) {
          addCandidate(storageSignMatch[1]);
        }
      } catch (error) {
        console.warn('[API] Could not parse legacy verification URL:', error);
      }
    } else {
      addCandidate(ref);
    }

    const tried = new Set();
    for (const objectPath of candidatePaths) {
      if (!objectPath || tried.has(objectPath)) continue;
      tried.add(objectPath);

      const { data, error } = await this.client.storage
        .from('verification_ids')
        .createSignedUrl(objectPath, expiresIn);

      if (!error && data && data.signedUrl) {
        return data.signedUrl;
      }
    }

    for (const objectPath of tried) {
      const { data } = this.client.storage.from('verification_ids').getPublicUrl(objectPath);
      if (data && data.publicUrl) {
        return data.publicUrl;
      }
    }

    console.error('[API] Failed to sign verification URL. Reference:', ref);
    return null;
  },

  async fetchComments(spillId) {
    if (!this.isLive) return [];
    try {
      const { data, error } = await this.client
        .from('comments')
        .select('*')
        .eq('spill_id', spillId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error('[API] fetchComments error:', err);
      return [];
    }
  },

  async postComment(spillId, body, alias, aliasEmoji) {
    if (!this.isLive) return false;
    try {
      const authId = await this.getCurrentUserId();
      if (!authId) return false;

      const { data: spillData } = await this.client.from('spills').select('user_id, title').eq('id', spillId).single();

      const { error } = await this.client.from('comments').insert([
        {
          auth_id: authId,
          spill_id: spillId,
          body,
          alias,
          alias_emoji: aliasEmoji
        }
      ]);
      if (error) throw error;

      if (spillData && spillData.user_id && spillData.user_id !== authId) {
        await this.pushNotification(spillData.user_id, 'comment', spillId, spillData.title, body);
      }

      return true;
    } catch (err) {
      if (err.code === '23503') {
         // Silently handle mock spill comment failure
         return false;
      }
      console.error('[API] postComment error:', err);
      return false;
    }
  },

  async reactToSpill(spillId, reactionId = null, previousReactionId = null) {
    if (!this.isLive) return { ok: true, reactions: null };

    try {
      const authId = await this.getCurrentUserId();
      if (!authId) return { ok: false, error: 'unauthorized' };

      const { data, error } = await this.client.rpc('set_spill_reaction', {
        p_spill_id: spillId,
        p_reaction: reactionId || null
      });
      if (error) throw error;

      if (reactionId && reactionId !== previousReactionId) {
        const { data: spillData } = await this.client.from('spills').select('user_id, title').eq('id', spillId).single();
        if (spillData && spillData.user_id && spillData.user_id !== authId) {
          await this.pushNotification(spillData.user_id, 'like', spillId, spillData.title, `Reacted with ${reactionId}`);
        }
      }

      const row = Array.isArray(data) ? data[0] : data;
      return { ok: true, reactions: row && row.reactions ? row.reactions : null };
    } catch (err) {
      console.error('[API] reactToSpill error:', err);

      if (this.ALLOW_INSECURE_DB_FALLBACK) {
        try {
          const { data: fetch, error: fetchErr } = await this.client
            .from('spills')
            .select('reactions')
            .eq('spill_id', spillId)
            .single();
          if (fetchErr) throw fetchErr;

          const currentReactions = fetch.reactions || {
            sip: 0,
            fire: 0,
            shook: 0,
            dead: 0,
            cap: 0
          };

          if (previousReactionId) {
            currentReactions[previousReactionId] = Math.max((currentReactions[previousReactionId] || 0) - 1, 0);
          }

          if (reactionId) {
            currentReactions[reactionId] = (currentReactions[reactionId] || 0) + 1;
          }

          const { error: pushErr } = await this.client
            .from('spills')
            .update({ reactions: currentReactions })
            .eq('spill_id', spillId);
          if (pushErr) throw pushErr;

          return { ok: true, reactions: currentReactions };
        } catch (fallbackErr) {
          console.error('[API] reactToSpill fallback error:', fallbackErr);
        }
      }

      return { ok: false, error: err };
    }
  },

  async registerPushToken(token, platform = 'android') {
    if (!this.isLive || !this.client) return false;
    try {
      const authId = await this.getCurrentUserId();
      if (!authId) return false;

      // Upsert the token — DB has UNIQUE on user_id, so update token if user already registered
      const { error } = await this.client.from('user_push_tokens').upsert({
        user_id: authId,
        token: token,
        platform: platform,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' });

      if (error) throw error;
      return true;
    } catch (err) {
      console.error('[API] registerPushToken error:', err);
      return false;
    }
  },

  async submitReport(spillId, reason) {
    if (!this.isLive) return false;

    try {
      const authId = await this.getCurrentUserId();
      if (!authId) return false;

      const { error } = await this.client.from('reports').insert([
        {
          spill_id: spillId,
          reason,
          auth_id: authId,
          status: 'open'
        }
      ]);
      if (error) throw error;
      return true;
    } catch (err) {
      console.error('[API] submitReport error:', err);
      return false;
    }
  },

  async fetchReports() {
    if (!this.isLive) return [];
    const isAdmin = await this._requireAdmin();
    if (!isAdmin) return [];

    try {
      const { data, error } = await this.client
        .from('reports')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);

      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error('[API] fetchReports error:', err);
      return [];
    }
  },

  async resolveReport(reportId, status = 'resolved') {
    if (!this.isLive || !reportId) return false;
    const isAdmin = await this._requireAdmin();
    if (!isAdmin) return false;

    const result = await this._callAdminRpc(
      'admin_resolve_report',
      { p_report_id: reportId, p_status: status },
      async () => {
        const { error } = await this.client
          .from('reports')
          .update({ status })
          .eq('id', reportId)
          .eq('status', 'open');
        return !error;
      }
    );

    return result.ok;
  },

  async deleteSpill(spillId) {
    if (!this.isLive) return false;
    const isAdmin = await this._requireAdmin();
    if (!isAdmin) return false;

    const result = await this._callAdminRpc(
      'admin_delete_spill',
      { p_spill_id: spillId },
      async () => {
        const { error } = await this.client.from('spills').delete().eq('spill_id', spillId);
        return !error;
      }
    );

    return result.ok;
  },

  async deleteComment(commentId) {
    if (!this.isLive) return false;
    const isAdmin = await this._requireAdmin();
    if (!isAdmin) return false;

    const result = await this._callAdminRpc(
      'admin_delete_comment',
      { p_comment_id: commentId },
      async () => {
        const { error } = await this.client.from('comments').delete().eq('id', commentId);
        return !error;
      }
    );

    return result.ok;
  },

  async banUser(userAuthId) {
    return this.setUserVerificationStatus(userAuthId, 'banned');
  }
};

// Initialize immediately
API.init();
