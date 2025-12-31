export const appConfig = {
  appLogo: "https://d3pzsvccentnu6.cloudfront.net/images/logo.png",
  staticImagesPath: "https://d3pzsvccentnu6.cloudfront.net/images/",
  authMaxLength: 15,
  authMinLength: 4,
  otpMinLength: 4,
  otpMaxLength: 6,
  configVersionApi: 0,
  namePattern: /^[A-Za-z\s ]+$/,
  authMobilePattern: /^[0-9]{10}$/,
  authEmailPattern:
    /^[a-zA-Z0-9_.+-]+@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
  appDefaultLanguage: "eng",
  loaderColor: "#F6D917",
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
    verification: "mobile",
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
    GTM: false,
    firebase: true,
    firebaseSW: false,
    cleverTap: true,
    adsFlyer: false,
    facebook: true,
    branchio: false,
    mailmodo:true,
  },
  footer: {
    type: "ChaupalFooter", // ["reeldramaFooter","vestaFooter","footer","default"]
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
      {
        displayName: "help",
        url: "help",
        target: "_self",
      },
    ],
  },
  myAccountMenus: [
    {
      displayName: "Account_Settings",
      targetPath: "settings",
      img: "https://d3pzsvccentnu6.cloudfront.net/images/sidemenu_myaccount.svg",
      postLoginMenu: true,
    },
    {
      displayName: "My_Favourites",
      targetPath: "fav",
      img: "https://d3pzsvccentnu6.cloudfront.net/images/watchlist-white.svg",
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

    // {
    //   displayName: "Help_Support",
    //   targetPath: "help",
    //   postLoginMenu: false,
    // },
    // {
    //   displayName: "Contact_us",
    //   targetPath: "contact-us",
    //   postLoginMenu: false,
    // },
    {
      displayName: "Manage_Devices",
      targetPath: "manage_devices",
      img: "https://d3pzsvccentnu6.cloudfront.net/images/sidemenu_managedevices.svg",
      postLoginMenu: true,
    },
    // {
    //   displayName: "Contact_us",
    //   targetPath: "contact-us",
    //   img: "https://d3pzsvccentnu6.cloudfront.net/images/sidemenu_contactus.svg",
    //   postLoginMenu: false,
    // },
    // {
    //   displayName: "Redeem_Voucher",
    //   targetPath: "redeem",
    //   postLoginMenu: true, // To display only for logged in users
    // },
    {
      displayName: "Activate_device",
      targetPath: "activate",
      img: "https://d3pzsvccentnu6.cloudfront.net/images/sidemenu_managedevices.svg",
      postLoginMenu: true, // To display only for logged in users
    },
    // {
    //   displayName: "Terms_Conditions",
    //   targetPath: "terms",
    //   img: "https://d3pzsvccentnu6.cloudfront.net/images/sidemenu_termsndconditions.svg",
    //   postLoginMenu: false,
    // },
    // {
    //   displayName: "Privacy_Policy",
    //   targetPath: "privacy-policy",
    //   img: "https://d3pzsvccentnu6.cloudfront.net/images/sidemenu_privacy.svg",
    //   postLoginMenu: false,
    // },
    // {
    //   displayName: "Cookie_Policy",
    //   targetPath: "cookie-policy",
    //   postLoginMenu: false,
    // },
    // {
    //   displayName: "About_us",
    //   targetPath: "aboutus",
    //   img: "https://d3pzsvccentnu6.cloudfront.net/images/sidemenu_termsndconditions.svg",
    //   postLoginMenu: false,
    // },
    // {
    //   displayName: "Refund_Policy",
    //   targetPath: "refund-policy",
    //   postLoginMenu: false,
    // },
    // {
    //   displayName: "faqs",
    //   targetPath: "faq",
    //   img: "https://d3pzsvccentnu6.cloudfront.net/images/sidemenu_faq.svg",
    //   postLoginMenu: false,
    // },
    {
      displayName: "Help",
      targetPath: "help",
      img: "https://d3pzsvccentnu6.cloudfront.net/images/sidemenu_termsndconditions.svg",
      postLoginMenu: false, // To display only for logged in users
    },
  ],
  detailsPage: {
    favType: 2, // 1-icon , 2-button
  },
  supportedVideoAnalytics: {
    isV2AnalyticsSupport: false,
    isVideoGraphAnalyticsSupport: true,
  },
  planDurationTabs: [
    {
      id: 1,
      name: "Yearly",
      code: "yearly",
    },
    {
      id: 2,
      name: "Monthly",
      code: "monthly",
    },
    {
      id: 3,
      name: "Others",
      code: "others",
    },
  ],
  lottieImage:
    "https://paas-init.revlet.net/clients/chaupal/test/toolbarlottie.json",
  resourceProfiles: [
    {
      code: "logo_left_2351",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/content/common/logo_left_2351/",
    },
    {
      code: "network",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/content/patners/",
    },
    {
      code: "subtitle",
      isDefault: false,
      urlPrefix: "https://d3pzsvccentnu6.cloudfront.net/content/subtitles/",
    },
    {
      code: "menu",
      isDefault: false,
      urlPrefix: "https://d229kpbsb5jevy.cloudfront.net/chaupal/content/menus/",
    },
    {
      code: "featureBannerHD",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/content/common/featureBannerHD/",
    },
    {
      code: "square_image_11",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/content/common/square_image_11/",
    },
    {
      code: "chaupal_logo",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/content/common/logos/",
    },
    {
      code: "portrait_image_23",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/500/750/content/common/portrait_image_23/",
    },
    {
      code: "portrait",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/content/portrait/",
    },
    {
      code: "chaupal_banner",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/content/banner/common/",
    },
    {
      code: "skyscraper_logo_05",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/content/common/skyscraper_logo_05/",
    },
    {
      code: "bg_image_169",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/1920/1080/content/common/bg_image_169/",
    },
    {
      code: "banner",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/content/banner/common/",
    },
    {
      code: "poster",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/content/common/",
    },
    {
      code: "logo",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/content/common/logos/",
    },
    {
      code: "episode_image_169",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/888/500/content/common/episode_image_169/",
    },
    {
      code: "common",
      isDefault: true,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/content/common/",
    },
    {
      code: "chaupal_portrait",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/content/potrait/",
    },
    {
      code: "logo_centre_2351",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/content/common/logo_centre_2351/",
    },
    {
      code: "epg",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/content/common/epgs/",
    },
    {
      code: "square_with_logo_11",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/content/common/square_with_logo_11/",
    },
    {
      code: "billboard_358",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/content/common/billboard_358/",
    },
    {
      code: "bg_centered_1777",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/1024/576/content/common/bg_centered_1777/",
    },
    {
      code: "rectangle_with_logo_43",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/content/common/rectangle_with_logo_43/",
    },
    {
      code: "attachments",
      isDefault: false,
      urlPrefix: "https://d3pzsvccentnu6.cloudfront.net/attachments/",
    },
    {
      code: "carousel_image_169",
      isDefault: false,
      urlPrefix:
        "https://d229kpbsb5jevy.cloudfront.net/chaupal/888/500/content/common/carousel_image_169/",
    },
  ],
};
