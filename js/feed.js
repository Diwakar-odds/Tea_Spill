/* ═══════════════════════════════════════════════════
   TEA SPILL ☕ — Feed Module
   Home feed with sort, category filter,
   daily challenge, and spill cards.
   ═══════════════════════════════════════════════════ */

'use strict';

import { CATEGORIES } from './data.js';

export const Feed = {
  currentSort: 'trending',
  currentCategory: 'all',
  activeReactionPickerSpillId: null,
  activePostMenuSpillId: null,
  limit: 50,
  _longPressTimer: null,
  _longPressTriggered: false,
  _longPressSpillId: null,
  _globalDismissBound: false,

  async render() {
    this.limit = 50;
    const page = document.getElementById('page-feed');
    const challenge = Utils.dailyChallenge();

    page.innerHTML = `
      <!-- Daily Challenge -->
      <div class="daily-challenge">
        <div class="daily-challenge-label">☕ Daily Tea Challenge</div>
        <div class="daily-challenge-text">${Utils.escapeHtml(challenge)}</div>
        <button class="daily-challenge-btn" data-action="new-spill">Accept Challenge →</button>
      </div>

      <div class="feed-header" style="display: flex; justify-content: space-between; align-items: flex-end;">
        <div>
          <h1 class="feed-title">Tea Feed</h1>
          <p class="feed-subtitle">The freshest spills from campuses across India</p>
        </div>
        <select class="feed-sort-select" id="feed-sort-select" style="margin-bottom: 2px; padding: 6px 12px; border-radius: var(--radius-full); border: 1px solid var(--border-subtle); background: var(--bg-elevated); color: var(--text-primary); font-weight: 600; outline: none; font-family: inherit; font-size: 0.85rem; cursor: pointer;">
          <option value="trending" ${this.currentSort === 'trending' ? 'selected' : ''}>🔥 Trending</option>
          <option value="hot" ${this.currentSort === 'hot' ? 'selected' : ''}>🌶️ Hot</option>
          <option value="new" ${this.currentSort === 'new' ? 'selected' : ''}>✨ New</option>
          <option value="top" ${this.currentSort === 'top' ? 'selected' : ''}>🏆 Top</option>
        </select>
      </div>

      <!-- Category Filter -->
      <div class="feed-tabs" id="feed-category-filter">
        <button class="feed-tab ${this.currentCategory === 'all' ? 'active' : ''}" data-category="all">All</button>
        ${CATEGORIES.map(c => `
          <button class="feed-tab ${this.currentCategory === c.id ? 'active' : ''}" data-category="${c.id}">${c.emoji} ${c.name}</button>
        `).join('')}
      </div>

      <!-- Feed List -->
      <div class="feed-list" id="feed-list"></div>
    `;

    this._initialLoadComplete = false;
    this._bindTabs();
    await this._renderSpills();
    this._bindPullToRefresh(page);
  },

  _bindPullToRefresh(page) {
    if (this._ptrBound) return;
    this._ptrBound = true;

    if (!document.getElementById('ptr-feed')) {
      const ptr = document.createElement('div');
      ptr.id = 'ptr-feed';
      ptr.className = 'ptr-container';
      ptr.innerHTML = '<div class="ptr-spinner">🔄</div>';
      page.insertBefore(ptr, page.firstChild);
    }

    let startY = 0;
    let currentY = 0;
    let isPulling = false;

    page.addEventListener('touchstart', (e) => {
      if (window.scrollY === 0) {
        startY = e.touches[0].clientY;
        isPulling = true;
      }
    }, { passive: true });

    page.addEventListener('touchmove', (e) => {
      if (!isPulling) return;
      currentY = e.touches[0].clientY;
      const pullDist = currentY - startY;
      
      if (pullDist > 0 && window.scrollY === 0) {
        if (e.cancelable) e.preventDefault();
        const ptr = document.getElementById('ptr-feed');
        if (pullDist > 60) {
          ptr.classList.add('active');
        } else {
          ptr.classList.remove('active');
        }
      }
    }, { passive: false });

    page.addEventListener('touchend', () => {
      if (!isPulling) return;
      isPulling = false;
      const ptr = document.getElementById('ptr-feed');
      if (ptr && ptr.classList.contains('active')) {
        this._initialLoadComplete = false;
        setTimeout(async () => {
          await this._renderSpills();
          ptr.classList.remove('active');
        }, 600);
      }
    });
  },

  async _renderSpills() {
    const list = document.getElementById('feed-list');
    if (!list) return;

    let spills = await Storage.getSpills();
    const user = await Storage.getUser();
    const blocked = user.blockedUsers || [];

    spills = Utils.filterByCategory(spills, this.currentCategory);
    spills = Utils.sortSpills(spills, this.currentSort);
    spills = spills.filter(s => !blocked.includes(s.authorId));

    const spillsToRender = spills.slice(0, this.limit || 50);

    if (spillsToRender.length === 0) {
      list.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">☕</div>
          <div class="empty-state-title">No tea here yet</div>
          <div class="empty-state-text">Be the first to spill some tea in this category!</div>
        </div>
      `;
      return;
    }

    if (!this._initialLoadComplete) {
      list.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:var(--space-md); margin-bottom:var(--space-md)">
          <div class="skeleton" style="height:150px; width:100%"></div>
          <div class="skeleton" style="height:150px; width:100%"></div>
          <div class="skeleton" style="height:150px; width:100%"></div>
        </div>
      `;
      setTimeout(async () => {
        this._initialLoadComplete = true;
        await this._renderSpills();
      }, 400);
      return;
    }

    // Refactored to use DocumentFragment to fix O(N^2) innerHTML performance issue
    const fragment = document.createDocumentFragment();
    for (const spill of spillsToRender) {
      const html = await this._spillCard(spill);
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = html;
      while (tempDiv.firstChild) {
        fragment.appendChild(tempDiv.firstChild);
      }
    }

    list.innerHTML = '';
    list.appendChild(fragment);

    if (spills.length > (this.limit || 50)) {
      list.insertAdjacentHTML('beforeend', `
        <div id="feed-load-more" style="text-align: center; padding: var(--space-xl) 0; color: var(--text-muted);">
          Loading more tea... ☕
        </div>
      `);
    }

    const loadMoreEl = document.getElementById('feed-load-more');
    if (loadMoreEl) {
      if (this._observer) this._observer.disconnect();
      this._observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          this.loadMore();
        }
      }, { rootMargin: '400px' });
      this._observer.observe(loadMoreEl);
    }
    this._bindCards();
  },

  async loadMore() {
    this.limit = (this.limit || 50) + 50;
    
    // Trigger infinite scroll background sync to keep data flowing seamlessly
    if (window.API && API.isLive) {
       await Storage.syncSpillsFromCloud(this.limit - 50, 50);
    }

    await this._renderSpills();
  },

  async _spillCard(spill, options = {}) {
    const college = Utils.getCollege(spill.collegeId);
    const category = Utils.getCategory(spill.category);
    const temp = Utils.teaTemperature(spill.reactions);
    const user = await Storage.getUser();
    const currentReactionId = this._getMyReactionId(spill.id, user);
    const currentReaction = this._getReactionMeta(currentReactionId);
    const isSaved = Array.isArray(user.savedSpills) && user.savedSpills.includes(spill.id);
    const isReported = Array.isArray(user.reportedSpills) && user.reportedSpills.includes(spill.id);
    const isPickerOpen = this.activeReactionPickerSpillId === spill.id;
    const isMenuOpen = this.activePostMenuSpillId === spill.id;
    const displayAlias = spill.alias || 'Tea User';
    const displayAvatar = spill.aliasEmoji || '👤';
    const mediaUrls = Array.isArray(spill.mediaUrls)
      ? spill.mediaUrls.filter(u => typeof u === 'string' && (/^https?:\/\//i.test(u) || /^blob:/i.test(u)))
      : [];
    const coverMedia = mediaUrls[0] || null;

    return `
      <article class="spill-card" data-spill-id="${spill.id}">
        <div class="spill-card-header" style="position:relative;">
          <div class="spill-meta" style="flex:1;">
            <div class="spill-avatar">${displayAvatar}</div>
            <div style="flex:1;">
              <div class="spill-author">${Utils.escapeHtml(displayAlias)}</div>
              <div class="spill-time">
                ${spill.timeAgo || 'Just now'} 
                ${spill.selfDestruct ? ' · ⏱️' : ''}
                ${(() => {
                  const items = [];
                  if (college) items.push(`🏫 ${Utils.escapeHtml(college.name)}`);
                  else if (spill.collegeName) items.push(`🏫 ${Utils.escapeHtml(spill.collegeName)}`);
                  if (category) items.push(`${category.emoji} ${category.name}`);
                  return items.length ? ' · ' + items.join(' | ') : '';
                })()}
              </div>
            </div>
            
            <div style="display:flex; align-items:center; gap:8px;">
              <div class="spill-temp ${temp.class}">${temp.label}</div>
            </div>
          </div>
        </div>

        <h3 class="spill-card-title">${Utils.parseText(Utils.escapeHtml(spill.title))}</h3>
        <p class="spill-card-body">${Utils.parseText(Utils.escapeHtml(spill.body))}</p>
        ${coverMedia ? `
          <div class="spill-media-preview">
            <img src="${Utils.escapeHtml(coverMedia)}" alt="Spill image" loading="lazy" />
            ${mediaUrls.length > 1 ? `<span class="spill-media-count">+${mediaUrls.length - 1}</span>` : ''}
          </div>
        ` : ''}

        <div class="spill-card-footer" onclick="event.stopPropagation();">
          <div class="post-action-row instagram-actions" style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 8px;">
            <div class="action-group-left" style="display:flex; gap: 4px; align-items:center;">
              <button class="post-action-btn reaction-main-btn ${currentReactionId ? 'active' : ''}"
                      data-action="react-primary"
                      onmousedown="Feed.onReactionPressStart(event, '${spill.id}')"
                      onmouseup="Feed.onReactionPressEnd()"
                      onmouseleave="Feed.onReactionPressCancel()"
                      ontouchstart="Feed.onReactionPressStart(event, '${spill.id}')"
                      ontouchend="Feed.onReactionPressEnd()"
                      ontouchcancel="Feed.onReactionPressCancel()"
                      onclick="Feed.handleReactionTap(event, '${spill.id}')"
                      ondblclick="Feed.selectReaction(event, '${spill.id}', 'sip')">
                <span class="post-action-icon svg-icon-wrapper" style="color: ${currentReactionId ? '#f43f5e' : 'inherit'};">
                  ${currentReactionId 
                    ? `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" class="svg-icon"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`
                    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`}
                </span>
                ${Utils.totalReactions(spill.reactions) > 0 ? `<span class="action-count">${Utils.formatNumber(Utils.totalReactions(spill.reactions))}</span>` : ''}
              </button>

              <button class="post-action-btn" onclick="event.stopPropagation(); App.navigate('reader', '${spill.id}')" aria-label="Comment">
                <span class="post-action-icon svg-icon-wrapper">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
                </span>
                ${spill.comments ? Object.keys(spill.comments).length > 0 ? `<span class="action-count">${Object.keys(spill.comments).length}</span>` : '' : ''}
              </button>

              <button class="post-action-btn" onclick="Feed.shareSpill(event, '${spill.id}')" aria-label="Share">
                <span class="post-action-icon svg-icon-wrapper">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
                </span>
              </button>
            </div>

            <div class="action-group-right" style="display:flex; gap: 4px; align-items:center;">
              <button class="post-action-btn" onclick="Feed.toggleSaveSpill(event, '${spill.id}')" aria-label="Save">
                <span class="post-action-icon svg-icon-wrapper" style="color: ${isSaved ? 'var(--primary)' : 'inherit'};">
                  ${isSaved 
                    ? `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" class="svg-icon"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>`
                    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>`}
                </span>
              </button>
              
              <button class="post-action-btn post-action-more-btn ${isMenuOpen ? 'active' : ''}"
                      data-action="open-more-menu"
                      onclick="Feed.togglePostMenu(event, '${spill.id}')"
                      aria-label="More actions">
                <span class="post-action-icon svg-icon-wrapper">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon"><circle cx="12" cy="12" r="1.5"></circle><circle cx="19" cy="12" r="1.5"></circle><circle cx="5" cy="12" r="1.5"></circle></svg>
                </span>
              </button>
            </div>
          </div>



          <div class="reaction-picker ${isPickerOpen ? 'open' : ''}" onclick="event.stopPropagation();" style="bottom: 60px; left: 8px;">
            ${REACTIONS.map(r => `
              <button class="reaction-picker-option ${currentReactionId === r.id ? 'active' : ''}"
                      title="${Utils.escapeHtml(r.label)}"
                      onclick="Feed.selectReaction(event, '${spill.id}', '${r.id}')">
                <span>${r.emoji}</span>
                <small>${Utils.escapeHtml(r.label)}</small>
              </button>
            `).join('')}
          </div>

          <div class="post-more-menu ${isMenuOpen ? 'open' : ''}" onclick="event.stopPropagation();" style="bottom: 40px; right: 16px; top: auto; transform-origin: bottom right;">
            <button onclick="Feed.reportSpill(event, '${spill.id}')" ${isReported ? 'disabled' : ''}>
              <span style="margin-right:8px"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg></span>
              ${isReported ? 'Reported' : 'Report Post'}
            </button>
            ${!options.isOwner ? `
            <button onclick="Feed.blockSpillAuthor(event, '${spill.authorId}')" style="color:var(--rose)">
              <span style="margin-right:8px"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line></svg></span>
              Block User
            </button>
            ` : ''}
          </div>

          ${options.isOwner ? `
            <div class="post-owner-actions">
              <button class="reaction-btn" style="color:var(--rose); background:rgba(244,63,94,0.1);" title="Delete" onclick="event.stopPropagation(); Profile.deleteSpill('${spill.id}')">
                🗑️ Delete
              </button>
            </div>
          ` : ''}

          ${(typeof window.App !== 'undefined' && App.isAdmin && !options.isOwner) ? `
            <div class="post-owner-actions">
              <button class="reaction-btn" style="color:var(--rose); background:rgba(244,63,94,0.1);" title="Nuke Spill" onclick="event.stopPropagation(); Admin.nukeSpill('${spill.id}')">
                🗑️ Nuke
              </button>
              ${spill.userId ? `
              <button class="reaction-btn" style="color:#ef4444; background:rgba(239,68,68,0.1);" title="Ban Author" onclick="event.stopPropagation(); Admin.banUser('${spill.userId}')">
                🚫 Ban
              </button>
              ` : ''}
            </div>
          ` : ''}
        </div>
      </article>
    `;
  },

  _getReactionMeta(reactionId) {
    if (!reactionId) return null;
    return REACTIONS.find(r => r.id === reactionId) || null;
  },

  _getMyReactionId(spillId, user = null) {
    const sourceUser = user || Storage.getUser();
    // Because getUser is now async, user MUST be provided. If not, this function will fail.
    // However, it's currently called securely within _spillCard providing the user.
    if (sourceUser instanceof Promise) {
        console.warn('Feed._getMyReactionId called without resolving user promise');
        return null;
    }
    const raw = sourceUser && sourceUser.myReactions ? sourceUser.myReactions[spillId] : null;

    if (Array.isArray(raw)) {
      return raw.find(id => typeof id === 'string' && id.trim()) || null;
    }

    if (typeof raw === 'string' && raw.trim()) {
      return raw;
    }

    return null;
  },

  _setMyReactionId(user, spillId, reactionId) {
    if (!user.myReactions || typeof user.myReactions !== 'object') {
      user.myReactions = {};
    }

    if (reactionId) {
      user.myReactions[spillId] = reactionId;
    } else {
      delete user.myReactions[spillId];
    }
  },

  async react(spillId, requestedReactionId = null) {
    if (typeof window.App !== 'undefined' && App.requireVerified && !App.requireVerified('react to spills')) {
      return;
    }

    const user = await Storage.getUser();
    const spills = await Storage.getSpills();
    let spill = spills.find(s => s.id === spillId);

    if (!spill && window.API && API.isLive) {
      const { data, error } = await API.client.from('spills').select('*').eq('spill_id', spillId).maybeSingle();
      if (data && !error) {
        spill = {
          id: data.spill_id,
          userId: data.user_id,
          title: data.title,
          body: data.body,
          category: data.category,
          collegeId: data.college_id,
          collegeName: data.college_name,
          department: data.department,
          section: data.section,
          alias: data.alias,
          aliasEmoji: data.alias_emoji,
          mediaUrls: data.media_urls || [],
          selfDestruct: data.self_destruct,
          reactions: data.reactions || {}
        };
        spills.push(spill);
        await Storage.saveSpills(spills);
      }
    }

    if (!spill) return;
    if (!spill.reactions) spill.reactions = {};

    const isValidReaction = !requestedReactionId || REACTIONS.some(r => r.id === requestedReactionId);
    if (!isValidReaction) return;

    const currentReactionId = this._getMyReactionId(spillId, user);
    let nextReactionId = requestedReactionId;

    if (nextReactionId && currentReactionId === nextReactionId) {
      nextReactionId = null;
    }

    if (!nextReactionId && !currentReactionId) {
      return;
    }

    let cloudReactions = null;
    if (window.API && API.isLive) {
      try {
        const reactionResult = await API.reactToSpill(spillId, nextReactionId, currentReactionId);
        if (reactionResult && reactionResult.ok) {
          cloudReactions = reactionResult.reactions;
        } else {
          Storage.addToSyncQueue({ type: 'react', spillId, nextReactionId, currentReactionId });
        }
      } catch (err) {
        Storage.addToSyncQueue({ type: 'react', spillId, nextReactionId, currentReactionId });
      }
    } else {
      Storage.addToSyncQueue({ type: 'react', spillId, nextReactionId, currentReactionId });
    }

    this._setMyReactionId(user, spillId, nextReactionId);

    if (cloudReactions) {
      spill.reactions = cloudReactions;
    } else {
      if (currentReactionId) {
        spill.reactions[currentReactionId] = Math.max((spill.reactions[currentReactionId] || 0) - 1, 0);
      }
      if (nextReactionId) {
        spill.reactions[nextReactionId] = (spill.reactions[nextReactionId] || 0) + 1;
      }
    }

    if (!currentReactionId && nextReactionId) {
      user.teaPoints = (user.teaPoints || 0) + 1;
      user.reactions = (user.reactions || 0) + 1;
      if (typeof Notifications !== 'undefined') {
        Notifications.addNotification('like', spillId, spill.title, user.alias);
      }
      Utils.toast('Reaction added.', 'success');
    } else if (currentReactionId && !nextReactionId) {
      user.teaPoints = Math.max((user.teaPoints || 0) - 1, 0);
      user.reactions = Math.max((user.reactions || 0) - 1, 0);
      Utils.toast('Reaction removed.', 'info');
    } else {
      Utils.toast('Reaction updated.', 'success');
    }

    await Storage.saveUser(user);
    await Storage.saveSpills(spills);

    const card = document.querySelector(`.spill-card[data-spill-id="${spillId}"]`);
    if (card) {
      const btn = card.querySelector('.reaction-main-btn');
      if (btn) {
        const iconSpan = btn.querySelector('.post-action-icon');
        if (nextReactionId) {
          btn.classList.add('active');
          iconSpan.style.color = '#f43f5e';
          iconSpan.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" class="svg-icon"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`;
        } else {
          btn.classList.remove('active');
          iconSpan.style.color = 'inherit';
          iconSpan.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`;
        }
        
        let countSpan = btn.querySelector('.action-count');
        const total = Utils.totalReactions(spill.reactions);
        if (total > 0) {
          if (!countSpan) {
            countSpan = document.createElement('span');
            countSpan.className = 'action-count';
            btn.appendChild(countSpan);
          }
          countSpan.textContent = Utils.formatNumber(total);
        } else if (countSpan) {
          countSpan.remove();
        }
      }
    }
    if (typeof App !== 'undefined' && App._updateSidebarProfile) {
      App._updateSidebarProfile();
    }
  },

  onReactionPressStart(event, spillId) {
    if (event.type === 'mousedown' && event.button !== 0) return;
    // Allow standard touch events to bubble so click events fire reliably on mobile

    this._longPressTriggered = false;
    this._longPressSpillId = spillId;
    clearTimeout(this._longPressTimer);

    this._longPressTimer = setTimeout(() => {
      this._longPressTriggered = true;
      this.activePostMenuSpillId = null;
      this.activeReactionPickerSpillId = spillId;
      if (document.getElementById('page-feed').classList.contains('active')) {
        this._renderSpills(); // Fire and forget async call is fine for timeouts
      }
    }, 420);
  },

  onReactionPressEnd() {
    clearTimeout(this._longPressTimer);
  },

  onReactionPressCancel() {
    clearTimeout(this._longPressTimer);
  },

  async handleReactionTap(event, spillId) {
    event.stopPropagation();

    if (this._longPressTriggered && this._longPressSpillId === spillId) {
      this._longPressTriggered = false;
      return;
    }

    this.activePostMenuSpillId = null;
    this.activeReactionPickerSpillId = null;

    const user = await Storage.getUser();
    const current = this._getMyReactionId(spillId, user);
    const next = current ? null : 'sip';
    
    if (!current && next) {
      const cardElement = event.target.closest('.spill-card');
      if (cardElement) this._showHeartAnimation(cardElement);
    }
    
    await this.react(spillId, next);
  },

  async selectReaction(event, spillId, reactionId) {
    event.stopPropagation();

    this.activeReactionPickerSpillId = null;
    this.activePostMenuSpillId = null;
    
    const cardElement = event.target.closest('.spill-card');
    if (cardElement) this._showHeartAnimation(cardElement);
    
    await this.react(spillId, reactionId);
  },

  _showHeartAnimation(cardElement) {
     const rect = cardElement.getBoundingClientRect();
     const heart = document.createElement('div');
     heart.innerHTML = `<svg viewBox="0 0 24 24" fill="#f43f5e" width="120" height="120" style="filter: drop-shadow(0 4px 12px rgba(0,0,0,0.3))"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`;
     heart.style.position = 'fixed';
     heart.style.top = (rect.top + rect.height / 2) + 'px';
     heart.style.left = (rect.left + rect.width / 2) + 'px';
     heart.style.transform = 'translate(-50%, -50%) scale(0)';
     heart.style.zIndex = '9999';
     heart.style.pointerEvents = 'none';
     heart.style.animation = 'igHeartPop 1s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards';
     document.body.appendChild(heart);
     setTimeout(() => { if (heart.parentNode) heart.remove(); }, 1000);
  },

  togglePostMenu(event, spillId) {
    event.stopPropagation();

    const isOpen = this.activePostMenuSpillId === spillId;
    this.activeReactionPickerSpillId = null;
    this.activePostMenuSpillId = isOpen ? null : spillId;

    if (document.getElementById('page-feed').classList.contains('active')) {
      this._renderSpills();
    }
  },

  async shareSpill(event, spillId) {
    event.stopPropagation();
    this.activePostMenuSpillId = null;

    if (document.getElementById('page-feed').classList.contains('active')) {
      await this._renderSpills();
    }

    const spills = await Storage.getSpills();
    let spill = spills.find(s => s.id === spillId);
    if (!spill && window.API && API.isLive) {
      const { data } = await API.client.from('spills').select('*').eq('spill_id', spillId).maybeSingle();
      if (data) spill = { title: data.title, id: data.spill_id };
    }
    if (!spill) return;

    const sheet = document.getElementById('share-bottom-sheet');
    const friendsList = document.getElementById('share-friends-list');
    
    if (sheet && friendsList) {
       friendsList.innerHTML = '<div style="text-align:center; padding:20px; color:var(--text-muted);">Loading friends...</div>';
       sheet.style.display = 'flex';
       // Slight delay to allow display:flex to apply before transition
       setTimeout(() => sheet.classList.add('visible'), 10);

       const systemBtn = document.getElementById('btn-share-system');
       const whatsappBtn = document.getElementById('btn-share-whatsapp');
       const twitterBtn = document.getElementById('btn-share-twitter');
       const nativeBtn = document.getElementById('btn-share-native');
       
       const url = window.location.origin + '/?spill=' + spillId;
       const shareText = `Check out this tea: ${spill.title}`;

       if (systemBtn) {
          systemBtn.onclick = () => {
             navigator.clipboard.writeText(url);
             Utils.toast('Link copied to clipboard', 'success');
             Feed.closeShare();
          };
       }
       
       if (whatsappBtn) {
          whatsappBtn.onclick = () => {
             window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + url)}`, '_blank');
             Feed.closeShare();
          };
       }
       
       if (twitterBtn) {
          twitterBtn.onclick = () => {
             window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}`, '_blank');
             Feed.closeShare();
          };
       }
       
       if (nativeBtn) {
          nativeBtn.onclick = async () => {
             if (navigator.share) {
                navigator.share({ title: 'Tea Spill', text: shareText, url: url })
                .catch(err => { if(window.Utils) Utils.logError(err, 'Share Error'); else console.warn(err); });
             } else {
                Utils.toast('System share not supported on this device', 'info');
             }
             Feed.closeShare();
          };
       }

       let friends = [];
       if (window.API && API.isLive) {
          const authId = await API.getCurrentUserId();
          const allFriendships = await API.getFriendships();
          const accepted = allFriendships.filter(f => f.status === 'accepted');
          for (const f of accepted) {
             const friendId = f.requester_id === authId ? f.addressee_id : f.requester_id;
             let friendUser = await Storage.getUserById(friendId);
             if (!friendUser) {
                const uData = await API.getUserProfileById(friendId);
                if (uData) friendUser = { id: friendId, alias: uData.username, aliasEmoji: '👤' };
             }
             if (friendUser) friends.push(friendUser);
          }
       } else {
          const user = await Storage.getUser();
          const friendIds = user.friends || [];
          for (const id of friendIds) {
            const fu = await Storage.getUserById(id);
            if (fu) friends.push(fu);
          }
       }

       if (friends.length === 0) {
          friendsList.innerHTML = '<div style="text-align:center; padding:20px; color:var(--text-muted); width: 100%;">You have no friends to send this to yet.</div>';
          return;
       }

       friendsList.innerHTML = `<div style="display:flex; gap:12px; overflow-x:auto; padding:10px 0; scrollbar-width:none;">` + friends.map(f => `
          <div style="display:flex; flex-direction:column; align-items:center; gap:8px; min-width:70px; cursor:pointer;" onclick="Feed.sendSpillToFriend(event, '${f.id}', '${spillId}')">
             <div style="width:60px; height:60px; border-radius:50%; background:var(--bg-card); border:1px solid var(--border-default); display:flex; align-items:center; justify-content:center; font-size:28px; position:relative; box-shadow:var(--shadow-sm);">
                ${f.aliasEmoji || '👤'}
                <div style="position:absolute; bottom:-6px; background:var(--primary); color:white; font-size:10px; font-weight:700; padding:2px 8px; border-radius:10px; border:2px solid var(--bg-card); box-shadow:0 2px 4px rgba(0,0,0,0.1);">Send</div>
             </div>
             <div style="font-size:11px; font-weight:600; text-align:center; max-width:70px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color:var(--text-primary);">${Utils.escapeHtml(f.alias || 'User')}</div>
          </div>
       `).join('') + `</div>`;
    }
  },

  async _handleDirectShare(spillId, userToShareWith) {
    try {
      const shareLink = window.location.origin + '/?spill=' + spillId;
      const shareText = `☕ I thought you'd like this tea: ${shareLink}`;
      
      let chat = null;
      if (window.API && API.isLive) {
        chat = await API.getOrCreateDirectChat(userToShareWith.id);
        if (chat) {
          await API.sendMessage(chat.id, shareText);
        }
      } else {
        const myUser = await Storage.getUser();
        chat = {
          id: 'local_chat_' + userToShareWith.id,
          participants: [myUser, userToShareWith],
          type: 'direct',
          updatedAt: new Date().toISOString()
        };
        const msg = {
          id: 'msg_' + Date.now(),
          chatId: chat.id,
          senderId: myUser.id,
          text: shareText,
          createdAt: new Date().toISOString()
        };
        const chats = await Storage.getChats();
        const existing = chats.find(c => c.id === chat.id);
        if (!existing) chats.push(chat);
        await Storage.saveChats(chats);
        const messages = JSON.parse(localStorage.getItem('ts_messages') || '[]');
        messages.push(msg);
        localStorage.setItem('ts_messages', JSON.stringify(messages));
      }

      this.closeShare();
      Utils.toast(`Sent to ${userToShareWith.alias}`, 'success');
      
    } catch (err) {
      console.error('Error sharing spill:', err);
      Utils.toast('Failed to send spill', 'error');
    }
  },

  closeShare() {
    const sheet = document.getElementById('share-bottom-sheet');
    if (sheet) {
      sheet.classList.remove('visible');
      setTimeout(() => { sheet.style.display = 'none'; }, 300);
    }
  },

  async sendSpillInDm(friendId, spillId, btnElement) {
    if (btnElement) {
       btnElement.innerText = 'Sent ✓';
       btnElement.style.background = 'var(--emerald)';
       btnElement.style.borderColor = 'var(--emerald)';
       btnElement.disabled = true;
    }

    const shareLink = window.location.origin + '/?spill=' + spillId;
    const shareText = `☕ I thought you'd like this tea: ${shareLink}`;

    if (window.API && API.isLive) {
       const chat = await API.getOrCreateChat(friendId);
       if (chat) {
          await API.sendMessage(chat.id, shareText);
       }
    } else {
       const user = await Storage.getUser();
       let chat = await Storage.getChatBetween(user.id, friendId);
       if (!chat) {
          chat = { id: Utils.uid(), participant1: user.id, participant2: friendId, messages: [], updatedAt: Date.now() };
          const chats = await Storage.getChats();
          chats.push(chat);
          await Storage.saveChats(chats);
       }
       chat.messages.push({
          id: Utils.uid(),
          senderId: user.id,
          text: shareText,
          timestamp: Date.now(),
          read: false
       });
       chat.updatedAt = Date.now();
       const chats = await Storage.getChats();
       const idx = chats.findIndex(c => c.id === chat.id);
       if (idx > -1) chats[idx] = chat;
       await Storage.saveChats(chats);
    }

    setTimeout(() => {
       const sheet = document.getElementById('share-bottom-sheet');
       if (sheet) sheet.style.display = 'none';
       Utils.toast('Sent in DM! 📨', 'success');
    }, 1000);
  },

  async toggleSaveSpill(event, spillId) {
    event.stopPropagation();

    const user = await Storage.getUser();
    if (!Array.isArray(user.savedSpills)) user.savedSpills = [];

    const idx = user.savedSpills.indexOf(spillId);
    if (idx > -1) {
      user.savedSpills.splice(idx, 1);
      Utils.toast('Removed from saved.', 'info');
    } else {
      user.savedSpills.push(spillId);
      Utils.toast('Saved for later.', 'success');
    }

    this.activePostMenuSpillId = null;
    await Storage.saveUser(user);

    if (document.getElementById('page-feed').classList.contains('active')) {
      await this._renderSpills();
    }
  },

  async reportSpill(event, spillId) {
    event.stopPropagation();
    this.activePostMenuSpillId = null;

    const user = await Storage.getUser();
    if (Array.isArray(user.reportedSpills) && user.reportedSpills.includes(spillId)) {
      Utils.toast('You already reported this post.', 'info');
      if (document.getElementById('page-feed').classList.contains('active')) {
        await this._renderSpills();
      }
      return;
    }

    App.navigate('reader', spillId);
    setTimeout(() => {
      if (typeof Reader !== 'undefined' && Reader.openReport) {
        Reader.openReport();
      }
    }, 120);
  },

  async blockSpillAuthor(event, authorId) {
    event.stopPropagation();
    this.activePostMenuSpillId = null;
    await Storage.blockUser(authorId);
    Utils.toast('User blocked. Their posts will be hidden.', 'success');
    if (document.getElementById('page-feed').classList.contains('active')) {
      await this._renderSpills();
    }
  },

  _bindTabs() {
    const sortSelect = document.getElementById('feed-sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', async (e) => {
        this.currentSort = e.target.value;
        await this._renderSpills();
      });
    }

    const categoryFilter = document.getElementById('feed-category-filter');
    if (!categoryFilter) return;

    categoryFilter.addEventListener('click', async (e) => {
      const tab = e.target.closest('.feed-tab');
      if (!tab || tab.dataset.category === undefined) return;
      document.querySelectorAll('#feed-category-filter .feed-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      this.currentCategory = tab.dataset.category;
      this._initialLoadComplete = false;
      await this._renderSpills();
    });

    this._touchStartX = 0;
    this._touchEndX = 0;
    
    const list = document.getElementById('feed-list');
    if (list) {
      list.addEventListener('touchstart', e => {
        this._touchStartX = e.changedTouches[0].screenX;
      }, {passive: true});

      list.addEventListener('touchend', e => {
        this._touchEndX = e.changedTouches[0].screenX;
        this._handleSwipe();
      }, {passive: true});
    }
  },

  _handleSwipe() {
    const threshold = 100;
    const diff = this._touchEndX - this._touchStartX;
    if (Math.abs(diff) < threshold) return;

    const tabs = Array.from(document.querySelectorAll('#feed-category-filter .feed-tab'));
    const activeIdx = tabs.findIndex(t => t.classList.contains('active'));
    if (activeIdx === -1) return;

    if (diff < 0) {
      if (activeIdx < tabs.length - 1) {
        tabs[activeIdx + 1].click();
        const filter = document.getElementById('feed-category-filter');
        if (filter) filter.scrollLeft = tabs[activeIdx + 1].offsetLeft - 20;
      }
    } else {
      if (activeIdx > 0) {
        tabs[activeIdx - 1].click();
        const filter = document.getElementById('feed-category-filter');
        if (filter) filter.scrollLeft = tabs[activeIdx - 1].offsetLeft - 20;
      }
    }
  },

  _bindCards() {
    if (!this._globalDismissBound) {
      document.addEventListener('click', async (e) => {
        let shouldRender = false;

        const clickedPicker = e.target.closest('.reaction-picker');
        const clickedReactTrigger = e.target.closest('[data-action="react-primary"]');
        if (!clickedPicker && !clickedReactTrigger && this.activeReactionPickerSpillId) {
          this.activeReactionPickerSpillId = null;
          shouldRender = true;
        }

        const clickedMenu = e.target.closest('.post-more-menu');
        const clickedMenuTrigger = e.target.closest('[data-action="open-more-menu"]');
        if (!clickedMenu && !clickedMenuTrigger && this.activePostMenuSpillId) {
          this.activePostMenuSpillId = null;
          shouldRender = true;
        }

        if (shouldRender && document.getElementById('page-feed').classList.contains('active')) {
          await this._renderSpills();
        }
      });

      this._globalDismissBound = true;
    }
  }
};
