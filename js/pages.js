/* ═══════════════════════════════════════════════════
   TEA SPILL ☕ — Pages, Groups, Channels Module
   Full interactivity: follow, join, subscribe,
   view detail, post within communities.
   ═══════════════════════════════════════════════════ */

'use strict';

export const Pages = {

  /* ═══════ PAGES ═══════ */

  async renderPages() {
    const page = document.getElementById('page-pages');
    if (!page) return;

    const user = (await Storage.getUser()) || {};
    const pages = (await Storage.getPages()) || [];

    page.innerHTML = `
      <div class="pages-hero">
        <div class="pages-hero-emoji">📄</div>
        <h1 class="pages-hero-title">Pages</h1>
        <p class="pages-hero-desc">Follow curated pages for the hottest tea across topics and campuses</p>
      </div>

      <div class="search-bar">
        <input type="search" id="pages-search" placeholder="Search pages..." />
      </div>

      <div class="community-grid" id="pages-grid">
        ${pages.length > 0 
          ? pages.map(p => this._pageCard(p, user)).join('') 
          : `<div class="empty-state" style="grid-column:1/-1"><p style="color:var(--text-tertiary)">No pages available.</p></div>`}
      </div>
    `;

    this._bindPageEvents(pages);
  },

  _pageCard(p, user) {
    const followedList = (user && user.followedPages) || [];
    const isFollowed = followedList.includes(p.id);
    return `
      <div class="community-card" data-page-id="${p.id}" onclick="Pages.renderPageDetail('${p.id}')" style="cursor:pointer">
        <div class="community-card-banner"></div>
        <div class="community-card-body">
          <div class="community-card-icon">${p.icon}</div>
          <div class="community-card-name">${Utils.escapeHtml(p.name)}</div>
          <div class="community-card-desc">${Utils.escapeHtml(p.desc)}</div>
          <div class="community-card-meta">
            <span>${Utils.formatNumber(p.followers || 0)} followers</span>
            <button class="btn btn-sm ${isFollowed ? 'btn-primary' : 'btn-ghost'}"
                    onclick="event.stopPropagation(); Pages.toggleFollow('${p.id}')">
              ${isFollowed ? '✓ Following' : '+ Follow'}
            </button>
          </div>
        </div>
      </div>
    `;
  },

  async toggleFollow(pageId) {
    if (typeof window.App !== 'undefined' && App.requireVerified && !App.requireVerified('follow pages')) {
      return;
    }

    const user = (await Storage.getUser()) || {};
    if (!user.followedPages) user.followedPages = [];

    const pages = (await Storage.getPages()) || [];
    const pg = pages.find(p => p.id === pageId);
    if (!pg) return;

    const idx = user.followedPages.indexOf(pageId);
    if (idx > -1) {
      user.followedPages.splice(idx, 1);
      pg.followers = Math.max(0, (pg.followers || 1) - 1);
      Utils.toast('📄 Unfollowed page', 'info');
    } else {
      user.followedPages.push(pageId);
      pg.followers = (pg.followers || 0) + 1;
      user.teaPoints = (user.teaPoints || 0) + 2;
      Utils.toast('📄 Following page!', 'success');
    }

    await Storage.saveUser(user);
    await Storage.savePages(pages);
    this.renderPages();
  },

  async renderPageDetail(pageId) {
    const pages = (await Storage.getPages()) || [];
    const pg = pages.find(p => p.id === pageId);
    if (!pg) return;

    const spills = ((await Storage.getSpills()) || []).filter(s => s.pageId === pageId);
    const user = (await Storage.getUser()) || {};
    const followedList = user.followedPages || [];
    const isFollowed = followedList.includes(pageId);

    const page = document.getElementById('page-pages');
    if (!page) return;

    page.innerHTML = `
      <div class="college-detail-header">
        <div class="college-detail-icon">${pg.icon}</div>
        <h1 class="college-detail-name">${Utils.escapeHtml(pg.name)}</h1>
        <p class="college-detail-location">${Utils.escapeHtml(pg.desc)}</p>
        <div class="college-detail-stats">
          <div class="profile-stat">
            <div class="profile-stat-value">${Utils.formatNumber(pg.followers || 0)}</div>
            <div class="profile-stat-label">Followers</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-value">${pg.posts || spills.length}</div>
            <div class="profile-stat-label">Posts</div>
          </div>
        </div>
        <div style="margin-top: var(--space-lg);">
          <button class="btn ${isFollowed ? 'btn-primary' : 'btn-ghost'}"
                  onclick="Pages.toggleFollow('${pg.id}'); Pages.renderPageDetail('${pg.id}');">
            ${isFollowed ? '✓ Following' : '+ Follow'}
          </button>
        </div>
      </div>

      <div class="feed-list">
        ${spills.length > 0
          ? spills.map(s => Feed._spillCard(s)).join('')
          : `<div class="empty-state">
               <div class="empty-state-icon">📄</div>
               <div class="empty-state-title">No posts on this page yet</div>
               <div class="empty-state-text">Spills tagged to this page will appear here.</div>
             </div>`}
      </div>

      <button class="reader-back" onclick="Pages.renderPages()" style="margin-top:var(--space-2xl)">
        ← Back to all pages
      </button>
    `;
  },

  _bindPageEvents(pages) {
    const search = document.getElementById('pages-search');
    if (search) {
      search.addEventListener('input', Utils.debounce(async () => {
        const q = search.value.toLowerCase().trim();
        const user = (await Storage.getUser()) || {};
        const filtered = q
          ? pages.filter(p => (p.name || '').toLowerCase().includes(q) || (p.desc || '').toLowerCase().includes(q))
          : pages;
        const grid = document.getElementById('pages-grid');
        if (grid) {
          grid.innerHTML = filtered.length > 0
            ? filtered.map(p => this._pageCard(p, user)).join('')
            : `<div class="empty-state" style="grid-column:1/-1"><p style="color:var(--text-tertiary)">No matching pages found.</p></div>`;
        }
      }, 150));
    }
  },

  /* ═══════ GROUPS ═══════ */

  async renderGroups() {
    const page = document.getElementById('page-groups');
    if (!page) return;

    const user = (await Storage.getUser()) || {};
    const groups = (await Storage.getGroups()) || [];

    page.innerHTML = `
      <div class="pages-hero">
        <div class="pages-hero-emoji">👥</div>
        <h1 class="pages-hero-title">Groups</h1>
        <p class="pages-hero-desc">Join private and public groups to spill tea with your tribe</p>
      </div>

      <div class="search-bar">
        <input type="search" id="groups-search" placeholder="Search groups..." />
      </div>

      <div class="community-grid" id="groups-grid">
        ${groups.length > 0 
          ? groups.map(g => this._groupCard(g, user)).join('')
          : `<div class="empty-state" style="grid-column:1/-1"><p style="color:var(--text-tertiary)">No groups available.</p></div>`}
      </div>
    `;

    this._bindGroupEvents(groups);
  },

  _groupCard(g, user) {
    const joinedList = (user && user.joinedGroups) || [];
    const isJoined = joinedList.includes(g.id);
    const typeClass = g.type === 'public' ? 'group-type-public' : g.type === 'private' ? 'group-type-private' : 'group-type-secret';
    const typeLabel = (g.type || 'public').charAt(0).toUpperCase() + (g.type || 'public').slice(1);
    const banner = g.type === 'secret'
      ? 'linear-gradient(135deg, #1a1a2e, #16213e)'
      : g.type === 'private'
        ? 'linear-gradient(135deg, #f59e0b, #d97706)'
        : 'var(--gradient-primary)';

    return `
      <div class="community-card" data-group-id="${g.id}" onclick="Pages.renderGroupDetail('${g.id}')" style="cursor:pointer">
        <div class="community-card-banner" style="background:${banner}"></div>
        <div class="community-card-body">
          <div class="community-card-icon">${g.icon}</div>
          <div class="community-card-name">${Utils.escapeHtml(g.name)}</div>
          <div class="community-card-desc">${Utils.escapeHtml(g.desc)}</div>
          <div class="community-card-meta">
            <span class="group-type ${typeClass}">${g.type === 'secret' ? '🔒' : g.type === 'private' ? '🔐' : '🌐'} ${typeLabel}</span>
            <button class="btn btn-sm ${isJoined ? 'btn-primary' : 'btn-ghost'}"
                    onclick="event.stopPropagation(); Pages.toggleJoinGroup('${g.id}')">
              ${isJoined ? '✓ Joined' : '+ Join'}
            </button>
          </div>
          <div style="font-size:var(--font-size-xs);color:var(--text-muted);margin-top:var(--space-sm)">
            ${Utils.formatNumber(g.members || 0)} members
          </div>
        </div>
      </div>
    `;
  },

  async toggleJoinGroup(groupId) {
    if (typeof window.App !== 'undefined' && App.requireVerified && !App.requireVerified('join groups')) {
      return;
    }

    const user = (await Storage.getUser()) || {};
    if (!user.joinedGroups) user.joinedGroups = [];

    const groups = (await Storage.getGroups()) || [];
    const grp = groups.find(g => g.id === groupId);
    if (!grp) return;

    const idx = user.joinedGroups.indexOf(groupId);
    if (idx > -1) {
      user.joinedGroups.splice(idx, 1);
      grp.members = Math.max(0, (grp.members || 1) - 1);
      Utils.toast('👥 Left group', 'info');
    } else {
      if (grp.type === 'secret') {
        Utils.toast('🔒 This group is invite-only', 'error');
        return;
      }
      user.joinedGroups.push(groupId);
      grp.members = (grp.members || 0) + 1;
      user.teaPoints = (user.teaPoints || 0) + 3;
      Utils.toast(`👥 Joined ${grp.name}!`, 'success');
    }

    await Storage.saveUser(user);
    await Storage.saveGroups(groups);
    this.renderGroups();
  },

  async renderGroupDetail(groupId) {
    const groups = (await Storage.getGroups()) || [];
    const grp = groups.find(g => g.id === groupId);
    if (!grp) return;

    const user = (await Storage.getUser()) || {};
    const joinedList = user.joinedGroups || [];
    const isJoined = joinedList.includes(groupId);
    const spills = ((await Storage.getSpills()) || []).filter(s => s.groupId === groupId);
    const messages = grp.messages || [];

    const page = document.getElementById('page-groups');
    if (!page) return;

    page.innerHTML = `
      <button class="reader-back" onclick="Pages.renderGroups()">← Back to groups</button>

      <div class="college-detail-header">
        <div class="college-detail-icon">${grp.icon}</div>
        <h1 class="college-detail-name">${Utils.escapeHtml(grp.name)}</h1>
        <p class="college-detail-location">${Utils.escapeHtml(grp.desc)}</p>
        <div class="college-detail-stats">
          <div class="profile-stat">
            <div class="profile-stat-value">${Utils.formatNumber(grp.members || 0)}</div>
            <div class="profile-stat-label">Members</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-value">${spills.length}</div>
            <div class="profile-stat-label">Spills</div>
          </div>
        </div>
      </div>

      <!-- Group Chat -->
      <div style="margin-bottom:var(--space-2xl)">
        <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">💬 Group Chat</h2>
        ${isJoined ? `
          <div class="group-chat-box" id="group-chat-box" style="background:var(--bg-card);border:1px solid var(--border-subtle);border-radius:var(--radius-lg);padding:var(--space-lg);max-height:300px;overflow-y:auto;margin-bottom:var(--space-md)">
            ${messages.length > 0
              ? messages.map(m => `
                <div class="comment" style="border-bottom:1px solid var(--border-subtle);padding-bottom:var(--space-md);margin-bottom:var(--space-md)">
                  <div class="comment-avatar">${m.emoji || '👤'}</div>
                  <div class="comment-content">
                    <div class="comment-author">${Utils.escapeHtml(m.alias || 'Anonymous')}</div>
                    <div class="comment-time">${m.time || 'Just now'}</div>
                    <div class="comment-body">${Utils.escapeHtml(m.body || '')}</div>
                  </div>
                </div>
              `).join('')
              : '<p style="color:var(--text-muted);text-align:center;padding:var(--space-xl)">No messages yet. Start the conversation! 💬</p>'
            }
          </div>
          <div class="comment-input-wrapper">
            <textarea id="group-chat-input" placeholder="Type a message..." rows="2"></textarea>
            <button class="btn btn-primary btn-sm" onclick="Pages.sendGroupMessage('${groupId}')" style="align-self:flex-end">Send</button>
          </div>
        ` : `
          <div class="empty-state" style="padding:var(--space-xl)">
            <div class="empty-state-text">Join this group to access the chat</div>
            <button class="btn btn-primary" onclick="Pages.toggleJoinGroup('${groupId}').then(() => Pages.renderGroupDetail('${groupId}'))" style="margin-top:var(--space-lg)">+ Join Group</button>
          </div>
        `}
      </div>

      <!-- Group Spills -->
      <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">🍵 Group Spills</h2>
      <div class="feed-list" id="group-spills-list">
        ${spills.length > 0
          ? spills.map(s => Feed._spillCard(s)).join('')
          : `<div class="empty-state">
               <div class="empty-state-icon">👥</div>
               <div class="empty-state-title">No spills in this group yet</div>
             </div>`}
      </div>
    `;

    // Auto-scroll chat to bottom
    const chatBox = document.getElementById('group-chat-box');
    if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;
  },

  async sendGroupMessage(groupId) {
    if (typeof window.App !== 'undefined' && App.requireVerified && !App.requireVerified('send group messages')) {
      return;
    }

    const input = document.getElementById('group-chat-input');
    if (!input) return;
    const body = input.value.trim();
    if (!body) return;

    const groups = (await Storage.getGroups()) || [];
    const grp = groups.find(g => g.id === groupId);
    if (!grp) return;

    if (!grp.messages) grp.messages = [];
    const user = (await Storage.getUser()) || {};
    const aliasName = user.alias || 'Tea User';
    const aliasEmoji = user.aliasEmoji || '👤';
    grp.messages.push({
      alias: aliasName,
      emoji: aliasEmoji,
      body,
      time: 'Just now'
    });

    await Storage.saveGroups(groups);
    user.teaPoints = (user.teaPoints || 0) + 1;
    await Storage.saveUser(user);

    this.renderGroupDetail(groupId);
    Utils.toast('💬 Message sent!', 'success');
  },

  _bindGroupEvents(groups) {
    const search = document.getElementById('groups-search');
    if (search) {
      search.addEventListener('input', Utils.debounce(async () => {
        const q = search.value.toLowerCase().trim();
        const user = (await Storage.getUser()) || {};
        const filtered = q ? groups.filter(g => (g.name || '').toLowerCase().includes(q) || (g.desc || '').toLowerCase().includes(q)) : groups;
        const grid = document.getElementById('groups-grid');
        if (grid) {
          grid.innerHTML = filtered.length > 0
            ? filtered.map(g => this._groupCard(g, user)).join('')
            : `<div class="empty-state" style="grid-column:1/-1"><p style="color:var(--text-tertiary)">No matching groups found.</p></div>`;
        }
      }, 150));
    }
  },

  /* ═══════ CHANNELS ═══════ */

  async renderChannels() {
    const page = document.getElementById('page-channels');
    if (!page) return;

    const user = (await Storage.getUser()) || {};
    const channels = (await Storage.getChannels()) || [];

    page.innerHTML = `
      <div class="pages-hero">
        <div class="pages-hero-emoji">📢</div>
        <h1 class="pages-hero-title">Channels</h1>
        <p class="pages-hero-desc">Subscribe to broadcast channels for curated tea delivered to your feed</p>
      </div>

      <div class="search-bar">
        <input type="search" id="channels-search" placeholder="Search channels..." />
      </div>

      <div class="community-grid" id="channels-grid">
        ${channels.length > 0
          ? channels.map(c => this._channelCard(c, user)).join('')
          : `<div class="empty-state" style="grid-column:1/-1"><p style="color:var(--text-tertiary)">No channels available.</p></div>`}
      </div>
    `;

    this._bindChannelEvents(channels);
  },

  _channelCard(c, user) {
    const subscribedList = (user && user.subscribedChannels) || [];
    const isSub = subscribedList.includes(c.id);
    return `
      <div class="community-card" data-channel-id="${c.id}" onclick="Pages.renderChannelDetail('${c.id}')" style="cursor:pointer">
        <div class="community-card-banner" style="background:linear-gradient(135deg,#7c3aed,#6d28d9)"></div>
        <div class="community-card-body">
          <div class="community-card-icon">${c.icon}</div>
          <div class="community-card-name">${Utils.escapeHtml(c.name)}</div>
          <div class="community-card-desc">${Utils.escapeHtml(c.desc)}</div>
          <div class="community-card-meta">
            <div class="channel-subscribers">
              <span class="subscriber-dot"></span>
              <span>${Utils.formatNumber(c.subscribers || 0)} subscribers</span>
            </div>
            <button class="btn btn-sm ${isSub ? 'btn-primary' : 'btn-ghost'}"
                    onclick="event.stopPropagation(); Pages.toggleSubscribe('${c.id}')">
              ${isSub ? '🔔 Subscribed' : '+ Subscribe'}
            </button>
          </div>
        </div>
      </div>
    `;
  },

  async toggleSubscribe(channelId) {
    if (typeof window.App !== 'undefined' && App.requireVerified && !App.requireVerified('subscribe to channels')) {
      return;
    }

    const user = (await Storage.getUser()) || {};
    if (!user.subscribedChannels) user.subscribedChannels = [];

    const channels = (await Storage.getChannels()) || [];
    const ch = channels.find(c => c.id === channelId);
    if (!ch) return;

    const idx = user.subscribedChannels.indexOf(channelId);
    if (idx > -1) {
      user.subscribedChannels.splice(idx, 1);
      ch.subscribers = Math.max(0, (ch.subscribers || 1) - 1);
      Utils.toast('📢 Unsubscribed', 'info');
    } else {
      user.subscribedChannels.push(channelId);
      ch.subscribers = (ch.subscribers || 0) + 1;
      user.teaPoints = (user.teaPoints || 0) + 2;
      Utils.toast('🔔 Subscribed!', 'success');
    }

    await Storage.saveUser(user);
    await Storage.saveChannels(channels);
    this.renderChannels();
  },

  async renderChannelDetail(channelId) {
    const channels = (await Storage.getChannels()) || [];
    const ch = channels.find(c => c.id === channelId);
    if (!ch) return;

    const user = (await Storage.getUser()) || {};
    const subscribedList = user.subscribedChannels || [];
    const isSub = subscribedList.includes(channelId);
    const broadcasts = ch.broadcasts || [];

    const page = document.getElementById('page-channels');
    if (!page) return;

    page.innerHTML = `
      <button class="reader-back" onclick="Pages.renderChannels()">← Back to channels</button>

      <div class="college-detail-header">
        <div class="college-detail-icon">${ch.icon}</div>
        <h1 class="college-detail-name">${Utils.escapeHtml(ch.name)}</h1>
        <p class="college-detail-location">${Utils.escapeHtml(ch.desc)}</p>
        <div class="college-detail-stats">
          <div class="profile-stat">
            <div class="profile-stat-value">${Utils.formatNumber(ch.subscribers || 0)}</div>
            <div class="profile-stat-label">Subscribers</div>
          </div>
        </div>
        <div style="margin-top:var(--space-lg)">
          <button class="btn ${isSub ? 'btn-primary' : 'btn-ghost'}"
                  onclick="Pages.toggleSubscribe('${ch.id}');Pages.renderChannelDetail('${ch.id}')">
            ${isSub ? '🔔 Subscribed' : '+ Subscribe'}
          </button>
        </div>
      </div>

      <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">📢 Broadcasts</h2>
      <div class="feed-list">
        ${broadcasts.length > 0
          ? broadcasts.map(b => `
            <div class="spill-card">
              <div class="spill-card-header">
                <div class="spill-meta">
                  <div class="spill-avatar">${ch.icon}</div>
                  <div>
                    <div class="spill-author">${Utils.escapeHtml(ch.name)}</div>
                    <div class="spill-time">${b.time || 'Recent'}</div>
                  </div>
                </div>
              </div>
              <h3 class="spill-card-title">${Utils.escapeHtml(b.title || '')}</h3>
              <p class="spill-card-body">${Utils.escapeHtml(b.body || '')}</p>
            </div>
          `).join('')
          : `<div class="empty-state">
               <div class="empty-state-icon">📢</div>
               <div class="empty-state-title">No broadcasts yet</div>
               <div class="empty-state-text">New broadcasts from this channel will appear here.</div>
             </div>`}
      </div>
    `;
  },

  _bindChannelEvents(channels) {
    const search = document.getElementById('channels-search');
    if (search) {
      search.addEventListener('input', Utils.debounce(async () => {
        const q = search.value.toLowerCase().trim();
        const user = (await Storage.getUser()) || {};
        const filtered = q
          ? channels.filter(c => (c.name || '').toLowerCase().includes(q) || (c.desc || '').toLowerCase().includes(q))
          : channels;
        const grid = document.getElementById('channels-grid');
        if (grid) {
          grid.innerHTML = filtered.length > 0
            ? filtered.map(c => this._channelCard(c, user)).join('')
            : `<div class="empty-state" style="grid-column:1/-1"><p style="color:var(--text-tertiary)">No matching channels found.</p></div>`;
        }
      }, 150));
    }
  }
};
