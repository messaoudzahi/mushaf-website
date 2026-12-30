// Public download links. "/download" (Android APK) and "/download-linux" (Linux x64 tarball) are redirected to
// the latest release by vercel.json, so no hosting account name appears on the site. If a link is empty, its
// download buttons are hidden.
// contactFormId is the id of a Formspree form (the last part of https://formspree.io/f/<id>). While it is empty,
// the contact section and its menu link stay hidden.
// testGroupUrl is the public "join" page of the Google Group used as the tester list in Play Console
// (e.g. https://groups.google.com/g/mushaf-testers). testOptInUrl is the testing opt-in link Play Console
// shows for the track (closed: https://play.google.com/apps/testing/com.mushaf.mushaf_app; internal: the
// apps/internaltest/... link). The "Join the beta" section and its menu link appear only when BOTH are set.
window.MUSHAF_SITE = { downloadUrl: "/download", linuxUrl: "/download-linux", windowsUrl: "/download-windows", contactFormId: "mljnawkv", testGroupUrl: "https://groups.google.com/g/almushaf-testers", testOptInUrl: "https://play.google.com/apps/internaltest/4700509693701471528" };
