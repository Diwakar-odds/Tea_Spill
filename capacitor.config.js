const config = {
  appId: 'com.teaspill.app',
  appName: 'Spill Wise',
  webDir: 'dist-mobile',
  server: {
    cleartext: false,
    // Load the SPA directly — skip the marketing landing page (index.html)
    path: 'app.html',
    allowNavigation: [
      'spill-wise.netlify.app',
      '*.supabase.co'
    ]
  }
};

module.exports = config;
