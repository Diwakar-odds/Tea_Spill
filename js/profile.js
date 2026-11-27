/* ═══════════════════════════════════════════════════
   TEA SPILL ☕ — Profile Module
   User stats, badges, awards, leaderboard,
   saved spills, settings.
   ═══════════════════════════════════════════════════ */

'use strict';

export const Profile = {

  async render(userId) {
    const page = document.getElementById('page-profile');
    if (!page) return;

    const currentUser = await Storage.getUser();
    const isMe = !userId || userId === currentUser.id;
    let user = isMe ? currentUser : await Storage.getUserById(userId);
    let dbProfile = null;
    
    if (!user && window.API && API.isLive) {
      dbProfile = typeof API.getUserProfileById === 'function' 
        ? await API.getUserProfileById(userId) 
        : await API.getOrCreateUserProfile(userId);
        
      if (dbProfile) {
        user = {
          id: dbProfile.auth_id || dbProfile.id,
          alias: dbProfile.username || dbProfile.real_name || 'Unknown',
          aliasEmoji: dbProfile.preferences?.aliasEmoji || '👻',
          collegeName: dbProfile.college_name,
          department: dbProfile.department,
          section: dbProfile.section,
          teaPoints: dbProfile.tea_points,
          joined: dbProfile.created_at,
          verificationStatus: dbProfile.verification_status,
          badges: [],
          mySpillIds: [],
          friends: []
        };
      }
    }

    if (!user) {
      page.innerHTML = `<div class="empty-state">User not found.</div>`;
      return;
    }

    const spills = await Storage.getSpills();
    let friendshipStatus = null; 
    let allFriendships = null;
    let currentAuthId = null;

    if (window.API && API.isLive) {
      try {
        allFriendships = await API.getFriendships();
        currentAuthId = await API.getCurrentUserId();
      } catch (err) {
        console.warn('[Profile] Failed to pre-fetch friendships:', err);
      }
    }

    if (window.API && API.isLive) {
      if (isMe && typeof API.getMyProfile === 'function') {
        try {
          dbProfile = await API.getMyProfile();
          
          if (dbProfile) {
            const mergedUser = { ...user };
            if (dbProfile.username) mergedUser.alias = dbProfile.username;
            if (typeof dbProfile.tea_points === 'number') mergedUser.teaPoints = dbProfile.tea_points;
            if (dbProfile.college_name) mergedUser.collegeName = dbProfile.college_name;
            if (dbProfile.department) mergedUser.department = dbProfile.department;
            if (dbProfile.section) mergedUser.section = dbProfile.section;
            if (!mergedUser.joined && dbProfile.created_at) mergedUser.joined = dbProfile.created_at;
            
            if (allFriendships && currentAuthId) {
              const friendsList = allFriendships
                .filter(f => f.status === 'accepted')
                .map(f => f.requester_id === currentAuthId ? f.addressee_id : f.requester_id);
              mergedUser.friends = [...new Set(friendsList)];
            }
            
            user = mergedUser;
            await Storage.saveUser(user, true);
          }
        } catch (err) {
          console.warn('[Profile] Failed to load live profile data:', err);
        }
      } else if (!isMe) {
        try {
          // Always fetch fresh profile to ensure emoji/stats are updated
          const freshProfile = typeof API.getUserProfileById === 'function' 
            ? await API.getUserProfileById(userId) 
            : await API.getOrCreateUserProfile(userId);
            
          if (freshProfile) {
            user.aliasEmoji = (freshProfile.preferences && freshProfile.preferences.aliasEmoji) ? freshProfile.preferences.aliasEmoji : (user.aliasEmoji || '👤');
            if (freshProfile.username) user.alias = freshProfile.username;
            if (typeof freshProfile.tea_points === 'number') user.teaPoints = freshProfile.tea_points;
            if (freshProfile.college_name) user.collegeName = freshProfile.college_name;
            await Storage.saveUserById(user, true);
          }

          if (allFriendships) {
            const rel = allFriendships.find(f => f.requester_id === userId || f.addressee_id === userId);
            if (rel) {
              if (rel.status === 'accepted') friendshipStatus = 'friends';
              else if (rel.status === 'pending') {
                if (rel.requester_id === currentAuthId) friendshipStatus = 'pending_sent';
                else friendshipStatus = 'pending_received';
              }
            }
          }
        } catch (err) {
          console.warn('[Profile] Failed to load live user data:', err);
        }
      }
    }

    if (user.friends && user.friends.length > 0 && window.API && API.isLive) {
      for (const fId of user.friends) {
        if (!(await Storage.getUserById(fId))) {
          try {
            const fp = await API.getUserProfileById(fId);
            if (fp) {
              await Storage.saveUserById({
                id: fp.auth_id || fp.id,
                alias: fp.username || fp.real_name || 'Unknown',
                aliasEmoji: fp.preferences?.aliasEmoji || '👻',
                collegeName: fp.college_name,
                department: fp.department,
                section: fp.section,
                teaPoints: fp.tea_points,
                friends: [],
                friendRequestsSent: [],
                friendRequestsReceived: []
              });
            }
          } catch(e) {
            console.warn('[Profile] Failed to fetch missing friend:', fId);
          }
        }
      }
    }

    let pendingRequests = [];
    if (isMe && window.API && API.isLive) {
      try {
        if (allFriendships && currentAuthId) {
          const pendingReceived = allFriendships.filter(f => f.status === 'pending' && f.addressee_id === currentAuthId);
          for (const pr of pendingReceived) {
            let requesterProfile = await Storage.getUserById(pr.requester_id);
            if (!requesterProfile) {
              const rp = await API.getUserProfileById(pr.requester_id);
              if (rp) {
                requesterProfile = {
                  id: rp.auth_id || rp.id,
                  alias: rp.username || rp.real_name || 'Unknown',
                  aliasEmoji: rp.preferences?.aliasEmoji || '👻',
                  collegeName: rp.college_name,
                  friends: [],
                  friendRequestsSent: [],
                  friendRequestsReceived: []
                };
                await Storage.saveUserById(requesterProfile);
              }
            }
            if (requesterProfile) {
              pendingRequests.push(requesterProfile);
            }
          }
        }
      } catch(e) {
        console.warn('[Profile] Failed to fetch pending requests:', e);
      }
    }

    const resolvedFriends = [];
    if (user.friends && user.friends.length > 0) {
      for (const friendId of user.friends) {
        const f = await Storage.getUserById(friendId);
        if (f) resolvedFriends.push(f);
      }
    }

    const joinedSource = dbProfile?.created_at || user.joined || new Date().toISOString();
    const joinedLabel = new Date(joinedSource).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
    const verificationStatus = String(dbProfile?.verification_status || (typeof App !== 'undefined' && App.verificationStatus) || 'unverified').toLowerCase();
    const verificationLabel = verificationStatus.charAt(0).toUpperCase() + verificationStatus.slice(1);
    const accountRole = dbProfile?.is_admin ? 'Admin' : 'User';
    const collegeName = dbProfile?.college_name || user.collegeName || 'Not submitted';
    const department = dbProfile?.department || user.department || 'Not submitted';
    const section = dbProfile?.section || user.section || 'Not submitted';
    const realName = dbProfile?.real_name || 'Not submitted';
    const dobLabel = dbProfile?.dob ? new Date(dbProfile.dob).toLocaleDateString('en-IN') : 'Not submitted';
    const idDocLabel = dbProfile?.id_url ? 'Uploaded' : 'Not uploaded';
    const statusClass =
      verificationStatus === 'verified'
        ? 'badge-emerald'
        : verificationStatus === 'pending'
          ? 'badge-amber'
          : 'badge-rose';

    user.mySpillIds = user.mySpillIds || [];
    const mySpills = spills.filter(s => user.mySpillIds.includes(s.id));
    const totalReactionsReceived = mySpills.reduce((sum, s) => sum + Utils.totalReactions(s.reactions), 0);

    user.badges = user.badges || [];
    await this._updateBadges(user, mySpills);

    const allBadges = [
      { id: 'first_visit',   label: '👀 First Visit',    class: 'badge-purple',  desc: 'Joined Tea Spill' },
      { id: 'first_spill',   label: '🍵 First Spill',    class: 'badge-amber',   desc: 'Posted your first spill' },
      { id: 'hot_spiller',   label: '🔥 Hot Spiller',    class: 'badge-amber',   desc: 'Got 10+ trending spills' },
      { id: 'ghost_mode',    label: '👻 Ghost Mode',     class: 'badge-purple',  desc: 'Posted 20+ anonymous spills' },
      { id: 'tea_master',    label: '🏆 Tea Master',     class: 'badge-amber',   desc: 'Earned 100+ tea points' },
      { id: 'social',        label: '🤝 Social Butterfly', class: 'badge-emerald', desc: 'Joined 3+ groups' },
      { id: 'commenter',     label: '💬 Commentator',    class: 'badge-emerald', desc: 'Posted 10+ comments' },
      { id: 'streak_3',      label: '⚡ 3-Day Streak',   class: 'badge-amber',   desc: 'Visited 3 days in a row' }
    ];
    const userBadges = allBadges.filter(b => user.badges.includes(b.id));
    const lockedBadges = allBadges.filter(b => !user.badges.includes(b.id));

    const isLiveMode = window.API && API.isLive;
    let friendButtonHtml = '';

    if (!isMe) {
      if (friendshipStatus === 'friends' || (currentUser.friends && currentUser.friends.includes(userId))) {
        friendButtonHtml = `
          <button class="btn btn-secondary profile-action-btn" onclick="Profile.showFriendSheet('${userId}')">
            <span>✓ Friends</span>
          </button>
          <button class="btn btn-primary btn-glow profile-action-btn" onclick="App.navigate('chat-thread', '${userId}')">
            <span>💬 Message</span>
          </button>`;
      } else if (friendshipStatus === 'pending_sent' || (currentUser.friendRequestsSent && currentUser.friendRequestsSent.includes(userId))) {
        friendButtonHtml = `
          <button class="btn btn-secondary profile-action-btn" onclick="Profile.cancelRequest('${currentUser.id}', '${userId}')">
            <span>⏳ Requested</span>
          </button>`;
      } else if (friendshipStatus === 'pending_received' || (currentUser.friendRequestsReceived && currentUser.friendRequestsReceived.includes(userId))) {
        friendButtonHtml = `
          <button class="btn btn-primary btn-glow profile-action-btn" onclick="Storage.acceptFriendRequest('${userId}', '${currentUser.id}').then(()=>Profile.render('${userId}'))">
            <span>✅ Accept</span>
          </button>
          <button class="btn btn-secondary profile-action-btn" onclick="Storage.declineFriendRequest('${userId}', '${currentUser.id}'); setTimeout(()=>Profile.render('${userId}'), 500)">
            <span>✕ Decline</span>
          </button>`;
      } else {
        friendButtonHtml = `
          <button class="btn btn-primary btn-glow profile-action-btn" onclick="Storage.sendFriendRequest('${currentUser.id}', '${userId}').then(()=>Profile.render('${userId}'))">
            <span>➕ Add Friend</span>
          </button>
          <button class="btn btn-secondary profile-action-btn" onclick="App.navigate('chat-thread', '${userId}')">
            <span>💬 Message</span>
          </button>`;
      }
    }

    page.innerHTML = `
      <div class="profile-header-section">
        <div class="profile-avatar-large" style="position:relative; display:inline-block;">
          <span id="profile-avatar-display">${user.aliasEmoji || '👤'}</span>
          ${isMe ? `<button id="btn-edit-emoji" class="btn btn-ghost btn-sm" style="position:absolute; bottom:0px; right:-10px; background:var(--bg-card); border-radius:50%; box-shadow:var(--shadow-sm); font-size:1.2rem; padding:4px; height:32px; width:32px; display:flex; align-items:center; justify-content:center; border:1px solid var(--border-default);" aria-label="Edit Avatar">✏️</button>` : ''}
        </div>
        <h1 class="profile-display-name">${Utils.escapeHtml(user.alias)}</h1>
        <p class="profile-college-info">
          Campus Tea Spiller · Joined ${joinedLabel}
        </p>

        <div class="profile-stats">
          <div class="profile-stat" style="cursor:pointer; transition:transform 0.2s;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'" onclick="document.getElementById('profile-badges-section') ? document.getElementById('profile-badges-section').scrollIntoView({behavior: 'smooth', block: 'start'}) : null">
            <div class="profile-stat-value">${user.teaPoints}</div>
            <div class="profile-stat-label">🍵 Tea Points</div>
          </div>
          <div class="profile-stat" style="cursor:pointer; transition:transform 0.2s;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'" onclick="document.getElementById('profile-spills-section') ? document.getElementById('profile-spills-section').scrollIntoView({behavior: 'smooth', block: 'start'}) : null">
            <div class="profile-stat-value">${user.spills || mySpills.length}</div>
            <div class="profile-stat-label">Spills</div>
          </div>
          <div class="profile-stat" style="cursor:pointer; transition:transform 0.2s;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'" onclick="document.getElementById('profile-friends-section') ? document.getElementById('profile-friends-section').scrollIntoView({behavior: 'smooth', block: 'start'}) : null">
            <div class="profile-stat-value">${user.friends ? user.friends.length : 0}</div>
            <div class="profile-stat-label">Friends</div>
          </div>
          <div class="profile-stat" style="cursor:pointer; transition:transform 0.2s;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'" onclick="App.navigate('notifications')">
            <div class="profile-stat-value">${totalReactionsReceived}</div>
            <div class="profile-stat-label">Received</div>
          </div>
        </div>

        ${!isMe ? `
          <div style="margin-top:var(--space-lg); display:flex; justify-content:center; gap:var(--space-sm); flex-wrap:wrap;">
            ${friendButtonHtml}
          </div>
        ` : ''}
      </div>

      <!-- Friend Action Bottom Sheet (hidden) -->
      <div id="friend-action-sheet" class="bottom-sheet-overlay hidden" onclick="Profile.closeFriendSheet(event)">
        <div class="bottom-sheet" onclick="event.stopPropagation()">
          <div class="bottom-sheet-handle"></div>
          <div class="bottom-sheet-items">
            <button class="bottom-sheet-item" onclick="Profile.closeFriendSheet(); Storage.removeFriend('${currentUser.id}', '${userId || ''}').then(()=>Profile.render('${userId || ''}'))">
              <span class="bottom-sheet-icon">❌</span>
              <span>Unfriend</span>
            </button>
            <button class="bottom-sheet-item" onclick="Profile.closeFriendSheet(); Profile.blockUser('${userId || ''}')">
              <span class="bottom-sheet-icon">🚫</span>
              <span>Block</span>
            </button>
            <button class="bottom-sheet-item bottom-sheet-cancel" onclick="Profile.closeFriendSheet()">
              <span>Cancel</span>
            </button>
          </div>
        </div>
      </div>

      <div class="profile-details-card">
        <h2 class="section-title profile-details-title">🪪 Profile Details</h2>
        <div class="profile-details-grid">
          <div class="profile-detail-item">
            <span class="profile-detail-label">Account Role</span>
            <span class="profile-detail-value">${Utils.escapeHtml(accountRole)}</span>
          </div>
          <div class="profile-detail-item">
            <span class="profile-detail-label">Verification</span>
            <span class="badge ${statusClass}">${Utils.escapeHtml(verificationLabel)}</span>
          </div>
          <div class="profile-detail-item">
            <span class="profile-detail-label">Real Name</span>
            <span class="profile-detail-value">${Utils.escapeHtml(realName)}</span>
          </div>
          <div class="profile-detail-item">
            <span class="profile-detail-label">College</span>
            <span class="profile-detail-value">${Utils.escapeHtml(collegeName)}</span>
          </div>
          <div class="profile-detail-item">
            <span class="profile-detail-label">Department</span>
            <span class="profile-detail-value">${Utils.escapeHtml(department)}</span>
          </div>
          <div class="profile-detail-item">
            <span class="profile-detail-label">Section / Year</span>
            <span class="profile-detail-value">${Utils.escapeHtml(section)}</span>
          </div>
          <div class="profile-detail-item">
            <span class="profile-detail-label">Date of Birth</span>
            <span class="profile-detail-value">${Utils.escapeHtml(dobLabel)}</span>
          </div>
          <div class="profile-detail-item">
            <span class="profile-detail-label">ID Document</span>
            <span class="profile-detail-value">${Utils.escapeHtml(idDocLabel)}</span>
          </div>
        </div>
      </div>

      <!-- Badges -->
      <div id="profile-badges-section" style="margin-bottom:var(--space-3xl)">
        <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">🏅 Badges (${userBadges.length}/${allBadges.length})</h2>
        ${userBadges.length > 0 ? `
          <div class="profile-badges" style="justify-content:flex-start;flex-wrap:wrap;gap:var(--space-sm)">
            ${userBadges.map(b => `
              <span class="badge ${b.class}" title="${b.desc}">${b.label}</span>
            `).join('')}
          </div>
        ` : ''}
        ${lockedBadges.length > 0 ? `
          <div class="profile-badges" style="justify-content:flex-start;flex-wrap:wrap;gap:var(--space-sm);margin-top:var(--space-md)">
            ${lockedBadges.map(b => `
              <span class="badge" style="opacity:0.35" title="${b.desc}">🔒 ${b.label.split(' ').slice(1).join(' ')}</span>
            `).join('')}
          </div>
        ` : ''}
      </div>

      <!-- My Spills -->
      <div id="profile-spills-section" style="margin-bottom:var(--space-3xl)">
        <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">☕ My Spills (${mySpills.length})</h2>
        <div class="feed-list" id="my-spills-list">
          ${mySpills.length > 0
            ? (await Promise.all(mySpills.reverse().map(async s => await Feed._spillCard(s, { isOwner: true })))).join('')
            : `<div class="empty-state">
                 <div class="empty-state-icon">👻</div>
                 <div class="empty-state-title">You're a ghost...</div>
                 <div class="empty-state-text">You haven't posted any anonymous tea yet.</div>
               </div>`
          }
        </div>
      </div>

      <!-- Pending Friend Requests -->
      ${isMe && pendingRequests.length > 0 ? `
      <div id="profile-requests-section" style="margin-bottom:var(--space-3xl)">
        <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">📬 Friend Requests (${pendingRequests.length})</h2>
        <div style="display:flex; flex-direction:column; gap:var(--space-sm)">
          ${pendingRequests.map(pr => `
            <div class="friend-request-card" style="display:flex; align-items:center; gap:var(--space-md); padding:var(--space-md); background:var(--bg-card); border-radius:16px; border:1px solid var(--border-subtle);">
              <div class="avatar-small" style="font-size:1.5rem; cursor:pointer;" onclick="App.navigate('profile','${pr.id}')">${pr.aliasEmoji || '👻'}</div>
              <div style="flex:1; min-width:0;">
                <div style="font-weight:700; cursor:pointer;" onclick="App.navigate('profile','${pr.id}')">${Utils.escapeHtml(pr.alias)}</div>
                <div style="font-size:var(--font-size-xs); color:var(--text-tertiary)">${Utils.escapeHtml(pr.collegeName || '')}</div>
              </div>
              <div style="display:flex; gap:var(--space-xs);">
                <button class="btn btn-primary btn-sm" style="border-radius:20px; padding:6px 16px; font-size:0.8rem;" onclick="Storage.acceptFriendRequest('${pr.id}', '${currentUser.id}').then(()=>Profile.render())">Accept</button>
                <button class="btn btn-ghost btn-sm" style="border-radius:20px; padding:6px 12px; font-size:0.8rem; color:var(--text-tertiary);" onclick="Storage.declineFriendRequest('${pr.id}', '${currentUser.id}'); setTimeout(()=>Profile.render(), 500)">✕</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
      ` : ''}

      <!-- Friends List -->
      <div id="profile-friends-section" style="margin-bottom:var(--space-3xl)">
        <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">👥 Friends (${resolvedFriends.length})</h2>
        ${resolvedFriends.length > 0 ? `
        <div style="display:flex; flex-direction:column; gap:var(--space-sm)">
          ${resolvedFriends.map(f => `
            <div class="friend-card" style="display:flex; align-items:center; gap:var(--space-md); padding:var(--space-md); background:var(--bg-card); border-radius:16px; border:1px solid var(--border-subtle); transition: transform 0.15s ease;">
              <div class="avatar-small" style="font-size:1.5rem; cursor:pointer;" onclick="App.navigate('profile','${f.id}')">${f.aliasEmoji || '👻'}</div>
              <div style="flex:1; min-width:0; cursor:pointer;" onclick="App.navigate('profile','${f.id}')">
                <div style="font-weight:700;">${Utils.escapeHtml(f.alias)}</div>
                <div style="font-size:var(--font-size-xs); color:var(--text-tertiary)">${Utils.escapeHtml(f.collegeName || 'Unknown College')}</div>
              </div>
              ${isMe ? `<button class="btn btn-ghost btn-sm" style="font-size:0.75rem; color:var(--text-tertiary); border-radius:20px;" onclick="event.stopPropagation(); Profile.showFriendSheet('${f.id}')">⋯</button>` : ''}
            </div>
          `).join('')}
        </div>
        ` : `
        <div class="empty-state" style="padding: var(--space-xl);">
          <div class="empty-state-icon">🤝</div>
          <div class="empty-state-title">No friends yet</div>
          <div class="empty-state-text">Search for people in the Explore tab to add friends!</div>
        </div>
        `}
      </div>

      <!-- Weekly Leaderboard -->
      <div style="margin-bottom:var(--space-3xl)">
        <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">🏆 Tea Awards</h2>
        ${this._renderAwards(spills)}
      </div>

      ${isMe ? `
      <!-- Saved Spills -->
      <div style="margin-bottom:var(--space-3xl)">
        <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">🔖 Saved Spills (${user.savedSpills?.length || 0})</h2>
        <div class="feed-list" id="saved-spills-list">
          ${user.savedSpills && user.savedSpills.length > 0
            ? (await Promise.all(user.savedSpills.map(async id => {
                const spill = spills.find(s => s.id === id);
                return spill ? await Feed._spillCard(spill) : '';
              }))).join('')
            : `<div class="empty-state">
                 <div class="empty-state-icon">📌</div>
                 <div class="empty-state-title">No saved spills yet</div>
                 <div class="empty-state-text">Save interesting tea from the reader view!</div>
               </div>`
          }
        </div>
      </div>

      <!-- Settings -->
      <div style="padding-top:var(--space-2xl);border-top:1px solid var(--border-subtle)">
        <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">⚙️ Settings</h2>
        <div style="display:flex;flex-direction:column;gap:var(--space-md)">
          ${(dbProfile?.is_admin || (typeof App !== 'undefined' && App.isAdmin)) ? `
            <button class="btn btn-ghost" onclick="App.navigate('admin')" style="color:var(--amber); border: 1px solid var(--amber); font-weight:700;">🛡️ Open Admin Panel</button>
          ` : ''}
          <button class="btn btn-ghost" onclick="Profile.changeUsername()" style="color:var(--sky); border: 1px solid var(--border-default);">🏷️ Change Username</button>
          <button class="btn btn-ghost" onclick="API.showChangePasswordModal()" style="color:var(--primary); border: 1px solid var(--border-default);">🔐 Change Password</button>
          <button class="btn btn-ghost" onclick="API.signOut()" style="color:var(--text-secondary); border: 1px solid var(--border-default);">🚪 Sign Out</button>
          <button class="btn btn-ghost" onclick="Profile.clearData()" style="color:var(--rose)">🗑️ Clear All Data</button>
        </div>
      </div>
      ` : ''}
    `;

    document.querySelectorAll('#saved-spills-list .spill-card').forEach(card => {
      card.addEventListener('click', () => App.navigate('reader', card.dataset.spillId));
    });

    if (isMe) {
      this._bindEmojiEdit();
    }
  },

  _bindEmojiEdit() {
    const btn = document.getElementById('btn-edit-emoji');
    if (!btn) return;
    btn.addEventListener('click', async () => {
      const currentEmoji = document.getElementById('profile-avatar-display').textContent;
      const newEmoji = prompt('Enter a single emoji for your profile picture:', currentEmoji);
      
      if (newEmoji && newEmoji.trim() !== '' && newEmoji !== currentEmoji) {
        // Grab the first 4 characters (sufficient for most compound emojis)
        const emoji = newEmoji.trim().substring(0, 4); 
        
        // Update local storage
        const user = await Storage.getUser();
        user.aliasEmoji = emoji;
        if (!user.preferences) user.preferences = {};
        user.preferences.aliasEmoji = emoji;
        await Storage.saveUser(user, true);

        // Update UI
        document.getElementById('profile-avatar-display').textContent = emoji;
        
        // Update sidebar
        const sidebarAvatar = document.getElementById('sidebar-avatar');
        if (sidebarAvatar) sidebarAvatar.textContent = emoji;

        // Sync to Supabase
        if (window.API && API.isLive) {
          await API.syncUserPreferences(user.preferences);
        }
        
        if (window.Utils && Utils.toast) {
          Utils.toast('Profile picture updated!', 'success');
        }
      }
    });
  },

  async _updateBadges(user, mySpills) {
    let changed = false;
    const add = (id) => {
      if (!user.badges.includes(id)) { user.badges.push(id); changed = true; }
    };

    if (user.spills >= 1)                   add('first_spill');
    if (user.teaPoints >= 100)              add('tea_master');
    if (user.spills >= 20)                  add('ghost_mode');
    if ((user.joinedGroups?.length || 0) >= 3) add('social');

    if (mySpills.some(s => Utils.totalReactions(s.reactions) >= 500)) add('hot_spiller');

    if (changed) await Storage.saveUser(user);
  },

  _renderAwards(spills) {
    const sorted = [...spills].sort((a, b) => Utils.totalReactions(b.reactions) - Utils.totalReactions(a.reactions));
    const top = sorted[0];
    const categories = {};
    spills.forEach(s => { categories[s.category] = (categories[s.category] || 0) + 1; });
    const topCategory = Object.entries(categories).sort((a, b) => b[1] - a[1])[0];

    return `
      <div class="trending-list">
        ${top ? `
        <div class="trending-item" style="cursor:pointer" onclick="App.navigate('reader','${top.id}')">
          <div class="trending-rank">🏆</div>
          <div class="trending-info">
            <div class="trending-title">Spill of the Month</div>
            <div class="trending-meta">"${Utils.escapeHtml(top.title.slice(0, 60))}..." · ${Utils.formatNumber(Utils.totalReactions(top.reactions))} reactions</div>
          </div>
        </div>
        ` : ''}
        ${topCategory ? `
        <div class="trending-item">
          <div class="trending-rank">📊</div>
          <div class="trending-info">
            <div class="trending-title">Hottest Category</div>
            <div class="trending-meta">${Utils.getCategory(topCategory[0])?.emoji || ''} ${Utils.getCategory(topCategory[0])?.name || topCategory[0]} — ${topCategory[1]} spills</div>
          </div>
        </div>
        ` : ''}
        <div class="trending-item">
          <div class="trending-rank">📈</div>
          <div class="trending-info">
            <div class="trending-title">Total Platform Activity</div>
            <div class="trending-meta">${spills.length} spills · ${spills.reduce((s, sp) => s + (sp.comments?.length || 0), 0)} comments · ${spills.reduce((s, sp) => s + Utils.totalReactions(sp.reactions), 0)} reactions</div>
          </div>
        </div>
      </div>
    `;
  },

  rerollIdentity() {
    Utils.toast('Identity reroll has been removed for a consistent profile experience.', 'info');
  },

  async changeUsername() {
    const currentName = document.querySelector('.profile-display-name')?.textContent || '';
    const newName = prompt("Enter a new custom username (or leave blank for a new random one):", currentName);
    
    if (newName === null) return; // User cancelled
    
    let finalName = newName.trim();
    if (finalName === '') {
      finalName = Utils.randomAlias().name;
    }
    
    if (finalName === currentName) return;

    if (window.API && API.isLive) {
      try {
        const currentUser = await Storage.getUser();
        const { error } = await API.client
          .from('users')
          .update({ username: finalName })
          .eq('auth_id', currentUser.id);
          
        if (error) {
          if (error.code === '23505') {
            Utils.toast('That username is already taken! Try another.', 'error');
          } else {
            Utils.toast('Failed to update username.', 'error');
          }
          return;
        }
        
        // Update local storage
        currentUser.alias = finalName;
        await Storage.saveUser(currentUser, true);
        
        Utils.toast('Username changed to ' + finalName, 'success');
        this.render(currentUser.id);
      } catch (err) {
        console.error(err);
        Utils.toast('An error occurred.', 'error');
      }
    } else {
      Utils.toast('Must be online to change username.', 'error');
    }
  },

  clearData() {
    if (confirm('Are you sure? This will delete ALL your spills, reactions, and profile data. You will be signed out.')) {
      localStorage.clear();
      sessionStorage.clear();
      Utils.toast('🗑️ All data cleared! Signing out...', 'info');
      setTimeout(() => {
        if (window.API && typeof API.signOut === 'function') {
          API.signOut();
        } else {
          window.location.replace(window.location.pathname || 'app.html');
        }
      }, 600);
    }
  },

  async deleteSpill(spillId) {
    if (!confirm('Are you sure you want to delete this spill?')) return;
    const spills = await Storage.getSpills();
    const newSpills = spills.filter(s => s.id !== spillId);
    await Storage.saveSpills(newSpills);

    const user = await Storage.getUser();
    if (user.mySpillIds) {
      user.mySpillIds = user.mySpillIds.filter(id => id !== spillId);
      await Storage.saveUser(user);
    }
  },

  async blockUser(userId) {
    if (!confirm('Are you sure you want to block this user? You will not see their posts and they will be removed from your friends.')) return;
    const currentUser = await Storage.getUser();
    if (currentUser.friends && currentUser.friends.includes(userId)) {
      await Storage.removeFriend(currentUser.id, userId);
    }
    await Storage.blockUser(userId);
    Utils.toast('User blocked.', 'success');
    App.navigate('feed');
  },

  showFriendSheet(userId) {
    const sheet = document.getElementById('friend-action-sheet');
    if (sheet) {
      sheet.classList.remove('hidden');
      requestAnimationFrame(() => sheet.classList.add('visible'));
    }
  },

  closeFriendSheet(event) {
    const sheet = document.getElementById('friend-action-sheet');
    if (sheet) {
      sheet.classList.remove('visible');
      setTimeout(() => sheet.classList.add('hidden'), 300);
    }
  },

  async cancelRequest(fromId, toId) {
    if (window.API && API.isLive) {
      await API.deleteFriendship(toId);
    }
    const user = await Storage.getUserById(fromId);
    if (user) {
      user.friendRequestsSent = (user.friendRequestsSent || []).filter(id => id !== toId);
      await Storage.saveUserById(user);
    }
    Utils.toast('Request cancelled.', 'info');
    this.render(toId);
  }
};
