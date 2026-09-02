'use strict';

export const Notifications = {
  async render() {
    const page = document.getElementById('page-notifications');
    const user = await Storage.getUser();
    
    let dbNotifications = [];
    let pendingRequests = [];

    if (window.API && API.isLive) {
       // Fetch live notifications
       dbNotifications = await API.getNotifications();
       
       // Fetch pending friend requests for me
       const friendships = await API.getFriendships();
       pendingRequests = friendships.filter(f => f.status === 'pending' && f.addressee_id === user.id);
    } else {
       // Local fallback
       dbNotifications = user.notifications || [];
       pendingRequests = (user.friendRequestsReceived || []).map(id => ({ requester_id: id, id: 'local_' + id }));
    }

    // Sort newest first
    const sortedNotifications = dbNotifications.slice().sort((a, b) => {
       const tA = new Date(a.created_at || a.timestamp || 0).getTime();
       const tB = new Date(b.created_at || b.timestamp || 0).getTime();
       return tB - tA;
    });

    let html = `
      <div class="section-header" style="margin-bottom:var(--space-xl);">
        <div>
          <h1 class="section-title">🔔 Activity</h1>
          <p class="section-subtitle">Catch up on the latest tea</p>
        </div>
      </div>
    `;

    if (pendingRequests.length > 0) {
      html += `
      <div style="margin-bottom: var(--space-xl)">
        <h3 class="section-title" style="font-size:var(--font-size-md);margin-bottom:var(--space-md)">🤝 Friend Requests</h3>
        <div style="display:flex; flex-direction:column; gap:var(--space-sm);">
      `;
      
      for (const req of pendingRequests) {
        let reqUser = Storage.getUserById(req.requester_id);
        if (!reqUser && window.API && API.isLive) {
           const uData = await API.getOrCreateUserProfile(req.requester_id);
           if (uData) reqUser = { id: req.requester_id, alias: uData.username, aliasEmoji: '👤' };
        }
        
        if (!reqUser) continue;
        
        html += `
          <div style="display:flex; align-items:center; justify-content:space-between; padding:var(--space-md); background:var(--bg-card); border-radius:12px; border-left: 3px solid var(--primary)">
            <div style="display:flex; align-items:center; gap:var(--space-md); cursor:pointer" onclick="App.navigate('profile', '${reqUser.id}')">
              <div class="avatar-small">${reqUser.aliasEmoji || '👤'}</div>
              <div>
                <div style="font-weight:600">${Utils.escapeHtml(reqUser.alias || 'Tea User')}</div>
                <div style="font-size:var(--font-size-xs); color:var(--text-tertiary)">Wants to be friends</div>
              </div>
            </div>
            <div style="display:flex; gap:var(--space-xs);">
              <button class="btn btn-primary btn-sm" onclick="Storage.acceptFriendRequest('${reqUser.id}', '${user.id}'); setTimeout(() => Notifications.render(), 500)">Accept</button>
              <button class="btn btn-ghost" style="padding:0 var(--space-sm); color:var(--text-tertiary)" onclick="Storage.declineFriendRequest('${reqUser.id}', '${user.id}'); setTimeout(() => Notifications.render(), 500)">✕</button>
            </div>
          </div>
        `;
      }
      
      html += `
        </div>
      </div>
      `;
    }

    html += `
      <div class="feed-list" id="notifications-list">
    `;

    if (sortedNotifications.length > 0) {
       for (const n of sortedNotifications) {
          html += await this._notificationCard(n);
       }
    } else {
       html += `
         <div class="empty-state">
           <div class="empty-state-icon">📭</div>
           <div class="empty-state-title">No new activity</div>
           <div class="empty-state-text">When someone reacts or comments on your spills, it'll show up here.</div>
         </div>
       `;
    }

    html += `</div>`;
    page.innerHTML = html;

    // Mark as read locally or remotely
    if (window.API && API.isLive) {
      const authId = await API.getCurrentUserId();
      if (authId) {
        API.client.from('notifications').update({ read: true }).eq('user_id', authId).eq('read', false).then();
      }
    } else if (user.notifications) {
      let updated = false;
      user.notifications.forEach(n => {
        if (!n.read) { n.read = true; updated = true; }
      });
      if (updated) Storage.saveUser(user);
    }
    
    if (typeof window.App !== 'undefined' && App.updateUnreadBadge) {
      App.updateUnreadBadge(0);
    }
  },

  async _notificationCard(n) {
    const isUnread = !n.read;
    let icon = '🔔';
    let text = 'interacted with your content';
    let subtext = n.body || `"${Utils.escapeHtml((n.spillTitle || '').slice(0, 50))}..."`;
    let onclick = `App.navigate('feed')`;

    if (n.type === 'like') { icon = '❤️'; text = 'reacted to your spill'; onclick = `App.navigate('reader', '${n.reference_id}')`; }
    else if (n.type === 'comment') { icon = '💬'; text = 'commented on your spill'; onclick = `App.navigate('reader', '${n.reference_id}')`; }
    else if (n.type === 'friend_request') { icon = '🤝'; text = 'sent you a friend request'; subtext = 'Check your friend requests above'; onclick = `App.navigate('profile', '${n.actor_id}')`; }
    else if (n.type === 'friend_accept') { icon = '🎉'; text = 'accepted your friend request'; subtext = 'You are now friends!'; onclick = `App.navigate('profile', '${n.actor_id}')`; }
    else if (n.type === 'message') { icon = '💬'; text = 'sent you a message'; onclick = `App.navigate('chat-thread', '${n.actor_id}')`; }
    else if (n.type === 'share') { icon = '📤'; text = 'shared a spill with you'; }

    let actorName = n.actorName || 'Someone';
    if (n.actor_id && window.API && API.isLive) {
       let actorUser = await Storage.getUserById(n.actor_id);
       if (!actorUser) {
          const uData = await API.getOrCreateUserProfile(n.actor_id);
          if (uData) actorUser = { alias: uData.username };
       }
       if (actorUser) actorName = actorUser.alias || 'Tea User';
    }

    const timeAgoStr = n.created_at ? Utils.formatDate(new Date(n.created_at)) : (n.timeAgo || 'Just now');

    return `
      <div class="notification-card" onclick="${onclick}" style="cursor:pointer; display:flex; gap:var(--space-md); padding:var(--space-md); background:var(--bg-card); border-bottom:1px solid var(--border-subtle); border-left:${isUnread ? '3px solid var(--primary)' : '3px solid transparent'};">
        <div style="font-size:1.5rem; display:flex; align-items:center;">${icon}</div>
        <div style="flex:1;">
          <div style="font-size:var(--font-size-sm); color:var(--text-primary);">
            <strong>${Utils.escapeHtml(actorName)}</strong> ${text}.
          </div>
          <div style="font-size:var(--font-size-xs); color:var(--text-muted); margin-top:2px;">
            ${subtext}
          </div>
          <div style="font-size:var(--font-size-xs); color:var(--text-tertiary); margin-top:4px;">
            ${timeAgoStr}
          </div>
        </div>
      </div>
    `;
  },
  
  async addNotification(type, spillId, spillTitle, actorName) {
    const user = await Storage.getUser();
    if (!user.notifications) user.notifications = [];
    
    // Local mock logic only
    const exists = user.notifications.find(n => n.type === type && n.reference_id === spillId && n.actorName === actorName);
    if (exists) return;

    user.notifications.push({
      id: Utils.uid(),
      type,
      reference_id: spillId,
      spillTitle,
      actorName,
      read: false,
      timeAgo: 'Just now',
      timestamp: Date.now()
    });
    
    if (user.notifications.length > 50) {
      user.notifications.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      user.notifications.length = 50;
    }
    Storage.saveUser(user);
  }
};
