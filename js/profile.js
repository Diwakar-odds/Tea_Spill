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

    const currentUser = Storage.getUser();
    const isMe = !userId || userId === currentUser.id;
    let user = isMe ? currentUser : Storage.getUserById(userId);
    let dbProfile = null;
    
    if (!user && window.API && API.isLive) {
      dbProfile = typeof API.getUserProfileById === 'function' 
        ? await API.getUserProfileById(userId) 
        : await API.getOrCreateUserProfile(userId);
        
      if (dbProfile) {
        user = {
          id: dbProfile.auth_id || dbProfile.id,
          alias: dbProfile.username || dbProfile.real_name || 'Unknown',
          aliasEmoji: dbProfile.preferences?.emoji || '👻',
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

    const spills = Storage.getSpills();
    let friendshipStatus = null; // 'none', 'pending_sent', 'pending_received', 'friends'

    if (window.API && API.isLive) {
      if (isMe && typeof API.getMyProfile === 'function') {
        try {
          dbProfile = await API.getMyProfile();
          const friendships = await API.getFriendships();
          const authId = await API.getCurrentUserId();
          
          if (dbProfile) {
            const mergedUser = { ...user };
            if (dbProfile.username) mergedUser.alias = dbProfile.username;
            if (typeof dbProfile.tea_points === 'number') mergedUser.teaPoints = dbProfile.tea_points;
            if (dbProfile.college_name) mergedUser.collegeName = dbProfile.college_name;
            if (dbProfile.department) mergedUser.department = dbProfile.department;
            if (dbProfile.section) mergedUser.section = dbProfile.section;
            if (!mergedUser.joined && dbProfile.created_at) mergedUser.joined = dbProfile.created_at;
            
            // Hydrate friends list from accepted friendships
            if (friendships && authId) {
              mergedUser.friends = friendships
                .filter(f => f.status === 'accepted')
                .map(f => f.requester_id === authId ? f.addressee_id : f.requester_id);
            }
            
            user = mergedUser;
            Storage.saveUser(user, true);
          }
        } catch (err) {
          console.warn('[Profile] Failed to load live profile data:', err);
        }
      } else if (!isMe && typeof API.searchUsers === 'function') {
        try {
          const friendships = await API.getFriendships();
          const authId = await API.getCurrentUserId();
          const rel = friendships.find(f => f.requester_id === userId || f.addressee_id === userId);
          if (rel) {
            if (rel.status === 'accepted') friendshipStatus = 'friends';
            else if (rel.status === 'pending') {
              if (rel.requester_id === authId) friendshipStatus = 'pending_sent';
              else friendshipStatus = 'pending_received';
            }
          }
        } catch (err) {
          console.warn('[Profile] Failed to load live friendships:', err);
        }
      }
    }

    // Pre-fetch missing friend profiles before rendering
    if (user.friends && user.friends.length > 0 && window.API && API.isLive) {
      for (const fId of user.friends) {
        if (!Storage.getUserById(fId)) {
          try {
            const fp = await API.getUserProfileById(fId);
            if (fp) {
              Storage.saveUser({
                id: fp.auth_id || fp.id,
                alias: fp.username || fp.real_name || 'Unknown',
                aliasEmoji: fp.preferences?.emoji || '👻',
                collegeName: fp.college_name,
                department: fp.department,
                section: fp.section,
                teaPoints: fp.tea_points
              }, true);
            }
          } catch(e) {
            console.warn('[Profile] Failed to fetch missing friend:', fId);
          }
        }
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

    // Calculate derived stats
    user.mySpillIds = user.mySpillIds || [];
    const mySpills = spills.filter(s => user.mySpillIds.includes(s.id));
    const totalReactionsReceived = mySpills.reduce((sum, s) => sum + Utils.totalReactions(s.reactions), 0);

    // Badge logic
    user.badges = user.badges || [];
    this._updateBadges(user, mySpills);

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

    if (isLiveMode && friendshipStatus !== null) {
      if (friendshipStatus === 'friends') {
         friendButtonHtml = `<button class="btn btn-secondary" style="border-radius: 20px;" onclick="Storage.removeFriend('${currentUser.id}', '${userId}'); Profile.render('${userId}')">👥 Friends</button>
                    <button class="btn btn-primary btn-glow" style="border-radius: 20px;" onclick="App.navigate('chat-thread', '${userId}')">💬 Message</button>`;
      } else if (friendshipStatus === 'pending_sent') {
         friendButtonHtml = `<button class="btn btn-secondary" style="border-radius: 20px;">⏳ Request Sent</button>`;
      } else if (friendshipStatus === 'pending_received') {
         friendButtonHtml = `<button class="btn btn-primary btn-glow" style="border-radius: 20px;" onclick="Storage.acceptFriendRequest('${userId}', '${currentUser.id}'); Profile.render('${userId}')">Accept Request</button>`;
      }
    } else {
      if (currentUser.friends && currentUser.friends.includes(userId)) {
         friendButtonHtml = `<button class="btn btn-secondary" style="border-radius: 20px;" onclick="Storage.removeFriend('${currentUser.id}', '${userId}'); Profile.render('${userId}')">👥 Friends</button>
                    <button class="btn btn-primary btn-glow" style="border-radius: 20px;" onclick="App.navigate('chat-thread', '${userId}')">💬 Message</button>`;
      } else if (currentUser.friendRequestsSent && currentUser.friendRequestsSent.includes(userId)) {
         friendButtonHtml = `<button class="btn btn-secondary" style="border-radius: 20px;">⏳ Request Sent</button>`;
      } else if (currentUser.friendRequestsReceived && currentUser.friendRequestsReceived.includes(userId)) {
         friendButtonHtml = `<button class="btn btn-primary btn-glow" style="border-radius: 20px;" onclick="Storage.acceptFriendRequest('${userId}', '${currentUser.id}'); Profile.render('${userId}')">Accept Request</button>`;
      }
    }

    if (!friendButtonHtml) {
       friendButtonHtml = `<button class="btn btn-primary btn-glow" style="border-radius: 20px;" onclick="Storage.sendFriendRequest('${currentUser.id}', '${userId}'); setTimeout(()=>Profile.render('${userId}'), 500)">➕ Add Friend</button>`;
    }

    page.innerHTML = `
      <div class="profile-header-section">
        <div class="profile-avatar-large">${user.aliasEmoji}</div>
        <h1 class="profile-display-name">${Utils.escapeHtml(user.alias)}</h1>
        <p class="profile-college-info">
          Campus Tea Spiller · Joined ${joinedLabel}
        </p>

        <div class="profile-stats">
          <div class="profile-stat">
            <div class="profile-stat-value">${user.teaPoints}</div>
            <div class="profile-stat-label">🍵 Tea Points</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-value">${user.spills || mySpills.length}</div>
            <div class="profile-stat-label">Spills</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-value">${user.friends ? user.friends.length : 0}</div>
            <div class="profile-stat-label">Friends</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-value">${totalReactionsReceived}</div>
            <div class="profile-stat-label">Received</div>
          </div>
        </div>

        ${!isMe ? `
          <div style="margin-top:var(--space-lg); display:flex; justify-content:center; gap:var(--space-sm);">
            ${friendButtonHtml}
            <button class="btn btn-secondary" style="border-radius: 20px; color: var(--rose);" onclick="Profile.blockUser('${userId}')">🚫 Block</button>
          </div>
        ` : ''}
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
      <div style="margin-bottom:var(--space-3xl)">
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
      <div style="margin-bottom:var(--space-3xl)">
        <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">☕ My Spills (${mySpills.length})</h2>
        <div class="feed-list" id="my-spills-list">
          ${mySpills.length > 0
            ? mySpills.reverse().map(s => Feed._spillCard(s, { isOwner: true })).join('')
            : `<div class="empty-state">
                 <div class="empty-state-icon">👻</div>
                 <div class="empty-state-title">You're a ghost...</div>
                 <div class="empty-state-text">You haven't posted any anonymous tea yet.</div>
               </div>`
          }
        </div>
      </div>

      <!-- Friends List -->
      ${user.friends && user.friends.length > 0 ? `
      <div style="margin-bottom:var(--space-3xl)">
        <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">👥 Friends (${user.friends.length})</h2>
        <div style="display:flex; flex-direction:column; gap:var(--space-sm)">
          ${user.friends.map(friendId => {
            const f = Storage.getUserById(friendId);
            return f ? `
            <div class="trending-item" style="cursor:pointer; display:flex; align-items:center; gap:var(--space-md); padding:var(--space-sm); background:var(--bg-card); border-radius:12px; margin-bottom:var(--space-xs);" onclick="App.navigate('profile','${f.id}')">
              <div class="avatar-small">${f.aliasEmoji || '👻'}</div>
              <div class="trending-info">
                <div class="trending-title" style="font-weight:600">${Utils.escapeHtml(f.alias)}</div>
                <div class="trending-meta" style="font-size:var(--font-size-xs); color:var(--text-tertiary)">${Utils.escapeHtml(f.collegeName || 'Unknown College')}</div>
              </div>
            </div>` : '';
          }).join('')}
        </div>
      </div>
      ` : ''}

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
            ? user.savedSpills.map(id => {
                const spill = spills.find(s => s.id === id);
                return spill ? Feed._spillCard(spill) : '';
              }).join('')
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
          <button class="btn btn-ghost" onclick="API.signOut()" style="color:var(--text-secondary); border: 1px solid var(--border-default);">🚪 Sign Out</button>
          <button class="btn btn-ghost" onclick="Profile.clearData()" style="color:var(--rose)">🗑️ Clear All Data</button>
        </div>
      </div>
      ` : ''}
    `;

    // Bind saved spill cards
    document.querySelectorAll('#saved-spills-list .spill-card').forEach(card => {
      card.addEventListener('click', () => App.navigate('reader', card.dataset.spillId));
    });
  },

  _updateBadges(user, mySpills) {
    let changed = false;
    const add = (id) => {
      if (!user.badges.includes(id)) { user.badges.push(id); changed = true; }
    };

    if (user.spills >= 1)                   add('first_spill');
    if (user.teaPoints >= 100)              add('tea_master');
    if (user.spills >= 20)                  add('ghost_mode');
    if ((user.joinedGroups?.length || 0) >= 3) add('social');

    // Hot spiller: at least one spill with 500+ reactions
    if (mySpills.some(s => Utils.totalReactions(s.reactions) >= 500)) add('hot_spiller');

    if (changed) Storage.saveUser(user);
  },

  _renderAwards(spills) {
    // Top spill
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

  clearData() {
    if (confirm('Are you sure? This will delete ALL your spills, reactions, and profile data. You will be signed out.')) {
      // Clear everything local first
      localStorage.clear();
      sessionStorage.clear();
      Utils.toast('🗑️ All data cleared! Signing out...', 'info');
      // Delegate to API.signOut which revokes the cloud session,
      // clears WebView cookies, and redirects to the login screen.
      setTimeout(() => {
        if (window.API && typeof API.signOut === 'function') {
          API.signOut();
        } else {
          window.location.replace(window.location.pathname || 'app.html');
        }
      }, 600);
    }
  },

  deleteSpill(spillId) {
    if (!confirm('Are you sure you want to delete this spill?')) return;
    const spills = Storage.getSpills();
    const newSpills = spills.filter(s => s.id !== spillId);
    Storage.saveSpills(newSpills);

    const user = Storage.getUser();
    if (user.mySpillIds) {
      user.mySpillIds = user.mySpillIds.filter(id => id !== spillId);
      Storage.saveUser(user);
    }
  },

  blockUser(userId) {
    if (!confirm('Are you sure you want to block this user? You will not see their posts.')) return;
    Storage.blockUser(userId);
    Utils.toast('User blocked.', 'success');
    App.navigate('feed');
  }
};
