/* ═══════════════════════════════════════════════════
   TEA SPILL ☕ — Explore Module
   Categories, trending, college leaderboard,
   weekly highlights.
   ═══════════════════════════════════════════════════ */

'use strict';

import { CATEGORIES } from './data.js';

export const Explore = {

  render(initialQuery) {
    const page = document.getElementById('page-explore');
    const spills = Storage.getSpills();
    const colleges = Storage.getColleges();

    // Trending spills (top 5)
    const trending = Utils.sortSpills(spills, 'hot').slice(0, 5);

    // Top colleges by spill + reaction count
    const collegeStats = {};
    spills.forEach(s => {
      if (!s.collegeId) return;
      if (!collegeStats[s.collegeId]) collegeStats[s.collegeId] = { count: 0, reactions: 0 };
      collegeStats[s.collegeId].count++;
      collegeStats[s.collegeId].reactions += Utils.totalReactions(s.reactions);
    });
    const topColleges = Object.entries(collegeStats)
      .map(([id, stats]) => ({ college: Utils.getCollege(id), ...stats }))
      .filter(c => c.college)
      .sort((a, b) => b.reactions - a.reactions)
      .slice(0, 5);

    // Weekly highlights
    const totalReactions = spills.reduce((sum, s) => sum + Utils.totalReactions(s.reactions), 0);
    const totalComments = spills.reduce((sum, s) => sum + (s.comments?.length || 0), 0);

    const safeQuery = initialQuery ? Utils.escapeHtml(initialQuery) : '';

    page.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title">🔍 Explore</h1>
          <p class="section-subtitle">Discover tea by category, trending topics, and more</p>
        </div>
      </div>

      <div class="search-bar" style="position:relative">
        <input type="search" id="explore-search" placeholder="Search for tea..." value="${safeQuery}" autocomplete="off" />
        <div id="search-dropdown" class="hidden"></div>
      </div>

      <div id="explore-default-content">
      <!-- Categories -->
      <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">📂 Categories</h2>
      <div class="explore-categories" id="explore-categories">
        ${CATEGORIES.map(c => `
          <div class="explore-cat-card" data-category="${c.id}">
            <span class="explore-cat-emoji" style="font-size: 1.5rem;">${c.emoji}</span>
            <div class="explore-cat-name">${c.name}</div>
            <div class="explore-cat-count">${Utils.categoryCount(spills, c.id)} spills</div>
          </div>
        `).join('')}
      </div>

      <!-- Trending -->
      <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg)">📈 Trending Now</h2>
      <div class="trending-list" id="explore-trending">
        ${trending.map((s, i) => {
          const college = Utils.getCollege(s.collegeId);
          const cat = Utils.getCategory(s.category);
          return `
            <div class="trending-item" data-spill="${s.id}">
              <div class="trending-rank">${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</div>
              <div class="trending-info">
                <div class="trending-title">${Utils.escapeHtml(s.title)}</div>
                <div class="trending-meta">${cat ? cat.emoji + ' ' + cat.name : ''} · ${college ? college.name : ''} · ${Utils.formatNumber(Utils.totalReactions(s.reactions))} reactions</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- College Leaderboard -->
      ${topColleges.length > 0 ? `
      <h2 class="section-title" style="font-size:var(--font-size-lg);margin-bottom:var(--space-lg);margin-top:var(--space-3xl)">🏆 College Leaderboard</h2>
      <div class="leaderboard-list">
        ${topColleges.map((c, i) => `
          <div class="leaderboard-item" data-college="${c.college.id}" style="cursor:pointer">
            <div class="lb-rank">${i === 0 ? '👑' : i + 1}</div>
            <div class="lb-college">
              <div class="lb-college-name">${c.college.icon} ${Utils.escapeHtml(c.college.name)}</div>
              <div class="lb-college-city">${Utils.escapeHtml(c.college.city)}, ${Utils.escapeHtml(c.college.state)}</div>
            </div>
            <div class="lb-spills">${c.count} 🍵 · ${Utils.formatNumber(c.reactions)} 🔥</div>
          </div>
        `).join('')}
      </div>
      ` : ''}

      <!-- Weekly Stats Banner (Moved to bottom) -->
      <div class="daily-challenge" style="margin-top:var(--space-3xl);margin-bottom:var(--space-2xl);background:linear-gradient(135deg,#7c3aed,#4c1d95)">
        <div class="daily-challenge-label">📊 Platform Stats</div>
        <div style="display:flex;gap:var(--space-2xl);flex-wrap:wrap;margin-top:var(--space-sm)">
          <div>
            <div style="font-size:var(--font-size-xl);font-weight:800;color:#fff">${spills.length}</div>
            <div style="font-size:var(--font-size-xs);opacity:0.7;color:#fff">Total Spills</div>
          </div>
          <div>
            <div style="font-size:var(--font-size-xl);font-weight:800;color:#fff">${Utils.formatNumber(totalReactions)}</div>
            <div style="font-size:var(--font-size-xs);opacity:0.7;color:#fff">Reactions</div>
          </div>
          <div>
            <div style="font-size:var(--font-size-xl);font-weight:800;color:#fff">${totalComments}</div>
            <div style="font-size:var(--font-size-xs);opacity:0.7;color:#fff">Comments</div>
          </div>
          <div>
            <div style="font-size:var(--font-size-xl);font-weight:800;color:#fff">${colleges.length}</div>
            <div style="font-size:var(--font-size-xs);opacity:0.7;color:#fff">Colleges</div>
          </div>
        </div>
      </div>

      </div>

      <!-- Search Results (hidden by default) -->
      <div id="explore-search-results" class="hidden" style="margin-top:var(--space-2xl)">
        <div class="search-tabs">
          <div class="search-tab active" data-tab="accounts">Accounts</div>
          <div class="search-tab" data-tab="spills">Spills</div>
        </div>
        <div id="search-results-accounts"></div>
        <div id="search-results-spills" class="hidden"></div>
      </div>
    `;

    this._bindEvents(spills);
  },

  _bindEvents(spills) {
    // Category cards
    document.querySelectorAll('#explore-categories .explore-cat-card').forEach(card => {
      card.addEventListener('click', () => {
        Feed.currentCategory = card.dataset.category;
        Feed.render();
        App.navigate('feed');
        setTimeout(() => {
          document.querySelectorAll('#feed-category-filter .feed-tab').forEach(t => {
            t.classList.toggle('active', t.dataset.category === card.dataset.category);
          });
        }, 50);
      });
    });

    // Trending items
    document.querySelectorAll('#explore-trending .trending-item').forEach(item => {
      item.addEventListener('click', () => {
        App.navigate('reader', item.dataset.spill);
      });
    });

    // College leaderboard items already handled globally

    // Tabs Logic
    const tabs = document.querySelectorAll('.search-tab');
    const accountsContainer = document.getElementById('search-results-accounts');
    const spillsContainer = document.getElementById('search-results-spills');
    
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        if (tab.dataset.tab === 'accounts') {
          accountsContainer.classList.remove('hidden');
          spillsContainer.classList.add('hidden');
        } else {
          accountsContainer.classList.add('hidden');
          spillsContainer.classList.remove('hidden');
        }
      });
    });

    // Search Logic
    const searchInput = document.getElementById('explore-search');
    const searchDropdown = document.getElementById('search-dropdown');
    let debounce = null;

    // 1) Live Autocomplete (Dropdown)
    searchInput.addEventListener('input', () => {
      clearTimeout(debounce);
      const q = searchInput.value.toLowerCase().trim();
      
      if (q.length < 2) {
        searchDropdown.classList.add('hidden');
        const defaultContent = document.getElementById('explore-default-content');
        const resultsContainer = document.getElementById('explore-search-results');
        if (q.length === 0) {
          if (defaultContent) defaultContent.classList.remove('hidden');
          resultsContainer.classList.add('hidden');
        }
        return;
      }

      debounce = setTimeout(async () => {
        let userResults = [];
        if (window.API && API.isLive) {
          userResults = await API.searchUsers(q);
          const currentId = await API.getCurrentUserId();
          userResults = userResults.filter(u => u.id !== currentId);
        } else {
          const allUsers = Storage.getAllUsers();
          userResults = allUsers.filter(u => 
            u.alias && u.alias.toLowerCase().includes(q) && u.id !== Storage.getUser().id
          ).slice(0, 5);
        }

        if (userResults.length > 0) {
          searchDropdown.innerHTML = userResults.map(u => `
            <div class="search-dropdown-item" onclick="App.navigate('profile', '${u.id}')">
              <div class="avatar-small">${u.aliasEmoji || '👻'}</div>
              <div>
                <div style="font-weight:600">${Utils.escapeHtml(u.alias)}</div>
                <div style="font-size:var(--font-size-xs); color:var(--text-tertiary)">${Utils.escapeHtml(u.collegeName || 'Unknown College')}</div>
              </div>
            </div>
          `).join('');
          searchDropdown.classList.remove('hidden');
        } else {
          searchDropdown.innerHTML = `<div style="padding:var(--space-md); color:var(--text-tertiary); text-align:center">No accounts found</div>`;
          searchDropdown.classList.remove('hidden');
        }
      }, 300);
    });

    // 2) Comprehensive Search (Enter)
    searchInput.addEventListener('keydown', async (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        searchInput.blur();
        searchDropdown.classList.add('hidden');

        const q = searchInput.value.toLowerCase().trim();
        if (q.length < 2) return;

        const defaultContent = document.getElementById('explore-default-content');
        const resultsContainer = document.getElementById('explore-search-results');
        
        if (defaultContent) defaultContent.classList.add('hidden');
        resultsContainer.classList.remove('hidden');

        // Render Spills
        const currentSpills = Storage.getSpills();
        const spillResults = currentSpills.filter(s =>
          (s.title || '').toLowerCase().includes(q) ||
          (s.body || '').toLowerCase().includes(q) ||
          (s.alias || '').toLowerCase().includes(q)
        );

        if (spillResults.length > 0) {
          spillsContainer.innerHTML = `<div style="margin-top:var(--space-md)">` + spillResults.map(s => Feed._spillCard(s)).join('') + `</div>`;
        } else {
          spillsContainer.innerHTML = `<div class="empty-state"><div class="empty-state-title">No spills found</div></div>`;
        }

        // Render Accounts
        accountsContainer.innerHTML = '<div style="text-align:center; padding:var(--space-md)">Loading...</div>';
        
        let userResults = [];
        if (window.API && API.isLive) {
          userResults = await API.searchUsers(q);
          const currentId = await API.getCurrentUserId();
          userResults = userResults.filter(u => u.id !== currentId);
        } else {
          const allUsers = Storage.getAllUsers();
          userResults = allUsers.filter(u => 
            u.alias && u.alias.toLowerCase().includes(q) && u.id !== Storage.getUser().id
          );
        }

        if (userResults.length > 0) {
          accountsContainer.innerHTML = `<div style="display:flex; flex-direction:column; gap:var(--space-sm); margin-top:var(--space-md)">` + 
            userResults.map(u => `
              <div onclick="App.navigate('profile', '${u.id}')" style="display:flex; align-items:center; gap:var(--space-md); padding:var(--space-sm); background:var(--bg-card); border-radius:12px; cursor:pointer">
                <div class="avatar-small">${u.aliasEmoji || '👻'}</div>
                <div>
                  <div style="font-weight:600">${Utils.escapeHtml(u.alias)}</div>
                  <div style="font-size:var(--font-size-xs); color:var(--text-tertiary)">${Utils.escapeHtml(u.collegeName || 'Unknown College')}</div>
                </div>
              </div>
            `).join('') + `</div>`;
        } else {
          accountsContainer.innerHTML = `<div class="empty-state"><div class="empty-state-title">No accounts found</div></div>`;
        }
      }
    });

    // Close dropdown on click outside
    document.addEventListener('click', (e) => {
      if (searchDropdown && !e.target.closest('.search-bar')) {
        searchDropdown.classList.add('hidden');
      }
    });

    if (initialQuery) {
       searchInput.dispatchEvent(new Event('input'));
    }
  }
};
