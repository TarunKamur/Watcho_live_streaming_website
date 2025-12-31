module.exports = {
   environment: "beta",
   apiURL: '/service/api/v1/',
   appDefaultLanguage: 'ENG',
   displayLanguage : 'eng',
   analyticsId:"41aa7c90eb2b7b19e1e5e1ea8edbda1d",
   localLangconfig: '',
   GTMId:'G-KW11DWYKWQ',
   clevertapAccountId:'',
   fbPixelId:'',
   APPS_FLYER_WEB_DEV_KEY:'',
   /* encryption Keys  not reversing the keys here*/ 
   encryptionKeys: [
      {
         "5": {
            "key": "ad36f6f3-ef48-4ba8-8009-e11c2d0e8317",
            "iv": "a8ace64218f20393"
         }
      },
      {
         "6": {
            "key": "f93dbcec-5ab9-4d0b-9c58-024737cfd0a4",
            "iv": "a554e8514a2d8926"
         }
      },
      {
         "61": {
            "key": "ad36f6f3-ef48-4ba8-8009-e11c2d0e8317",
            "iv": "a554e8514a2d8926"
         }
      },
      {
         "7": {
            "key": "b61b75a0-f47d-4863-882c-1af6e3465113",
            "iv": "2d92dd73816c825b"
         }
      },
      {
         "11": {
            "key": "ee6bd2b2-9d91-43cb-a684-a65a89ab6ae7",
            "iv": "fcfb3c9a6be310bb"
         }
      },
      {
         "16": {
            "key": "22239fd7-3e8b-4fd1-909a-ac78142ec8e7",
            "iv": "70088cffc2e112a3"
         }
      },
      {
         "17": {
            "key": "0915edf0-43c0-4eb6-8441-9aff4d411f2b",
            "iv": "82e5257dcd5acd24"
         }
      },
      {
         "18": {
            "key": "d8605d52c7dc46598ecbcf01c7dd89f3",
            "iv": "ffa7e94ddb5e64ed"
         }
      },
      {
         "40": {
            "key": "8c31a615-bb1c-4cf5-972a-ee9916436cb9",
            "iv": "7acdf3eb28cbde75"
         }
      },
      {
         "43": {
            "key": "a4245ef0-a339-4ec6-8766-15d8acbca2fc",
            "iv": "1c8be3c291d94cb5"
         }
      },
      {
         "55": {
            "key": "40bc084f-e605-4de6-9c05-f404f09ca05f",
            "iv": "b924770715487346"
         }
      },
      {
         "78" : {
            "key" : "81178308-f6f7-4364-b1fe-cecaee614ee2",
            "iv" : "057a6811a9fb9406"
         }
      }
   ],
   
   initJson: {
      // "location": "https://arha-api.revlet.net",
      // "api": "https://arha-api.revlet.net",
      // "search": "https://arha-api.revlet.net",
      // "pgURL": "https://arha-pgapi.revlet.net",
      // "guideURL": "https://arha-api.revlet.net",
      // "heURL": "http://arha-api.revlet.net",
      // "tenantCode": "arha",
      // "product": "arha",
      // "isSupported": true
      "location": "https://arha-testapi.revlet.net",
      "api": "https://arha-testapi.revlet.net",
      "search": "https://arha-testapi.revlet.net",
      "pgURL": "https://arha-testapi.revlet.net",
      "guideURL": "https://arha-testapi.revlet.net",
      "tenantCode": "arha",
      "product": "arha",
      "isSupported": true
      // "location": "https://aggregrator-test-api.revlet.net",
      // "api": "https://aggregrator-test-api.revlet.net",
      // "search": "https://aggregrator-test-api.revlet.net",
      // "pgURL": "https://arha-pgapi.revlet.net",
      // "guideURL": "https://aggregrator-test-api.revlet.net",
      // "heURL": "http://arha-api.revlet.net",
      // "tenantCode": "arha",
      // "product": "arha",
      // "isSupported": true
      // "location" : "https://arha-api.revlet.net",
		// "api" : "https://arha-api.revlet.net",
		// "search": "https://arha-api.revlet.net",
		// "pgURL": "https://arha-pgapi.revlet.net",
		// "guideURL": "https://arha-api.revlet.net",
		// "heURL": "http://arha-api.revlet.net",
		// "tenantCode": "arha_migration",
		// "product": "arha_migration",
		// "isSupported" : true

   },
  host: 'https://arha-testapi.revlet.net',
  seo: {
   enable: true,
   isAuthRequired: false,
 },
   title : 'Aha',
   GOOGLE_CLIENTID:"", //local test:- surya google id
   FB_CLIENTID:'' , //local test id :- from narendra

   firebaseConfig: {
      apiKey: "AIzaSyA8kDMHNDFk7Dm_Ln2e6u79fl5kcwYOgWU",
      authDomain: "vesta-d4f5b.firebaseapp.com",
      projectId: "vesta-d4f5b",
      storageBucket: "vesta-d4f5b.appspot.com",
      messagingSenderId: "214850940359",
      appId: "1:214850940359:web:d43befdb89d44eb117fde2",
      measurementId: "G-PHHW5T2P0X"
   },
   vapidKey: 'BBo0jbVozoheLU0DKpnfm50g0yt3qGrqeiFmPr2RcI_UpI0cqgrxqnvFN9FE0SjvTkmD7yyNO6PkOjqLT6_Rkh8',
   
   playerScript: {
      playerSrc: "https://cdn.jwplayer.com/libraries/UOy0Li5w.js",
      playerKey: "jTL7dlu7ybUI5NZnDdVgb1laM8/Hj3ftIJ5Vqg=="
    }
}
