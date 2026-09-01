/* ═══════════════════════════════════════════════════
   TEA SPILL ☕ — IndexedDB Persistence Layer
   ═══════════════════════════════════════════════════ */

'use strict';

import { MOCK_SPILLS, MOCK_PAGES, MOCK_GROUPS, MOCK_CHANNELS, DEFAULT_COLLEGES, ALIASES_ADJECTIVES, ALIASES_NOUNS } from './data.js';

// Lightweight IndexedDB wrapper
const IDB = {
  dbPromise: null,
  init() {
    if (!this.dbPromise) {
      this.dbPromise = new Promise((resolve, reject) => {
        const req = indexedDB.open('TeaSpillDB', 1);
        req.onupgradeneeded = (e) => {
          e.target.result.createObjectStore('store');
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }
    return this.dbPromise;
  },
  async get(key) {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('store', 'readonly');
      const req = tx.objectStore('store').get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  },
  async set(key, val) {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('store', 'readwrite');
      const req = tx.objectStore('store').put(val, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  },
  async remove(key) {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('store', 'readwrite');
      const req = tx.objectStore('store').delete(key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }
};

export const Storage = {
  PREFIX: 'teaspill_',
  _jsonColleges: [],
  _jsonLoaded: false,

  async initDB() {
    await IDB.init();
    await this.migrateFromLocalStorage();
  },

  async migrateFromLocalStorage() {
    try {
      const migratedFlag = localStorage.getItem('teaspill_migrated');
      if (migratedFlag === '1') return;

      console.log('[Storage] Migrating from localStorage to IndexedDB...');
      const keysToMigrate = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.PREFIX)) {
          keysToMigrate.push(key);
        }
      }

      for (const key of keysToMigrate) {
        try {
          const raw = localStorage.getItem(key);
          if (raw) {
            const parsed = JSON.parse(raw);
            const shortKey = key.replace(this.PREFIX, '');
            await this.set(shortKey, parsed);
          }
        } catch (err) {
          console.warn(`[Storage] Failed to migrate key ${key}`, err);
        }
      }

      localStorage.setItem('teaspill_migrated', '1');
      for (const key of keysToMigrate) {
        localStorage.removeItem(key);
      }
      console.log('[Storage] Migration complete.');
    } catch (e) {
      console.warn('[Storage] Migration error:', e);
    }
  },

  async get(key) {
    try {
      const raw = await IDB.get(this.PREFIX + key);
      return raw !== undefined ? raw : null;
    } catch { return null; }
  },

  async set(key, value) {
    try {
      await IDB.set(this.PREFIX + key, value);
    } catch (e) {
      if (window.Utils && Utils.logError) Utils.logError(e, 'Storage.set');
      else console.warn('[Storage] DB write failed:', e);
    }
  },

  async remove(key) {
    try {
      await IDB.remove(this.PREFIX + key);
    } catch (e) {
      if (window.Utils && Utils.logError) Utils.logError(e, 'Storage.remove');
      else console.warn('[Storage] DB delete failed:', e);
    }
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

  async getUser() {
    const user = await this.get('user');
    return user || {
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

  async saveUser(user, skipCloudSync = false) { 
    await this.set('user', user); 
    
    if (!skipCloudSync && window.API && API.client) {
      clearTimeout(this._cloudSyncTimer);
      this._cloudSyncTimer = setTimeout(async () => {
        const u = await this.getUser();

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
        }).catch(err => {
          if (window.Utils && Utils.logError) Utils.logError(err, 'Storage.saveUser cloud sync');
          else console.warn('[Cloud Sync] Meta backup failed:', err);
        });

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
      }, 1500);
    }
  },

  async getAllUsers() {
    let users = await this.get('users') || [];
    if (users.length === 0) {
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
      await this.set('users', users);
    }
    
    const currentUser = await this.getUser();
    if (currentUser.id && !users.find(u => u.id === currentUser.id)) {
      users.push(currentUser);
      await this.set('users', users);
    }
    return users;
  },

  async getUserById(id) {
    const currentUser = await this.getUser();
    if (currentUser.id === id) return currentUser;
    const users = await this.getAllUsers();
    return users.find(u => u.id === id);
  },

  async saveUserById(userObj) {
    const currentUser = await this.getUser();
    if (currentUser.id === userObj.id) {
      await this.saveUser(userObj);
      return;
    }
    const users = await this.getAllUsers();
    const idx = users.findIndex(u => u.id === userObj.id);
    if (idx !== -1) {
      users[idx] = userObj;
    } else {
      users.push(userObj);
    }
    await this.set('users', users);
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
    const fromUser = await this.getUserById(fromId);
    const toUser = await this.getUserById(toId);

    if (fromUser) {
      if (!fromUser.friendRequestsSent) fromUser.friendRequestsSent = [];
      if (!fromUser.friendRequestsSent.includes(toId)) {
        fromUser.friendRequestsSent.push(toId);
      }
      await this.saveUserById(fromUser);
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
      await this.saveUserById(toUser);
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
    const fromUser = await this.getUserById(fromId);
    const toUser = await this.getUserById(toId);

    if (fromUser) {
      fromUser.friendRequestsSent = (fromUser.friendRequestsSent || []).filter(id => id !== toId);
      fromUser.friendRequestsReceived = (fromUser.friendRequestsReceived || []).filter(id => id !== toId);
      if (!fromUser.friends) fromUser.friends = [];
      if (!fromUser.friends.includes(toId)) fromUser.friends.push(toId);
      fromUser.friends = [...new Set(fromUser.friends)];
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
      await this.saveUserById(fromUser);
    }
    if (toUser) {
      toUser.friendRequestsSent = (toUser.friendRequestsSent || []).filter(id => id !== fromId);
      toUser.friendRequestsReceived = (toUser.friendRequestsReceived || []).filter(id => id !== fromId);
      if (!toUser.friends) toUser.friends = [];
      if (!toUser.friends.includes(fromId)) toUser.friends.push(fromId);
      toUser.friends = [...new Set(toUser.friends)];
      await this.saveUserById(toUser);
    }
    Utils.toast('Friend request accepted! 🎉', 'success');
  },

  async declineFriendRequest(fromId, toId) {
    if (window.API && API.isLive) {
      API.updateFriendshipStatus(fromId, 'declined');
    }
    const toUser = await this.getUserById(toId);
    const fromUser = await this.getUserById(fromId);
    if (toUser) {
      toUser.friendRequestsReceived = toUser.friendRequestsReceived.filter(id => id !== fromId);
      await this.saveUserById(toUser);
    }
    if (fromUser) {
      fromUser.friendRequestsSent = fromUser.friendRequestsSent.filter(id => id !== toId);
      await this.saveUserById(fromUser);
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
    const user = await this.getUserById(userId);
    const friend = await this.getUserById(friendId);

    if (user) {
      user.friends = (user.friends || []).filter(id => id !== friendId);
      await this.saveUserById(user);
    }
    if (friend) {
      friend.friends = (friend.friends || []).filter(id => id !== userId);
      await this.saveUserById(friend);
    }
    Utils.toast('Unfriended.', 'info');
  },

  async blockUser(userIdToBlock) {
    const user = await this.getUser();
    if (!user.blockedUsers) user.blockedUsers = [];
    if (!user.blockedUsers.includes(userIdToBlock)) {
      user.blockedUsers.push(userIdToBlock);
      await this.saveUser(user);
    }
  },

  async unblockUser(userIdToUnblock) {
    const user = await this.getUser();
    if (user.blockedUsers) {
      user.blockedUsers = user.blockedUsers.filter(id => id !== userIdToUnblock);
      await this.saveUser(user);
    }
  },

  /* ─── Chats ─── */
  async getChats() {
    return await this.get('chats') || [];
  },

  async saveChats(chats) {
    await this.set('chats', chats);
  },

  async getChatBetween(userId1, userId2) {
    const chats = await this.getChats();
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
      await this.saveChats(chats);
    }
    return chat;
  },

  async sendMessage(chatId, senderId, text) {
    const chats = await this.getChats();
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
    await this.saveChats(chats);
    return message;
  },

  async markChatRead(chatId, userId) {
    const chats = await this.getChats();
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
      await this.saveChats(chats);
    }
  },

  /* ─── Offline Queue ─── */
  async getSyncQueue() {
    return await this.get('sync_queue') || [];
  },

  async addToSyncQueue(mutation) {
    const queue = await this.getSyncQueue();
    queue.push({ ...mutation, _id: Date.now() + Math.random().toString(36).substr(2, 9) });
    await this.set('sync_queue', queue);
  },

  async removeFromSyncQueue(id) {
    let queue = await this.getSyncQueue();
    queue = queue.filter(q => q._id !== id);
    await this.set('sync_queue', queue);
  },

  async flushSyncQueue() {
    if (!window.API || !API.isLive || !API.client) return;
    const queue = await this.getSyncQueue();
    if (queue.length === 0) return;

    for (const mutation of queue) {
      try {
        if (mutation.type === 'react') {
          await API.reactToSpill(mutation.spillId, mutation.nextReactionId, mutation.currentReactionId);
        } else if (mutation.type === 'add_spill') {
          const { error } = await API.client.from('spills').insert([mutation.payload]);
          if (error && window.Utils && Utils.logError) Utils.logError(error, 'flushSyncQueue add_spill');
        } else if (mutation.type === 'add_comment') {
          const { error } = await API.client.from('comments').insert([mutation.payload]);
          if (error && window.Utils && Utils.logError) Utils.logError(error, 'flushSyncQueue add_comment');
        }
        await this.removeFromSyncQueue(mutation._id);
      } catch (err) {
        if (window.Utils && Utils.logError) Utils.logError(err, 'flushSyncQueue');
      }
    }
  },

  /* ─── Spills ─── */
  _spillsCache: null,

  async getSpills() {
    if (this._spillsCache) return this._spillsCache;
    const stored = await this.get('spills') || [];
    
    const allSpills = [...stored];
    const storedIds = new Set(stored.map(s => s.id));
    const isDev = typeof process !== 'undefined' && process.env && process.env.NODE_ENV !== 'production';
    const shouldInjectMock = isDev || (window.API && window.API.isLive === false);
    if (shouldInjectMock) {
      MOCK_SPILLS.forEach(m => {
        if (!storedIds.has(m.id)) allSpills.push(m);
      });
    }
    
    this._spillsCache = allSpills;
    return this._spillsCache;
  },

  async saveSpills(spills) { 
    this._spillsCache = spills;
    await this.set('spills', spills); 
  },

  async addSpill(spill) {
    if (window.App && App.isReadOnly && App.isReadOnly()) {
      if (window.Utils && Utils.toast) {
        Utils.toast('Your account is pending verification. You cannot post yet.', 'error');
      }
      return { ok: false, error: 'Your account is pending verification.' };
    }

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
        if (window.Utils && Utils.logError) Utils.logError(error, 'Storage.addSpill');
        else console.warn('[Storage] Failed to push spill to Supabase:', error);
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

      await this.syncSpillsFromCloud();
      return { ok: true };
    }

    const spills = await this.getSpills();
    spill.alias = spill.alias || 'Tea User';
    spill.aliasEmoji = '👤';
    spill.mediaUrls = Array.isArray(spill.mediaUrls) ? spill.mediaUrls : [];
    spills.unshift(spill);
    await this.saveSpills(spills);

    const payload = {
      spill_id: spill.id,
      user_id: window.Storage ? (await Storage.getUser()).id : null,
      college_id: spill.collegeId || null,
      college_name: spill.collegeName || null,
      department: spill.department || null,
      section: spill.section || null,
      category: spill.category,
      title: spill.title,
      body: spill.body,
      alias: spill.alias,
      alias_emoji: spill.aliasEmoji,
      media_urls: spill.mediaUrls,
      self_destruct: spill.selfDestruct || false,
      reactions: { sip: 0, fire: 0, shook: 0, dead: 0, cap: 0 }
    };
    await this.addToSyncQueue({ type: 'add_spill', payload });

    return { ok: true };
  },

  async removeSpill(spillId) {
    let spills = await this.getSpills();
    spills = spills.filter(s => s.id !== spillId);
    await this.saveSpills(spills);
    
    if (API.isLive && API.client) {
      API.client.from('spills').delete().eq('spill_id', spillId)
        .then(({ error }) => {
          if (error) {
            if (window.Utils && Utils.logError) Utils.logError(error, 'Storage.removeSpill');
            else console.warn('[Storage] Failed to delete spill from Supabase:', error);
          }
        });
    }

    return spills;
  },

  /**
   * [Supabase] Fetch latest spills from the cloud with pagination.
   */
  async syncSpillsFromCloud(pageOffset = 0, limit = 20) {
    if (!API.isLive || !API.client) return;
    try {
      const { data, error } = await API.client.from('spills')
        .select('*')
        .order('created_at', { ascending: false })
        .range(pageOffset, pageOffset + limit - 1);
      
      if (error) {
        if (window.Utils && Utils.logError) Utils.logError(error, 'Storage.syncSpillsFromCloud');
        else console.warn('[Storage] Supabase sync failed:', error);
        return;
      }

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

      // Combine with existing cache (upsert based on id)
      let allSpills = [];
      if (pageOffset === 0) {
        allSpills = [...cloudSpills];
      } else {
        allSpills = await this.getSpills();
        const existingIds = new Set(allSpills.map(s => s.id));
        for (const cs of cloudSpills) {
          if (!existingIds.has(cs.id)) {
            allSpills.push(cs);
          }
        }
      }

      // Apply offline queue mutations to preserve offline state
      const queue = await this.getSyncQueue();
      for (const mutation of queue) {
        if (mutation.type === 'react') {
          const target = allSpills.find(s => s.id === mutation.spillId);
          if (target) {
            target.reactions = target.reactions || { sip: 0, fire: 0, shook: 0, dead: 0, cap: 0 };
            if (mutation.currentReactionId) {
              target.reactions[mutation.currentReactionId] = Math.max((target.reactions[mutation.currentReactionId] || 0) - 1, 0);
            }
            if (mutation.nextReactionId) {
              target.reactions[mutation.nextReactionId] = (target.reactions[mutation.nextReactionId] || 0) + 1;
            }
          }
        } else if (mutation.type === 'add_spill') {
          const fakeSpill = {
            id: mutation.payload.spill_id,
            userId: mutation.payload.user_id,
            collegeId: mutation.payload.college_id,
            collegeName: mutation.payload.college_name,
            department: mutation.payload.department,
            section: mutation.payload.section,
            category: mutation.payload.category,
            title: mutation.payload.title,
            body: mutation.payload.body,
            alias: mutation.payload.alias,
            aliasEmoji: mutation.payload.alias_emoji,
            mediaUrls: mutation.payload.media_urls,
            selfDestruct: mutation.payload.self_destruct,
            reactions: mutation.payload.reactions,
            createdAt: Date.now()
          };
          if (!allSpills.find(s => s.id === fakeSpill.id)) {
            allSpills.unshift(fakeSpill);
          }
        }
      }

      if (pageOffset === 0) {
        const liveIds = new Set(cloudSpills.map(s => s.id));
        MOCK_SPILLS.forEach(m => {
          if (!liveIds.has(m.id)) allSpills.push(m);
        });
      }
      
      await this.saveSpills(allSpills);

      const currentAuthId = await API.getCurrentUserId();
      if (currentAuthId) {
        const myCloudSpillIds = cloudSpills
          .filter(s => s.userId === currentAuthId)
          .map(s => s.id);

        const user = await this.getUser();
        user.mySpillIds = user.mySpillIds || [];
        for (const id of myCloudSpillIds) {
          if (!user.mySpillIds.includes(id)) user.mySpillIds.push(id);
        }
        user.spills = user.mySpillIds.length;
        await this.saveUser(user, true);
      }

      console.log(`[Storage] Synced ${cloudSpills.length} spills from Supabase (offset: ${pageOffset}).`);
    } catch (e) {
      if (window.Utils && Utils.logError) Utils.logError(e, 'Storage.syncSpillsFromCloud exception');
      else console.warn('[Storage] Background sync exception:', e);
    }
  },

  /* ─── Colleges ─── */
  _customCollegesCache: null,

  async getColleges() {
    if (!this._customCollegesCache) {
      this._customCollegesCache = await this.get('custom_colleges') || [];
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

  async addCollege(college) {
    if (!this._customCollegesCache) {
      this._customCollegesCache = await this.get('custom_colleges') || [];
    }
    this._customCollegesCache.push(college);
    await this.set('custom_colleges', this._customCollegesCache);
    return await this.getColleges();
  },

  /* ─── Pages / Groups / Channels ─── */
  _pagesCache: null,
  _groupsCache: null,
  _channelsCache: null,

  async getPages()    { 
    if (!this._pagesCache) {
      const stored = await this.get('pages') || [];
      const isDev = typeof process !== 'undefined' && process.env && process.env.NODE_ENV !== 'production';
      const shouldInjectMock = isDev || (window.API && window.API.isLive === false);
      this._pagesCache = stored.length ? stored : (shouldInjectMock ? [...MOCK_PAGES] : []);
    }
    return this._pagesCache; 
  },
  async getGroups()   { 
    if (!this._groupsCache) {
      const stored = await this.get('groups') || [];
      const isDev = typeof process !== 'undefined' && process.env && process.env.NODE_ENV !== 'production';
      const shouldInjectMock = isDev || (window.API && window.API.isLive === false);
      this._groupsCache = stored.length ? stored : (shouldInjectMock ? [...MOCK_GROUPS] : []);
    }
    return this._groupsCache; 
  },
  async getChannels() { 
    if (!this._channelsCache) {
      const stored = await this.get('channels') || [];
      const isDev = typeof process !== 'undefined' && process.env && process.env.NODE_ENV !== 'production';
      const shouldInjectMock = isDev || (window.API && window.API.isLive === false);
      this._channelsCache = stored.length ? stored : (shouldInjectMock ? [...MOCK_CHANNELS] : []);
    }
    return this._channelsCache; 
  },

  async savePages(p)    { this._pagesCache = p; await this.set('pages', p); },
  async saveGroups(g)   { this._groupsCache = g; await this.set('groups', g); },
  async saveChannels(c) { this._channelsCache = c; await this.set('channels', c); },

  _buildCollegeIdFromName(name) {
    const normalized = String(name || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
    return normalized ? `profile_${normalized}` : `profile_${Date.now()}`;
  },

  /* ─── Reports / Moderation ─── */

  async getReports() { return await this.get('reports') || []; },

  async addReport(report) {
    const reports = await this.getReports();
    reports.push(report);
    await this.set('reports', reports);
  },

  /* ─── Awards ─── */

  async getAwards() { return await this.get('awards') || []; },
  async saveAwards(a) { await this.set('awards', a); },

  /* ─── Helpers ─── */

  _generateAlias() {
    const adj = ALIASES_ADJECTIVES[Math.floor(Math.random() * ALIASES_ADJECTIVES.length)];
    const noun = ALIASES_NOUNS[Math.floor(Math.random() * ALIASES_NOUNS.length)];
    return `${adj} ${noun}`;
  }
};
