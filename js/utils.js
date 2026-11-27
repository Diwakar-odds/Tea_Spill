/* ═══════════════════════════════════════════════════
   TEA SPILL ☕ — Utility Helpers
   ═══════════════════════════════════════════════════ */

'use strict';

import { CATEGORIES, DAILY_CHALLENGES } from './data.js';

import { ALIASES_ADJECTIVES, ALIASES_NOUNS, ALIAS_EMOJIS } from './data.js';

export const Utils = {
  /**
   * Generate a unique ID with prefix.
   * @returns {string}
   */
  uid() {
    return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  },

  /**
   * Generate a random alias with emoji.
   * @returns {{ name: string, emoji: string }}
   */
  randomAlias() {
    const adj = ALIASES_ADJECTIVES[Math.floor(Math.random() * ALIASES_ADJECTIVES.length)];
    const noun = ALIASES_NOUNS[Math.floor(Math.random() * ALIASES_NOUNS.length)];
    const emoji = ALIAS_EMOJIS[Math.floor(Math.random() * ALIAS_EMOJIS.length)];
    return { name: `${adj}_${noun}`, emoji };
  },

  /**
   * Calculate tea temperature label based on total reactions.
   * @param {{ [key: string]: number }} reactions
   * @returns {{ label: string, class: string, score: number }}
   */
  teaTemperature(reactions) {
    const total = this.totalReactions(reactions);
    if (total > 2000) return { label: '☢️ Nuclear', class: 'temp-nuclear', score: total };
    if (total > 1000) return { label: '🔥 On Fire', class: 'temp-fire', score: total };
    if (total > 500)  return { label: '🌶️ Hot',     class: 'temp-hot', score: total };
    if (total > 100)  return { label: '☕ Warm',    class: 'temp-warm', score: total };
    return { label: '🧊 Fresh', class: 'temp-cold', score: total };
  },

  /** Sum all reaction values. */
  totalReactions(reactions) {
    if (!reactions) return 0;
    return Object.values(reactions).reduce((a, b) => a + b, 0);
  },

  /** Escape HTML to prevent XSS. */
  escapeHtml(text) {
    if (!text) return '';
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  /** Convert body text to HTML paragraphs. */
  textToParagraphs(text) {
    if (!text) return '';
    return text.split(/\n\n+/).map(p =>
      `<p>${this.escapeHtml(p.trim()).replace(/\n/g, '<br>')}</p>`
    ).join('');
  },

  /** Format large numbers with K/M suffix. */
  formatNumber(num) {
    if (typeof num !== 'number') num = parseInt(num) || 0;
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000)    return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  },

  /** Format a Date into a short relative or absolute string. */
  formatDate(date) {
    if (!date) return '';
    try {
      const d = date instanceof Date ? date : new Date(date);
      if (isNaN(d.getTime())) return '';
      const now = Date.now();
      const diffMs = now - d.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      const diffHrs = Math.floor(diffMins / 60);
      if (diffHrs < 24) return `${diffHrs}h ago`;
      const diffDays = Math.floor(diffHrs / 24);
      if (diffDays < 7) return `${diffDays}d ago`;
      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    } catch { return ''; }
  },

  /** Validate that a URL is safe for rendering in img/src attributes. */
  sanitizeUrl(url) {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (/^https?:\/\//i.test(trimmed) || /^blob:/i.test(trimmed)) return trimmed;
    return '';
  },

  /** Get a college object by ID. */
  getCollege(id) {
    if (!id) return null;
    return Storage.getColleges().find(c => c.id === id) || null;
  },

  /** Get a category object by ID. */
  getCategory(id) {
    if (!id) return null;
    return CATEGORIES.find(c => c.id === id) || null;
  },

  /** Get today's daily challenge prompt. */
  dailyChallenge() {
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
    return DAILY_CHALLENGES[dayOfYear % DAILY_CHALLENGES.length];
  },

  /**
   * Sort spills by strategy.
   * @param {Array} spills
   * @param {'trending'|'hot'|'new'|'top'} sortBy
   * @returns {Array}
   */
  sortSpills(spills, sortBy) {
    const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;
    const now = Date.now();
    const copy = spills.filter(s => {
      if (!s.selfDestruct) return true;
      const age = now - (s.createdAt || now);
      return age < TWENTY_FOUR_HOURS;
    });

    switch (sortBy) {
      case 'hot':
        return copy.sort((a, b) => this.totalReactions(b.reactions) - this.totalReactions(a.reactions));
      case 'new':
        return copy.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      case 'top':
        return copy.sort((a, b) => {
          const scoreA = (a.reactions?.sip || 0) + (a.reactions?.fire || 0);
          const scoreB = (b.reactions?.sip || 0) + (b.reactions?.fire || 0);
          return scoreB - scoreA;
        });
      case 'trending':
      default:
        return copy.sort((a, b) => this.totalReactions(b.reactions) - this.totalReactions(a.reactions));
    }
  },

  /** Filter spills by category. */
  filterByCategory(spills, category) {
    if (!Array.isArray(spills)) return [];
    if (!category || category === 'all') return spills;
    return spills.filter(s => s && s.category === category);
  },

  /** Filter spills by college. */
  filterByCollege(spills, collegeId) {
    if (!Array.isArray(spills)) return [];
    if (!collegeId) return spills;
    return spills.filter(s => s && (s.collegeId === collegeId || s.college === collegeId));
  },

  /**
   * Show a toast notification.
   * @param {string} message
   * @param {'info'|'success'|'error'} type
   */
  toast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toastKey = `${type}:${String(message).trim()}`;
    let toast = Array.from(container.children).find(node => node.dataset.toastKey === toastKey);

    if (!toast) {
      toast = document.createElement('div');
      toast.className = `toast ${type}`;
      toast.dataset.toastKey = toastKey;
      container.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.remove('is-hiding');
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';

    if (toast._dismissTimer) {
      clearTimeout(toast._dismissTimer);
    }

    toast._dismissTimer = setTimeout(() => {
      toast.classList.add('is-hiding');
      setTimeout(() => {
        if (toast && toast.parentElement) toast.remove();
      }, 260);
    }, 2400);
  },

  showToast(message, type = 'info') {
    this.toast(message, type);
  },

  /** 
   * Play a pleasant "ding" sound for notifications using the Web Audio API. 
   * This avoids needing an external MP3 file that could fail to load.
   */
  playNotificationSound() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      // Pleasant "ding" settings
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5 note
      osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.1); // Slide to A6
      
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) {
      console.warn('[Utils] Could not play notification sound', e);
    }
  },

  /** Count spills for a given category. */
  categoryCount(spills, categoryId) {
    if (!Array.isArray(spills)) return 0;
    return spills.filter(s => s && s.category === categoryId).length;
  },

  /** Count spills for a given college. */
  collegeSpillCount(spills, collegeId) {
    if (!Array.isArray(spills)) return 0;
    return spills.filter(s => s && (s.collegeId === collegeId || s.college === collegeId)).length;
  },

  debounce(fn, ms) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), ms);
    };
  },

  parseText(text) {
    if (!text) return '';
    // Highlight @usernames (Route to profile by searching alias or if we don't have id, route to explore)
    text = text.replace(/(@[a-zA-Z0-9_]+)/g, '<span class="mention" style="color:var(--sky); cursor:pointer; font-weight:600;" onclick="App.navigate(\'explore\', \'$1\'); event.stopPropagation();">$1</span>');
    text = text.replace(/(#[a-zA-Z0-9_]+)/g, '<span class="hashtag" style="color:var(--primary); cursor:pointer; font-weight:600;" onclick="App.navigate(\'explore\', \'$1\'); event.stopPropagation();">$1</span>');
    return text;
  },

  logError(error, context = 'Unknown') {
    console.error(`[Error] ${context}:`, error);
    
    // Attempt to queue for cloud logging
    if (window.Storage && Storage.addToSyncQueue) {
      Storage.addToSyncQueue({
        type: 'log_error',
        payload: {
          context,
          message: error && error.message ? error.message : String(error),
          stack: error && error.stack ? error.stack : '',
          user_agent: navigator.userAgent
        }
      });
    }
  }
};
