export const appConfig = {
  appLogo: "https://d5sqt4swzv7w9.cloudfront.net/images/logo.png",
  staticImagesPath: "https://d5sqt4swzv7w9.cloudfront.net/images/",
  authMaxLength: 15,
  authMinLength: 4,
  otpMinLength: 4,
  otpMaxLength: 6,
  configVersionApi: 0,
  namePattern: /^[A-Za-z\s ]+$/,
  authMobilePattern: /^[0-9]{10}$/,
  authEmailPattern:
    /^[a-zA-Z0-9_.-]+@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
  appDefaultLanguage: "eng",
  loaderColor: "#F6901E",
  UATLoaderColor: "#121212",
  isOldFavourite: false,
  header: {
    menuItemsType: "vesta", //default //vesta
    partners: false,
    languages: true,
    topHeader: false,
    pricing: true,
    menuItemsType: "vesta",
  },
  carousel: {
    continue_watching_delete: true,
  },
  settings: {
    personal: 1,
    email: 1,
    mobile: 1,
    password: 1,
    logout: 1,
    unSubscribe: true,
    resubscribe: true,
    showDeleteButtonIos: true,
    showDeleteButtonAndroid: true,
    showPackages: false,
    userSettings: true,
    videoQuality: true,
    showDeleteWeb: true,
    profileControls: false,
    transaction: 1, // 1 -- internalBrowser , 2 -- externalBrowser
    editProfile: {
      name: true,
      firstLastName: false,
      age: true,
      dob: false,
    },
  },
  myAccount: {
    languagesFilter: 0,
    contentFilter: 0,
  },

  signin: {
    primary: "mobile", // email (or) mobile
    emailPhoneToggle: 1,
    guestLogin: true,
  },
  signup: {
    firstName: 0,
    lastName: 0,
    firstNameCharLimit: 30,
    lastNameCharLimit: 30,
    email: 1,
    mobile: 1,
    confirm: 0,
    dob: "0",
    gender: "0",
    guestLogin: true,
  },
  forgot: {
    verification: "email",
  },
  profile: {
    type: "password",
    languages: false,
    expiry: 6 * 60 * 60,
  },
  deleteAccountType: {
    otp: true,
    password: false,
  },
  packageSettings: {
    activePlans: "both", // 'false' // ‘both’
    paymentGateway: {
      typeOfPayment: "internal", // external (Razorpay gateway on the same page or external page)
    },
  },
  pageNotFoundPage: {
    show404Data: true,
  },
  languages: {
    isContentandDisplay: 0,
    primary: "content", // display (or) content
  },
  analyticsConfig: {
    GTM: true,
    firebase: true,
    firebaseSW: false,
    cleverTap: true,
    adsFlyer: false,
    facebook: false,
    branchio: true,
  },
  footer: {
    type: "News9Footer", // ["reeldramaFooter","vestaFooter","footer","default"]
  },
  datePicker: {
    format: "en", // 'en' for MM/DD/YYYY, 'en-gb' for DD/MM/YYYY
    dformat: "MM/DD/YYYY",
  },
  supportConfig: {
    supportPages: [
      {
        displayName: "about_us",
        url: "about-us",
        target: "_self",
      },
      {
        displayName: "terms_of_use",
        url: "terms",
        target: "_self",
      },
      {
        displayName: "privacy_policy",
        url: "privacy-policy",
        target: "_self",
      },
      // {
      //   displayName: "cookie_policy",
      //   url: "cookie-policy",
      //   target: "_self",
      // },
      {
        displayName: "faqs",
        url: "faq",
        target: "_self",
      },
      {
        displayName: "contact_us",
        url: "contact-us",
        target: "_self",
      },
    ],
  },
  myAccountMenus: [
    {
      displayName: "My_Favourites",
      targetPath: "fav",
      postLoginMenu: true, // To display only for logged in users
    },
    {
      displayName: "My_Purchases",
      targetPath: "purchased-movies-config",
      postLoginMenu: false,
      systemConfigKey: "myPurchasesTargetPathWeb", // Menu visibility is based on the variable presence in SystemConfig.configs
    },
    // {
    //   displayName: "Languages",
    //   targetPath: "language",
    //   postLoginMenu: false,
    // },
    // {
    //   displayName: "Content_Filter",
    //   targetPath: "filter",
    //   postLoginMenu: false,
    // },
    {
      displayName: "Account_Settings",
      targetPath: "settings",
      postLoginMenu: true,
    },
    // {
    //   displayName: "Help_Support",
    //   targetPath: "help",
    //   postLoginMenu: false,
    // },
    {
      displayName: "Contact_us",
      targetPath: "contact-us",
      postLoginMenu: false,
    },
    {
      displayName: "Redeem_Voucher",
      targetPath: "redeem",
      postLoginMenu: true, // To display only for logged in users
    },
    {
      displayName: "Terms_Conditions",
      targetPath: "terms",
      postLoginMenu: false,
    },
    {
      displayName: "Privacy_Policy",
      targetPath: "privacy-policy",
      postLoginMenu: false,
    },
    // {
    //   displayName: "Cookie_Policy",
    //   targetPath: "cookie-policy",
    //   postLoginMenu: false,
    // },
    {
      displayName: "About_us",
      targetPath: "aboutus",
      postLoginMenu: false,
    },
    // {
    //   displayName: "Refund_Policy",
    //   targetPath: "refund-policy",
    //   postLoginMenu: false,
    // },
    {
      displayName: "faqs",
      targetPath: "faq",
      postLoginMenu: false,
    },
  ],
  detailsPage: {
    favType: 2, // 1-icon , 2-button
  },
  supportedVideoAnalytics: {
    isV2AnalyticsSupport: false,
    isVideoGraphAnalyticsSupport: true,
  },
};
