module.exports = {
   environment: "beta",
   apiURL: '/service/api/v1/',
   appDefaultLanguage: 'ENG',
   displayLanguage : 'eng',
   analyticsId:"",
   localLangconfig: '',
   GTMId:'',
   clevertapAccountId:'',
   fbPixelId:'',
   APPS_FLYER_WEB_DEV_KEY:'',
  /* encryption Keys  not reversing the keys here*/
  encryptionKeys: [],
  initJson: {
    location: 'https://aggregrator-test-api.revlet.net',
    api: 'https://aggregrator-test-api.revlet.net',
    search: 'https://aggregrator-test-api.revlet.net',
    pgURL: 'https://aggregrator-test-api.revlet.net',
    guideURL: 'https://aggregrator-test-api.revlet.net',
    tenantCode: 'manoramamax',
    product: 'manoramamax',
    isSupported: true,
  },
  host: 'https://aggregrator-test-api.revlet.net',
  seo: {
   enable: true,
   isAuthRequired: false,
 },
  title: 'Manoramamax',
   GOOGLE_CLIENTID:"", //local test:- surya google id
   FB_CLIENTID:'',  //local test id :- from narendra
   //firebase test creds
   firebaseConfig: {
      apiKey: "",
      authDomain: "",
      projectId: "",
      storageBucket: "",
      messagingSenderId: "",
      appId: "",
      measurementId: "",
   },
   vapidKey: '',
   playerScript: {
     playerSrc: "https://cdn.jwplayer.com/libraries/73tEGZuO.js",
     playerKey: "jTL7dlu7ybUI5NZnDdVgb1laM8/Hj3ftIJ5Vqg=="
   }
}
