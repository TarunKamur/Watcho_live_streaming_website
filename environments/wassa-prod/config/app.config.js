export const appConfig = {
  appLogo:
    "https://d2ivesio5kogrp.cloudfront.net/static/wassa2/images/Wassa_logo.png",
  staticImagesPath:
    "https://d2ivesio5kogrp.cloudfront.net/static/wassa2/images/",
  authMaxLength: 15,
  authMinLength: 4,
  otpMinLength: 4,
  otpMaxLength: 6,
  configVersionApi: 1,
  namePattern: /^[A-Za-z ]+$/,
  authMobilePattern: /^[0-9]{10}$/,
  authEmailPattern:
    /^[a-zA-Z0-9_.-]+@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
  appDefaultLanguage: "fre",
  loaderColor: "#00c234",
  isOldFavourite: true,
  header: {
    menuItemsType:'default',  //default //vesta
    partners: false,
    languages: true,
    topHeader: true,
    pricing: false,
    redeemVoucher: true,
    accountDropdown: [
      {
        displayName: "Help_Support",
        key: "help_support",
        targetPath: "/support/terms",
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
    videoQuality: true,
    showDeleteWeb: true,
    profileControls: false,
    cpactivation: false,
    transaction: 1, // 1 -- internalBrowser , 2 -- externalBrowser
    ccToggleType: "insideAccordianForLoggedInUser", // outsideAccordianForAll, insideAccordianForAll, insideAccordianForLoggedInUser, none
    editProfile: {
      name: true,
      firstLastName: false,
      age: true,
      dob: false,
      mobile: false,
    },
  },
  myAccount: {
    favourites: 1,
    languagesFilter: 1,
    contentFilter: 0,
    settings: 1,
    help: 1,
    terms: 1,
    privacyPolicy: 1,
    cookiePolicy: 1,
    aboutUs: 1,
  },

  signin: {
    primary: "email", // email (or) mobile
    emailPhoneToggle: 1,
    guestLogin: false,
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
  },
  forgot: {
    verification: "mobile",
  },
  profile: {
    type: "password",
    languages: true,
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
    isContentandDisplay: 1,
    primary: "content", // display (or) content
  },
  analyticsConfig: {
    GTM: false,
    firebase: false,
    firebaseSW: false,
    cleverTap: false,
    adsFlyer: false,
    facebook: false,
  },
  orderSummary: {
    allowCoupon: false,
  },
  footer: {
    type: "footer", // ["reeldramaFooter","vestaFooter","footer","default"]
  },
  datePicker: {
    format: "en-gb", // 'en' for MM/DD/YYYY, 'en-gb' for DD/MM/YYYY
    dformat: "DD/MM/YYYY",
  },
  tvGuide: {
    filter: false,
  },
  adsSupport: {
    jioAds: false,
  },
  supportConfig: {
    supportPages: [
      {
        displayName: "about_us",
        url: "about-us",
        target: "_self",
      },
      {
        displayName: "contact_us",
        url: "contact-us",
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
        displayName: "cookie_policy",
        url: "cookie-policy",
        target: "_self",
      },
      {
        displayName: "faqs",
        url: "faq",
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
    {
      displayName: "Redeem",
      targetPath: "redeem",
      postLoginMenu: false,
    },
    {
      displayName: "Languages",
      targetPath: "language",
      postLoginMenu: false,
    },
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
    {
      displayName: "Help_Support",
      targetPath: "help",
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
      displayName: "Cookie_Policy",
      targetPath: "cookie-policy",
      postLoginMenu: false,
    },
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
    // {
    //   displayName: "FAQ",
    //   targetPath: "faq",
    //   postLoginMenu: false,
    // },
  ],
  detailsPage: {
    favType: 2, // 1-icon , 2-button
  },
};
