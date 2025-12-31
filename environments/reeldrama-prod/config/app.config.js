export const appConfig = {
  appLogo:
    "https://d2ivesio5kogrp.cloudfront.net/static/reeldrama/images/reeldrama-logo.png",
  staticImagesPath:
    "https://d2ivesio5kogrp.cloudfront.net/static/reeldrama/images/",
  authMaxLength: 15,
  authMinLength: 4,
  otpMinLength: 4,
  otpMaxLength: 6,
  configVersionApi: 0,
  namePattern: /^[A-Za-z ]+$/,
  authMobilePattern: /^[0-9]{10}$/,
  authEmailPattern:
    /^[a-zA-Z0-9_.-]+@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
  appDefaultLanguage: "eng",
  loaderColor: "#eb3495",
  isOldFavourite: false,
  header: {
    menuItemsType:'default',  //default //vesta
    partners: false,
    languages: true,
    topHeader: true,
    pricing: false,
    accountDropdown: [
      {
        displayName: "Help_Support",
        key: "help_support",
        targetPath: "/support/help-center",
        isInternal: true,
      },
    ],
    displaySettings: false,
  },
  carousel: {
    continue_watching_delete: false,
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
    showPackages: true,
    userSettings: true,
    videoQuality: false,
    showDeleteWeb: true,
    profileControls: false,
    cpactivation: false,
    transaction: 1, // 1 -- internalBrowser , 2 -- externalBrowser
    ccToggleType: "none",  // outsideAccordianForAll, insideAccordianForAll, insideAccordianForLoggedInUser, none
    editProfile: {
      name: false,
      firstLastName: true,
      age: false,
      dob: true,
      mobile: false,
    },
  },
  myAccount: {
    languagesFilter: 1,
    contentFilter: 0,
  },

  signin: {
    primary: "mobile", // email (or) mobile
    emailPhoneToggle: 1,
    guestLogin: false,
    helpInMobile: false,
  },
  signup: {
    firstName: 0,
    lastName: 0,
    firstNameCharLimit: 30,
    lastNameCharLimit: 30,
    email: 1,
    mobile: 1,
    confirm: 1,
    dob: "0",
    gender: "0",
    guestLogin: false,
    helpInMobile: false,
  },
  forgot: {
    verification: "mobile",
    helpInMobile: false,
  },
  profile: {
    type: "password",
    languages: false,
    expiry: 6 * 60 * 60,
  },
  deleteAccountType: {
    otp: false,
    password: true,
  },
  packageSettings: {
    activePlans: "false", // 'false' // ‘both’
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
    firebase: false,
    firebaseSW: false,
    cleverTap: false,
    adsFlyer: false,
    facebook: true,
  },
  footer: {
    type: "reeldramaFooter", // ["reeldramaFooter","vestaFooter","footer","default"]
  },
  datePicker: {
    format: "en-gb", // 'en' for MM/DD/YYYY, 'en-gb' for DD/MM/YYYY
    dformat: "DD/MM/YYYY",
  },
  tvGuide: {
    filter: false,
    dates: true, // true or false
    time: "0", // "0" for timeslots only till end of the day, "24" for timeslots for next 24 hrs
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
      {
        displayName: "faqs",
        url: "faq",
        target: "_self",
      },
      {
        displayName: "cookie_policy",
        url: "cookie-policy",
        target: "_self",
      },
      {
        displayName: "help_center",
        url: "help-center",
        target: "_self",
      },
      {
        displayName: "grievance_redressal",
        url: "grievance",
        target: "_self",
      },
      {
        displayName: "compliance_report",
        url: "compliance",
        target: "_self",
      },
    ],
  },
  adsSupport: {
    jioAds: true,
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
    {
      displayName: "Languages",
      targetPath: "language",
      postLoginMenu: false,
    },
    {
      displayName: "SUBSCRIBE",
      targetPath: "packages",
      postLoginMenu: false,
      ifSubscribed: "Change_Plan",
      systemConfigKey: "showPackages",
      systemConfigValue: "true",
    },
    {
      displayName: "Account_Settings",
      targetPath: "settings",
      postLoginMenu: true,
    },
    {
      displayName: "Help_Support",
      targetPath: "help-center",
      postLoginMenu: false,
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
    {
      displayName: "FAQ",
      targetPath: "faq",
      postLoginMenu: false,
    },
    {
      displayName: "Cookie_Policy",
      targetPath: "cookie-policy",
      postLoginMenu: false,
    },
    {
      displayName: "grievance_redressal",
      targetPath: "grievance",
      postLoginMenu: false,
    },
    {
      displayName: "compliance_report",
      targetPath: "compliance",
      postLoginMenu: false,
    },
  ],
  detailsPage: {
    favType: 1, // 1-icon , 2-button
  },
};
