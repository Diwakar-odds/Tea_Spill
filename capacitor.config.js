const config = {
  appId: 'com.teaspill.app',
  appName: 'Spill Wise',
  webDir: 'dist-mobile',
  server: {
    cleartext: false,
    allowNavigation: [
      'spill-wise.netlify.app',
      '*.supabase.co'
    ]
  }
};

module.exports = config;
