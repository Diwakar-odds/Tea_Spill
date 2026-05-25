'use strict';

export const Notifications = {
  render() {
    const page = document.getElementById('page-notifications');
    const user = Storage.getUser();
    
    let notifications = user.notifications || [];
    // Sort newest first
    notifications = notifications.slice().sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

    page.innerHTML = `
      <div class="section-header" style="margin-bottom:var(--space-xl);">
        <div>
          <h1 class="section-title">🔔 Activity</h1>
          <p class="section-subtitle">Catch up on the latest tea</p>
        </div>
      </div>

      ${(user.friendRequestsReceived && user.friendRequestsReceived.length > 0) ? `
      <div style="margin-bottom: var(--space-xl)">
        <h3 class="section-title" style="font-size:var(--font-size-md);margin-bottom:var(--space-md)">🤝 Friend Requests</h3>
        <div style="display:flex; flex-direction:column; gap:var(--space-sm);">
          ${user.friendRequestsReceived.map(reqId => {
            const reqUser = Storage.getUserById(reqId);
            if (!reqUser) return '';
            return `
              <div style="display:flex; align-items:center; justify-content:space-between; padding:var(--space-md); background:var(--bg-card); border-radius:12px; border-left: 3px solid var(--primary)">
                <div style="display:flex; align-items:center; gap:var(--space-md); cursor:pointer" onclick="App.navigate('profile', '${reqUser.id}')">
                  <div class="avatar-small">${reqUser.aliasEmoji || '👻'}</div>
                  <div>
                    <div style="font-weight:600">${Utils.escapeHtml(reqUser.alias)}</div>
                    <div style="font-size:var(--font-size-xs); color:var(--text-tertiary)">Wants to be friends</div>
                  </div>
                </div>
                <div style="display:flex; gap:var(--space-xs);">
                  <button class="btn btn-primary btn-sm" onclick="Storage.acceptFriendRequest('${reqId}', '${user.id}'); Notifications.render()">Accept</button>
                  <button class="btn btn-ghost" style="padding:0 var(--space-sm); color:var(--text-tertiary)" onclick="Storage.declineFriendRequest('${reqId}', '${user.id}'); Notifications.render()">✕</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
      ` : ''}

      <div class="feed-list" id="notifications-list">
        ${notifications.length > 0
          ? notifications.map(n => this._notificationCard(n)).join('')
          : `<div class="empty-state">
               <div class="empty-state-icon">📭</div>
               <div class="empty-state-title">No new activity</div>
               <div class="empty-state-text">When someone reacts or comments on your spills, it'll show up here.</div>
             </div>`
        }
      </div>
    `;

    // Mark as read
    let updated = false;
    if (user.notifications) {
      user.notifications.forEach(n => {
        if (!n.read) {
          n.read = true;
          updated = true;
        }
      });
      if (updated) Storage.saveUser(user);
    }
  },

  _notificationCard(n) {
    const isUnread = !n.read;
    let icon = '🔔';
    let text = 'interacted with your spill';
    let subtext = `"${Utils.escapeHtml((n.spillTitle || '').slice(0, 50))}..."`;
    let onclick = `App.navigate('reader', '${n.spillId}')`;

    if (n.type === 'like') { icon = '❤️'; text = 'reacted to your spill'; }
    else if (n.type === 'comment') { icon = '💬'; text = 'commented on your spill'; }
    else if (n.type === 'friend_request') { icon = '🤝'; text = 'sent you a friend request'; subtext = 'Check your friend requests above'; onclick = `App.navigate('notifications')`; }
    else if (n.type === 'friend_accept') { icon = '🎉'; text = 'accepted your friend request'; subtext = 'You are now friends!'; onclick = `App.navigate('profile', '${n.actorId}')`; }
    else if (n.type === 'share') { icon = '📤'; text = 'shared a spill with you'; }

    return `
      <div class="notification-card" onclick="${onclick}" style="cursor:pointer; display:flex; gap:var(--space-md); padding:var(--space-md); background:var(--bg-card); border-bottom:1px solid var(--border-subtle); border-left:${isUnread ? '3px solid var(--primary)' : '3px solid transparent'};">
        <div style="font-size:1.5rem; display:flex; align-items:center;">${icon}</div>
        <div style="flex:1;">
          <div style="font-size:var(--font-size-sm); color:var(--text-primary);">
            <strong>${Utils.escapeHtml(n.actorName || 'Someone')}</strong> ${text}.
          </div>
          <div style="font-size:var(--font-size-xs); color:var(--text-muted); margin-top:2px;">
            ${subtext}
          </div>
          <div style="font-size:var(--font-size-xs); color:var(--text-tertiary); margin-top:4px;">
            ${n.timeAgo || 'Just now'}
          </div>
        </div>
      </div>
    `;
  },
  
  addNotification(type, spillId, spillTitle, actorName) {
    const user = Storage.getUser();
    if (!user.notifications) user.notifications = [];
    
    // Don't duplicate exact same notification (like from same user on same spill)
    const exists = user.notifications.find(n => n.type === type && n.spillId === spillId && n.actorName === actorName);
    if (exists) return;

    user.notifications.push({
      id: Utils.uid(),
      type,
      spillId,
      spillTitle,
      actorName,
      read: false,
      timeAgo: 'Just now',
      timestamp: Date.now()
    });
    
    // Keep max 50 — drop the oldest by timestamp
    if (user.notifications.length > 50) {
      user.notifications.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      user.notifications.length = 50;
    }
    Storage.saveUser(user);
  }
};
