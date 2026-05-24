window.Chat = {
  activeChatId: null,
  activeUserId: null,
  _typingTimer: null,
  _replyTimer: null,

  renderInbox() {
    const page = document.getElementById('page-chat-inbox');
    if (!page) return;

    const user = Storage.getUser();
    const chats = Storage.getChats()
      .filter(c => c.participants.includes(user.id))
      .sort((a, b) => b.updatedAt - a.updatedAt);

    let html = \`
      <div class="chat-inbox">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-xl);">
          <h2>Messages</h2>
          <button class="btn btn-primary btn-sm" onclick="App.navigate('explore')">New Chat</button>
        </div>
    \`;

    if (chats.length === 0) {
      html += \`
        <div class="empty-state">
          <div class="empty-state-icon">💬</div>
          <div class="empty-state-title">No messages yet</div>
          <div class="empty-state-text">Start a conversation with a friend.</div>
        </div>
      \`;
    } else {
      html += '<div class="chat-list">';
      chats.forEach(chat => {
        const otherUserId = chat.participants.find(id => id !== user.id);
        const otherUser = Storage.getUserById(otherUserId);
        if (!otherUser) return;

        const lastMessage = chat.messages[chat.messages.length - 1];
        const isUnread = lastMessage && lastMessage.senderId !== user.id && !lastMessage.read;
        const timeStr = lastMessage ? Utils.formatDate(new Date(lastMessage.timestamp)) : '';

        html += \`
          <div class="chat-list-item \${isUnread ? 'unread' : ''}" onclick="Chat.openChat('\${otherUserId}')">
            <div class="chat-list-avatar">\${otherUser.aliasEmoji || '👤'}</div>
            <div class="chat-list-content">
              <div class="chat-list-header">
                <span class="chat-list-name">\${Utils.escapeHtml(otherUser.alias || 'Tea User')}</span>
                <span class="chat-list-time">\${timeStr}</span>
              </div>
              <div class="chat-list-preview">
                \${lastMessage ? Utils.escapeHtml(lastMessage.text) : 'Say hi!'}
              </div>
            </div>
            \${isUnread ? '<div class="chat-unread-dot"></div>' : ''}
          </div>
        \`;
      });
      html += '</div>';
    }

    html += '</div>';
    page.innerHTML = html;
  },

  openChat(otherUserId) {
    App.navigate('chat-thread', otherUserId);
  },

  renderThread(otherUserId) {
    const page = document.getElementById('page-chat-thread');
    if (!page) return;

    this.activeUserId = otherUserId;
    const user = Storage.getUser();
    const otherUser = Storage.getUserById(otherUserId);
    if (!otherUser) {
      page.innerHTML = '<div style="padding:var(--space-xl);text-align:center;">User not found</div>';
      return;
    }

    const chat = Storage.getChatBetween(user.id, otherUserId);
    this.activeChatId = chat.id;

    // Mark as read
    Storage.markChatRead(chat.id, user.id);

    let html = \`
      <div class="chat-thread-container" style="display:flex; flex-direction:column; height:calc(100vh - var(--topbar-height) - var(--bottomnav-height) - 40px);">
        
        <div class="chat-header" style="display:flex; align-items:center; gap:var(--space-md); padding-bottom:var(--space-md); border-bottom:1px solid var(--border-subtle); margin-bottom:var(--space-md);">
          <button class="btn-ghost" onclick="App.navigate('chat-inbox')" style="padding:4px 8px;">←</button>
          <div style="font-size:1.5rem;">\${otherUser.aliasEmoji || '👤'}</div>
          <div>
            <div style="font-weight:600;">\${Utils.escapeHtml(otherUser.alias || 'Tea User')}</div>
            <div id="chat-typing-indicator" style="font-size:var(--font-size-xs); color:var(--amber); opacity:0; transition:opacity 0.2s;">typing...</div>
          </div>
        </div>

        <div class="chat-messages" id="chat-messages" style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:var(--space-sm); padding-right:var(--space-sm);">
    \`;

    if (chat.messages.length === 0) {
      html += \`<div style="text-align:center; color:var(--text-muted); margin:auto 0;">This is the beginning of your chat history.</div>\`;
    } else {
      chat.messages.forEach(m => {
        const isMe = m.senderId === user.id;
        const readStatus = isMe && m.read ? '<span style="font-size:10px; margin-left:4px;">✓✓</span>' : '';
        html += \`
          <div class="chat-bubble-wrapper \${isMe ? 'me' : 'them'}" style="display:flex; justify-content:\${isMe ? 'flex-end' : 'flex-start'};">
            <div class="chat-bubble" style="max-width:75%; padding:8px 12px; border-radius:12px; background:\${isMe ? 'var(--gradient-primary)' : 'var(--bg-elevated)'}; color:\${isMe ? '#fff' : 'var(--text-primary)'};">
              \${Utils.parseText(Utils.escapeHtml(m.text))}
              <div style="text-align:right; font-size:10px; opacity:0.7; margin-top:4px;">
                \${new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                \${readStatus}
              </div>
            </div>
          </div>
        \`;
      });
    }

    html += \`
        </div>

        <div class="chat-input-area" style="display:flex; gap:var(--space-sm); margin-top:var(--space-md); padding-top:var(--space-md); border-top:1px solid var(--border-subtle);">
          <input type="text" id="chat-input" placeholder="Message..." style="flex:1; background:var(--bg-input); border:1px solid var(--border-default); padding:8px 16px; border-radius:var(--radius-full); color:var(--text-primary); outline:none;">
          <button class="btn-primary" style="border-radius:var(--radius-full); width:40px; height:40px; display:flex; align-items:center; justify-content:center; padding:0;" onclick="Chat.sendMessage()">↑</button>
        </div>
      </div>
    \`;

    page.innerHTML = html;

    const input = document.getElementById('chat-input');
    if (input) {
      input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') this.sendMessage();
      });
    }

    setTimeout(this.scrollToBottom, 50);
  },

  scrollToBottom() {
    const msgs = document.getElementById('chat-messages');
    if (msgs) msgs.scrollTop = msgs.scrollHeight;
  },

  sendMessage() {
    const input = document.getElementById('chat-input');
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;

    const user = Storage.getUser();
    Storage.sendMessage(this.activeChatId, user.id, text);
    input.value = '';
    
    this.renderThread(this.activeUserId);

    // Mock Reply feature (simulate the other user typing and responding)
    this._simulateMockReply();
  },

  _simulateMockReply() {
    if (this._typingTimer) clearTimeout(this._typingTimer);
    if (this._replyTimer) clearTimeout(this._replyTimer);

    // After 1 second, show typing indicator
    this._typingTimer = setTimeout(() => {
      const typingEl = document.getElementById('chat-typing-indicator');
      if (typingEl) typingEl.style.opacity = '1';

      // After another 2 seconds, send a mock reply and mark user's message as read
      this._replyTimer = setTimeout(() => {
        if (typingEl) typingEl.style.opacity = '0';
        
        // Mark all messages as read by the OTHER user
        const chats = Storage.getChats();
        const chat = chats.find(c => c.id === this.activeChatId);
        if (chat) {
          chat.messages.forEach(m => { m.read = true; });
          Storage.saveChats(chats);
        }

        const responses = ["Wow that's crazy!", "I totally agree 😂", "No way...", "Spill the rest of the tea 👀", "Let's talk about it later", "Facts."];
        const randomResp = responses[Math.floor(Math.random() * responses.length)];
        
        Storage.sendMessage(this.activeChatId, this.activeUserId, randomResp);

        // Re-render if we are still on this chat
        const page = document.getElementById('page-chat-thread');
        if (page && page.classList.contains('active') && this.activeUserId) {
          this.renderThread(this.activeUserId);
        }
      }, 2000);
    }, 1000);
  }
};
