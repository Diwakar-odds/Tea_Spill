window.Chat = {
  activeChatId: null,
  activeUserId: null,
  _typingTimer: null,
  _replyTimer: null,
  _liveChatChannel: null,
  _clearTypingTimer: null,

  _cleanupChannel() {
    if (this._liveChatChannel) {
      try { this._liveChatChannel.unsubscribe(); } catch (e) { /* ignore */ }
      this._liveChatChannel = null;
    }
    if (this._clearTypingTimer) {
      clearTimeout(this._clearTypingTimer);
      this._clearTypingTimer = null;
    }
  },

  async renderInbox() {
    // Clean up any active chat subscriptions to prevent memory leak
    this._cleanupChannel();
    
    const page = document.getElementById('page-chat-inbox');
    if (!page) return;

    const user = Storage.getUser();
    let chats = [];

    if (window.API && API.isLive) {
      const dbChats = await API.getChats();
      const currentAuthId = await API.getCurrentUserId();
      // map them to a uniform structure
      for (const dc of dbChats) {
        const otherUserId = dc.participant_1 === currentAuthId ? dc.participant_2 : dc.participant_1;
        // get latest message locally or we'd need another query
        const messages = await API.getMessages(dc.id);
        const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null;
        let mappedLastMessage = null;
        if (lastMessage) {
          mappedLastMessage = {
             text: lastMessage.text,
             senderId: lastMessage.sender_id,
             read: lastMessage.read,
             timestamp: lastMessage.created_at
          };
        }

        chats.push({
          id: dc.id,
          participants: [dc.participant_1, dc.participant_2],
          messages: mappedLastMessage ? [mappedLastMessage] : [],
          updatedAt: new Date(dc.updated_at).getTime(),
          otherUserId: otherUserId
        });
      }
    } else {
      chats = Storage.getChats()
        .filter(c => c.participants.includes(user.id))
        .map(c => {
           const otherUserId = c.participants.find(id => id !== user.id);
           return { ...c, otherUserId };
        });
    }

    chats.sort((a, b) => b.updatedAt - a.updatedAt);

    let html = `
      <div class="chat-inbox">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-xl);">
          <h2>Messages</h2>
          <button class="btn btn-primary btn-sm" onclick="App.navigate('explore')">New Chat</button>
        </div>
    `;

    if (chats.length === 0) {
      html += `
        <div class="empty-state">
          <div class="empty-state-icon">💬</div>
          <div class="empty-state-title">No messages yet</div>
          <div class="empty-state-text">Start a conversation with a friend.</div>
        </div>
      `;
    } else {
      html += '<div class="chat-list">';
      for (const chat of chats) {
        const otherUserId = chat.otherUserId;
        
        let otherUser = Storage.getUserById(otherUserId);
        if (!otherUser && window.API && API.isLive) {
           // Fallback fetch if user not in local memory
           const uData = await API.getOrCreateUserProfile(otherUserId);
           if (uData) {
             otherUser = { id: otherUserId, alias: uData.username, aliasEmoji: '👤' };
           }
        }
        
        if (!otherUser) continue;

        const lastMessage = chat.messages[chat.messages.length - 1];
        const isUnread = lastMessage && lastMessage.senderId !== user.id && !lastMessage.read;
        const timeStr = lastMessage ? Utils.formatDate(new Date(lastMessage.timestamp)) : '';

        html += `
          <div class="chat-list-item ${isUnread ? 'unread' : ''}" onclick="Chat.openChat('${otherUserId}')">
            <div class="chat-list-avatar">${otherUser.aliasEmoji || '👤'}</div>
            <div class="chat-list-content">
              <div class="chat-list-header">
                <span class="chat-list-name">${Utils.escapeHtml(otherUser.alias || 'Tea User')}</span>
                <span class="chat-list-time">${timeStr}</span>
              </div>
              <div class="chat-list-preview">
                ${lastMessage ? Utils.escapeHtml(lastMessage.text) : 'Say hi!'}
              </div>
            </div>
            ${isUnread ? '<div class="chat-unread-dot"></div>' : ''}
          </div>
        `;
      }
      html += '</div>';
    }

    html += '</div>';
    page.innerHTML = html;
  },

  openChat(otherUserId) {
    App.navigate('chat-thread', otherUserId);
  },

  async renderThread(otherUserId) {
    const page = document.getElementById('page-chat-thread');
    if (!page) return;

    this.activeUserId = otherUserId;
    const user = Storage.getUser();
    
    let otherUser = Storage.getUserById(otherUserId);
    if (!otherUser && window.API && API.isLive) {
      const uData = await API.getOrCreateUserProfile(otherUserId);
      if (uData) otherUser = { id: otherUserId, alias: uData.username, aliasEmoji: '👤' };
    }
    
    if (!otherUser) {
      page.innerHTML = '<div style="padding:var(--space-xl);text-align:center;">User not found</div>';
      return;
    }

    let chat = null;
    let messages = [];

    if (window.API && API.isLive) {
      chat = await API.getOrCreateChat(otherUserId);
      if (chat) {
         this.activeChatId = chat.id;
         const dbMessages = await API.getMessages(chat.id);
         messages = dbMessages.map(m => ({
           id: m.id,
           senderId: m.sender_id,
           text: m.text,
           read: m.read,
           timestamp: new Date(m.created_at).getTime()
         }));
         API.markMessagesAsRead(chat.id, otherUserId);
         
         // Setup live subscription
         if (this._liveChatChannel) {
            this._liveChatChannel.unsubscribe();
         }
         this._liveChatChannel = API.subscribeToChatChannel(
           chat.id, 
           (newMsg) => {
              // Only re-render if we are still on this chat
              const p = document.getElementById('page-chat-thread');
              const isChatActive = p && p.classList.contains('active') && this.activeChatId === chat.id;
              
              if (isChatActive) {
                 // Mark read if it's from them
                 if (newMsg.sender_id === otherUserId) {
                    API.markMessagesAsRead(chat.id, otherUserId);
                 }
                 this.renderThread(this.activeUserId);
              }

              // Show Web Push Notification if tab is hidden or user is elsewhere
              if (newMsg.sender_id === otherUserId) {
                 const isHidden = document.visibilityState === 'hidden';
                 if ((isHidden || !isChatActive) && 'Notification' in window && Notification.permission === 'granted') {
                    new Notification(`New message from ${otherUser.alias || 'Tea User'}`, {
                       body: newMsg.text || 'Sent an attachment',
                       icon: '/branding/icon-192x192.png'
                    });
                 }
              }
           },
           (typingPayload) => {
              const p = document.getElementById('page-chat-thread');
              if (p && p.classList.contains('active') && this.activeChatId === chat.id) {
                 if (typingPayload.userId === otherUserId) {
                    const typingIndicator = document.getElementById('chat-typing-indicator');
                    if (typingIndicator) {
                       typingIndicator.style.opacity = '1';
                       if (this._clearTypingTimer) clearTimeout(this._clearTypingTimer);
                       this._clearTypingTimer = setTimeout(() => {
                          typingIndicator.style.opacity = '0';
                       }, 3000);
                    }
                 }
              }
           }
         );
      }
    } else {
      chat = Storage.getChatBetween(user.id, otherUserId);
      if (chat) {
         this.activeChatId = chat.id;
         messages = chat.messages || [];
         Storage.markChatRead(chat.id, user.id);
      }
    }

    let html = `
      <div class="chat-thread-container" style="display:flex; flex-direction:column; height:calc(100vh - var(--topbar-height) - var(--bottomnav-height) - 40px);">
        
        <div class="chat-header" style="display:flex; align-items:center; gap:var(--space-md); padding-bottom:var(--space-md); border-bottom:1px solid var(--border-subtle); margin-bottom:var(--space-md);">
          <button class="btn-ghost" onclick="App.navigate('chat-inbox')" style="padding:4px 8px;">←</button>
          <div style="font-size:1.5rem;">${otherUser.aliasEmoji || '👤'}</div>
          <div>
            <div style="font-weight:600;">${Utils.escapeHtml(otherUser.alias || 'Tea User')}</div>
            <div id="chat-typing-indicator" style="font-size:var(--font-size-xs); color:var(--amber); opacity:0; transition:opacity 0.2s;">typing...</div>
          </div>
        </div>

        <div class="chat-messages" id="chat-messages" style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:var(--space-sm); padding-right:var(--space-sm);">
    `;

    if (messages.length === 0) {
      html += `<div style="text-align:center; color:var(--text-muted); margin:auto 0;">This is the beginning of your chat history.</div>`;
    } else {
      const authUserId = (window.API && API.isLive) && API.client.auth.session() ? API.client.auth.session().user.id : user.id;
      
      messages.forEach(m => {
        // Fallback checks just in case session isn't loaded synchronously
        const currentUserId = window.API && API.isLive && API.client.auth.session() ? API.client.auth.session().user.id : user.id;
        const isMe = m.senderId === currentUserId;
        const readStatus = isMe && m.read ? '<span style="font-size:10px; margin-left:4px;">✓✓</span>' : '';
        
        // Render GIF if the text contains a tenor/giphy link
        let messageContent = Utils.parseText(Utils.escapeHtml(m.text));
        const gifMatch = m.text.match(/https?:\/\/(media\.tenor\.com|media\d*\.giphy\.com|.+\.gif)[^\s]*/i);
        if (gifMatch) {
           messageContent = `<img src="${gifMatch[0]}" style="max-width:100%; max-height:200px; border-radius:8px; display:block;" />`;
        }

        html += `
          <div class="chat-bubble-wrapper ${isMe ? 'me' : 'them'}" style="display:flex; justify-content:${isMe ? 'flex-end' : 'flex-start'};">
            <div class="chat-bubble" style="max-width:75%; padding:8px 12px; border-radius:12px; background:${isMe ? 'var(--gradient-primary)' : 'var(--bg-elevated)'}; color:${isMe ? '#fff' : 'var(--text-primary)'};">
              ${messageContent}
              <div style="text-align:right; font-size:10px; opacity:0.7; margin-top:4px;">
                ${new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                ${readStatus}
              </div>
            </div>
          </div>
        `;
      });
    }

    html += `
        </div>

        <div id="chat-gif-picker" style="display:none; overflow-x:auto; white-space:nowrap; padding:var(--space-sm); background:var(--bg-card); border-top:1px solid var(--border-subtle); gap:var(--space-sm);">
          <!-- GIFs will be injected here -->
        </div>

        <div class="chat-input-area" style="display:flex; gap:var(--space-sm); margin-top:var(--space-sm); padding-top:var(--space-md); border-top:1px solid var(--border-subtle);">
          <button class="btn-ghost" style="border-radius:var(--radius-full); width:40px; height:40px; padding:0;" onclick="document.getElementById('chat-gif-picker').style.display = document.getElementById('chat-gif-picker').style.display === 'none' ? 'block' : 'none'">GIF</button>
          <input type="text" id="chat-input" placeholder="Message..." style="flex:1; background:var(--bg-input); border:1px solid var(--border-default); padding:8px 16px; border-radius:var(--radius-full); color:var(--text-primary); outline:none;">
          <button class="btn-primary" style="border-radius:var(--radius-full); width:40px; height:40px; display:flex; align-items:center; justify-content:center; padding:0;" onclick="Chat.sendMessage()">↑</button>
        </div>
      </div>
    `;

    page.innerHTML = html;

    import('./data.js').then(module => {
       const gifContainer = document.getElementById('chat-gif-picker');
       if (gifContainer) {
          gifContainer.innerHTML = module.REACTION_GIFS.map(url => `
            <img src="${url}" style="height:60px; border-radius:8px; cursor:pointer; display:inline-block; margin-right:8px;" onclick="document.getElementById('chat-input').value += ' ${url} '; document.getElementById('chat-gif-picker').style.display='none'; document.getElementById('chat-input').focus();">
          `).join('');
       }
    });

    const input = document.getElementById('chat-input');
    if (input) {
      input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') this.sendMessage();
      });
      
      let typingThrottle = false;
      input.addEventListener('input', () => {
         if (!typingThrottle && window.API && API.isLive && this._liveChatChannel) {
            typingThrottle = true;
            API.getCurrentUserId().then(uid => {
               if (uid) API.broadcastTyping(this._liveChatChannel, uid);
            });
            setTimeout(() => { typingThrottle = false; }, 2000);
         }
      });
    }

    setTimeout(this.scrollToBottom, 50);
  },

  scrollToBottom() {
    const msgs = document.getElementById('chat-messages');
    if (msgs) msgs.scrollTop = msgs.scrollHeight;
  },

  async sendMessage() {
    const input = document.getElementById('chat-input');
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;

    input.value = '';

    if (window.API && API.isLive) {
      await API.sendMessage(this.activeChatId, text);
    } else {
      const user = Storage.getUser();
      Storage.sendMessage(this.activeChatId, user.id, text);
      // Mock Reply feature (simulate the other user typing and responding)
      this._simulateMockReply();
    }
    
    this.renderThread(this.activeUserId);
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
