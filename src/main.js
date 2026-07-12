import '../runtime-config.js';
import { Utils } from '../js/utils.js';
import { API } from '../js/api.js';
import { Storage } from '../js/storage.js';
import { App } from '../js/app.js';
import { Feed } from '../js/feed.js';
import { Reader } from '../js/reader.js';
import { Explore } from '../js/explore.js';
import { Theme } from '../js/theme.js';
import { Pages } from '../js/pages.js';
import { Profile } from '../js/profile.js';
import { Admin } from '../js/admin.js';
import { Spill } from '../js/spill.js';
import { College } from '../js/college.js';
import { Notifications } from '../js/notifications.js';

import { Chat } from '../js/chat.js';
window.Chat = Chat;

import { MOCK_PAGES, MOCK_GROUPS, MOCK_CHANNELS, CATEGORIES, DAILY_CHALLENGES, DEPARTMENTS, INDIAN_STATES, REACTIONS } from '../js/data.js';

// Globalizing for inline onclick handlers to remain functional without rewritten templates
window.Utils = Utils;
window.API = API;
window.Storage = Storage;
window.App = App;
window.Feed = Feed;
window.Reader = Reader;
window.Explore = Explore;
window.Theme = Theme;
window.Pages = Pages;
window.Profile = Profile;
window.Admin = Admin;
window.Spill = Spill;
window.College = College;
window.Notifications = Notifications;

window.MOCK_PAGES = MOCK_PAGES;
window.MOCK_GROUPS = MOCK_GROUPS;
window.MOCK_CHANNELS = MOCK_CHANNELS;
window.CATEGORIES = CATEGORIES;
window.DAILY_CHALLENGES = DAILY_CHALLENGES;
window.DEPARTMENTS = DEPARTMENTS;
window.INDIAN_STATES = INDIAN_STATES;
window.REACTIONS = REACTIONS;

import { initIndexAnimations } from './index-animations.js';
import { initTopbarScroll } from '../js/topbar.js';

document.addEventListener('DOMContentLoaded', () => {
    if (typeof Theme !== 'undefined' && Theme.init) {
        Theme.init();
    }
    initIndexAnimations();
    initTopbarScroll();
});