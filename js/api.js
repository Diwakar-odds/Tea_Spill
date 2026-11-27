/* ═══════════════════════════════════════════════════
   TEA SPILL ☕ — Supabase API Layer
   Auth, verification, moderation, reactions, reports.
   ═══════════════════════════════════════════════════ */

'use strict';

import { createClient } from '@supabase/supabase-js';

export const API = {
  SUPABASE_URL: '',
  SUPABASE_KEY: '',
  ALLOW_INSECURE_DB_FALLBACK: false,
  BACKEND_URL: 'http://localhost:3001/api/upload', // Update with Vercel URL once deployed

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
      if (this.SUPABASE_URL && this.SUPABASE_KEY) {
        this.client = createClient(this.SUPABASE_URL, this.SUPABASE_KEY);
        this.isLive = true;
        console.log('[API] Connected to Supabase Cloud Database.');
        
        // Listen for password recovery events
        this.client.auth.onAuthStateChange(async (event, session) => {
          if (event === 'PASSWORD_RECOVERY') {
            this.setSession(session);
            this.showChangePasswordModal();
          }
        });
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
      <div class="onboarding-card" style="text-align:center; padding: 36px 28px; max-width: 420px; margin: auto;">
        <div style="font-size:3rem;margin-bottom:8px">☕</div>
        <h1 id="auth-title" style="font-size:1.5rem;font-weight:900;margin-bottom:6px;background:var(--gradient-primary);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">Welcome Back ☕</h1>
        <p id="auth-subtitle" style="color:var(--text-tertiary);font-size:0.85rem;margin-bottom:20px;">Sign in with your student credentials.</p>
        
        <!-- Auth Mode Switcher -->
        <div style="display:flex; background:var(--bg-elevated, #1a1a24); border-radius:12px; padding:4px; margin-bottom:20px; border:1px solid var(--border-subtle, #333);">
          <button type="button" id="tab-auth-signin" style="flex:1; padding:9px 0; border:none; border-radius:8px; font-weight:700; font-size:0.88rem; cursor:pointer; background:var(--primary, #f59e0b); color:white; transition:all 0.2s;">Sign In</button>
          <button type="button" id="tab-auth-register" style="flex:1; padding:9px 0; border:none; border-radius:8px; font-weight:700; font-size:0.88rem; cursor:pointer; background:transparent; color:var(--text-tertiary, #888); transition:all 0.2s;">Register</button>
        </div>

        <form id="email-auth-form" style="display:flex; flex-direction:column; gap:12px; text-align:left;">
          <div>
            <label style="font-size:0.8rem; font-weight:600; color:var(--text-secondary); margin-bottom:5px; display:block;">Student Email</label>
            <input type="email" id="auth-email" placeholder="student@college.edu" required style="width:100%; padding:10px 14px; border-radius:10px; border:1px solid var(--border-default); background:var(--bg-input); color:white; font-size:0.9rem;" />
          </div>
          <div>
            <label style="font-size:0.8rem; font-weight:600; color:var(--text-secondary); margin-bottom:5px; display:block;">Password</label>
            <input type="password" id="auth-password" placeholder="••••••••" required minlength="6" style="width:100%; padding:10px 14px; border-radius:10px; border:1px solid var(--border-default); background:var(--bg-input); color:white; font-size:0.9rem;" />
          </div>
          
          <div id="auth-forgot-container" style="text-align:right;">
            <a href="#" id="auth-forgot-password" style="font-size:0.8rem; color:var(--primary); text-decoration:none;">Forgot Password?</a>
          </div>

          <button type="submit" id="auth-submit-btn" class="btn btn-primary btn-glow" style="padding: 12px 18px; border-radius: 20px; font-weight: 700; margin-top:8px;">
            Sign In ☕
          </button>

          <div style="text-align:center; margin-top:10px;">
            <span id="auth-toggle-prompt" style="font-size:0.85rem; color:var(--text-tertiary);">Don't have an account?</span>
            <a href="#" id="auth-toggle-link" style="font-size:0.85rem; color:var(--primary); font-weight:700; text-decoration:none; margin-left:4px;">Register</a>
          </div>
        </form>
        <p id="auth-error-msg" style="color:var(--rose); font-size:0.85rem; margin-top:14px; display:none; background:rgba(244,63,94,0.1); padding:8px 12px; border-radius:8px; border:1px solid rgba(244,63,94,0.3); text-align:left;"></p>
        <p id="auth-success-msg" style="color:var(--emerald); font-size:0.85rem; margin-top:14px; display:none; background:rgba(34,197,94,0.1); padding:8px 12px; border-radius:8px; border:1px solid rgba(34,197,94,0.3); text-align:left;"></p>
      </div>
    `;

    const form = document.getElementById('email-auth-form');
    const submitBtn = document.getElementById('auth-submit-btn');
    const errorMsg = document.getElementById('auth-error-msg');
    const successMsg = document.getElementById('auth-success-msg');
    const forgotPwdBtn = document.getElementById('auth-forgot-password');
    const forgotContainer = document.getElementById('auth-forgot-container');
    const tabSignIn = document.getElementById('tab-auth-signin');
    const tabRegister = document.getElementById('tab-auth-register');
    const authTitle = document.getElementById('auth-title');
    const authSubtitle = document.getElementById('auth-subtitle');
    const togglePrompt = document.getElementById('auth-toggle-prompt');
    const toggleLink = document.getElementById('auth-toggle-link');

    let authMode = 'signin';

    const setAuthMode = (mode) => {
      authMode = mode;
      errorMsg.style.display = 'none';
      successMsg.style.display = 'none';

      if (mode === 'signin') {
        tabSignIn.style.background = 'var(--primary, #f59e0b)';
        tabSignIn.style.color = '#ffffff';
        tabRegister.style.background = 'transparent';
        tabRegister.style.color = 'var(--text-tertiary, #888888)';

        authTitle.textContent = 'Welcome Back ☕';
        authSubtitle.innerHTML = 'Sign in with your student credentials.';
        submitBtn.innerHTML = 'Sign In ☕';
        forgotContainer.style.display = 'block';
        togglePrompt.textContent = "Don't have an account?";
        toggleLink.textContent = 'Register';
      } else {
        tabRegister.style.background = 'var(--primary, #f59e0b)';
        tabRegister.style.color = '#ffffff';
        tabSignIn.style.background = 'transparent';
        tabSignIn.style.color = 'var(--text-tertiary, #888888)';

        authTitle.textContent = 'Join the Tea Spill ✨';
        authSubtitle.innerHTML = 'Create your account with your student email.<br><span style="color:var(--primary); font-weight:600;">(.edu or .edu.in gets instant access!)</span>';
        submitBtn.innerHTML = 'Create Account ✨';
        forgotContainer.style.display = 'none';
        togglePrompt.textContent = 'Already have an account?';
        toggleLink.textContent = 'Sign In';
      }
    };

    tabSignIn.addEventListener('click', () => setAuthMode('signin'));
    tabRegister.addEventListener('click', () => setAuthMode('register'));
    toggleLink.addEventListener('click', (e) => {
      e.preventDefault();
      setAuthMode(authMode === 'signin' ? 'register' : 'signin');
    });

    if (forgotPwdBtn) {
      forgotPwdBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        const email = document.getElementById('auth-email').value.trim();
        if (!email) {
          errorMsg.innerText = 'Please enter your student email first to reset your password.';
          errorMsg.style.display = 'block';
          successMsg.style.display = 'none';
          return;
        }
        
        forgotPwdBtn.innerText = 'Sending...';
        const { error } = await this.client.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin
        });
        
        forgotPwdBtn.innerText = 'Forgot Password?';
        if (error) {
          errorMsg.innerText = error.message;
          errorMsg.style.display = 'block';
          successMsg.style.display = 'none';
        } else {
          errorMsg.style.display = 'none';
          successMsg.innerText = 'Password reset link sent! Check your email inbox.';
          successMsg.style.display = 'block';
        }
      });
    }
    
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const email = document.getElementById('auth-email').value.trim();
      const password = document.getElementById('auth-password').value;
      if (!email || !password) return;

      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Connecting... ☕';
      errorMsg.style.display = 'none';
      successMsg.style.display = 'none';

      try {
        if (authMode === 'signin') {
          // Explicit Sign In Mode
          const { data: signInData, error: signInError } = await this.client.auth.signInWithPassword({
            email,
            password
          });
          
          if (signInError) {
            if (signInError.message.includes('Invalid login credentials')) {
              throw new Error('Incorrect email or password. Please verify your credentials or click "Forgot Password?".');
            } else if (signInError.message.includes('Email not confirmed')) {
              throw new Error('Please confirm your email address before signing in. Check your inbox or spam folder.');
            }
            throw signInError;
          }

          // Sign in success
          window.location.reload();

        } else {
          // Explicit Register Mode
          const redirectTo = window.location.origin + '/app.html';
          const { data: signUpData, error: signUpError } = await this.client.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: redirectTo
            }
          });
          
          if (signUpError) {
            if (signUpError.message.toLowerCase().includes('already registered')) {
              errorMsg.innerText = 'An account with this email already exists. Please switch to Sign In.';
              errorMsg.style.display = 'block';
              setAuthMode('signin');
              submitBtn.disabled = false;
              submitBtn.innerHTML = 'Sign In ☕';
              return;
            }
            throw signUpError;
          }

          // Supabase Email Enumeration Protection: existing users return user with empty identities: []
          if (signUpData && signUpData.user && Array.isArray(signUpData.user.identities) && signUpData.user.identities.length === 0) {
            errorMsg.innerText = 'An account with this email already exists. Please enter your password to Sign In.';
            errorMsg.style.display = 'block';
            setAuthMode('signin');
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Sign In ☕';
            return;
          }

          if (signUpData && signUpData.session) {
            window.location.reload();
          } else {
            successMsg.innerText = 'Registration successful! Check your email to confirm your account.';
            successMsg.style.display = 'block';
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Create Account ✨';
          }
        }
      } catch (err) {
        console.error('[API Auth] Fail:', err);
        errorMsg.innerText = err.message || 'Authentication failed.';
        errorMsg.style.display = 'block';
        submitBtn.disabled = false;
        submitBtn.innerHTML = authMode === 'signin' ? 'Sign In ☕' : 'Create Account ✨';
      }
    });

    return true;
  },

  async showChangePasswordModal() {
    let modal = document.getElementById('change-pwd-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'change-pwd-modal';
      modal.className = 'modal-overlay visible';
      modal.innerHTML = `
        <div class="modal spill-modal" style="text-align:center;">
          <div class="modal-header">
            <h2>🔐 Change Password</h2>
            <button class="modal-close" onclick="document.getElementById('change-pwd-modal').remove()">✕</button>
          </div>
          <div style="padding: 20px; text-align:left;">
            <p style="color:var(--text-secondary); margin-bottom:15px; font-size:0.9rem;">Please enter your new password below.</p>
            <form id="change-pwd-form" style="display:flex; flex-direction:column; gap:12px;">
              <input type="password" id="new-password" placeholder="New Password" required style="padding:10px; border-radius:10px; border:1px solid var(--border-default); background:var(--bg-input); color:white;" />
              <button type="submit" id="change-pwd-btn" class="btn btn-primary" style="padding: 12px; border-radius: 20px; font-weight: 700;">Update Password</button>
            </form>
            <p id="change-pwd-msg" style="font-size:0.8rem; margin-top:12px; display:none;"></p>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      document.getElementById('change-pwd-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const pwd = document.getElementById('new-password').value;
        const btn = document.getElementById('change-pwd-btn');
        const msg = document.getElementById('change-pwd-msg');
        
        btn.disabled = true;
        btn.innerText = 'Updating...';
        
        const { error } = await this.client.auth.updateUser({ password: pwd });
        
        btn.disabled = false;
        btn.innerText = 'Update Password';
        
        if (error) {
          msg.innerText = error.message;
          msg.style.color = 'var(--rose)';
          msg.style.display = 'block';
        } else {
          msg.innerText = 'Password updated successfully!';
          msg.style.color = 'var(--emerald)';
          msg.style.display = 'block';
          setTimeout(() => modal.remove(), 2000);
        }
      });
    }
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

    if (!candidate && window.Utils && window.Utils.randomAlias) {
      const randomData = window.Utils.randomAlias();
      candidate = randomData.name || randomData.alias || '';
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

    const { data: created, error: createError } = await this.client
      .from('users')
      .insert([
        {
          auth_id: authId,
          username,
          tea_points: 0,
          verification_status: 'unverified'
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
      .or(`requester_id.eq.${authId},addressee_id.eq.${authId}`)
      .limit(200);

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
        .in('requester_id', [authId, otherUserId])
        .in('addressee_id', [authId, otherUserId])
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
      if (!error && Array.isArray(data) && data.length > 0) return data;
      if (error) {
        console.warn('[API] RPC get_admin_users failed or unavailable:', error.message || error);
      }
    } catch (err) {
      console.warn('[API] getAdminUsers RPC exception:', err);
    }

    try {
      let query = this.client
        .from('users')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);

      if (status && status !== 'all') {
        query = query.eq('verification_status', status);
      }
      const { data, error } = await query;
      if (error) {
        console.error('[API] getAdminUsers table query failed:', error);
        return [];
      }
      return data || [];
    } catch (fallbackErr) {
      console.error('[API] getAdminUsers table query exception:', fallbackErr);
      return [];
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

    const allowed = ['verified', 'rejected', 'pending', 'banned', 'unverified'];
    if (!allowed.includes(status)) return false;

    const isAdmin = await this._requireAdmin();
    if (!isAdmin) return false;

    // Try RPC first if available
    try {
      const { data, error } = await this.client.rpc('admin_set_user_status', {
        p_target_auth_id: authId,
        p_status: status
      });
      if (!error) return true;
      console.warn('[API] RPC admin_set_user_status failed, using direct update:', error.message || error);
    } catch (err) {
      console.warn('[API] RPC admin_set_user_status exception:', err);
    }

    // Direct table update fallback
    try {
      const { error } = await this.client
        .from('users')
        .update({ verification_status: status })
        .eq('auth_id', authId);
      if (error) {
        console.error('[API] Direct setUserVerificationStatus failed:', error);
        return false;
      }
      return true;
    } catch (err) {
      console.error('[API] Direct setUserVerificationStatus exception:', err);
      return false;
    }
  },

  async unbanUser(userAuthId) {
    return this.setUserVerificationStatus(userAuthId, 'unverified');
  },

  async submitVerificationDetails(userId, dob, idFilePath, realName, collegeName, department, section) {
    // ── Strict Double Guard Validation ──
    const cleanName = String(realName || '').trim();
    const cleanCollege = String(collegeName || '').trim();
    const cleanDept = String(department || '').trim();
    const cleanSection = String(section || '').trim();
    const cleanDob = String(dob || '').trim();
    const cleanIdUrl = String(idFilePath || '').trim();

    if (!userId) {
      return { ok: false, error: 'User session not found. Please log in again.' };
    }
    if (!/^[a-zA-Z\s.']{3,50}$/.test(cleanName)) {
      return { ok: false, error: 'Invalid Real Name. Please enter at least 3 alphabetic characters without numbers or special symbols.' };
    }
    if (cleanCollege.length < 3 || !/[a-zA-Z]{2,}/.test(cleanCollege)) {
      return { ok: false, error: 'Invalid College Name. Please enter a valid college name (min 3 characters).' };
    }
    if (cleanDept.length < 2) {
      return { ok: false, error: 'Invalid Department. Please enter your branch or department (min 2 characters).' };
    }
    if (cleanSection.length < 1) {
      return { ok: false, error: 'Section / Year is required.' };
    }
    if (!cleanDob) {
      return { ok: false, error: 'Date of Birth is required.' };
    }
    const dobDate = new Date(cleanDob);
    if (Number.isNaN(dobDate.getTime())) {
      return { ok: false, error: 'Invalid Date of Birth.' };
    }
    const diffMs = Date.now() - dobDate.getTime();
    const age = Math.abs(new Date(diffMs).getUTCFullYear() - 1970);
    if (age < 13 || age > 50) {
      return { ok: false, error: 'You must be between 13 and 50 years old to use Tea Spill.' };
    }
    if (!cleanIdUrl) {
      return { ok: false, error: 'Valid College ID card image upload is required.' };
    }

    if (!this.isLive) {
      localStorage.setItem('teaspill_verification', 'pending');
      return { ok: true, status: 'pending' };
    }

    const { data: existingUser, error: existingError } = await this.client
      .from('users')
      .select('id, username, verification_status')
      .eq('auth_id', userId)
      .maybeSingle();

    if (existingError) {
      console.error('[API Auth] Failed to check existing profile:', existingError);
      return { ok: false, error: 'Could not load your profile. Please try again.' };
    }

    const persistedUsername = (existingUser && existingUser.username)
      ? existingUser.username
      : await this._buildDefaultUsername();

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
      if (existingUser.verification_status !== 'unverified' && existingUser.verification_status !== 'rejected') {
        return { ok: false, error: 'Warning: An identity is already registered for this account.' };
      }

      result = await this.client
        .from('users')
        .update({
          username: persistedUsername,
          dob: cleanDob,
          id_url: cleanIdUrl,
          real_name: cleanName,
          college_name: cleanCollege,
          department: cleanDept,
          section: cleanSection,
          verification_status: assignedStatus
        })
        .eq('auth_id', userId);
    } else {
      result = await this.client.from('users').insert([
        {
          auth_id: userId,
          username: persistedUsername,
          tea_points: 0,
          dob: cleanDob,
          id_url: cleanIdUrl,
          real_name: cleanName,
          college_name: cleanCollege,
          department: cleanDept,
          section: cleanSection,
          verification_status: assignedStatus
        }
      ]);
    }

    if (result.error) {
      if (result.error.code === '23505') {
        console.warn('[API Auth] Profile already exists, ignoring duplicate insert.');
        localStorage.setItem('teaspill_verification', 'pending');
        return { ok: true, status: 'pending' };
      }
      console.error('[API Auth] Failed to submit verification:', result.error);
      return { ok: false, error: result.error.message || 'Database update error.' };
    }

    localStorage.setItem('teaspill_verification', assignedStatus);
    return { ok: true, status: assignedStatus };
  },

  async uploadCollegeId(file) {
    if (!file) return null;

    if (!file.type || !file.type.startsWith('image/')) {
      alert('Please upload an image file only.');
      return null;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('File too large. Maximum allowed size is 10MB.');
      return null;
    }

    try {
      const userId = await this.getCurrentUserId() || 'unknown';
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'verification');
      formData.append('userId', userId);
      
      const response = await fetch(this.BACKEND_URL, {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Upload failed');
      }
      
      const data = await response.json();
      return data.url || data.viewUrl || null;
    } catch (uploadError) {
      console.error('[API Auth] Upload failed:', uploadError);
      return null;
    }
  },

  async uploadSpillImage(file) {
    if (!file) return null;

    if (!file.type || !(file.type.startsWith('image/') || file.type.startsWith('video/'))) {
      console.warn('[API Spill] Non-media file rejected.');
      return null;
    }

    if (file.size > 25 * 1024 * 1024) {
      console.warn('[API Spill] File too large (max 25MB).');
      return null;
    }

    try {
      const userId = await this.getCurrentUserId() || 'unknown';
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'media');
      formData.append('userId', userId);
      
      const response = await fetch(this.BACKEND_URL, {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Upload failed');
      }
      
      const data = await response.json();
      return data.url || data.viewUrl || null;
    } catch (uploadError) {
      console.error('[API Spill] Upload failed:', uploadError);
      return null;
    }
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

      let spillData = null;
      try {
        const { data } = await this.client.from('spills').select('user_id, title').eq('spill_id', spillId).maybeSingle();
        spillData = data;
      } catch (_) {
        try {
          const { data } = await this.client.from('spills').select('user_id, title').eq('id', spillId).maybeSingle();
          spillData = data;
        } catch (__) {}
      }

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
        let spillData = null;
        try {
          const { data: sData } = await this.client.from('spills').select('user_id, title').eq('spill_id', spillId).maybeSingle();
          spillData = sData;
        } catch (_) {
          try {
            const { data: sData } = await this.client.from('spills').select('user_id, title').eq('id', spillId).maybeSingle();
            spillData = sData;
          } catch (__) {}
        }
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

  async getUserFullHistory(authId) {
    if (!this.isLive || !this.client || !authId) return null;

    try {
      // 1. Fetch user profile from users table
      const { data: user, error: uErr } = await this.client
        .from('users')
        .select('*')
        .eq('auth_id', authId)
        .maybeSingle();

      if (uErr) console.warn('[API] getUserFullHistory profile error:', uErr);

      // 2. Fetch user's spills
      let userSpills = [];
      try {
        const { data: spills, error: sErr } = await this.client
          .from('spills')
          .select('*')
          .eq('user_id', authId)
          .order('created_at', { ascending: false });

        if (!sErr && spills) userSpills = spills;
      } catch (e) {
        console.warn('[API] getUserFullHistory spills query error:', e);
      }

      // 3. Fetch user's comments
      let userComments = [];
      try {
        const { data: comments, error: cErr } = await this.client
          .from('comments')
          .select('*')
          .eq('auth_id', authId)
          .order('created_at', { ascending: false });

        if (!cErr && comments) userComments = comments;
      } catch (e) {
        console.warn('[API] getUserFullHistory comments query error:', e);
      }

      // 4. Calculate ML feature vectors (category affinity, engagement, sentiment)
      const categoryCounts = {};
      let totalReactionsReceived = 0;

      userSpills.forEach(s => {
        const cat = s.category || 'general';
        categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
        if (s.reactions && typeof s.reactions === 'object') {
          Object.values(s.reactions).forEach(cnt => {
            totalReactionsReceived += (Number(cnt) || 0);
          });
        }
      });

      const totalPosts = userSpills.length;
      const categoryAffinities = {};
      Object.keys(categoryCounts).forEach(cat => {
        categoryAffinities[cat] = totalPosts > 0
          ? Number((categoryCounts[cat] / totalPosts).toFixed(2))
          : 0;
      });

      return {
        user: user || {},
        spills: userSpills,
        comments: userComments,
        mlFeatures: {
          user_id: authId,
          username: user?.username || 'unknown',
          college: user?.college_name || 'unknown',
          department: user?.department || 'unknown',
          total_spills: totalPosts,
          total_comments: userComments.length,
          reactions_received: totalReactionsReceived,
          tea_points: user?.tea_points || 0,
          category_affinity: categoryAffinities,
          favorite_categories: Object.entries(categoryCounts).sort((a,b) => b[1] - a[1]).map(e => e[0])
        }
      };
    } catch (err) {
      console.error('[API] getUserFullHistory exception:', err);
      return null;
    }
  },

  async banUser(userAuthId) {
    return this.setUserVerificationStatus(userAuthId, 'banned');
  }
};

// Initialize immediately
API.init();
