/* ═══════════════════════════════════════════════════
   TEA SPILL ☕ — localStorage Persistence Layer
   ═══════════════════════════════════════════════════ */

'use strict';

import { MOCK_SPILLS, MOCK_PAGES, MOCK_GROUPS, MOCK_CHANNELS, DEFAULT_COLLEGES, ALIASES_ADJECTIVES, ALIASES_NOUNS } from './data.js';

export const Storage = {
  PREFIX: 'teaspill_',
  _jsonColleges: [],
  _jsonLoaded: false,

  /**
   * Read a value from localStorage.
   * @param {string} key
   * @returns {*|null}
   */
  get(key) {
    try {
      const raw = localStorage.getItem(this.PREFIX + key);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  },

  /**
   * Write a value to localStorage.
   * @param {string} key
   * @param {*} value
   */
  set(key, value) {
    try {
      localStorage.setItem(this.PREFIX + key, JSON.stringify(value));
    } catch (e) {
      console.warn('[Storage] quota exceeded or unavailable:', e);
    }
  },

  /** Remove a key from localStorage. */
  remove(key) {
    localStorage.removeItem(this.PREFIX + key);
  },

  /* ─── Colleges JSON loader ─── */

  async loadCollegesJSON() {
    if (this._jsonLoaded) return;
    try {
      const resp = await fetch('data/colleges.json');
      const data = await resp.json();
      const ICONS = {
        IIT: '🏛️', NIT: '🎓', IIIT: '💻', IIM: '📊',
        IISER: '🔬', AIIMS: '🏥', Private: '🏫',
        Government: '🎓', 'Private University': '🏫',
        'Deemed University': '🏫', 'State University': '📚',
        'Central University': '📚', 'Central Institute': '🏛️'
      };
      let id = 0;
      this._jsonColleges = [];
      for (const stateObj of data.states) {
        for (const c of stateObj.colleges) {
          this._jsonColleges.push({
            id: 'json_' + (id++),
            name: c.name,
            city: c.city,
            state: stateObj.state,
            icon: ICONS[c.type] || '🏫',
            verified: true
          });
        }
      }
      this._jsonLoaded = true;
    } catch (e) {
      console.warn('[Storage] colleges.json unavailable, using defaults:', e);
    }
  },

  /* ─── User ─── */

  getUser() {
    return this.get('user') || {
      alias: null,
      aliasEmoji: '👤',
      teaPoints: 0,
      spills: 0,
      reactions: 0,
      badges: ['first_visit'],
      joined: new Date().toISOString(),
      college: null,
      department: null,
      savedSpills: [],
      mySpillIds: [],
      myReactions: {},
      followedPages: [],
      joinedGroups: [],
      subscribedChannels: [],
      reportedSpills: [],
      friends: [],
      friendRequestsSent: [],
      friendRequestsReceived: []
    };
  },

  _cloudSyncTimer: null,

  saveUser(user, skipCloudSync = false) { 
    this.set('user', user); 
    
    // Cross-device sync stores only minimal public profile fields.
    // Debounced to prevent Supabase rate-limiting on rapid state changes.
    if (!skipCloudSync && window.API && API.client) {
      clearTimeout(this._cloudSyncTimer);
      this._cloudSyncTimer = setTimeout(() => {
        const u = this.getUser(); // Read fresh to batch all recent changes

        const safeProfile = {
          alias: u.alias,
          aliasEmoji: u.aliasEmoji,
          teaPoints: u.teaPoints || 0,
          spills: u.spills || 0,
          reactions: u.reactions || 0,
          joined: u.joined || new Date().toISOString(),
          collegeName: u.collegeName || null,
          department: u.department || null
        };

        API.client.auth.updateUser({ 
          data: { tea_profile: safeProfile } 
        }).catch(err => console.warn('[Cloud Sync] Meta backup failed:', err));

        const preferences = {
          savedSpills: u.savedSpills || [],
          mySpillIds: u.mySpillIds || [],
          myReactions: u.myReactions || {},
          badges: u.badges || [],
          blockedUsers: u.blockedUsers || [],
          followedPages: u.followedPages || [],
          joinedGroups: u.joinedGroups || [],
          subscribedChannels: u.subscribedChannels || [],
          reportedSpills: u.reportedSpills || []
        };
        
        API.syncUserPreferences(preferences);
      }, 1500); // 1.5s debounce — batches rapid saves
    }
  },

  getAllUsers() {
    let users = this.get('users') || [];
    if (users.length === 0) {
      // Initialize mock users for testing
      for (let i = 0; i < 8; i++) {
        const adj = ALIASES_ADJECTIVES[i % ALIASES_ADJECTIVES.length];
        const noun = ALIASES_NOUNS[i % ALIASES_NOUNS.length];
        users.push({
          id: 'u_' + i,
          alias: `${adj} ${noun}`,
          aliasEmoji: '👻',
          teaPoints: Math.floor(Math.random() * 500),
          friends: [],
          friendRequestsReceived: [],
          friendRequestsSent: [],
          collegeName: 'IIT Delhi'
        });
      }
      this.set('users', users);
    }
    
    // Ensure current user is in the list
    const currentUser = this.getUser();
    if (currentUser.id && !users.find(u => u.id === currentUser.id)) {
      users.push(currentUser);
      this.set('users', users);
    }
    return users;
  },

  getUserById(id) {
    if (this.getUser().id === id) return this.getUser();
    return this.getAllUsers().find(u => u.id === id);
  },

  saveUserById(userObj) {
    if (this.getUser().id === userObj.id) {
      this.saveUser(userObj);
      return;
    }
    const users = this.getAllUsers();
    const idx = users.findIndex(u => u.id === userObj.id);
    if (idx !== -1) {
      users[idx] = userObj;
    } else {
      // User not in array yet — push them (important for friend profiles fetched from cloud)
      users.push(userObj);
    }
    this.set('users', users);
  },

  async sendFriendRequest(fromId, toId) {
    if (window.API && API.isLive) {
      const ok = await API.sendFriendRequest(toId);
      if (!ok) {
        Utils.toast('Failed to send request. Try again.', 'error');
        return;
      }
      Utils.toast('Friend request sent! 🤝', 'success');
    }
    const fromUser = this.getUserById(fromId);
    const toUser = this.getUserById(toId);

    if (fromUser) {
      if (!fromUser.friendRequestsSent) fromUser.friendRequestsSent = [];
      if (!fromUser.friendRequestsSent.includes(toId)) {
        fromUser.friendRequestsSent.push(toId);
      }
      this.saveUserById(fromUser);
    }
    if (toUser) {
      if (!toUser.friendRequestsReceived) toUser.friendRequestsReceived = [];
      if (!toUser.friendRequestsReceived.includes(fromId)) {
        toUser.friendRequestsReceived.push(fromId);
        if (!toUser.notifications) toUser.notifications = [];
        toUser.notifications.push({
          id: Utils.uid(),
          type: 'friend_request',
          actorId: fromId,
          actorName: fromUser ? fromUser.alias : 'Someone',
          read: false,
          timeAgo: 'Just now',
          timestamp: Date.now()
        });
      }
      this.saveUserById(toUser);
    }
  },

  async acceptFriendRequest(fromId, toId) {
    if (window.API && API.isLive) {
      const ok = await API.updateFriendshipStatus(fromId, 'accepted');
      if (!ok) {
        Utils.toast('Failed to accept. Try again.', 'error');
        return;
      }
    }
    const fromUser = this.getUserById(fromId);
    const toUser = this.getUserById(toId);

    if (fromUser) {
      fromUser.friendRequestsSent = (fromUser.friendRequestsSent || []).filter(id => id !== toId);
      fromUser.friendRequestsReceived = (fromUser.friendRequestsReceived || []).filter(id => id !== toId);
      if (!fromUser.friends) fromUser.friends = [];
      if (!fromUser.friends.includes(toId)) fromUser.friends.push(toId);
      if (!fromUser.notifications) fromUser.notifications = [];
      fromUser.notifications.push({
        id: Utils.uid(),
        type: 'friend_accept',
        actorId: toId,
        actorName: toUser ? toUser.alias : 'Someone',
        read: false,
        timeAgo: 'Just now',
        timestamp: Date.now()
      });
      this.saveUserById(fromUser);
    }
    if (toUser) {
      toUser.friendRequestsSent = (toUser.friendRequestsSent || []).filter(id => id !== fromId);
      toUser.friendRequestsReceived = (toUser.friendRequestsReceived || []).filter(id => id !== fromId);
      if (!toUser.friends) toUser.friends = [];
      if (!toUser.friends.includes(fromId)) toUser.friends.push(fromId);
      this.saveUserById(toUser);
    }
    Utils.toast('Friend request accepted! 🎉', 'success');
  },

  declineFriendRequest(fromId, toId) {
    if (window.API && API.isLive) {
      API.updateFriendshipStatus(fromId, 'declined');
    }
    const toUser = this.getUserById(toId);
    const fromUser = this.getUserById(fromId);
    if (toUser) {
      toUser.friendRequestsReceived = toUser.friendRequestsReceived.filter(id => id !== fromId);
      this.saveUserById(toUser);
    }
    if (fromUser) {
      fromUser.friendRequestsSent = fromUser.friendRequestsSent.filter(id => id !== toId);
      this.saveUserById(fromUser);
    }
  },

  async removeFriend(userId, friendId) {
    if (window.API && API.isLive) {
      const ok = await API.deleteFriendship(friendId);
      if (!ok) {
        Utils.toast('Failed to unfriend. Try again.', 'error');
        return;
      }
    }
    const user = this.getUserById(userId);
    const friend = this.getUserById(friendId);

    if (user) {
      user.friends = (user.friends || []).filter(id => id !== friendId);
      this.saveUserById(user);
    }
    if (friend) {
      friend.friends = (friend.friends || []).filter(id => id !== userId);
      this.saveUserById(friend);
    }
    Utils.toast('Unfriended.', 'info');
  },

  blockUser(userIdToBlock) {
    const user = this.getUser();
    if (!user.blockedUsers) user.blockedUsers = [];
    if (!user.blockedUsers.includes(userIdToBlock)) {
      user.blockedUsers.push(userIdToBlock);
      this.saveUser(user);
    }
  },

  unblockUser(userIdToUnblock) {
    const user = this.getUser();
    if (user.blockedUsers) {
      user.blockedUsers = user.blockedUsers.filter(id => id !== userIdToUnblock);
      this.saveUser(user);
    }
  },

  /* ─── Chats ─── */
  getChats() {
    return this.get('chats') || [];
  },

  saveChats(chats) {
    this.set('chats', chats);
  },

  getChatBetween(userId1, userId2) {
    const chats = this.getChats();
    let chat = chats.find(c => 
      (c.participants.includes(userId1) && c.participants.includes(userId2))
    );
    if (!chat) {
      chat = {
        id: Utils.uid(),
        participants: [userId1, userId2],
        messages: [],
        updatedAt: Date.now()
      };
      chats.push(chat);
      this.saveChats(chats);
    }
    return chat;
  },

  sendMessage(chatId, senderId, text) {
    const chats = this.getChats();
    const chat = chats.find(c => c.id === chatId);
    if (!chat) return null;

    const message = {
      id: Utils.uid(),
      senderId,
      text,
      timestamp: Date.now(),
      read: false
    };

    chat.messages.push(message);
    chat.updatedAt = Date.now();
    this.saveChats(chats);
    return message;
  },

  markChatRead(chatId, userId) {
    const chats = this.getChats();
    const chat = chats.find(c => c.id === chatId);
    if (!chat) return;

    let modified = false;
    chat.messages.forEach(m => {
      if (m.senderId !== userId && !m.read) {
        m.read = true;
        modified = true;
      }
    });

    if (modified) {
      this.saveChats(chats);
    }
  },

  /* ─── Spills ─── */
  _spillsCache: null,

  getSpills() {
    if (this._spillsCache) return this._spillsCache;
    const stored = this.get('spills') || [];
    
    // Always merge mock spills with whatever is in storage
    const allSpills = [...stored];
    const storedIds = new Set(stored.map(s => s.id));
    MOCK_SPILLS.forEach(m => {
      if (!storedIds.has(m.id)) allSpills.push(m);
    });
    
    this._spillsCache = allSpills;
    return this._spillsCache;
  },

  saveSpills(spills) { 
    this._spillsCache = spills;
    this.set('spills', spills); 
  },

  async addSpill(spill) {
    if (window.App && App.isReadOnly && App.isReadOnly()) {
      if (window.Utils && Utils.toast) {
        Utils.toast('Your account is pending verification. You cannot post yet.', 'error');
      }
      return { ok: false, error: 'Your account is pending verification.' };
    }

    // In live mode, write to cloud first to prevent phantom local posts.
    if (window.API && API.isLive && API.client) {
      const authId = await API.getCurrentUserId();
      if (!authId) {
        return { ok: false, error: 'You must be signed in to post.' };
      }

      const profile = typeof API.getMyProfile === 'function'
        ? await API.getMyProfile(authId)
        : null;
      if (!profile) {
        return { ok: false, error: 'Could not load your profile details.' };
      }

      const profileCollegeName = String(profile.college_name || '').trim();
      if (!profileCollegeName) {
        return { ok: false, error: 'Please complete your college profile details first.' };
      }

      const mediaUrls = Array.isArray(spill.mediaUrls) ? spill.mediaUrls : [];
      const profileCollegeId = this._buildCollegeIdFromName(profileCollegeName);
      const displayAlias = String(profile.username || spill.alias || 'Tea User').trim() || 'Tea User';

      const payload = {
        spill_id: spill.id,
        user_id: authId,
        college_id: profileCollegeId,
        college_name: profileCollegeName,
        department: profile.department || null,
        section: profile.section || null,
        category: spill.category,
        title: spill.title,
        body: spill.body,
        alias: displayAlias,
        alias_emoji: '👤',
        media_urls: mediaUrls,
        self_destruct: spill.selfDestruct || false,
        reactions: { sip: 0, fire: 0, shook: 0, dead: 0, cap: 0 }
      };

      const { error } = await API.client.from('spills').insert([payload]);
      if (error) {
        console.warn('[Storage] Failed to push spill to Supabase:', error);
        if (/media_urls/i.test(error.message || '') && /column/i.test(error.message || '')) {
          return {
            ok: false,
            error: 'Database missing spill image column. Run the spill media SQL migration.'
          };
        }
        return {
          ok: false,
          error: error.message || 'Cloud write failed',
          raw: error
        };
      }

      // Pull canonical rows from cloud after successful insert.
      await this.syncSpillsFromCloud();
      return { ok: true };
    }

    const spills = this.getSpills();
    spill.alias = spill.alias || 'Tea User';
    spill.aliasEmoji = '👤';
    spill.mediaUrls = Array.isArray(spill.mediaUrls) ? spill.mediaUrls : [];
    spills.unshift(spill);
    this.saveSpills(spills);
    return { ok: true };
  },

  removeSpill(spillId) {
    let spills = this.getSpills();
    spills = spills.filter(s => s.id !== spillId);
    this.saveSpills(spills);
    
    // [Supabase] Background Sync: Remove from cloud
    if (API.isLive && API.client) {
      API.client.from('spills').delete().eq('spill_id', spillId)
        .then(({ error }) => {
          if (error) console.warn('[Storage] Failed to delete spill from Supabase:', error);
        });
    }

    return spills;
  },

  /**
   * [Supabase] Fetch latest spills from the cloud and update local cache.
   * This allows the UI to remain instantaneous using local data,
   * while getting fresh data in the background.
   */
  async syncSpillsFromCloud() {
    if (!API.isLive || !API.client) return;
    try {
      const { data, error } = await API.client.from('spills').select('*').order('created_at', { ascending: false });
      
      if (error) {
        console.warn('[Storage] Supabase sync failed:', error);
        return;
      }

      // Map Supabase structure back to our local JS camelCase format
      const cloudSpills = data.map(r => ({
        id: r.spill_id,
        userId: r.user_id,
        collegeId: r.college_id,
        collegeName: r.college_name,
        department: r.department,
        section: r.section,
        category: r.category,
        title: r.title,
        body: r.body,
        alias: r.alias || 'Tea User',
        aliasEmoji: r.alias_emoji || '👤',
        mediaUrls: Array.isArray(r.media_urls) ? r.media_urls : [],
        selfDestruct: r.self_destruct,
        reactions: r.reactions || { sip: 0, fire: 0, shook: 0, dead: 0, cap: 0 },
        createdAt: new Date(r.created_at).getTime()
      }));

      // Combine live spills and mock spills, ensuring no duplicates by ID
      const allSpills = [...cloudSpills];
      const liveIds = new Set(cloudSpills.map(s => s.id));
      MOCK_SPILLS.forEach(m => {
        if (!liveIds.has(m.id)) allSpills.push(m);
      });
      
      this.saveSpills(allSpills);

      // Reconcile local user spill counters with canonical cloud data.
      const currentAuthId = await API.getCurrentUserId();
      if (currentAuthId) {
        const myCloudSpillIds = cloudSpills
          .filter(s => s.userId === currentAuthId)
          .map(s => s.id);

        const user = this.getUser();
        user.mySpillIds = myCloudSpillIds;
        user.spills = myCloudSpillIds.length;
        this.saveUser(user, true);
      }

      console.log('[Storage] Live spills synced from Supabase.');
    } catch (e) {
      console.warn('[Storage] Background sync exception:', e);
    }
  },

  /* ─── Colleges ─── */
  _customCollegesCache: null,

  getColleges() {
    if (!this._customCollegesCache) {
      this._customCollegesCache = this.get('custom_colleges') || [];
    }
    const custom = this._customCollegesCache;
    const all = [...DEFAULT_COLLEGES, ...this._jsonColleges, ...custom];
    const seen = new Set();
    return all.filter(c => {
      const key = c.name.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  },

  addCollege(college) {
    if (!this._customCollegesCache) {
      this._customCollegesCache = this.get('custom_colleges') || [];
    }
    this._customCollegesCache.push(college);
    this.set('custom_colleges', this._customCollegesCache);
    return this.getColleges();
  },

  /* ─── Pages / Groups / Channels ─── */
  _pagesCache: null,
  _groupsCache: null,
  _channelsCache: null,

  getPages()    { 
    if (!this._pagesCache) this._pagesCache = this.get('pages') || [...MOCK_PAGES]; 
    return this._pagesCache; 
  },
  getGroups()   { 
    if (!this._groupsCache) this._groupsCache = this.get('groups') || [...MOCK_GROUPS]; 
    return this._groupsCache; 
  },
  getChannels() { 
    if (!this._channelsCache) this._channelsCache = this.get('channels') || [...MOCK_CHANNELS]; 
    return this._channelsCache; 
  },

  savePages(p)    { this._pagesCache = p; this.set('pages', p); },
  saveGroups(g)   { this._groupsCache = g; this.set('groups', g); },
  saveChannels(c) { this._channelsCache = c; this.set('channels', c); },

  _buildCollegeIdFromName(name) {
    const normalized = String(name || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
    return normalized ? `profile_${normalized}` : `profile_${Date.now()}`;
  },

  /* ─── Reports / Moderation ─── */

  getReports() { return this.get('reports') || []; },

  addReport(report) {
    const reports = this.getReports();
    reports.push(report);
    this.set('reports', reports);
  },

  /* ─── Awards ─── */

  getAwards() { return this.get('awards') || []; },
  saveAwards(a) { this.set('awards', a); },

  /* ─── Helpers ─── */

  _generateAlias() {
    const adj = ALIASES_ADJECTIVES[Math.floor(Math.random() * ALIASES_ADJECTIVES.length)];
    const noun = ALIASES_NOUNS[Math.floor(Math.random() * ALIASES_NOUNS.length)];
    return `${adj} ${noun}`;
  }
};
