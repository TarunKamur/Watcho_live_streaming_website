export const appConfig = {
  appLogo:
    "https://d2ivesio5kogrp.cloudfront.net/static/watcho/images/logo.svg",
  staticImagesPath:
    "https://d2ivesio5kogrp.cloudfront.net/static/watcho/images/",
  authMaxLength: 15,
  authMinLength: 4,
  otpMinLength: 4,
  otpMaxLength: 6,
  configVersionApi: 1,
  namePattern: /^[A-Za-z ]+$/,
  authMobilePattern: /^[0-9]{10}$/,
  authEmailPattern:
    /^[a-zA-Z0-9_.-]+@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
  appDefaultLanguage: "eng",
  loaderColor: "#df1f5a",
  isOldFavourite: false,
  header: {
    menuItemsType:'default',  //default //vesta
    partners: false,
    languages: true,
    topHeader: true,
    pricing: false,
    displaySettings: false,
  },
  carousel: {
    continue_watching_delete: true,
  },
  settings: {
    personal: 1,
    email: 0,
    mobile: 0,
    password: 0,
    logout: 1,
    unSubscribe: true,
    resubscribe: true,
    showDeleteButtonIos: true,
    showDeleteButtonAndroid: true,
    showPackages: true,
    userSettings: true,
    videoQuality: true,
    showDeleteWeb: false,
    profileControls: false,
    cpactivation: true,
    transaction: 1, // 1 -- internalBrowser , 2 -- externalBrowser
    ccToggleType: "none",  // outsideAccordianForAll, insideAccordianForAll, insideAccordianForLoggedInUser, none
    editProfile: {
      name: true,
      firstLastName: false,
      age: true,
      dob: false,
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
    guestLogin: false,
  },
  forgot: {
    verification: "mobile",
  },
  profile: {
    type: "otp",
    languages: true,
    expiry: 100 * 24 * 60 * 60,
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
    isContentandDisplay: 1,
    primary: "display", // display (or) content
  },
  analyticsConfig: {
    GTM: false,
    firebase: true,
    firebaseSW: false,
    cleverTap: true,
    adsFlyer: false,
    facebook: true,
  },
  footer: {
    type: "footer", // ["reeldramaFooter","vestaFooter","footer","default"]
  },
  datePicker: {
    format: "en-gb", // 'en' for MM/DD/YYYY, 'en-gb' for DD/MM/YYYY
    dformat: "DD/MM/YYYY",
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
        displayName: "swag_terms",
        url: "swag-terms",
        target: "_self",
      },
      {
        displayName: "grievance",
        url: "grievance",
        target: "_self",
      },
      {
        displayName: "privacy_policy",
        url: "privacy-policy",
        target: "_self",
      },
      {
        displayName: "cookies",
        url: "cookies",
        target: "_self",
      },
      {
        displayName: "faqs",
        url: "https://faq.watcho.com/",
        target: "_blank",
      },
      {
        displayName: "help_center",
        url: "https://help.watcho.com/",
        target: "_blank",
      },
    ],
  },
};
