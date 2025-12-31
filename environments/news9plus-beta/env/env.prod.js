module.exports = {
	environment: "beta",
	apiURL: '/service/api/v1/',
	appDefaultLanguage: 'ENG',
	displayLanguage: 'eng',
	analyticsId: "41aa7c90eb2b7b19e1e5e1ea8edbda1d",
	branch_io_key: 'key_test_kxavMU5z0kJ2oa9Nd0A1qjceFuleGUhV',
	// branch_io_key:'key_live_gxgDVQWy7mHYpm6Qe4AWyankzwfiURfq',
	localLangconfig: '',
	GTMId: 'G-KW11DWYKWQ',
	clevertapAccountId: 'TEST-ZWW-R57-8K7Z',
	fbPixelId: '',
	APPS_FLYER_WEB_DEV_KEY: '',
	videoAnalytics: { productname: 'test-news9plus' },

	/* encryption Keys  not reversing the keys here*/
	encryptionKeys: [
		{
			"5": {
				"key": "4512c80f-b5ff-4713-b29b-a3b7acd7627d",
				"iv": "082add710ed4d125"
			}
		},
		{
			"6": {
				"key": "721d2bfc-8d4a-46c4-bad7-7ed857fd6119",
				"iv": "dd1fad1501f84743"
			}
		},
		{
			"61": {
				"key": "4512c80f-b5ff-4713-b29b-a3b7acd7627d",
				"iv": "082add710ed4d125"
			}
		},
		{
			"7": {
				"key": "54a1b6f4-c951-4767-899a-310defdd9743",
				"iv": "2b6d95cda24cdbe8"
			}
		},
		{
			"11": {
				"key": "2755f2c7-ed2b-40a5-bb9d-381b03db0168",
				"iv": "6898f1867b383d3f"
			}
		},
		{
			"16": {
				"key": "8bd8f7ce-f7d0-446b-94d4-b819b00605b7",
				"iv": "4d894708e4e0ceb0"
			}
		},
		{
			"17": {
				"key": "fe60b67d-4237-4f78-9911-15d8ca168b7f",
				"iv": "0963aa5fb4951cd5"
			}
		},
		{
			"18": {
				"key": "37363533313737353932343438333737",
				"iv": "62383536393734313136623130303130"
			}
		},
		{
			"40": {
				"key": "6321ee7f-0730-4c97-b454-a8b48f79dd3d",
				"iv": "66bedda11739a8b6"
			}
		},
		{
			"43": {
				"key": "3606db24-ff2f-4809-a7c1-53d7832d4738",
				"iv": "478988e5090c1b47"
			}
		},
		{
			"55": {
				"key": "d09d6b23-034e-4e69-8dd8-e2a19e0c0715",
				"iv": "f062632927322397"
			}
		},
		{
			"78": {
				"key": "39a132f7-206f-46c8-a3a5-8a49ea76e536",
				"iv": "851c892156074431"
			}
		}
	],

	initJson: {
		// "location": "https://news9plus-testapi.myplex.com",
        // "api": "https://news9plus-testapi.myplex.com",
        // "search": "https://news9plus-testapi.myplex.com",
        // "pgURL": "https://news9plus-testapi.myplex.com",
        // "guideURL": "https://news9plus-testapi.myplex.com",
        // "tenantCode": "news9plus",
        // "product": "news9plus",
        // "isSupported": true
		location: "https://news9plus-testapi.revlet.net",
		api: "https://news9plus-testapi.revlet.net",
		search: "https://news9plus-testapi.revlet.net",
		pgURL: "https://news9plus-testapi.revlet.net",
		guideURL: "https://news9plus-testapi.revlet.net",
		tenantCode: "news9plus",
		product: "news9plus",
		isSupported: true

	},
	host: 'https://news9plus-testapi.revlet.net/',
	seo: {
		enable: true,
		isAuthRequired: false,
	},
	title: 'news9 Plus',
	GOOGLE_CLIENTID: "826789720729-85pkh9lt6m8br3q289ocliejtflmn00s.apps.googleusercontent.com", //local test:- surya google id
	FB_CLIENTID: '1422716138151501', //local test id :- from narendra

	firebaseConfig: {
		apiKey: "AIzaSyA6yISFGMrjwg3vYbpiomZawNpMSiLC4rY",
		authDomain: "news9-plus-tv9.firebaseapp.com",
		projectId: "news9-plus-tv9",
		storageBucket: "news9-plus-tv9.firebasestorage.app",
		messagingSenderId: "826789720729",
		appId: "1:826789720729:web:1498b2cf873a2f1815be08",
		measurementId: "G-5V4E9Z0N2T"
	},
	vapidKey: 'BBo0jbVozoheLU0DKpnfm50g0yt3qGrqeiFmPr2RcI_UpI0cqgrxqnvFN9FE0SjvTkmD7yyNO6PkOjqLT6_Rkh8',

	playerScript: {
		playerSrc: "https://cdn.jwplayer.com/libraries/UOy0Li5w.js",
		playerKey: "jTL7dlu7ybUI5NZnDdVgb1laM8/Hj3ftIJ5Vqg=="
	}
}
