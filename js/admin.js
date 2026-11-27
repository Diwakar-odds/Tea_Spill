/* ═══════════════════════════════════════════════════
   TEA SPILL ☕ — Admin Portal & Moderation Dashboard
   Allows admins to manage users, review verifications,
   ban/unban accounts, inspect user ML history & features,
   and moderate community content.
   ═══════════════════════════════════════════════════ */

'use strict';

export const Admin = {
  _tab: 'pending',
  _cachedUsers: [],

  _safe(value, fallback = '—') {
    if (value === null || value === undefined || value === '') return fallback;
    return Utils.escapeHtml(String(value));
  },

  async _attachSignedIdUrls(users) {
    if (!Array.isArray(users) || users.length === 0) return [];

    const brokenNetlifyPattern = /^https?:\/\/[^/]*spill-wise\.netlify\.app\/verification_ids\/(.+)$/i;

    const signed = await Promise.all(
      users.map(async (user) => {
        let idUrl = null;
        if (window.API && typeof API.resolveVerificationUrl === 'function') {
          idUrl = await API.resolveVerificationUrl(user.id_url, 3600);

          if (typeof idUrl === 'string') {
            const match = idUrl.match(brokenNetlifyPattern);
            if (match && match[1]) {
              idUrl = await API.resolveVerificationUrl(match[1], 3600);
            }
          }
        } else {
          idUrl = null;
        }

        if (typeof idUrl === 'string' && brokenNetlifyPattern.test(idUrl)) {
          idUrl = null;
        }

        return { ...user, signed_id_url: idUrl };
      })
    );

    return signed;
  },

  async render() {
    const page = document.getElementById('page-admin');
    if (!page) return;

    page.innerHTML = `
      <div class="page-header" style="padding: 0 0 var(--space-md);">
        <h1 class="page-title">🛡️ Admin Dashboard</h1>
        <p class="page-subtitle">Manage student verifications, view all registered accounts, inspect ML interaction profiles, and moderate platform safety.</p>
      </div>

      <!-- Stats Summary Bar -->
      <div id="admin-stats-summary" style="margin-bottom: var(--space-lg);">
        <div class="admin-stats-grid">
          <div style="background:var(--bg-card); border:1px solid var(--border-default); border-radius:var(--radius-md); padding:12px 8px; text-align:center;">
            <div style="font-size:1.4rem; font-weight:800; color:var(--text-muted);">—</div>
            <div style="font-size:11px; color:var(--text-tertiary); font-weight:600; text-transform:uppercase;">👥 Total Users</div>
          </div>
          <div style="background:var(--bg-card); border:1px solid rgba(251,191,36,0.35); border-radius:var(--radius-md); padding:12px 8px; text-align:center;">
            <div style="font-size:1.4rem; font-weight:800; color:#fbbf24;">—</div>
            <div style="font-size:11px; color:#fbbf24; font-weight:600; text-transform:uppercase;">⏳ Pending</div>
          </div>
          <div style="background:var(--bg-card); border:1px solid rgba(249,115,22,0.35); border-radius:var(--radius-md); padding:12px 8px; text-align:center;">
            <div style="font-size:1.4rem; font-weight:800; color:#f97316;">—</div>
            <div style="font-size:11px; color:#f97316; font-weight:600; text-transform:uppercase;">⚠️ Incomplete</div>
          </div>
          <div style="background:var(--bg-card); border:1px solid rgba(34,197,94,0.35); border-radius:var(--radius-md); padding:12px 8px; text-align:center;">
            <div style="font-size:1.4rem; font-weight:800; color:#22c55e;">—</div>
            <div style="font-size:11px; color:#22c55e; font-weight:600; text-transform:uppercase;">✅ Verified</div>
          </div>
          <div style="background:var(--bg-card); border:1px solid rgba(244,63,94,0.35); border-radius:var(--radius-md); padding:12px 8px; text-align:center;">
            <div style="font-size:1.4rem; font-weight:800; color:var(--rose);">—</div>
            <div style="font-size:11px; color:var(--rose); font-weight:600; text-transform:uppercase;">⛔ Rejected</div>
          </div>
          <div style="background:var(--bg-card); border:1px solid rgba(239,68,68,0.35); border-radius:var(--radius-md); padding:12px 8px; text-align:center;">
            <div style="font-size:1.4rem; font-weight:800; color:#ef4444;">—</div>
            <div style="font-size:11px; color:#ef4444; font-weight:600; text-transform:uppercase;">🚫 Banned</div>
          </div>
        </div>
      </div>

      <!-- Tab Bar -->
      <div class="admin-tab-bar">
        <button id="admin-tab-pending" class="admin-tab-btn active" onclick="Admin._switchTab('pending')">⏳ Pending (0)</button>
        <button id="admin-tab-unverified" class="admin-tab-btn" onclick="Admin._switchTab('unverified')">⚠️ Incomplete (0)</button>
        <button id="admin-tab-all" class="admin-tab-btn" onclick="Admin._switchTab('all')">👥 All Users (0)</button>
        <button id="admin-tab-verified" class="admin-tab-btn" onclick="Admin._switchTab('verified')">✅ Verified (0)</button>
        <button id="admin-tab-rejected" class="admin-tab-btn" onclick="Admin._switchTab('rejected')">⛔ Rejected (0)</button>
        <button id="admin-tab-banned" class="admin-tab-btn" onclick="Admin._switchTab('banned')">🚫 Banned (0)</button>
        <button id="admin-tab-reports" class="admin-tab-btn" onclick="Admin._switchTab('reports')">🚩 Reports</button>
      </div>

      <div id="admin-content" style="padding: 0;">
        <div style="text-align:center; padding: 40px; color:var(--text-tertiary);">
          Loading... ☕
        </div>
      </div>
    `;

    this._switchTab(this._tab || 'pending');
    await this._updateStats();
  },

  async _updateStats() {
    const summaryContainer = document.getElementById('admin-stats-summary');
    if (!summaryContainer) return;

    try {
      const allUsers = await API.getAdminUsers('all');
      this._cachedUsers = allUsers || [];

      const total = allUsers.length;
      const pendingCount = allUsers.filter(u => u.verification_status === 'pending').length;
      const unverifiedCount = allUsers.filter(u => u.verification_status === 'unverified').length;
      const verifiedCount = allUsers.filter(u => u.verification_status === 'verified').length;
      const rejectedCount = allUsers.filter(u => u.verification_status === 'rejected').length;
      const bannedCount = allUsers.filter(u => u.verification_status === 'banned').length;

      summaryContainer.innerHTML = `
        <div class="admin-stats-grid">
          <div onclick="Admin._switchTab('all')" style="cursor:pointer; background:var(--bg-card); border:1px solid var(--border-default); border-radius:var(--radius-md); padding:12px 8px; text-align:center; transition: transform 0.15s ease;" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
            <div style="font-size:1.4rem; font-weight:800; color:var(--text-primary);">${total}</div>
            <div style="font-size:11px; color:var(--text-tertiary); font-weight:600; text-transform:uppercase; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">👥 Total Users</div>
          </div>
          <div onclick="Admin._switchTab('pending')" style="cursor:pointer; background:var(--bg-card); border:1px solid rgba(251,191,36,0.35); border-radius:var(--radius-md); padding:12px 8px; text-align:center; transition: transform 0.15s ease;" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
            <div style="font-size:1.4rem; font-weight:800; color:#fbbf24;">${pendingCount}</div>
            <div style="font-size:11px; color:#fbbf24; font-weight:600; text-transform:uppercase; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">⏳ Pending</div>
          </div>
          <div onclick="Admin._switchTab('unverified')" style="cursor:pointer; background:var(--bg-card); border:1px solid rgba(249,115,22,0.35); border-radius:var(--radius-md); padding:12px 8px; text-align:center; transition: transform 0.15s ease;" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
            <div style="font-size:1.4rem; font-weight:800; color:#f97316;">${unverifiedCount}</div>
            <div style="font-size:11px; color:#f97316; font-weight:600; text-transform:uppercase; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">⚠️ Incomplete</div>
          </div>
          <div onclick="Admin._switchTab('verified')" style="cursor:pointer; background:var(--bg-card); border:1px solid rgba(34,197,94,0.35); border-radius:var(--radius-md); padding:12px 8px; text-align:center; transition: transform 0.15s ease;" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
            <div style="font-size:1.4rem; font-weight:800; color:#22c55e;">${verifiedCount}</div>
            <div style="font-size:11px; color:#22c55e; font-weight:600; text-transform:uppercase; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">✅ Verified</div>
          </div>
          <div onclick="Admin._switchTab('rejected')" style="cursor:pointer; background:var(--bg-card); border:1px solid rgba(244,63,94,0.35); border-radius:var(--radius-md); padding:12px 8px; text-align:center; transition: transform 0.15s ease;" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
            <div style="font-size:1.4rem; font-weight:800; color:var(--rose);">${rejectedCount}</div>
            <div style="font-size:11px; color:var(--rose); font-weight:600; text-transform:uppercase; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">⛔ Rejected</div>
          </div>
          <div onclick="Admin._switchTab('banned')" style="cursor:pointer; background:var(--bg-card); border:1px solid rgba(239,68,68,0.35); border-radius:var(--radius-md); padding:12px 8px; text-align:center; transition: transform 0.15s ease;" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
            <div style="font-size:1.4rem; font-weight:800; color:#ef4444;">${bannedCount}</div>
            <div style="font-size:11px; color:#ef4444; font-weight:600; text-transform:uppercase; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">🚫 Banned</div>
          </div>
        </div>
      `;

      // Update tab badge texts if buttons exist
      const pBtn = document.getElementById('admin-tab-pending');
      if (pBtn) pBtn.textContent = `⏳ Pending (${pendingCount})`;
      const uBtn = document.getElementById('admin-tab-unverified');
      if (uBtn) uBtn.textContent = `⚠️ Incomplete (${unverifiedCount})`;
      const vBtn = document.getElementById('admin-tab-verified');
      if (vBtn) vBtn.textContent = `✅ Verified (${verifiedCount})`;
      const rBtn = document.getElementById('admin-tab-rejected');
      if (rBtn) rBtn.textContent = `⛔ Rejected (${rejectedCount})`;
      const bBtn = document.getElementById('admin-tab-banned');
      if (bBtn) bBtn.textContent = `🚫 Banned (${bannedCount})`;
      const aBtn = document.getElementById('admin-tab-all');
      if (aBtn) aBtn.textContent = `👥 All Users (${total})`;
    } catch (e) {
      console.warn('[Admin] Failed to update stats:', e);
    }
  },

  _switchTab(tab) {
    this._tab = tab;

    const tabs = ['pending', 'unverified', 'all', 'verified', 'rejected', 'banned', 'reports'];
    tabs.forEach(t => {
      const el = document.getElementById(`admin-tab-${t}`);
      if (el) {
        if (t === tab) {
          el.className = 'admin-tab-btn active';
        } else {
          el.className = 'admin-tab-btn';
        }
      }
    });

    if (tab === 'pending') {
      this.fetchPending();
    } else if (tab === 'unverified') {
      this.fetchUnverified();
    } else if (tab === 'reports') {
      this.fetchReports();
    } else {
      this.fetchUsersList(tab);
    }
  },

  async _refreshCurrentTab() {
    await this._updateStats();
    if (this._tab === 'pending') {
      this.fetchPending();
    } else if (this._tab === 'unverified') {
      this.fetchUnverified();
    } else if (this._tab === 'reports') {
      this.fetchReports();
    } else {
      this.fetchUsersList(this._tab);
    }
  },

  async fetchUsersList(statusFilter = 'all') {
    const container = document.getElementById('admin-content');
    if (!container) return;

    container.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-tertiary);">Loading users... ☕</div>';

    if (!API.isLive || !API.client) {
      container.innerHTML = '<div style="color:var(--rose);">Live database not connected.</div>';
      return;
    }

    try {
      const rawData = await API.getAdminUsers(statusFilter === 'all' ? 'all' : statusFilter);
      this._cachedUsers = rawData || [];

      let filteredUsers = this._cachedUsers;
      if (statusFilter !== 'all') {
        filteredUsers = filteredUsers.filter(u => u.verification_status === statusFilter);
      }

      const statusColors = {
        verified:   { bg: 'rgba(34,197,94,0.1)', color: '#22c55e', label: '✅ Verified' },
        pending:    { bg: 'rgba(251,191,36,0.1)', color: '#fbbf24', label: '⏳ Pending' },
        rejected:   { bg: 'rgba(244,63,94,0.1)', color: 'var(--rose)', label: '⛔ Rejected' },
        banned:     { bg: 'rgba(239,68,68,0.15)', color: '#ef4444', label: '🚫 Banned' },
        unverified: { bg: 'rgba(148,163,184,0.1)', color: 'var(--text-tertiary)', label: '🔓 Unverified' },
      };

      const titleMap = {
        all: 'All Registered Accounts',
        verified: 'Verified Students',
        rejected: 'Rejected Accounts',
        banned: 'Permanently Banned Accounts'
      };

      container.innerHTML = `
        <div style="margin-bottom:var(--space-md); display:flex; gap:var(--space-md); flex-wrap:wrap; justify-content:space-between; align-items:center;">
          <div>
            <h2 style="font-size:1.1rem; font-weight:700; color:var(--text-primary); margin:0;">${titleMap[statusFilter] || 'User List'} (${filteredUsers.length})</h2>
            <p style="font-size:12px; color:var(--text-tertiary); margin:2px 0 0;">Inspect user authentication, complete activity history, ML interest vectors, and platform permissions.</p>
          </div>
          <div style="min-width:240px; flex:1; max-width:380px;">
            <input type="text" id="admin-user-search-input" placeholder="🔍 Search name, username, email, college..." style="width:100%; padding:8px 12px; border-radius:10px; border:1px solid var(--border-default); background:var(--bg-input); color:var(--text-primary); font-size:13px;" />
          </div>
        </div>

        <div id="admin-users-table-container"></div>
      `;

      const renderTable = (usersToDisplay) => {
        const tableContainer = document.getElementById('admin-users-table-container');
        if (!tableContainer) return;

        if (!usersToDisplay || usersToDisplay.length === 0) {
          tableContainer.innerHTML = `
            <div style="text-align:center; padding:60px 20px; color:var(--text-tertiary); background:var(--bg-card); border-radius:var(--radius-lg); border:1px solid var(--border-subtle);">
              <div style="font-size:2rem; margin-bottom:8px;">👥</div>
              <p style="margin:0;">No users found matching this filter.</p>
            </div>
          `;
          return;
        }

        tableContainer.innerHTML = `
          <div style="overflow-x:auto; background:var(--bg-card); border-radius:var(--radius-lg); border:1px solid var(--border-default);">
            <table style="width:100%; border-collapse:collapse; font-size:var(--font-size-sm); text-align:left;">
              <thead>
                <tr style="border-bottom:2px solid var(--border-default); color:var(--text-tertiary); background:rgba(255,255,255,0.02);">
                  <th style="padding:12px 14px;">User / Identity</th>
                  <th style="padding:12px 14px;">College & Dept</th>
                  <th style="padding:12px 14px;">Status</th>
                  <th style="padding:12px 14px; text-align:right;">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${usersToDisplay.map(user => {
                  const s = statusColors[user.verification_status] || statusColors.unverified;
                  const safeName = this._safe(user.real_name || user.username || '—');
                  const safeUsername = this._safe(user.username || '');
                  const safeEmail = this._safe(user.email || '—');
                  const safeCollege = this._safe(user.college_name || '—');
                  const safeDepartment = this._safe(user.department || '—');
                  const authId = String(user.auth_id || '').replace(/'/g, "\\'");
                  const isBanned = user.verification_status === 'banned';
                  const isVerified = user.verification_status === 'verified';
                  const isRejected = user.verification_status === 'rejected';

                  return `
                  <tr style="border-bottom:1px solid var(--border-subtle); transition:background 0.15s ease;" onmouseover="this.style.background='var(--bg-hover)'" onmouseout="this.style.background='transparent'">
                    <td style="padding:12px 14px;">
                      <div style="font-weight:700; color:var(--text-primary);">${safeName}</div>
                      ${safeUsername ? `<div style="color:var(--text-tertiary); font-size:11px;">@${safeUsername}</div>` : ''}
                      <div style="color:var(--text-secondary); font-size:11px; margin-top:2px;">📧 ${safeEmail}</div>
                    </td>
                    <td style="padding:12px 14px;">
                      <div style="color:var(--text-secondary); font-weight:600;">${safeCollege}</div>
                      <div style="color:var(--text-tertiary); font-size:11px;">${safeDepartment}</div>
                    </td>
                    <td style="padding:12px 14px;">
                      <span style="background:${s.bg}; color:${s.color}; padding:4px 10px; border-radius:99px; font-size:11px; font-weight:700; display:inline-block;">${s.label}</span>
                    </td>
                    <td style="padding:12px 14px; text-align:right;">
                      <div style="display:flex; gap:6px; justify-content:flex-end; flex-wrap:wrap;">
                        <button class="btn btn-ghost" style="font-size:11px; padding:4px 10px; color:var(--sky, #0284c7); border-color:var(--sky, #0284c7);" onclick="Admin.showUserDetails('${authId}')">👁️ Details & ML</button>

                        ${!isVerified ? `
                          <button class="btn btn-ghost" style="font-size:11px; padding:4px 10px; color:#22c55e; border-color:#22c55e;" onclick="Admin.approve('${authId}')">✅ Approve</button>
                        ` : ''}

                        ${!isRejected && !isBanned ? `
                          <button class="btn btn-ghost" style="font-size:11px; padding:4px 10px; color:var(--amber); border-color:var(--amber);" onclick="Admin.reject('${authId}')">⛔ Reject</button>
                        ` : ''}

                        ${isRejected ? `
                          <button class="btn btn-ghost" style="font-size:11px; padding:4px 10px; color:var(--sky); border-color:var(--sky);" onclick="Admin.resetStatus('${authId}')">🔄 Reset</button>
                        ` : ''}

                        ${!isBanned ? `
                          <button class="btn btn-ghost" style="font-size:11px; padding:4px 10px; color:var(--rose); border-color:var(--rose);" onclick="Admin.banUser('${authId}')">🚫 Ban</button>
                        ` : `
                          <button class="btn btn-primary" style="font-size:11px; padding:4px 12px; background:#22c55e; border-color:#22c55e;" onclick="Admin.unban('${authId}')">🟢 Unban</button>
                        `}
                      </div>
                    </td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        `;
      };

      renderTable(filteredUsers);

      // Search input handler
      const searchInput = document.getElementById('admin-user-search-input');
      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          const q = e.target.value.toLowerCase().trim();
          if (!q) {
            renderTable(filteredUsers);
            return;
          }
          const matched = filteredUsers.filter(u => {
            const name = (u.real_name || '').toLowerCase();
            const username = (u.username || '').toLowerCase();
            const email = (u.email || '').toLowerCase();
            const college = (u.college_name || '').toLowerCase();
            const dept = (u.department || '').toLowerCase();
            return name.includes(q) || username.includes(q) || email.includes(q) || college.includes(q) || dept.includes(q);
          });
          renderTable(matched);
        });
      }

    } catch (err) {
      console.error(err);
      container.innerHTML = '<div style="color:var(--rose); padding:20px;">Error loading users. Please verify database connection and permissions.</div>';
    }
  },

  async fetchPending() {
    const container = document.getElementById('admin-content');
    if (!container) return;
    
    if (!API.isLive || !API.client) {
      container.innerHTML = '<div style="color:var(--rose);">Live database not connected.</div>';
      return;
    }

    try {
      // Fetch strictly 'pending' users (those who have submitted their verification details & ID card)
      const pendingData = await API.getAdminUsers('pending');
      const filtered = (pendingData || []).filter(u => u.verification_status === 'pending');
      
      // Filter out duplicate auth_ids if any
      const uniqueMap = new Map();
      filtered.forEach(u => uniqueMap.set(u.auth_id || u.id, u));
      const users = await this._attachSignedIdUrls(Array.from(uniqueMap.values()));

      if (!users || users.length === 0) {
        container.innerHTML = `
          <div style="text-align:center; padding: 80px 20px;">
            <div style="font-size:3rem; opacity:0.5; margin-bottom:10px;">✨</div>
            <h3 style="color:var(--text-secondary);">Inbox Zero</h3>
            <p style="color:var(--text-tertiary);">No pending student verifications to review right now.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div style="margin-bottom:var(--space-md);">
          <h2 style="font-size:1.1rem; font-weight:700; color:var(--text-primary); margin:0;">Pending Verifications (${users.length})</h2>
          <p style="font-size:12px; color:var(--text-tertiary); margin:2px 0 0;">Inspect student ID cards and approve or reject access.</p>
        </div>

        <div class="admin-grid" style="display:grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); gap: var(--space-lg);">
          ${users.map(user => {
            const dob = user.dob ? new Date(user.dob) : null;
            const validDob = dob && !Number.isNaN(dob.getTime());
            const diffMs = validDob ? Date.now() - dob.getTime() : 0;
            const age = validDob ? Math.abs(new Date(diffMs).getUTCFullYear() - 1970) : null;

            const safeName = this._safe(user.real_name || '—');
            const safeUsername = this._safe(user.username || '—');
            const safeEmail = this._safe(user.email || '—');
            const safeCollege = this._safe(user.college_name || '—');
            const safeDepartment = this._safe(user.department || '—');
            const safeSection = this._safe(user.section || '—');
            const safeDob = this._safe(user.dob || '—');
            const authId = String(user.auth_id || '').replace(/'/g, "\\'");

            const resolvedUrl = String(user.signed_id_url || '').trim();
            const hasSignedUrl =
              /^https?:\/\//i.test(resolvedUrl) &&
              !/^https?:\/\/[^/]*spill-wise\.netlify\.app\/verification_ids\//i.test(resolvedUrl);
            const safeSignedUrl = hasSignedUrl ? Utils.escapeHtml(resolvedUrl) : '';
            const rawIdReference = this._safe(user.id_url || '—');

            return `
            <div class="admin-card" style="background:var(--bg-card); border:1px solid var(--border-default); border-radius:var(--radius-lg); overflow:hidden;">
              <!-- ID Card Photo -->
              ${hasSignedUrl ? `
              <a href="${safeSignedUrl}" target="_blank" rel="noopener noreferrer" title="Click to view full ID">
                <div style="height:180px; border-bottom:1px solid var(--border-subtle); position:relative; overflow:hidden; background:#111;">
                  <img src="${safeSignedUrl}" alt="Student ID" style="width:100%; height:100%; object-fit:cover;" />
                  <span style="position:absolute;bottom:8px;right:8px;background:rgba(0,0,0,0.6);color:#fff;font-size:11px;padding:3px 8px;border-radius:99px;">🔍 View Full ID</span>
                </div>
              </a>
              ` : `
              <div style="height:180px; border-bottom:1px solid var(--border-subtle); display:flex; align-items:center; justify-content:center; color:var(--text-tertiary); background:#111;">
                <div style="text-align:center; padding: 10px 14px; font-size:12px; line-height:1.4;">
                  <div style="margin-bottom:6px; color:var(--text-secondary);">No ID preview uploaded</div>
                  <div style="word-break:break-all; color:var(--text-muted); font-size:10px;">${rawIdReference}</div>
                </div>
              </div>
              `}

              <!-- User Details -->
              <div style="padding:var(--space-md);">
                <table style="width:100%; border-collapse:collapse; font-size:var(--font-size-sm); margin-bottom:var(--space-md);">
                  <tr>
                    <td style="color:var(--text-tertiary); padding:4px 8px 4px 0; white-space:nowrap;">👤 Name</td>
                    <td style="color:var(--text-primary); font-weight:600;">${safeName}</td>
                  </tr>
                  <tr>
                    <td style="color:var(--text-tertiary); padding:4px 8px 4px 0;">🏷️ Username</td>
                    <td style="color:var(--text-secondary);">@${safeUsername}</td>
                  </tr>
                  <tr>
                    <td style="color:var(--text-tertiary); padding:4px 8px 4px 0;">📧 Email</td>
                    <td style="color:var(--text-secondary); font-weight:600;">${safeEmail}</td>
                  </tr>
                  <tr>
                    <td style="color:var(--text-tertiary); padding:4px 8px 4px 0;">🏫 College</td>
                    <td style="color:var(--text-primary); font-weight:600;">${safeCollege}</td>
                  </tr>
                  <tr>
                    <td style="color:var(--text-tertiary); padding:4px 8px 4px 0;">📚 Dept</td>
                    <td style="color:var(--text-secondary);">${safeDepartment}</td>
                  </tr>
                  <tr>
                    <td style="color:var(--text-tertiary); padding:4px 8px 4px 0;">📅 Section</td>
                    <td style="color:var(--text-secondary);">${safeSection}</td>
                  </tr>
                  <tr>
                    <td style="color:var(--text-tertiary); padding:4px 8px 4px 0;">🎂 Age</td>
                    <td style="color:var(--text-secondary);">${age !== null ? age + ' yrs' : '—'} (DOB: ${safeDob})</td>
                  </tr>
                </table>

                <!-- Action Buttons -->
                <div style="display:flex; gap:var(--space-sm); flex-wrap:wrap;">
                  <button class="btn btn-primary" style="flex:1; min-width:100px;" onclick="Admin.approve('${authId}')">✅ Approve</button>
                  <button class="btn btn-ghost" style="flex:1; min-width:100px; border-color:var(--amber); color:var(--amber);" onclick="Admin.reject('${authId}')">⛔ Reject</button>
                  ${!hasSignedUrl ? `
                    <button class="btn btn-ghost" style="width:100%; border-color:var(--text-tertiary); color:var(--text-secondary); margin-top:var(--space-xs);" onclick="Admin.resetStatus('${authId}')">🔄 Move to Incomplete (No ID)</button>
                  ` : ''}
                  <button class="btn btn-ghost" style="width:100%; border-color:var(--rose); color:var(--rose); margin-top:var(--space-xs);" onclick="Admin.banUser('${authId}')">🚫 Permanently Ban</button>
                  <button class="btn btn-ghost" style="width:100%; border-color:var(--sky, #0284c7); color:var(--sky, #0284c7); margin-top:var(--space-xs);" onclick="Admin.showUserDetails('${authId}')">👁️ View Details & ML Profile</button>
                </div>
              </div>
            </div>
            `;
          }).join('')}
        </div>
      `;

    } catch (err) {
      console.error(err);
      container.innerHTML = '<div style="color:var(--rose);">Error loading verifications. Are you sure you have Admin privileges?</div>';
    }
  },

  async fetchUnverified() {
    const container = document.getElementById('admin-content');
    if (!container) return;
    
    if (!API.isLive || !API.client) {
      container.innerHTML = '<div style="color:var(--rose);">Live database not connected.</div>';
      return;
    }

    try {
      const rawData = await API.getAdminUsers('unverified');
      const users = (rawData || []).filter(u => u.verification_status === 'unverified');

      if (!users || users.length === 0) {
        container.innerHTML = `
          <div style="text-align:center; padding: 80px 20px;">
            <div style="font-size:3rem; opacity:0.5; margin-bottom:10px;">🎉</div>
            <h3 style="color:var(--text-secondary);">No Incomplete Signups</h3>
            <p style="color:var(--text-tertiary);">All registered users have either submitted verification or been verified!</p>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div style="margin-bottom:var(--space-md);">
          <h2 style="font-size:1.1rem; font-weight:700; color:var(--text-primary); margin:0;">Incomplete Signups (${users.length})</h2>
          <p style="font-size:12px; color:var(--text-tertiary); margin:2px 0 0;">Users who signed up with Email & Password but stopped before submitting the student onboarding form.</p>
        </div>

        <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: var(--space-md);">
          ${users.map(user => {
            const safeUsername = this._safe(user.username || 'Anonymous');
            const safeEmail = this._safe(user.email || 'No email');
            const authId = String(user.auth_id || user.id || '').replace(/'/g, "\\'");
            const joinedDate = user.created_at
              ? new Date(user.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
              : 'Unknown';

            const emailSubject = encodeURIComponent("Complete your Tea Spill registration ☕");
            const emailBody = encodeURIComponent(
              `Hey @${user.username || 'Student'},\n\nWe noticed you started signing up for Tea Spill, but haven't completed your quick student ID verification yet.\n\nYou are just a few steps away from unlocking the hottest campus stories and gossip from across India!\n\nPlease open the app and complete your profile: ${window.location.origin}\n\nCheers,\nTea Spill Team`
            );
            const mailtoLink = user.email ? `mailto:${encodeURIComponent(user.email)}?subject=${emailSubject}&body=${emailBody}` : '#';

            return `
            <div class="admin-card" style="background:var(--bg-card); border:1px solid var(--border-default); border-radius:var(--radius-lg); padding:var(--space-md); display:flex; flex-direction:column; justify-content:space-between; gap:var(--space-md);">
              <div>
                <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:var(--space-sm);">
                  <div>
                    <div style="font-weight:700; font-size:1rem; color:var(--text-primary);">@${safeUsername}</div>
                    <div style="font-size:12px; color:var(--text-secondary); margin-top:2px;">📧 ${safeEmail}</div>
                  </div>
                  <span style="background:rgba(249,115,22,0.15); color:#f97316; padding:3px 8px; border-radius:99px; font-size:11px; font-weight:600;">Incomplete</span>
                </div>
                <div style="font-size:11px; color:var(--text-muted); margin-top:6px;">
                  🕒 Joined: ${joinedDate}
                </div>
              </div>

              <!-- Action Buttons -->
              <div style="display:flex; gap:6px; flex-wrap:wrap; border-top:1px solid var(--border-subtle); padding-top:var(--space-sm);">
                ${user.email ? `
                  <a href="${mailtoLink}" class="btn btn-primary btn-sm" style="flex:1; min-width:130px; font-size:11px; text-decoration:none; display:inline-flex; align-items:center; justify-content:center; gap:4px;">
                    ✉️ Send Reminder
                  </a>
                  <button class="btn btn-ghost btn-sm" style="font-size:11px; padding:3px 10px;" onclick="navigator.clipboard.writeText('${user.email}'); Utils.toast('Email copied! 📋','success')">
                    📋 Copy
                  </button>
                ` : ''}
                <button class="btn btn-ghost btn-sm" style="font-size:11px; color:var(--rose); border-color:var(--rose); padding:3px 10px;" onclick="Admin.banUser('${authId}')">
                  🚫 Ban
                </button>
                <button class="btn btn-ghost btn-sm" style="width:100%; border-color:var(--sky, #0284c7); color:var(--sky, #0284c7); margin-top:4px;" onclick="Admin.showUserDetails('${authId}')">
                  👁️ Inspect ML Profile
                </button>
              </div>
            </div>
            `;
          }).join('')}
        </div>
      `;
    } catch (err) {
      console.error('[Admin] fetchUnverified error:', err);
      container.innerHTML = '<div style="color:var(--rose); padding:20px;">Error loading unverified users.</div>';
    }
  },

  /* ─── Detailed User Inspection & ML History Modal ─── */

  async showUserDetails(authId) {
    if (!authId) return;

    let modal = document.getElementById('admin-user-details-modal');
    if (modal) modal.remove();

    modal = document.createElement('div');
    modal.id = 'admin-user-details-modal';
    modal.className = 'modal-overlay visible';
    modal.style.cssText = 'position:fixed; inset:0; z-index:9999; background:rgba(0,0,0,0.85); backdrop-filter:blur(8px); display:flex; align-items:center; justify-content:center; padding:16px;';

    modal.innerHTML = `
      <div style="background:var(--bg-card, #12121a); border:1px solid var(--border-default, #2a2a3c); border-radius:20px; max-width:760px; width:100%; max-height:92vh; display:flex; flex-direction:column; overflow:hidden; box-shadow:var(--shadow-lg);">
        <div style="padding:16px 20px; border-bottom:1px solid var(--border-subtle); display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:10px;">
            <span style="font-size:1.8rem;">👤</span>
            <div>
              <h2 style="font-size:1.15rem; font-weight:800; color:var(--text-primary); margin:0;">User Profile & ML History</h2>
              <p style="font-size:11px; color:var(--text-tertiary); margin:2px 0 0;">Inspect identity, security credentials, past activity, and ML recommendation data.</p>
            </div>
          </div>
          <button class="modal-close" onclick="document.getElementById('admin-user-details-modal').remove()" style="background:none; border:none; color:var(--text-tertiary); font-size:1.3rem; cursor:pointer;">✕</button>
        </div>
        <div id="admin-user-details-body" style="padding:20px; overflow-y:auto; flex:1;">
          <div style="text-align:center; padding:60px 20px; color:var(--text-tertiary);">
            Loading user history and activity... ☕
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });

    try {
      let historyData = null;
      if (window.API && typeof API.getUserFullHistory === 'function') {
        historyData = await API.getUserFullHistory(authId);
      }

      const cached = (this._cachedUsers || []).find(u => (u.auth_id || u.id) === authId) || {};
      const user = (historyData && historyData.user && Object.keys(historyData.user).length > 0)
        ? { ...cached, ...historyData.user }
        : cached;

      const spills = (historyData && historyData.spills) || [];
      const comments = (historyData && historyData.comments) || [];
      const ml = (historyData && historyData.mlFeatures) || {
        user_id: authId,
        username: user.username || 'unknown',
        college: user.college_name || 'unknown',
        department: user.department || 'unknown',
        total_spills: spills.length,
        total_comments: comments.length,
        reactions_received: 0,
        tea_points: user.tea_points || 0,
        category_affinity: {}
      };

      const safeName = this._safe(user.real_name || user.username || 'Student');
      const safeUsername = this._safe(user.username || '—');
      const safeEmail = this._safe(user.email || '—');
      const safeCollege = this._safe(user.college_name || '—');
      const safeDept = this._safe(user.department || '—');
      const safeSection = this._safe(user.section || '—');
      const safeDob = this._safe(user.dob || '—');
      const safeStatus = this._safe(user.verification_status || 'unverified');
      const safeCreated = user.created_at ? new Date(user.created_at).toLocaleString('en-IN') : '—';
      const teaPoints = user.tea_points || 0;

      const bodyEl = document.getElementById('admin-user-details-body');
      if (!bodyEl) return;

      bodyEl.innerHTML = `
        <!-- Credentials & Security Card -->
        <div style="background:var(--bg-elevated, #1a1a26); border:1px solid var(--border-default); border-radius:14px; padding:16px; margin-bottom:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; flex-wrap:wrap; gap:8px;">
            <div style="font-size:12px; font-weight:700; color:var(--text-tertiary); text-transform:uppercase; letter-spacing:0.5px;">🔑 Authentication & Identification</div>
            <span style="font-size:11px; padding:3px 10px; border-radius:99px; font-weight:700; background:rgba(245,158,11,0.15); color:var(--amber);">Status: ${safeStatus}</span>
          </div>

          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:12px; font-size:12px;">
            <div>
              <span style="color:var(--text-tertiary); display:block; margin-bottom:2px;">User ID (auth_id):</span>
              <div style="display:flex; gap:6px; align-items:center;">
                <code style="background:var(--bg-input); padding:4px 8px; border-radius:6px; font-family:monospace; font-size:11px; color:var(--sky, #0284c7); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:210px;">${authId}</code>
                <button type="button" class="btn btn-ghost btn-sm" style="padding:2px 8px; font-size:10px;" onclick="navigator.clipboard.writeText('${authId}'); Utils.toast('Copied auth_id!','success')">📋 Copy</button>
              </div>
            </div>

            <div>
              <span style="color:var(--text-tertiary); display:block; margin-bottom:2px;">Registered Email:</span>
              <div style="display:flex; gap:6px; align-items:center;">
                <code style="background:var(--bg-input); padding:4px 8px; border-radius:6px; font-family:monospace; font-size:11px; color:#22c55e;">${safeEmail}</code>
                ${safeEmail !== '—' ? `<button type="button" class="btn btn-ghost btn-sm" style="padding:2px 8px; font-size:10px;" onclick="navigator.clipboard.writeText('${safeEmail}'); Utils.toast('Copied Email!','success')">📋</button>` : ''}
              </div>
            </div>

            <div>
              <span style="color:var(--text-tertiary); display:block; margin-bottom:2px;">Account Created:</span>
              <span style="color:var(--text-primary); font-weight:600;">${safeCreated}</span>
            </div>

            <div>
              <span style="color:var(--text-tertiary); display:block; margin-bottom:2px;">Tea Points (Karma):</span>
              <span style="color:var(--amber); font-weight:700;">${teaPoints} 🍵</span>
            </div>
          </div>

          <!-- Password Security Notice -->
          <div style="margin-top:12px; padding:10px 14px; background:rgba(0,0,0,0.3); border:1px solid rgba(255,255,255,0.06); border-radius:10px; display:flex; gap:10px; align-items:flex-start;">
            <span style="font-size:1.1rem; line-height:1;">🔒</span>
            <div style="font-size:11px; line-height:1.4;">
              <span style="color:var(--text-primary); font-weight:700;">Password Security: </span>
              <span style="color:var(--text-muted); font-family:monospace;">•••••••••••• [Bcrypt Salted Hash]</span>
              <p style="color:var(--text-tertiary); margin:3px 0 0;">
                Supabase Auth automatically converts passwords into cryptographic one-way hashes. For user security, raw plain-text passwords cannot be read or retrieved from the database.
              </p>
            </div>
          </div>
        </div>

        <!-- Academic & Real Identity Card -->
        <div style="background:var(--bg-elevated, #1a1a26); border:1px solid var(--border-default); border-radius:14px; padding:16px; margin-bottom:16px;">
          <div style="font-size:12px; font-weight:700; color:var(--text-tertiary); text-transform:uppercase; letter-spacing:0.5px; margin-bottom:12px;">🏫 Academic & Verified Info</div>
          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap:10px; font-size:12px;">
            <div>
              <span style="color:var(--text-tertiary); display:block;">Real Name:</span>
              <span style="font-weight:700; color:var(--text-primary);">${safeName}</span>
            </div>
            <div>
              <span style="color:var(--text-tertiary); display:block;">Public Username / Alias:</span>
              <span style="color:var(--text-secondary); font-weight:600;">@${safeUsername}</span>
            </div>
            <div>
              <span style="color:var(--text-tertiary); display:block;">College Name:</span>
              <span style="font-weight:600; color:var(--text-primary);">${safeCollege}</span>
            </div>
            <div>
              <span style="color:var(--text-tertiary); display:block;">Dept & Section:</span>
              <span style="color:var(--text-secondary);">${safeDept} · ${safeSection}</span>
            </div>
            <div>
              <span style="color:var(--text-tertiary); display:block;">DOB (Age):</span>
              <span style="color:var(--text-secondary);">${safeDob}</span>
            </div>
          </div>
        </div>

        <!-- ML Feature Vector & Recommendation Engine Insights -->
        <div style="background:linear-gradient(135deg, rgba(124,58,237,0.1), rgba(6,182,212,0.1)); border:1px solid rgba(124,58,237,0.3); border-radius:14px; padding:16px; margin-bottom:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; flex-wrap:wrap; gap:8px;">
            <div>
              <span style="font-size:12px; font-weight:800; color:var(--purple, #a855f7); text-transform:uppercase; letter-spacing:0.5px;">🤖 ML Recommendation Features</span>
              <p style="font-size:11px; color:var(--text-tertiary); margin:2px 0 0;">Interaction vector extracted for user-interest profiling and feed recommendation algorithms.</p>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-ml-json" style="font-size:11px; padding:5px 12px; font-weight:700; border-radius:12px;">📋 Copy ML Features JSON</button>
          </div>

          <!-- Affinity Breakdown -->
          <div style="margin-top:10px;">
            <div style="font-size:11px; font-weight:700; color:var(--text-secondary); margin-bottom:6px;">Topic Affinity (Post Distribution):</div>
            ${Object.keys(ml.category_affinity).length > 0 ? `
              <div style="display:flex; flex-wrap:wrap; gap:8px;">
                ${Object.entries(ml.category_affinity).map(([cat, ratio]) => `
                  <div style="background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1); border-radius:8px; padding:6px 10px; font-size:11px;">
                    <span style="font-weight:700; color:var(--text-primary); text-transform:capitalize;">${cat}:</span>
                    <span style="color:var(--primary); font-weight:800; margin-left:4px;">${Math.round(ratio * 100)}%</span>
                  </div>
                `).join('')}
              </div>
            ` : `
              <div style="font-size:11px; color:var(--text-tertiary);">No posts yet to calculate topic affinity vectors.</div>
            `}
          </div>

          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap:8px; margin-top:12px;">
            <div style="background:rgba(0,0,0,0.25); padding:8px; border-radius:8px; text-align:center;">
              <div style="font-size:1.1rem; font-weight:800; color:var(--text-primary);">${ml.total_spills}</div>
              <div style="font-size:10px; color:var(--text-tertiary);">Total Spills</div>
            </div>
            <div style="background:rgba(0,0,0,0.25); padding:8px; border-radius:8px; text-align:center;">
              <div style="font-size:1.1rem; font-weight:800; color:var(--text-primary);">${ml.total_comments}</div>
              <div style="font-size:10px; color:var(--text-tertiary);">Total Comments</div>
            </div>
            <div style="background:rgba(0,0,0,0.25); padding:8px; border-radius:8px; text-align:center;">
              <div style="font-size:1.1rem; font-weight:800; color:#f43f5e;">${ml.reactions_received}</div>
              <div style="font-size:10px; color:var(--text-tertiary);">Reactions Got</div>
            </div>
          </div>
        </div>

        <!-- User Content History (Spills & Comments) -->
        <div style="background:var(--bg-elevated, #1a1a26); border:1px solid var(--border-default); border-radius:14px; padding:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <div style="font-size:12px; font-weight:700; color:var(--text-tertiary); text-transform:uppercase; letter-spacing:0.5px;">📜 Spills History (${spills.length})</div>
          </div>

          ${spills.length > 0 ? `
            <div style="display:flex; flex-direction:column; gap:8px; max-height:220px; overflow-y:auto; padding-right:4px;">
              ${spills.map(s => {
                const sDate = s.created_at ? new Date(s.created_at).toLocaleDateString('en-IN') : '';
                const totalReacts = s.reactions && typeof s.reactions === 'object'
                  ? Object.values(s.reactions).reduce((a,b) => (Number(a)||0) + (Number(b)||0), 0)
                  : 0;
                return `
                  <div style="background:rgba(255,255,255,0.03); border:1px solid var(--border-subtle); border-radius:10px; padding:10px; font-size:12px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
                    <div style="flex:1; min-width:0;">
                      <div style="font-weight:700; color:var(--text-primary); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${Utils.escapeHtml(s.title || 'Untitled')}</div>
                      <div style="color:var(--text-tertiary); font-size:11px; margin-top:2px;">Category: <span style="color:var(--primary); font-weight:600;">${Utils.escapeHtml(s.category || 'general')}</span> · ${sDate}</div>
                    </div>
                    <div style="text-align:right; font-size:11px; font-weight:700; color:#f43f5e; white-space:nowrap;">
                      ❤️ ${totalReacts}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          ` : `
            <div style="text-align:center; padding:20px; color:var(--text-tertiary); font-size:12px;">No spills posted by this user yet.</div>
          `}
        </div>

        <!-- Quick Admin Action Bar -->
        <div style="margin-top:16px; padding-top:16px; border-top:1px solid var(--border-subtle); display:flex; gap:8px; justify-content:flex-end; flex-wrap:wrap;">
          ${user.verification_status !== 'verified' ? `<button class="btn btn-primary btn-sm" onclick="document.getElementById('admin-user-details-modal').remove(); Admin.approve('${authId}')">✅ Approve Student</button>` : ''}
          ${user.verification_status !== 'rejected' && user.verification_status !== 'banned' ? `<button class="btn btn-ghost btn-sm" style="color:var(--amber); border-color:var(--amber);" onclick="document.getElementById('admin-user-details-modal').remove(); Admin.reject('${authId}')">⛔ Reject</button>` : ''}
          ${user.verification_status === 'banned' ? `
            <button class="btn btn-primary btn-sm" style="background:#22c55e; border-color:#22c55e;" onclick="document.getElementById('admin-user-details-modal').remove(); Admin.unban('${authId}')">🟢 Unban User</button>
          ` : `
            <button class="btn btn-ghost btn-sm" style="color:var(--rose); border-color:var(--rose);" onclick="document.getElementById('admin-user-details-modal').remove(); Admin.banUser('${authId}')">🚫 Permanently Ban</button>
          `}
        </div>
      `;

      const copyMlBtn = document.getElementById('btn-copy-ml-json');
      if (copyMlBtn) {
        copyMlBtn.addEventListener('click', () => {
          navigator.clipboard.writeText(JSON.stringify(ml, null, 2));
          Utils.toast('Copied ML Feature Vector (JSON) to clipboard! 🤖', 'success');
        });
      }

    } catch (e) {
      console.error('[Admin] Error opening user details:', e);
      const bodyEl = document.getElementById('admin-user-details-body');
      if (bodyEl) {
        bodyEl.innerHTML = `<div style="color:var(--rose); padding:20px;">Failed to load user details: ${Utils.escapeHtml(e.message || 'Unknown error')}</div>`;
      }
    }
  },

  async fetchReports() {
    const container = document.getElementById('admin-content');
    if (!container) return;

    container.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-tertiary);">Loading reports... ☕</div>';

    if (!API.isLive || !API.client) {
      container.innerHTML = '<div style="color:var(--rose);">Live database not connected.</div>';
      return;
    }

    try {
      const reports = await API.fetchReports();
      const openReports = reports.filter((r) => !r.status || r.status === 'open');

      if (openReports.length === 0) {
        container.innerHTML = `
          <div style="text-align:center; padding: 80px 20px;">
            <div style="font-size:3rem; opacity:0.5; margin-bottom:10px;">✅</div>
            <h3 style="color:var(--text-secondary);">No open reports</h3>
            <p style="color:var(--text-tertiary);">The moderation queue is clear.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div style="margin-bottom:var(--space-md);">
          <h2 style="font-size:1.1rem; font-weight:700; color:var(--text-primary); margin:0;">Active Content Reports (${openReports.length})</h2>
          <p style="font-size:12px; color:var(--text-tertiary); margin:2px 0 0;">Review flagged spills and take moderation actions.</p>
        </div>

        <div style="overflow-x:auto; background:var(--bg-card); border-radius:var(--radius-lg); border:1px solid var(--border-default);">
          <table style="width:100%; border-collapse:collapse; font-size:var(--font-size-sm); text-align:left;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-default); color:var(--text-tertiary); background:rgba(255,255,255,0.02);">
                <th style="padding:12px 14px;">Reported At</th>
                <th style="padding:12px 14px;">Reason</th>
                <th style="padding:12px 14px;">Spill ID</th>
                <th style="padding:12px 14px;">Reporter</th>
                <th style="padding:12px 14px; text-align:right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${openReports
                .map((report) => {
                  const reportId = String(report.id || '').replace(/'/g, "\\'");
                  const spillId = String(report.spill_id || '').replace(/'/g, "\\'");
                  const safeReason = this._safe(report.reason || 'unspecified');
                  const safeReporter = this._safe(report.auth_id || 'unknown');
                  const safeSpill = this._safe(report.spill_id || 'unknown');
                  const safeDate = this._safe(
                    report.created_at ? new Date(report.created_at).toLocaleString('en-IN') : 'Unknown'
                  );

                  return `
                    <tr style="border-bottom:1px solid var(--border-subtle); transition:background 0.15s ease;" onmouseover="this.style.background='var(--bg-hover)'" onmouseout="this.style.background='transparent'">
                      <td style="padding:12px 14px; color:var(--text-secondary);">${safeDate}</td>
                      <td style="padding:12px 14px; color:var(--text-primary); font-weight:600;">${safeReason}</td>
                      <td style="padding:12px 14px; color:var(--text-secondary); font-family:monospace; font-size:12px;">${safeSpill}</td>
                      <td style="padding:12px 14px; color:var(--text-tertiary); font-size:11px;">${safeReporter}</td>
                      <td style="padding:12px 14px; text-align:right;">
                        <div style="display:flex; gap:6px; justify-content:flex-end; flex-wrap:wrap;">
                          <button class="btn btn-ghost" style="font-size:11px; padding:3px 10px; color:#22c55e; border-color:#22c55e;" onclick="Admin.resolveReport('${reportId}','resolved')">✅ Resolve</button>
                          <button class="btn btn-ghost" style="font-size:11px; padding:3px 10px; color:var(--amber); border-color:var(--amber);" onclick="Admin.resolveReport('${reportId}','dismissed')">📝 Dismiss</button>
                          ${spillId ? `<button class="btn btn-ghost" style="font-size:11px; padding:3px 10px; color:var(--rose); border-color:var(--rose);" onclick="Admin.nukeSpill('${spillId}')">🗑️ Nuke Spill</button>` : ''}
                        </div>
                      </td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      `;
    } catch (err) {
      console.error(err);
      container.innerHTML = '<div style="color:var(--rose);">Error loading reports.</div>';
    }
  },

  async resolveReport(reportId, status) {
    if (!reportId) return;

    const ok = await API.resolveReport(reportId, status || 'resolved');
    if (!ok) {
      Utils.toast('Failed to update report status.', 'error');
      return;
    }

    Utils.toast('Report status updated.', 'success');
    if (this._tab === 'reports') this.fetchReports();
  },

  async approve(authId) {
    if (!confirm('Approve this student? They will be granted full verified access.')) return;
    try {
      const success = await API.setUserVerificationStatus(authId, 'verified');
      if (!success) throw new Error('Unable to approve user.');
      Utils.toast('✅ Student approved!', 'success');
      this._refreshCurrentTab();
    } catch (err) {
      console.error(err);
      Utils.toast('Failed to approve. Check permissions.', 'error');
    }
  },

  async reject(authId) {
    if (!confirm('Reject this student verification?')) return;
    try {
      const success = await API.setUserVerificationStatus(authId, 'rejected');
      if (!success) throw new Error('Unable to reject user.');
      Utils.toast('⛔ Student rejected.', 'info');
      this._refreshCurrentTab();
    } catch (err) {
      console.error(err);
      Utils.toast('Failed to reject. Check permissions.', 'error');
    }
  },

  async banUser(authId) {
    if (!authId) {
      Utils.toast('Auth ID missing. Cannot ban.', 'error');
      return;
    }
    if (!confirm('🚨 PERMANENTLY BAN THIS USER? Their account will be immediately locked out.')) return;
    
    try {
      const success = await API.banUser(authId);
      if (success) {
        Utils.toast('🚫 User has been banned.', 'success');
        this._refreshCurrentTab();
      } else {
        Utils.toast('Failed to ban user.', 'error');
      }
    } catch (err) {
      console.error(err);
      Utils.toast('Failed to ban user.', 'error');
    }
  },

  async unban(authId) {
    if (!authId) return;
    if (!confirm('Unban this user? Their account access will be restored.')) return;
    try {
      const success = await API.unbanUser(authId);
      if (success) {
        Utils.toast('🟢 User unbanned! Access restored.', 'success');
        this._refreshCurrentTab();
      } else {
        Utils.toast('Failed to unban user.', 'error');
      }
    } catch (err) {
      console.error(err);
      Utils.toast('Failed to unban user.', 'error');
    }
  },

  async resetStatus(authId) {
    if (!authId) return;
    if (!confirm('Reset status to unverified so student can re-apply with a fresh ID?')) return;
    try {
      const success = await API.setUserVerificationStatus(authId, 'unverified');
      if (success) {
        Utils.toast('🔄 User status reset to unverified.', 'success');
        this._refreshCurrentTab();
      } else {
        Utils.toast('Failed to reset user status.', 'error');
      }
    } catch (err) {
      console.error(err);
      Utils.toast('Failed to reset status.', 'error');
    }
  },

  /* ─── In-Place Moderation Actions ─── */

  async nukeSpill(spillId) {
    if (!confirm('🚨 NUKE THIS SPILL? This is permanent.')) return;
    const success = await API.deleteSpill(spillId);
    if (success) {
      Utils.toast('💥 Spill deleted from server.', 'success');
      Storage.removeSpill(spillId);
      if (typeof Feed !== 'undefined') Feed.render();
      if (typeof window.App !== 'undefined' && App.currentPage === 'reader') App.navigate('feed');
      if (this._tab === 'reports') this.fetchReports();
    } else {
      Utils.toast('Failed to delete. Check permissions.', 'error');
    }
  },

  async nukeComment(commentId) {
    if (!confirm('🚨 NUKE THIS COMMENT? This is permanent.')) return;
    const success = await API.deleteComment(commentId);
    if (success) {
      Utils.toast('💥 Comment deleted.', 'success');
      if (typeof Reader !== 'undefined' && Reader.currentSpillId) {
        Reader.render(Reader.currentSpillId);
      }
    } else {
      Utils.toast('Failed to delete comment.', 'error');
    }
  }
};
