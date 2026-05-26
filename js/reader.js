/* ═══════════════════════════════════════════════════
   TEA SPILL ☕ — Reader View
   Full article reader with reactions, comments,
   save/bookmark, report, and shareable cards.
   ═══════════════════════════════════════════════════ */

'use strict';

export const Reader = {
  currentSpillId: null,
  reactionPickerOpen: false,
  moreMenuOpen: false,
  _longPressTimer: null,
  _longPressTriggered: false,
  _outsideDismissBound: false,

  async render(spillId) {
    if (this.currentSpillId !== spillId) {
      this.reactionPickerOpen = false;
      this.moreMenuOpen = false;
    }
    this.currentSpillId = spillId;
    const spills = Storage.getSpills();
    let spill = spills.find(s => s.id === spillId);
    
    if (!spill && window.API && API.isLive) {
      const { data, error } = await API.client.from('spills').select('*').eq('spill_id', spillId).maybeSingle();
      if (data && !error) {
        // Map Supabase columns to local camelCase structure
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
          reactions: data.reactions || {},
          timeAgo: Utils.timeAgo(data.created_at)
        };
        // Add it to local storage to satisfy other local lookups like Feed.react and shareCard
        spills.push(spill);
        Storage.saveSpills(spills);
      }
    }

    if (!spill) {
      App.navigate('feed');
      return;
    }

    let cloudComments = [];
    if (this._useLocalCommentsOnce) {
      // Use local comments for instant display after posting
      cloudComments = spill.comments || [];
    } else if (window.API && API.isLive) {
      cloudComments = await API.fetchComments(spillId);
    } else {
      cloudComments = spill.comments || [];
    }

    const user = Storage.getUser();
    const blocked = user.blockedUsers || [];
    cloudComments = cloudComments.filter(c => !blocked.includes(c.authorId) && !blocked.includes(c.auth_id));

    const college = Utils.getCollege(spill.collegeId);
    const category = Utils.getCategory(spill.category);
    const temp = Utils.teaTemperature(spill.reactions);
    const displayAlias = spill.alias || 'Tea User';
    const displayAvatar = spill.aliasEmoji || '👤';
    const mediaUrls = Array.isArray(spill.mediaUrls)
      ? spill.mediaUrls.filter(u => typeof u === 'string' && (/^https?:\/\//i.test(u) || /^blob:/i.test(u)))
      : [];
    const currentReactionId = Feed._getMyReactionId(spill.id, user);
    const currentReaction = Feed._getReactionMeta(currentReactionId);
    const isSaved = Array.isArray(user.savedSpills) && user.savedSpills.includes(spill.id);
    const isReported = Array.isArray(user.reportedSpills) && user.reportedSpills.includes(spill.id);
    const canInteract = !(window.App && App.isReadOnly && App.isReadOnly());
    const page = document.getElementById('page-reader');

    page.innerHTML = `
      <div class="reader">
        <button class="reader-back" onclick="App.goBack()">← Back</button>

        <div class="reader-header">
          ${category ? `<span class="reader-category">${category.emoji} ${category.name}</span>` : ''}
          <h1 class="reader-title">${Utils.parseText(Utils.escapeHtml(spill.title))}</h1>

          <div class="reader-meta">
            <div class="reader-author">
              <div class="reader-author-avatar">${displayAvatar}</div>
              <div>
                <div class="reader-author-name">${Utils.escapeHtml(displayAlias)}</div>
                <div class="reader-author-detail">
                  ${spill.timeAgo} · ${college ? Utils.escapeHtml(college.name) : 'Unknown'}${spill.department ? ' · ' + Utils.escapeHtml(spill.department) : ''}${spill.section ? ' · ' + Utils.escapeHtml(spill.section) : ''}
                </div>
              </div>
            </div>
            <div class="spill-temp ${temp.class}">${temp.label} · ${Utils.formatNumber(temp.score)}</div>
          </div>
        </div>

        <div class="reader-divider"></div>

        <div class="reader-body">${Utils.parseText(Utils.textToParagraphs(spill.body))}</div>
        ${mediaUrls.length ? `
          <div class="reader-media-grid">
            ${mediaUrls.map(url => `<img class="reader-media-item" src="${Utils.escapeHtml(url)}" alt="Spill image" loading="lazy" />`).join('')}
          </div>
        ` : ''}

        <!-- Action Bar -->
        <div class="reader-actions">
          <div class="reaction-summary-strip">
            ${REACTIONS.map(r => `
              <span class="reaction-stat ${currentReactionId === r.id ? 'active' : ''}">
                <span>${r.emoji}</span>
                <span>${Utils.formatNumber(spill.reactions?.[r.id] || 0)}</span>
              </span>
            `).join('')}
          </div>

          <div class="post-action-row">
            <button class="post-action-btn reaction-main-btn ${currentReactionId ? 'active' : ''}"
                    data-action="reader-react-primary"
                    onmousedown="Reader.onReactionPressStart(event)"
                    onmouseup="Reader.onReactionPressEnd()"
                    onmouseleave="Reader.onReactionPressCancel()"
                    ontouchstart="Reader.onReactionPressStart(event)"
                    ontouchend="Reader.onReactionPressEnd()"
                    ontouchcancel="Reader.onReactionPressCancel()"
                    onclick="Reader.handleReactionTap(event)"
                    ${canInteract ? '' : 'disabled'}>
              <span class="post-action-icon">${currentReaction ? currentReaction.emoji : '🤍'}</span>
              <span>${currentReaction ? currentReaction.label : 'React'}</span>
            </button>

            <button class="post-action-btn" onclick="Reader.focusCommentInput()">
              <span class="post-action-icon">💬</span>
              <span>Comments (${cloudComments.length})</span>
            </button>

            <button class="post-action-btn" onclick="Reader.shareCard()">
              <span class="post-action-icon">📤</span>
              <span>Share</span>
            </button>

            <button class="post-action-btn post-action-more-btn ${this.moreMenuOpen ? 'active' : ''}"
                    data-action="reader-open-more"
                    onclick="Reader.toggleMoreMenu(event)"
                    aria-label="More actions">
              <span class="post-action-icon">⋯</span>
            </button>
          </div>

          <div class="reaction-picker ${this.reactionPickerOpen ? 'open' : ''}" onclick="event.stopPropagation();">
            ${REACTIONS.map(r => `
              <button class="reaction-picker-option ${currentReactionId === r.id ? 'active' : ''}"
                      title="${Utils.escapeHtml(r.label)}"
                      onclick="Reader.selectReaction(event, '${r.id}')"
                      ${canInteract ? '' : 'disabled'}>
                <span>${r.emoji}</span>
                <small>${Utils.escapeHtml(r.label)}</small>
              </button>
            `).join('')}
          </div>

          <div class="post-more-menu ${this.moreMenuOpen ? 'open' : ''}" onclick="event.stopPropagation();">
            <button onclick="Reader.toggleSaveFromMenu(event)">${isSaved ? 'Remove Bookmark' : 'Bookmark Post'}</button>
            <button onclick="Reader.shareCardFromMenu(event)">Share Post</button>
            <button onclick="Reader.openReportFromMenu(event)" ${isReported ? 'disabled' : ''}>${isReported ? 'Reported' : 'Report Post'}</button>
            ${spill.authorId && spill.authorId !== Storage.getUser().id ? `<button style="color:var(--rose);" onclick="Reader.blockSpillAuthor(event, '${spill.authorId}')">Block User</button>` : ''}
          </div>
        </div>

        <!-- Comments -->
        <div class="comments-section">
          <h2 class="comments-title">💬 Comments (${cloudComments.length})</h2>

          <div class="comment-input-wrapper">
            <textarea id="comment-input" placeholder="${canInteract ? 'Drop your take...' : 'Verification pending. Read-only mode is active.'}" rows="2" ${canInteract ? '' : 'disabled'}></textarea>
            <button class="btn btn-primary btn-sm" onclick="Reader.addComment()" style="align-self:flex-end" ${canInteract ? '' : 'disabled'}>Send</button>
          </div>

          <div id="comments-list">
            ${cloudComments.map(c => {
               if (!c.id) c.id = Utils.uid();
               return Reader._renderComment(c);
            }).join('')}
          </div>
        </div>
      </div>

      <!-- Report Modal (hidden) -->
      <div id="report-modal" class="report-modal-overlay hidden" style="position:fixed;inset:0;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;z-index:2000">
        <div style="background:var(--bg-modal);border:1px solid var(--border-default);border-radius:var(--radius-xl);padding:var(--space-2xl);max-width:400px;width:90%">
          <h3 style="margin-bottom:var(--space-lg)">🚩 Report this spill</h3>
          <div style="display:flex;flex-direction:column;gap:var(--space-sm)" id="report-options">
            <button class="btn btn-ghost" onclick="Reader.submitReport('bullying')">🎯 Bullying / Harassment</button>
            <button class="btn btn-ghost" onclick="Reader.submitReport('fake')">🧢 Fake / Misleading</button>
            <button class="btn btn-ghost" onclick="Reader.submitReport('personal_info')">🔒 Contains Personal Info</button>
            <button class="btn btn-ghost" onclick="Reader.submitReport('hate_speech')">🚫 Hate Speech</button>
            <button class="btn btn-ghost" onclick="Reader.submitReport('spam')">📧 Spam</button>
          </div>
          <button class="btn btn-ghost" onclick="Reader.closeReport()" style="margin-top:var(--space-lg);width:100%">Cancel</button>
        </div>
      </div>

      <!-- Share Card Preview (hidden) -->
      <div id="share-modal" class="share-modal-overlay hidden" style="position:fixed;inset:0;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;z-index:2000;padding:var(--space-lg)">
        <div style="background:var(--bg-modal);border:1px solid var(--border-default);border-radius:var(--radius-xl);padding:var(--space-2xl);max-width:440px;width:100%">
          <h3 style="margin-bottom:var(--space-lg)">📤 Share this spill</h3>
          
          <!-- Friends List (Populated via JS) -->
          <div id="share-friends-list" style="display:flex; overflow-x:auto; gap:var(--space-md); padding-bottom:var(--space-md); margin-bottom:var(--space-lg); border-bottom:1px solid var(--border-subtle)">
          </div>

          <div id="share-card-preview"></div>
          <div style="display:flex;gap:var(--space-md);margin-top:var(--space-lg)">
            <button class="btn btn-primary" onclick="Reader.copyShareText()" style="flex:1">📋 Copy Text</button>
            <button class="btn btn-ghost" onclick="Reader.closeShare()" style="flex:1">Close</button>
          </div>
        </div>
      </div>
    `;

    this._bindOutsideDismiss();
    this._syncActionUi();
  },

  async react(reactionId = null) {
    if (!this.currentSpillId) return;
    await Feed.react(this.currentSpillId, reactionId);
    this.reactionPickerOpen = false;
    this.moreMenuOpen = false;
    await this.render(this.currentSpillId);
  },

  onReactionPressStart(event) {
    if (event.type === 'mousedown' && event.button !== 0) return;
    if (event.type.startsWith('touch') && event.cancelable) event.preventDefault();

    this._longPressTriggered = false;
    clearTimeout(this._longPressTimer);

    this._longPressTimer = setTimeout(() => {
      this._longPressTriggered = true;
      this.reactionPickerOpen = true;
      this.moreMenuOpen = false;
      this._syncActionUi();
    }, 420);
  },

  onReactionPressEnd() {
    clearTimeout(this._longPressTimer);
  },

  onReactionPressCancel() {
    clearTimeout(this._longPressTimer);
  },

  async handleReactionTap(event) {
    event.stopPropagation();
    if (!this.currentSpillId) return;

    if (this._longPressTriggered) {
      this._longPressTriggered = false;
      return;
    }

    const current = Feed._getMyReactionId(this.currentSpillId, Storage.getUser());
    const next = current ? null : 'sip';
    await this.react(next);
  },

  async selectReaction(event, reactionId) {
    event.stopPropagation();
    await this.react(reactionId);
  },

  toggleMoreMenu(event) {
    event.stopPropagation();
    this.reactionPickerOpen = false;
    this.moreMenuOpen = !this.moreMenuOpen;
    this._syncActionUi();
  },

  toggleSaveFromMenu(event) {
    event.stopPropagation();
    this.toggleSave();
    this.moreMenuOpen = false;
    this._syncActionUi();
  },

  blockSpillAuthor(event, authorId) {
    event.stopPropagation();
    this.moreMenuOpen = false;
    Storage.blockUser(authorId);
    Utils.toast('User blocked. Their posts will be hidden.', 'success');
    App.goBack(); // Navigating back since we don't want to see this anymore
  },

  shareCardFromMenu(event) {
    event.stopPropagation();
    this.moreMenuOpen = false;
    this._syncActionUi();
    this.shareCard();
  },

  openReportFromMenu(event) {
    event.stopPropagation();
    this.moreMenuOpen = false;
    this._syncActionUi();
    this.openReport();
  },

  focusCommentInput() {
    const input = document.getElementById('comment-input');
    if (!input) return;
    input.scrollIntoView({ behavior: 'smooth', block: 'center' });
    input.focus();
  },

  _syncActionUi() {
    const pageReader = document.getElementById('page-reader');
    if (!pageReader || !pageReader.classList.contains('active')) return;

    const picker = pageReader.querySelector('.reaction-picker');
    if (picker) picker.classList.toggle('open', this.reactionPickerOpen);

    const menu = pageReader.querySelector('.post-more-menu');
    if (menu) menu.classList.toggle('open', this.moreMenuOpen);

    const menuTrigger = pageReader.querySelector('[data-action="reader-open-more"]');
    if (menuTrigger) menuTrigger.classList.toggle('active', this.moreMenuOpen);
  },

  _bindOutsideDismiss() {
    if (this._outsideDismissBound) return;

    document.addEventListener('click', (e) => {
      if (!this.currentSpillId) return;
      const pageReader = document.getElementById('page-reader');
      if (!pageReader || !pageReader.classList.contains('active')) return;

      let shouldRender = false;

      const inPicker = e.target.closest('.reaction-picker');
      const onPrimaryReaction = e.target.closest('[data-action="reader-react-primary"]');
      if (!inPicker && !onPrimaryReaction && this.reactionPickerOpen) {
        this.reactionPickerOpen = false;
        shouldRender = true;
      }

      const inMenu = e.target.closest('.post-more-menu');
      const onMenuTrigger = e.target.closest('[data-action="reader-open-more"]');
      if (!inMenu && !onMenuTrigger && this.moreMenuOpen) {
        this.moreMenuOpen = false;
        shouldRender = true;
      }

      if (shouldRender) {
        this._syncActionUi();
      }
    });

    this._outsideDismissBound = true;
  },

  _replyToId: null,

  _renderComment(c, depth = 0) {
    const isLiked = c.likedBy && c.likedBy.includes(Storage.getUser().id || 'local');
    const likeCount = c.likes || 0;
    const margin = depth > 0 ? `margin-left: ${depth * 24}px; border-left: 2px solid var(--border-subtle); padding-left: 12px; margin-top: 8px;` : '';
    
    let html = `
      <div class="comment" style="${margin}" ondblclick="Reader.doubleTapComment(event, '${c.id}')">
        <div class="comment-avatar">${c.alias_emoji || c.emoji || '👻'}</div>
        <div class="comment-content">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div class="comment-author">${Utils.escapeHtml(c.alias)}</div>
            ${(typeof window.App !== 'undefined' && App.isAdmin) ? `
              <div style="display:flex; gap:var(--space-xs);">
                <button class="btn-ghost" style="padding:0 var(--space-xs); font-size:12px; color:var(--rose);" onclick="Admin.nukeComment('${c.id}')" title="Delete Comment">🗑️</button>
                ${c.auth_id ? `<button class="btn-ghost" style="padding:0 var(--space-xs); font-size:12px; color:#ef4444;" onclick="Admin.banUser('${c.auth_id}')" title="Ban Author">🚫</button>` : ''}
              </div>
            ` : ''}
          </div>
          <div class="comment-time">${c.time || 'A while ago'}</div>
          <div class="comment-body">${Utils.parseText(Utils.escapeHtml(c.body))}</div>
          
          <div class="comment-actions" style="display:flex; gap:16px; margin-top:8px; font-size:0.85rem; color:var(--text-muted);">
            <span style="cursor:pointer; font-weight:600; color:${isLiked ? 'var(--primary)' : 'inherit'};" onclick="Reader.likeComment('${c.id}')">
              ${isLiked ? '❤️' : '🤍'} ${likeCount > 0 ? likeCount : 'Like'}
            </span>
            <span style="cursor:pointer; font-weight:600;" onclick="Reader.prepareReply('${c.id}', '${Utils.escapeHtml(c.alias)}')">
              Reply
            </span>
          </div>
        </div>
      </div>
    `;

    if (c.replies && c.replies.length > 0) {
      c.replies.forEach(r => {
        html += this._renderComment(r, depth + 1);
      });
    }

    return html;
  },

  likeComment(commentId) {
    const spills = Storage.getSpills();
    const spill = spills.find(s => s.id === this.currentSpillId);
    if (!spill || !spill.comments) return;

    let targetComment = null;
    const findComment = (comments) => {
      for (const c of comments) {
        if (c.id === commentId) return c;
        if (c.replies) {
          const found = findComment(c.replies);
          if (found) return found;
        }
      }
      return null;
    };

    targetComment = findComment(spill.comments);
    if (!targetComment) return;

    const userId = Storage.getUser().id || 'local';
    if (!targetComment.likedBy) targetComment.likedBy = [];
    
    const idx = targetComment.likedBy.indexOf(userId);
    if (idx > -1) {
      targetComment.likedBy.splice(idx, 1);
      targetComment.likes = Math.max(0, (targetComment.likes || 1) - 1);
    } else {
      targetComment.likedBy.push(userId);
      targetComment.likes = (targetComment.likes || 0) + 1;
    }

    Storage.saveSpills(spills);
    this.render(this.currentSpillId);
  },

  doubleTapComment(event, commentId) {
    event.stopPropagation();
    
    // Create floating heart
    const heart = document.createElement('div');
    heart.className = 'floating-tea';
    heart.textContent = '❤️';
    heart.style.left = `${event.clientX}px`;
    heart.style.top = `${event.clientY}px`;
    document.body.appendChild(heart);
    
    // Play subtle sound if we had one
    if (navigator.vibrate) navigator.vibrate(50);
    
    setTimeout(() => heart.remove(), 1000);

    const spills = Storage.getSpills();
    const spill = spills.find(s => s.id === this.currentSpillId);
    if (!spill || !spill.comments) return;

    let targetComment = null;
    const findComment = (comments) => {
      for (const c of comments) {
        if (c.id === commentId) return c;
        if (c.replies) {
          const found = findComment(c.replies);
          if (found) return found;
        }
      }
      return null;
    };

    targetComment = findComment(spill.comments);
    if (!targetComment) return;

    const userId = Storage.getUser().id || 'local';
    if (!targetComment.likedBy) targetComment.likedBy = [];
    
    if (!targetComment.likedBy.includes(userId)) {
      targetComment.likedBy.push(userId);
      targetComment.likes = (targetComment.likes || 0) + 1;
      Storage.saveSpills(spills);
      this.render(this.currentSpillId);
    }
  },

  prepareReply(commentId, alias) {
    this._replyToId = commentId;
    const input = document.getElementById('comment-input');
    input.placeholder = `Replying to ${alias}...`;
    input.focus();
  },

  async addComment() {
    if (typeof window.App !== 'undefined' && App.requireVerified && !App.requireVerified('comment on spills')) {
      return;
    }

    const input = document.getElementById('comment-input');
    const body = input.value.trim();
    if (!body) return;

    const user = Storage.getUser();
    input.value = '';

    // Post to cloud in background (don't block UI)
    if (window.API && API.isLive) {
      input.disabled = true;
      API.postComment(this.currentSpillId, body, user.alias, user.aliasEmoji)
        .then(success => {
          if (!success) {
            console.warn('[Reader] API.postComment failed.');
          }
        })
        .finally(() => { input.disabled = false; });
    }

    // Always append locally for instant UI update
    const spills = Storage.getSpills();
    const spill = spills.find(s => s.id === this.currentSpillId);
    if (!spill.comments) spill.comments = [];
    
    const newComment = { id: Utils.uid(), alias: user.alias, alias_emoji: user.aliasEmoji, emoji: user.aliasEmoji, body, time: 'Just now', replies: [], likes: 0, likedBy: [] };

    if (this._replyToId) {
      let parentFound = false;
      const findAndReply = (comments) => {
        for (const c of comments) {
          if (c.id === this._replyToId) {
            if (!c.replies) c.replies = [];
            c.replies.push(newComment);
            parentFound = true;
            return true;
          }
          if (c.replies && findAndReply(c.replies)) return true;
        }
        return false;
      };
      findAndReply(spill.comments);
      if (!parentFound) spill.comments.push(newComment);
    } else {
      spill.comments.push(newComment);
    }
    Storage.saveSpills(spills);
    this._replyToId = null;

    user.teaPoints += 2;
    Storage.saveUser(user);

    const spillObj = Storage.getSpills().find(s => s.id === this.currentSpillId);
    if (spillObj && typeof Notifications !== 'undefined') {
      Notifications.addNotification('comment', this.currentSpillId, spillObj.title, user.alias);
    }

    Utils.toast('💬 Comment posted!', 'success');

    // Use local comments for the immediate re-render (skip cloud fetch)
    this._useLocalCommentsOnce = true;
    this.render(this.currentSpillId);

    // Schedule a background refresh from cloud after 2s to sync
    const spillId = this.currentSpillId;
    setTimeout(() => {
      if (this.currentSpillId === spillId) {
        this._useLocalCommentsOnce = false;
        this.render(spillId);
      }
    }, 2000);
  },

  toggleSave() {
    const user = Storage.getUser();
    if (!Array.isArray(user.savedSpills)) user.savedSpills = [];
    const idx = user.savedSpills.indexOf(this.currentSpillId);
    if (idx > -1) {
      user.savedSpills.splice(idx, 1);
      Utils.toast('📌 Removed from saved', 'info');
    } else {
      user.savedSpills.push(this.currentSpillId);
      user.teaPoints += 1;
      Utils.toast('🔖 Saved!', 'success');
    }
    Storage.saveUser(user);
    this.render(this.currentSpillId);
  },

  /* ─── Report ─── */

  openReport() {
    this.moreMenuOpen = false;
    this.reactionPickerOpen = false;
    this._syncActionUi();
    document.getElementById('report-modal').classList.remove('hidden');
  },

  closeReport() {
    document.getElementById('report-modal').classList.add('hidden');
  },

  async submitReport(reason) {
    let submitted = false;
    if (window.API && API.isLive) {
      submitted = await API.submitReport(this.currentSpillId, reason);
    } else {
      Storage.addReport({
        spillId: this.currentSpillId,
        reason,
        timestamp: new Date().toISOString()
      });
      submitted = true;
    }

    if (!submitted) {
      Utils.toast('Could not submit report right now.', 'error');
      return;
    }

    const user = Storage.getUser();
    if (!user.reportedSpills) user.reportedSpills = [];
    if (!user.reportedSpills.includes(this.currentSpillId)) {
      user.reportedSpills.push(this.currentSpillId);
    }
    Storage.saveUser(user);

    this.closeReport();
    Utils.toast('🚩 Report submitted. Thank you for keeping Tea Spill safe.', 'success');
    this.render(this.currentSpillId);
  },

  /* ─── Share Card ─── */

  shareCard() {
    const spills = Storage.getSpills();
    const spill = spills.find(s => s.id === this.currentSpillId);
    if (!spill) return;

    const category = Utils.getCategory(spill.category);
    const college = Utils.getCollege(spill.collegeId);
    const temp = Utils.teaTemperature(spill.reactions);

    document.getElementById('share-card-preview').innerHTML = `
      <div style="background:linear-gradient(135deg,#0a0a0f,#16161f);border:1px solid var(--border-default);border-radius:var(--radius-lg);padding:var(--space-xl);font-family:var(--font-family)">
        <div style="display:flex;align-items:center;gap:var(--space-sm);margin-bottom:var(--space-md)">
          <span style="font-size:1.2rem">☕</span>
          <span style="font-weight:800;background:var(--gradient-primary);-webkit-background-clip:text;-webkit-text-fill-color:transparent">Tea Spill</span>
          <span style="margin-left:auto;font-size:var(--font-size-xs);color:var(--text-muted)">${temp.label}</span>
        </div>
        ${category ? `<span style="display:inline-block;font-size:var(--font-size-xs);color:var(--amber);background:var(--amber-soft);padding:2px 10px;border-radius:var(--radius-full);margin-bottom:var(--space-sm)">${category.emoji} ${category.name}</span>` : ''}
        <h4 style="font-size:var(--font-size-md);font-weight:700;margin-bottom:var(--space-sm);line-height:1.4">${Utils.escapeHtml(spill.title)}</h4>
        <p style="font-size:var(--font-size-sm);color:var(--text-secondary);line-height:1.5;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${Utils.escapeHtml(spill.body)}</p>
        <div style="display:flex;align-items:center;gap:var(--space-md);margin-top:var(--space-md);font-size:var(--font-size-xs);color:var(--text-muted)">
          <span>${spill.aliasEmoji || '👤'} ${Utils.escapeHtml(spill.alias || 'Tea User')}</span>
          <span>·</span>
          <span>${college ? college.name : ''}</span>
          <span style="margin-left:auto">${Utils.formatNumber(Utils.totalReactions(spill.reactions))} reactions</span>
        </div>
      </div>
    `;

    const friendsList = document.getElementById('share-friends-list');
    if (friendsList) {
      friendsList.innerHTML = '<div style="color:var(--text-muted); font-size:var(--font-size-sm); padding:var(--space-md);">Loading suggested users...</div>';
      friendsList.style.display = 'flex';
      
      setTimeout(async () => {
        let suggestedUsers = [];
        if (window.API && API.isLive) {
          suggestedUsers = await API.searchUsers('');
          const currentId = await API.getCurrentUserId();
          suggestedUsers = suggestedUsers.filter(u => u.id !== currentId).slice(0, 10);
        } else {
          const allUsers = Storage.getAllUsers();
          suggestedUsers = allUsers.filter(u => u.id !== Storage.getUser().id).slice(0, 10);
        }

        if (suggestedUsers.length > 0) {
          friendsList.innerHTML = suggestedUsers.map(friend => `
            <div style="display:flex; flex-direction:column; align-items:center; gap:var(--space-xs); cursor:pointer" onclick="Reader.sendToFriend('${friend.id}', '${Utils.escapeHtml(friend.alias)}')">
              <div class="avatar-small" style="width:48px; height:48px; font-size:1.5rem;">${friend.aliasEmoji || '👻'}</div>
              <div style="font-size:var(--font-size-xs); font-weight:600; white-space:nowrap; max-width:60px; overflow:hidden; text-overflow:ellipsis;">${Utils.escapeHtml(friend.alias)}</div>
              <button class="btn btn-primary btn-sm" style="padding:4px 8px; font-size:0.7rem; margin-top:2px;">Send</button>
            </div>
          `).join('');
        } else {
          friendsList.innerHTML = '<div style="color:var(--text-muted); font-size:var(--font-size-sm); padding:var(--space-md);">No users found to share with.</div>';
        }
      }, 0);
    }

    document.getElementById('share-modal').classList.remove('hidden');
  },

  async sendToFriend(friendId, friendAlias) {
    const user = Storage.getUser();
    const spills = Storage.getSpills();
    const spill = spills.find(s => s.id === this.currentSpillId);
    if (!spill) return;

    const shareUrl = `${window.location.origin}${window.location.pathname}?spill=${spill.id}`;
    const messageText = `☕ I thought you'd like this tea:\n\n"${spill.title}"\n${shareUrl}`;

    if (window.API && API.isLive) {
      Utils.toast(`📤 Sending to ${friendAlias}...`, 'info');
      const chat = await API.getOrCreateChat(friendId);
      if (chat && chat.id) {
        const sent = await API.sendMessage(chat.id, messageText);
        if (sent) {
          Utils.toast(`✅ Sent to ${friendAlias}!`, 'success');
        } else {
          Utils.toast(`❌ Failed to send.`, 'error');
        }
      } else {
        Utils.toast(`❌ Failed to create chat.`, 'error');
      }
    } else {
      const friend = Storage.getUserById(friendId);
      if (friend) {
        if (!friend.notifications) friend.notifications = [];
        friend.notifications.push({
          id: Utils.uid(),
          type: 'share',
          spillId: spill.id,
          spillTitle: spill.title,
          actorId: user.id,
          actorName: user.alias,
          read: false,
          timeAgo: 'Just now',
          timestamp: Date.now()
        });
        Storage.saveUserById(friend);
        Utils.toast(`✅ Sent to ${friendAlias}!`, 'success');
      } else {
        Utils.toast(`✅ Sent mock DM to ${friendAlias}!`, 'success');
      }
    }
  },

  copyShareText() {
    const spills = Storage.getSpills();
    const spill = spills.find(s => s.id === this.currentSpillId);
    if (!spill) return;

    const college = Utils.getCollege(spill.collegeId);
    const shareUrl = `${window.location.origin}${window.location.pathname}?spill=${spill.id}`;
    const text = `☕ Tea Spill\n\n"${spill.title}"\n\n${spill.body.slice(0, 200)}...\n\n— ${spill.alias || 'Tea User'} | ${college ? college.name : 'Unknown'}\n\n🔥 ${Utils.formatNumber(Utils.totalReactions(spill.reactions))} reactions on Tea Spill\n\nRead it here: ${shareUrl}`;

    navigator.clipboard.writeText(text).then(() => {
      Utils.toast('📋 Copied to clipboard!', 'success');
    }).catch(() => {
      Utils.toast('📋 Could not copy — try manually', 'error');
    });
  },

  closeShare() {
    document.getElementById('share-modal').classList.add('hidden');
  }
};
