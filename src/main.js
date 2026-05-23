import '../runtime-config.js';
import { Utils } from '../js/utils.js';
import { Api } from '../js/api.js';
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

import { MOCK_PAGES, MOCK_GROUPS, MOCK_CHANNELS } from '../js/data.js';

// Globalizing for inline onclick handlers to remain functional without rewritten templates
window.Utils = Utils;
window.API = Api; // Because it was exported as Api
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

window.MOCK_PAGES = MOCK_PAGES;
window.MOCK_GROUPS = MOCK_GROUPS;
window.MOCK_CHANNELS = MOCK_CHANNELS;

import { initIndexAnimations } from './index-animations.js';

document.addEventListener('DOMContentLoaded', () => {
    if (typeof Theme !== 'undefined' && Theme.init) {
        Theme.init();
    }
    initIndexAnimations();
});