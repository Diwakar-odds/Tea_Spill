/* ═══════════════════════════════════════════════════
   TEA SPILL ☕ — Main Application Router
   SPA navigation, page switching, onboarding,
   delegated events.
   ═══════════════════════════════════════════════════ */

'use strict';

const ONBOARDING_EMOJIS = [
  '👻','🐱','🦊','🐺','🦅','🐍','🦉','🔮',
  '⚡','🌙','🎭','🕶️','🥷','🐉','🦁','🐯',
  '🦋','🌸','🎧','🎮','🧊','💎','🪐','🫧'
];

export const App = {
  currentPage: 'feed',
  previousPage: 'feed',
  history: [],
  verificationStatus: 'unverified',
  _liveSyncTimer: null,
  unreadNotificationCount: 0,

  updateUnreadBadge(count) {
    this.unreadNotificationCount = count;
    const topBadge = document.getElementById('topbar-unread-badge');
    const sideBadge = document.getElementById('sidebar-unread-badge');
    if (count > 0) {
      if (topBadge) topBadge.classList.remove('hidden');
      if (sideBadge) sideBadge.classList.remove('hidden');
    } else {
      if (topBadge) topBadge.classList.add('hidden');
      if (sideBadge) sideBadge.classList.add('hidden');
    }
  },


  /* ─── Onboarding state ─── */
  _onboardingAlias: null,
  _onboardingEmoji: null,

  async init() {

    // Initialize IndexedDB storage and migrate old data
    await Storage.initDB();

    // Load full college database first
    await Storage.loadCollegesJSON();

    // Splash screen → then decide: onboarding or straight to app
    // Reduced from 1800ms to 600ms — the splash is purely decorative.
    setTimeout(async () => {
      try {
        const splash = document.getElementById('splash-screen');
        if (splash) splash.classList.add('hidden');

        // 10s timeout — Capacitor WebViews on cold-start can be very slow
        const withTimeout = (promise, ms = 10000) => Promise.race([
          promise,
          new Promise((_, reject) => setTimeout(() => reject(new Error('NETWORK_TIMEOUT')), ms))
        ]);

        let session = await withTimeout(API.getUserSession());

        // Validate the session is actually alive — WebView cookies can keep
        // a stale session token that getSession() trusts but the server rejects.
        if (session && API.client) {
          try {
            const { data, error } = await withTimeout(API.client.auth.getUser());
            if (error || !data || !data.user) {
              const isNetworkError = error && (error.status === 0 || (error.message && error.message.toLowerCase().includes('fetch')));
              if (isNetworkError) {
                console.warn('[App] Network error during session validation, keeping session alive.');
              } else {
                console.warn('[App] Session token is stale / revoked. Forcing re-login.');
                session = null;
                API.setSession(null);
                // Clear the dead keys so they don't resurrect on next reload
                const keysToRemove = [];
                for (let i = 0; i < localStorage.length; i++) {
                  const key = localStorage.key(i);
                  if (key && (key.startsWith('sb-') || key.startsWith('teaspill_'))) {
                    keysToRemove.push(key);
                  }
                }
                keysToRemove.forEach(k => localStorage.removeItem(k));
              }
            }
          } catch (validationErr) {
            console.warn('[App] Session validation failed:', validationErr);
            // If it's a network error (failed to fetch), keep the session alive!
            // Only nuke the session if it's an explicit Auth error (401, 403, etc.)
            const isNetworkError = validationErr.message && validationErr.message.toLowerCase().includes('fetch');
            if (!isNetworkError) {
              session = null;
              API.setSession(null);
            }
          }
        }

        if (!session) {
          const localProfile = await Storage.getUser(); if (!API.isLive && localProfile.id) {
            console.warn('[App] Offline mode active with cached local profile.');
            const cachedVerif = localStorage.getItem('teaspill_verification') || 'unverified';
            if (cachedVerif === 'verified' && typeof Utils !== 'undefined' && Utils.toast) {
              Utils.toast('Offline mode. Using cached data.', 'warning');
            }
            this._enterApp(cachedVerif);
            return;
          }

          // User isn't logged in — show login screen
          const loginReady = await API.showLoginScreen();
          if (!loginReady) {
            // Sign-in could not even render (missing config, no Supabase connection).
            // Show a blocking login-required screen instead of entering the app.
            console.warn('[App] Login screen unavailable. Showing login-required screen.');
            this._showLoginRequiredScreen();
          }
          // Do NOT enter the app — stay on the login/login-required screen.
          return;
        }
        this.session = session;
        if (window.API && typeof API.setSession === 'function') {
          API.setSession(session);
        }

        // Cross-Platform Sync: Clone Cloud Profile to Local Device Memory
        if (session.user && session.user.user_metadata && session.user.user_metadata.tea_profile) {
          const mergedProfile = {
            ...(await Storage.getUser()),
            ...session.user.user_metadata.tea_profile
          };
          Storage.saveUser(mergedProfile, true);
        }

        // Ensure a canonical DB profile exists and align local alias/profile fields.
        const dbProfile = await withTimeout(API.getOrCreateUserProfile(session.user.id));
        if (dbProfile) {
          const mergedLocal = { ...(await Storage.getUser()) };
          if (dbProfile.username) mergedLocal.alias = dbProfile.username;
          if (dbProfile.college_name) mergedLocal.collegeName = dbProfile.college_name;
          if (dbProfile.department) mergedLocal.department = dbProfile.department;
          if (dbProfile.preferences && typeof dbProfile.preferences === 'object') {
            Object.assign(mergedLocal, dbProfile.preferences);
          }
          Storage.saveUser(mergedLocal, true);
        }

        // Connect to Realtime Notifications
        console.log('[App] Reached Realtime Notifications setup block.');
        if (window.API && API.subscribeToLiveNotifications) {
          console.log('[App] Calling API.subscribeToLiveNotifications');
          API.subscribeToLiveNotifications(session.user.id, (notification) => {
            if (typeof Utils !== 'undefined') {
              if (Utils.toast) Utils.toast(`🔔 ${notification.title}: ${notification.body}`, 'success');
              if (Utils.playNotificationSound) Utils.playNotificationSound();
            }
            App.updateUnreadBadge(App.unreadNotificationCount + 1);

            if (document.visibilityState === 'hidden' && 'Notification' in window && Notification.permission === 'granted') {

              new Notification(notification.title || 'Tea Spill', {
                body: notification.body || 'You have a new notification.',
                icon: '/branding/icon-192x192.png'
              });
            }
          });
        }
        
        // Register Native Push Notifications if returning to a wrapped Mobile App
        this._setupCapacitorPush();
        this._setupWebPush();

        if (window.API && API.getUnreadNotificationCount) {
          const count = await API.getUnreadNotificationCount();
          this.updateUnreadBadge(count);
        }

        // Start sync in background so first screen cannot be blocked by network stalls.
        this._syncSpillsFromCloudWithTimeout();

        const verif = await withTimeout(API.checkVerificationStatus(session.user.id));
        this.isAdmin = !!(verif && verif.isAdmin);

        if (this.isAdmin) {
          const adminNav = document.getElementById('admin-nav-item');
          if (adminNav) adminNav.style.display = 'block';
        }

        if (verif && verif.status === 'banned') {
          document.body.innerHTML = `
            <div style="height:100vh; display:flex; flex-direction:column; align-items:center; justify-content:center; background:#000; color:#ff4444; text-align:center; padding:20px;">
              <div style="font-size:4rem; margin-bottom:20px;">🚫</div>
              <h1 style="font-size:2rem; margin-bottom:10px;">ACCESS DENIED</h1>
              <p style="color:#aaa; font-size:1.1rem; max-width:400px; line-height:1.5;">Your account has been permanently suspended for violating community guidelines.</p>
            </div>
          `;
          return;
        }

        if (verif && verif.status === 'unverified') {
          this._showOnboarding();
        } else {
          // Only grant 'verified' if the DB explicitly says so.
          const confirmedStatus = (verif && verif.status) ? verif.status : 'pending';
          localStorage.setItem('teaspill_verification', confirmedStatus);

          if (confirmedStatus === 'verified' && typeof Utils !== 'undefined' && Utils.toast) {
            Utils.toast('Welcome back! Automatically signed in.', 'success');
          }
          this._enterApp(confirmedStatus);
        }
      } catch (error) {
        console.error('[App] Bootstrap error:', error);
        
        // Fallback to offline mode if we have a cached local profile OR cached verification
        const cachedVerif = localStorage.getItem('teaspill_verification');
        const hasOnboarded = localStorage.getItem('ts_onboarded') === '1';
        const hasLocalUser = (await Storage.getUser()).id;
        
        if (hasLocalUser || cachedVerif) {
          // If the user has never completed onboarding, show it now instead of
          // dropping them into the app with an incomplete profile.
          if (!hasOnboarded && (!cachedVerif || cachedVerif === 'unverified')) {
            console.warn('[App] User has not onboarded yet. Showing onboarding.');
            this._showOnboarding();
            return;
          }

          console.warn('[App] Offline mode active. hasLocalUser:', !!hasLocalUser, 'cachedVerif:', cachedVerif);
          const status = cachedVerif || 'unverified';
          if (typeof Utils !== 'undefined' && Utils.toast) {
            Utils.toast('Offline mode. Using cached data.', 'warning');
          }
          this._enterApp(status);
        } else {
          this._showLoginRequiredScreen();
        }
      }
    }, 600);
  },

  /* ═══════════════════════════════════════════
     PUSH NOTIFICATIONS (CAPACITOR)
     ═══════════════════════════════════════════ */

  async _setupCapacitorPush() {
    try {
      const cap = window.Capacitor;
      if (!cap || !cap.isNativePlatform() || cap.getPlatform() === 'web') return;

      // Make sure the PushNotifications plugin is loaded
      const { PushNotifications } = cap.Plugins;
      if (!PushNotifications) return;

      // Ask user for permission
      let permStatus = await PushNotifications.checkPermissions();
      if (permStatus.receive === 'prompt') {
        permStatus = await PushNotifications.requestPermissions();
      }

      if (permStatus.receive !== 'granted') {
        console.warn('User denied push notification permissions');
        return;
      }

      // Register device for Push Notification Token
      await PushNotifications.register();

      // Listen for registration success
      PushNotifications.addListener('registration', async (token) => {
        console.log('[Push] Registration Token:', token.value);
        if (window.API && API.registerPushToken) {
          await API.registerPushToken(token.value);
        }
      });

      // Listen for registration errors
      PushNotifications.addListener('registrationError', (error) => {
        console.error('[Push] Registration error:', error.error);
      });

      // Listen for a push notification received while app is open
      PushNotifications.addListener('pushNotificationReceived', (notification) => {
        console.log('[Push] Received push in foreground:', notification);
        if (typeof Utils !== 'undefined' && Utils.toast) {
          // Realtime via Websocket usually also fires, but this is guaranteed fallback for FCM.
          // Utils.toast(`🔔 ${notification.title}: ${notification.body}`, 'success');
        }
      });

      // Listen for push notification tapped/clicked
      PushNotifications.addListener('pushNotificationActionPerformed', (notification) => {
        console.log('[Push] Notification action performed:', notification.actionId, notification.inputValue);
        // Add navigation logic if `notification.notification.data.action_url` exists.
      });

    } catch (e) {
      console.warn('[App] Push notifications setup aborted (not native or feature missing):', e);
    }
  },

  async _setupWebPush() {
    // Only run if not native
    const cap = window.Capacitor;
    if (cap && cap.isNativePlatform() && cap.getPlatform() !== 'web') return;

    if (!('Notification' in window) || !('serviceWorker' in navigator)) {
      console.log('Web Push not supported in this browser.');
      return;
    }

    try {
      const reg = await navigator.serviceWorker.register('/sw.js');
      console.log('[Web Push] Service Worker registered:', reg);

      if (Notification.permission === 'default') {
        const perm = await Notification.requestPermission();
        console.log('[Web Push] Permission:', perm);
      }
    } catch (e) {
      console.error('[Web Push] Setup failed:', e);
    }
  },

  /* ═══════════════════════════════════════════
     ONBOARDING
     ═══════════════════════════════════════════ */

  _showOnboarding() {
    const screen = document.getElementById('onboarding-screen');
    if (!screen) { this._enterApp('unverified'); return; }

    // Hide the main app chrome while onboarding
    document.getElementById('sidebar').style.display = 'none';
    document.getElementById('main-content').style.display = 'none';
    document.getElementById('bottom-nav').style.display = 'none';

    // Show the screen
    screen.classList.remove('hidden');
    screen.classList.add('visible');

    // Bind events
    this._bindOnboarding();
  },

  _bindOnboarding() {
    const nameInput = document.getElementById('onboarding-realname');
    const collegeInput = document.getElementById('onboarding-college');
    const deptInput = document.getElementById('onboarding-department');
    const sectionInput = document.getElementById('onboarding-section');
    const dobInput = document.getElementById('onboarding-dob');
    const fileInput = document.getElementById('onboarding-id-file');
    const enterBtn = document.getElementById('onboarding-submit-verification');
    const dobError = document.getElementById('dob-error');
    const errorBanner = document.getElementById('onboarding-error-banner');

    // Populate college autocomplete suggestions from colleges.json
    const datalist = document.getElementById('colleges-datalist');
    if (datalist && datalist.children.length === 0) {
      try {
        const colleges = (typeof Storage !== 'undefined' && Storage.getColleges) ? Storage.getColleges() : [];
        const frag = document.createDocumentFragment();
        colleges.forEach(c => {
          if (c && c.name) {
            const opt = document.createElement('option');
            opt.value = c.name;
            frag.appendChild(opt);
          }
        });
        datalist.appendChild(frag);
      } catch (err) {
        console.warn('[Onboarding] Failed to load colleges datalist:', err);
      }
    }

    const validateInputs = () => {
      const realName = (nameInput.value || '').trim();
      const college = (collegeInput.value || '').trim();
      const dept = (deptInput.value || '').trim();
      const section = (sectionInput.value || '').trim();
      const dobVal = dobInput.value;
      const file = fileInput.files && fileInput.files[0];

      // 1. Real Name: Letters, spaces, dots, apostrophes; min 3, max 50; no numbers/symbols
      if (!realName) {
        return { valid: false, message: 'Real Name is required.' };
      }
      if (!/^[a-zA-Z\s.']{3,50}$/.test(realName)) {
        return { valid: false, message: 'Real Name must be 3-50 letters without numbers or special symbols.' };
      }

      // 2. College Name: Min 3 characters, must contain at least 2 letters
      if (!college) {
        return { valid: false, message: 'College Name is required.' };
      }
      if (college.length < 3 || !/[a-zA-Z]{2,}/.test(college)) {
        return { valid: false, message: 'Please enter a valid College / University Name (min 3 characters).' };
      }

      // 3. Department: Min 2 characters
      if (!dept) {
        return { valid: false, message: 'Department is required.' };
      }
      if (dept.length < 2) {
        return { valid: false, message: 'Please enter your Department / Branch (e.g. CSE, ECE).' };
      }

      // 4. Section / Year: Min 1 character
      if (!section) {
        return { valid: false, message: 'Section / Year is required (e.g. 2nd Year, Batch 2024).' };
      }

      // 5. DOB: Age between 13 and 50
      if (!dobVal) {
        return { valid: false, message: 'Date of Birth is required.' };
      }
      const dob = new Date(dobVal);
      if (Number.isNaN(dob.getTime())) {
        return { valid: false, message: 'Please select a valid Date of Birth.' };
      }
      const diffMs = Date.now() - dob.getTime();
      const age = Math.abs(new Date(diffMs).getUTCFullYear() - 1970);
      if (age < 13 || age > 50) {
        return { valid: false, message: 'You must be between 13 and 50 years old to use Tea Spill.' };
      }

      // 6. ID File: Selected, image/*, <= 10MB
      if (!file) {
        return { valid: false, message: 'Please upload your College / School ID card photo.' };
      }
      if (!file.type || !file.type.startsWith('image/')) {
        return { valid: false, message: 'Uploaded ID must be an image file (PNG, JPG, WEBP).' };
      }
      if (file.size > 10 * 1024 * 1024) {
        return { valid: false, message: 'ID card file size must be less than 10MB.' };
      }

      return { valid: true, message: '' };
    };

    const checkValidity = () => {
      const res = validateInputs();
      enterBtn.disabled = !res.valid;
      if (res.valid) {
        if (errorBanner) {
          errorBanner.style.display = 'none';
          errorBanner.textContent = '';
        }
        if (dobError) dobError.style.display = 'none';
      }
    };

    nameInput.addEventListener('input', checkValidity);
    collegeInput.addEventListener('input', checkValidity);
    deptInput.addEventListener('input', checkValidity);
    sectionInput.addEventListener('input', checkValidity);
    dobInput.addEventListener('change', checkValidity);
    fileInput.addEventListener('change', checkValidity);

    enterBtn.addEventListener('click', () => {
      const res = validateInputs();
      if (!res.valid) {
        if (errorBanner) {
          errorBanner.textContent = '⚠️ ' + res.message;
          errorBanner.style.display = 'block';
        }
        enterBtn.disabled = true;
        return;
      }
      this._completeOnboarding(validateInputs);
    });
  },

  async _completeOnboarding(validateInputsFn) {
    const nameInput = document.getElementById('onboarding-realname');
    const collegeInput = document.getElementById('onboarding-college');
    const deptInput = document.getElementById('onboarding-department');
    const sectionInput = document.getElementById('onboarding-section');
    const dobInput = document.getElementById('onboarding-dob');
    const fileInput = document.getElementById('onboarding-id-file');
    const enterBtn = document.getElementById('onboarding-submit-verification');
    const errorBanner = document.getElementById('onboarding-error-banner');

    if (typeof validateInputsFn === 'function') {
      const res = validateInputsFn();
      if (!res.valid) {
        if (errorBanner) {
          errorBanner.textContent = '⚠️ ' + res.message;
          errorBanner.style.display = 'block';
        }
        enterBtn.disabled = true;
        return;
      }
    }

    if (errorBanner) {
      errorBanner.style.display = 'none';
      errorBanner.textContent = '';
    }

    const file = fileInput.files[0];
    enterBtn.innerHTML = 'Uploading ID... ☕';
    enterBtn.disabled = true;

    // Upload ID
    const fileUrl = await API.uploadCollegeId(file);
    if (!fileUrl) {
      if (errorBanner) {
        errorBanner.textContent = '❌ Failed to upload ID. Please verify the image file and network connection, then try again.';
        errorBanner.style.display = 'block';
      } else {
        alert('Failed to upload ID. Please try again.');
      }
      enterBtn.innerHTML = 'Submit for Verification →';
      enterBtn.disabled = false;
      return;
    }

    enterBtn.innerHTML = 'Verifying... ✨';
    
    // Submit All Details
    const result = await API.submitVerificationDetails(
      this.session.user.id,
      dobInput.value,
      fileUrl,
      nameInput.value.trim(),
      collegeInput.value.trim(),
      deptInput.value.trim(),
      sectionInput.value.trim()
    );

    const isSuccess = result && (result.ok === true || typeof result === 'string');
    if (!isSuccess) {
      const errorMsg = (result && result.error) ? result.error : 'Failed to submit verification details. Please try again.';
      if (errorBanner) {
        errorBanner.textContent = '❌ ' + errorMsg;
        errorBanner.style.display = 'block';
      } else {
        alert(errorMsg);
      }
      enterBtn.innerHTML = 'Submit for Verification →';
      enterBtn.disabled = false;
      return;
    }

    const assignedStatus = (result && result.status) ? result.status : (typeof result === 'string' ? result : 'pending');

    // Cross-Device Sync Fix: Force push the freshly generated local alias to the Cloud!
    const localProfile = await Storage.getUser();
    localProfile.collegeName = collegeInput.value.trim();
    localProfile.department = deptInput.value.trim();
    Storage.saveUser(localProfile);

    localStorage.setItem('ts_onboarded', '1');

    // Hide onboarding with animation
    const screen = document.getElementById('onboarding-screen');
    screen.classList.remove('visible');
    screen.classList.add('hidden');

    // Show the app
    setTimeout(() => {
      this._enterApp(assignedStatus);
    }, 500);
  },

  /* ═══════════════════════════════════════════
     ENTER APP (post-onboarding)
     ═══════════════════════════════════════════ */

  async _enterApp(status = 'pending') {
    this.verificationStatus = status;

    // Restore app chrome visibility
    document.getElementById('sidebar').style.display = '';
    document.getElementById('main-content').style.display = '';
    document.getElementById('bottom-nav').style.display = '';

    // Initialize user — use profile alias from DB/session, never hardcode.
    const user = await Storage.getUser();
    if (!user.alias) {
      user.aliasEmoji = '👤';
    }
    Storage.saveUser(user, true);

    // Initialize spill module
    try {
      Spill.init();
    } catch (error) {
      console.error('[App] Spill init failed:', error);
    }
    this._updateSidebarProfile();
    this._bindNavigation();

    // Apply read-only mode for pending users
    if (this.isReadOnly()) {
      const spillBtns = document.querySelectorAll('[data-action="new-spill"]');
      spillBtns.forEach(btn => {
        btn.style.opacity = '0.5';
        // Intercept clicks to block modal and show alert
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          Utils.toast('Your account is pending verification. You can read, but you cannot post yet!', 'error');
        }, { capture: true });
      });
    }

    // Default page or deep link
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const deepLinkSpill = urlParams.get('spill');
      if (deepLinkSpill) {
        this.navigate('reader', deepLinkSpill);
      } else {
        this.navigate('feed');
      }
    } catch (error) {
      console.error('[App] Feed navigation failed:', error);
      this._renderEmergencyFeed();
    }

    // Sync in background; re-render feed once fresh data arrives.
    this._syncSpillsFromCloudWithTimeout().then((didSync) => {
      if (!didSync) return;
      if (this.currentPage === 'feed' && typeof Feed !== 'undefined' && Feed.render) {
        Feed.render();
      }
    });

    // Keep community feed fresh across devices while app is open.
    this._startLiveSyncLoop();
  },

  async _syncSpillsFromCloudWithTimeout(timeoutMs = 4000) {
    if (!window.Storage || typeof Storage.syncSpillsFromCloud !== 'function') return false;

    let timeoutId = null;
    const timeoutPromise = new Promise((resolve) => {
      timeoutId = setTimeout(() => resolve(false), timeoutMs);
    });

    const syncPromise = (async () => {
      try {
        await Storage.syncSpillsFromCloud();
        return true;
      } catch (error) {
        console.warn('[App] Cloud sync failed:', error);
        return false;
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
      }
    })();

    return Promise.race([syncPromise, timeoutPromise]);
  },

  _renderEmergencyFeed() {
    const feedPage = document.getElementById('page-feed');
    if (!feedPage) return;

    feedPage.innerHTML = `
      <div class="empty-state" style="margin-top:20px;">
        <div class="empty-state-icon">☕</div>
        <div class="empty-state-title">Feed is starting</div>
        <div class="empty-state-text">Please reopen the app if content does not appear in a few seconds.</div>
      </div>
    `;
    this._showPage('feed');
    this._setActiveNav('feed');
  },

  /**
   * Show a blocking "login required" screen when login screen can't render.
   * This prevents the app from entering with stale local data.
   */
  _showLoginRequiredScreen() {
    const loginScreen = document.getElementById('login-screen');
    document.getElementById('sidebar').style.display = 'none';
    document.getElementById('main-content').style.display = 'none';
    document.getElementById('bottom-nav').style.display = 'none';

    if (loginScreen) {
      loginScreen.classList.remove('hidden');
      loginScreen.classList.add('visible');
      loginScreen.innerHTML = `
        <div class="onboarding-card" style="text-align:center; padding: 40px 30px;">
          <div style="font-size:3rem;margin-bottom:12px">☕</div>
          <h1 style="font-size:1.4rem;font-weight:900;margin-bottom:10px;background:var(--gradient-primary);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">Sign In Required</h1>
          <p style="color:var(--text-tertiary);font-size:0.9rem;margin-bottom:24px;">Unable to connect to the sign-in service. Please check your internet connection and try again.</p>
          <button id="retry-login-btn" class="btn btn-primary btn-glow" style="padding: 12px 18px; width: 100%; border-radius: 20px; font-weight: 700; margin-bottom: 12px;">
            🔄 Retry
          </button>
          <button id="clear-and-retry-btn" class="btn btn-ghost" style="padding: 10px 18px; width: 100%; font-size: 0.85rem; color: var(--text-tertiary);">
            🗑️ Clear local data & retry
          </button>
        </div>
      `;

      document.getElementById('retry-login-btn')?.addEventListener('click', () => {
        // Re-run init instead of reloading — on Capacitor, reload may navigate
        // back to index.html (the landing page) instead of app.html.
        this.init();
      });
      document.getElementById('clear-and-retry-btn')?.addEventListener('click', () => {
        localStorage.clear();
        sessionStorage.clear();
        // Same: re-init rather than reload.
        this.init();
      });
    }
  },



  /* ═══════════════════════════════════════════
     NAVIGATION
     ═══════════════════════════════════════════ */

  isReadOnly() {
    return this.verificationStatus !== 'verified';
  },

  requireVerified(actionLabel = 'do that') {
    if (!this.isReadOnly()) return true;
    if (typeof Utils !== 'undefined' && Utils.toast) {
      Utils.toast(`Your account is pending verification. You cannot ${actionLabel} yet.`, 'error');
    }
    return false;
  },

  /**
   * Navigate to a page with optional data payload.
   * @param {string} page
   * @param {*} [data]
   */
  navigate(page, data, options = {}) {
    const shouldPushHistory =
      !options.skipHistory && this.currentPage && (page !== this.currentPage || data != null);

    if (shouldPushHistory) {
      this.history.push({ page: this.currentPage, data: null });
    }

    this.previousPage = this.currentPage;
    this.currentPage = page;

    this._showPage(page);
    this._setActiveNav(page);

    // Close sidebar on mobile
    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.remove('open');

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    setTimeout(() => {
      switch (page) {
        case 'feed':       Feed.render();             break;
        case 'explore':    Explore.render(data);       break;
        case 'colleges':   College.render();           break;
        case 'college-detail':
          College.renderDetail(data);
          break; // renderDetail manages page activation
        case 'pages':      Pages.renderPages();        break;
        case 'groups':     Pages.renderGroups();        break;
        case 'channels':   Pages.renderChannels();      break;
        case 'notifications': Notifications.render(); break;
        case 'chat-inbox': Chat.renderInbox();         break;
        case 'chat-thread':Chat.renderThread(data);    break;
        case 'profile':    Profile.render(data);       break;
        case 'reader':     Reader.render(data);        break;
        case 'admin':      if(this.isAdmin) Admin.render(); break;
        default:
          Feed.render();
      }
    }, 10);
  },

  /** Go back to the previous page. */
  goBack() {
    let prev = this.history.pop();
    while (prev && prev.page === this.currentPage && this.history.length > 0) {
      prev = this.history.pop();
    }

    if (prev) {
      this.navigate(prev.page, prev.data, { skipHistory: true });
    } else {
      this.navigate('feed', null, { skipHistory: true });
    }
  },

  /** Show a page container by ID. */
  _showPage(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const target = document.getElementById('page-' + page);
    if (target) target.classList.add('active');
  },

  /** Highlight the active nav link. */
  _setActiveNav(page) {
    // Sidebar links
    document.querySelectorAll('.sidebar-nav .nav-link').forEach(l => l.classList.remove('active'));
    const sidebarLink = document.getElementById('nav-' + page);
    if (sidebarLink) sidebarLink.classList.add('active');

    // Bottom nav
    document.querySelectorAll('.bnav-link').forEach(l => l.classList.remove('active'));
    const bnav = document.getElementById('bnav-' + page);
    if (bnav) bnav.classList.add('active');

    // Profile
    const profileLink = document.querySelector('.profile-link');
    if (profileLink) profileLink.classList.toggle('active', page === 'profile');
  },

  /** Update the sidebar profile card with current user data. */
  async _updateSidebarProfile() {
    const user = await Storage.getUser();
    const avatarEl = document.getElementById('sidebar-avatar');
    const nameEl = document.getElementById('sidebar-username');
    const pointsEl = document.getElementById('sidebar-points');
    if (avatarEl) avatarEl.textContent = user.aliasEmoji || '👤';
    if (nameEl) nameEl.textContent = user.alias || 'Anonymous';
    if (pointsEl) pointsEl.textContent = (user.teaPoints || 0) + ' 🍵';
  },

  /** Bind global navigation events using event delegation. */
  _bindNavigation() {
    // Delegated click handler
    document.addEventListener('click', (e) => {
      // [data-navigate] links
      const navEl = e.target.closest('[data-navigate]');
      if (navEl) {
        e.preventDefault();
        this.navigate(navEl.dataset.navigate);
        return;
      }

      // [data-action="new-spill"] buttons
      const spillAction = e.target.closest('[data-action="new-spill"]');
      if (spillAction) {
        e.preventDefault();
        if (!this.requireVerified('create a new spill')) return;
        Spill.open();
        return;
      }

      // spill card click
      const spillCard = e.target.closest('.spill-card');
      if (spillCard && !e.target.closest('button, .reaction-picker, .post-more-menu, a')) {
        e.preventDefault();
        this.navigate('reader', spillCard.dataset.spillId);
        return;
      }

      // college card click
      const collegeCard = e.target.closest('.college-card, .leaderboard-item[data-college]');
      if (collegeCard && collegeCard.dataset.college) {
        if (typeof College !== 'undefined') College.renderDetail(collegeCard.dataset.college);
        return;
      }

      // community cards
      const pageCard = e.target.closest('.community-card[data-page-id]');
      if (pageCard && !e.target.closest('button')) {
        if (typeof Pages !== 'undefined') Pages.renderPageDetail(pageCard.dataset.pageId);
        return;
      }
      const groupCard = e.target.closest('.community-card[data-group-id]');
      if (groupCard && !e.target.closest('button')) {
        if (typeof Pages !== 'undefined') Pages.renderGroupDetail(groupCard.dataset.groupId);
        return;
      }
      const channelCard = e.target.closest('.community-card[data-channel-id]');
      if (channelCard && !e.target.closest('button')) {
        if (typeof Pages !== 'undefined') Pages.renderChannelDetail(channelCard.dataset.channelId);
        return;
      }
    });

    // Delegated dblclick for spills
    document.addEventListener('dblclick', (e) => {
      const spillCard = e.target.closest('.spill-card');
      if (spillCard && !e.target.closest('button, .post-action-row, .reaction-picker, .post-more-menu, a')) {
        if (typeof Feed !== 'undefined') {
          Feed.selectReaction(e, spillCard.dataset.spillId, 'sip');
        }
      }
    });

    // Mobile menu toggle
    const menuBtn = document.getElementById('btn-menu');
    if (menuBtn) {
      menuBtn.addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('open');
      });
    }

    // Close sidebar on outside click
    document.addEventListener('click', (e) => {
      const sidebar = document.getElementById('sidebar');
      const menuBtn = document.getElementById('btn-menu');
      if (sidebar && menuBtn &&
          sidebar.classList.contains('open') &&
          !sidebar.contains(e.target) &&
          !menuBtn.contains(e.target)) {
        sidebar.classList.remove('open');
      }
    });

    // Escape → close modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        Spill.close();
        const reportModal = document.getElementById('report-modal');
        if (reportModal) reportModal.classList.add('hidden');
        const shareModal = document.getElementById('share-modal');
        if (shareModal) shareModal.classList.add('hidden');
      }
    });

    // Swipe Gesture Navigation
    let swipeStartX = 0;
    let swipeStartY = 0;
    document.addEventListener('touchstart', (e) => {
      swipeStartX = e.touches[0].clientX;
      swipeStartY = e.touches[0].clientY;
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
      if (swipeStartX > 30) return; // Only allow swipe from the left edge

      const swipeEndX = e.changedTouches[0].clientX;
      const swipeEndY = e.changedTouches[0].clientY;
      const dx = swipeEndX - swipeStartX;
      const dy = swipeEndY - swipeStartY;

      // Check if the swipe was predominantly horizontal and long enough
      if (dx > 80 && Math.abs(dy) < 40) {
        // If modals are open, close them first
        const modals = ['spill-modal', 'report-modal', 'share-modal'];
        let closedModal = false;
        modals.forEach(id => {
          const m = document.getElementById(id);
          if (m && !m.classList.contains('hidden')) {
            if (id === 'spill-modal') Spill.close();
            else m.classList.add('hidden');
            closedModal = true;
          }
        });
        
        // If no modal was closed and we have history, go back
        if (!closedModal) {
          this.goBack();
        }
      }
    });

    // Native Hardware Back Button (Capacitor)
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
      window.Capacitor.Plugins.App.addListener('backButton', () => {
        // 1) Close modals first
        const spillModal = document.getElementById('spill-composer');
        if (spillModal && !spillModal.classList.contains('hidden')) {
          Spill.close();
          return;
        }
        const reportModal = document.getElementById('report-modal');
        if (reportModal && !reportModal.classList.contains('hidden')) {
          reportModal.classList.add('hidden');
          return;
        }
        const shareModal = document.getElementById('share-modal');
        if (shareModal && !shareModal.classList.contains('hidden')) {
          shareModal.classList.add('hidden');
          return;
        }

        // 2) Handle Navigation history
        if (this.history && this.history.length > 0) {
          this.goBack();
        } else if (this.currentPage && this.currentPage !== 'feed') {
          this.navigate('feed', null, { skipHistory: true });
        } else {
          // 3) Exit app if at root feed
          window.Capacitor.Plugins.App.exitApp();
        }
      });
    }
  },

  _startLiveSyncLoop() {
    if (this._liveSyncTimer || !window.API || !API.isLive) return;

    const runSync = async () => {
      await Storage.syncSpillsFromCloud();
      if (this.currentPage === 'feed' && typeof Feed !== 'undefined' && Feed.render) {
        Feed.render();
      }
    };

    this._liveSyncTimer = setInterval(runSync, 15000);

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) runSync();
    });
  }
};

/* ─── Boot ─── */
document.addEventListener('DOMContentLoaded', () => App.init());
