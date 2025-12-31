import { appConfig as config } from "@/config/app.config";
import { clientEventMappings } from "@/config/analyticsConfig";
import { getDeviceId } from "./data-manager.service";
import { getUserType, recoverDeID } from "./utility.service";
import { checkUserLogin } from "./user.service";
import { getItem, getItemEnc, setItem } from "./local-storage.service";
import { firebaseAppGlobal } from "@/components/analyticsScripts/firebaseSDK";
import { getMessaging, getToken, onMessage } from "firebase/messaging";
import {
  getAnalytics,
  logEvent,
  setUserId,
  setUserProperties,
} from "firebase/analytics";
import { isMobile, osName } from "react-device-detect";
const appConfig = config;
export let isCTap = false;
export let isGTM = false;
export let isFB = false;
export let isFirebase = false;
export let isBranch = false;
export let firebaseAnalytics = null;

const subscription_initiated = "subscription_initiated";
const page_view = "Page_view";
const page_navigation ="Page_Navigation";
const content_clicked = "content_clicked";
const view_plans = "view_plans";
const login = "login";
const subscription_success = "subscription Completed";
const subscription_failure = "subscription Failure";

const metaData = (cardData = {}, carouselName, index) => {
  const positionInTray = index && index.length > 1 && index[1] + 1;
  const {
    contentName,
    contentType,
    genre,
    language,
    payType,
    seasonSeqNo,
    episodeSeqNo,
    id,
    tvShowName,
  } = cardData;
  const data = {
    contentID: id,
    contentTitle: contentName,
    contentGenre: genre,
    actorName: "",
    directorName: "",
    showName: tvShowName,
    episodeNumber: episodeSeqNo,
    contentType: contentType,
    isFree: payType && (payType === "F" ? "Free" : "Paid"),
    seasonNumber: seasonSeqNo,
    contentDuration: "",
    source: isMobile ? "PWA" : "Web",
    contentLanguage:
      localStorage.getItem("ContentLanguages-v3") &&
      JSON.parse(localStorage.getItem("ContentLanguages-v3")),
    displayLanguage: language,
    positionInTray: positionInTray,
    trayName: carouselName,
  };
  return data;
};

export const loginEventData = (newUser = "no", language, otpCalls = 0) => {
  const data = {
    source: "web",
    isNewUser: newUser,
    otpCalls: otpCalls,
    contentLanguage:
      localStorage.getItem("ContentLanguages-v3") &&
      JSON.parse(localStorage.getItem("ContentLanguages-v3")),
    displayLanguage: language,
  };
  clevertapevents.login(data);
};

export const subscriptionInitiatedData = (
  id,
  name,
  actualPrice,
  totalPrice,
  currency,
  isUpgrade
) => {
  const data = {
    // offerCodeSelected: codeSelected,
    // paymentPlan: name,
    planId: id,
    retialPrice: actualPrice,
    discountedPrice: totalPrice,
    currency: currency,
    isUpgrage: isUpgrade,

    // paymentMethod: "na",
    // contentLanguage:
    //   localStorage.getItem("ContentLanguages-v3") &&
    //   JSON.parse(localStorage.getItem("ContentLanguages-v3")),
    // displayLanguage: "",
  };
  clevertapevents.subscriptionInitiated(data);
};

export const viewPlansData = () => {
  const previous_page_path = localStorage.getItem("Page View")
    ? JSON.parse(localStorage.getItem("Page View"))?.currentPage
    : "na";
  const current_page_path =
    JSON.parse(localStorage.getItem("Page View"))?.currentPage || "na";
  clevertapevents.viewPlans({
    source: isMobile ? "PWA" : "Web",
    previousPage: previous_page_path,
    currentPage: current_page_path,
  });
  sendBranchEvent("view_plans", { timestamp: "" });
};

export const pageViewData = (current_page_path) => {
  const previous_page_path = localStorage.getItem("Page_view")
    ? JSON.parse(localStorage.getItem("Page_view"))?.CurrentScreen
    : "Home";
  if (previous_page_path !== current_page_path) {
    const data = {
      PreviousScreen: previous_page_path,
      CurrentScreen: current_page_path == "" ? "home" : current_page_path,
    };
    clevertapevents.pageView(data);
  }
};
export const pageNavigationData = (path, PageData = {}) => {
  const prevPageSourceData = localStorage?.getItem("prevPageSourceData") ? JSON.parse(localStorage?.getItem("prevPageSourceData")) : {};
  
  const previousPageData = {
    path : prevPageSourceData?.path || "",
    content_title : prevPageSourceData?.content_title || "",
    carousel_name : prevPageSourceData?.carousel_name || "",
  }

    let data = {};
    if(PageData && Object.keys(PageData)?.length > 0 && PageData?.info?.path == path){
      data = {
        ctEventDataParam: {
          from_page: previousPageData?.path || "Home",
          to_page: path || "Home",
          content_title: PageData?.data?.[0]?.content?.title || "",
          source: previousPageData?.content_title && getItem("contentSectionName") ? getItem("contentSectionName") : "",
          source_details: previousPageData?.content_title || "",
          tab: getItem("tab") || "Home",
        }
      }
    }else if(((!PageData || Object.keys(PageData)?.length == 0) || !path || path === "buy/packages-list")){
      data = {
        ctEventDataParam: {
          from_page: previousPageData?.path || "Home",
          to_page: path || "Home",
          content_title:  "",
          source: previousPageData?.content_title && getItem("contentSectionName") ? getItem("contentSectionName") : "",
          source_details: previousPageData?.content_title || "",
          tab: getItem("tab") || "Home",
        }
      }
    }
    if(Object.keys(data)?.length > 0 && (data?.ctEventDataParam?.from_page !== data?.ctEventDataParam?.to_page)){
      clevertapevents.pageNavigation(data);
      localStorage?.setItem("prevPageSourceData", JSON.stringify({
        path: data?.ctEventDataParam?.to_page || "",
        content_title: data?.ctEventDataParam?.content_title || "",
        carousel_name: getItem("contentSectionName") || "",
      }));
    }
};

export const contentClickedData = (cardData = {}, carouselName = "", index) => {
  clevertapevents.contentClicked(metaData(cardData, carouselName, index));
  sendBranchEvent("Content Clicked", {
    contentTitle: cardData?.contentName,
    contentId: cardData?.id,
    contentType: cardData?.contentType,
    contentGenre: cardData?.genre,
    episodeNumber: cardData?.episodeSeqNo || "NA",
    showName: cardData?.tvShowName || "NA",
    showSeason: cardData?.seasonSeqNo || "NA",
  });
};

export const subscriptionSuccessData = () => {
  clevertapevents.subscriptionSuccess({});
};
export const subscriptionFailureData = () => {
  clevertapevents.subscriptionFailure({});
};
const clevertapevents = {
  pageView: (data) => sendEvent(page_view, data),
  pageNavigation:(data) => sendEvent(page_navigation, data),
  contentClicked: (data) => sendEvent(content_clicked, data),
  login: (data) => sendEvent(login, data),
  viewPlans: (data) => sendEvent(view_plans, data),
  subscriptionInitiated: (data) => sendEvent(subscription_initiated, data),
  subscriptionSuccess: (data) => sendEvent(subscription_success, data),
  subscriptionFailure: (data) => sendEvent(subscription_failure, data),
};

export const initializeAnalytics = () => {
  // Initialization for analytics services
  if (appConfig && appConfig?.analyticsConfig?.cleverTap) {
    isCTap = true;
  }
  if (appConfig && appConfig?.analyticsConfig?.GTM) {
    isGTM = true;
  }
  if (appConfig && appConfig?.analyticsConfig?.facebook) {
    isFB = true;
  }
  if (appConfig && appConfig?.analyticsConfig.branchio) {
    isBranch = true;
  }
  if (appConfig && appConfig?.analyticsConfig?.firebase) {
    isFirebase = true;
    if (firebaseAppGlobal != null) {
      firebaseAnalytics = getAnalytics(firebaseAppGlobal);

      // Firebase push notifications
      appConfig?.analyticsConfig?.firebaseSW && initFCM(firebaseAnalytics);
    }
  }
};

async function getFCMToken() {
  try {
    const messaging = getMessaging();
    const tokenInLocalStorage = getItem("fcm_token");

    // Return the token if it is alredy in our local storage
    if (tokenInLocalStorage && tokenInLocalStorage !== null) {
      return tokenInLocalStorage;
    }

    // Request the push notification permission from browser
    const status = await Notification.requestPermission();
    if (status && status === "granted") {
      // Get new token from Firebase
      const fcm_token = await getToken(messaging, {
        vapidKey: process.env.vapidKey,
      });

      // TODO: Need to store fcm_token in our DB
      // Set token in our local storage
      if (fcm_token) {
        setItem("fcm_token", fcm_token);
        return fcm_token;
      }
    }
  } catch (error) {
    console.error(error);
    return null;
  }
}

async function initFCM(firebase) {
  const fcm_tokem = await getFCMToken();
  const messaging = getMessaging();

  onMessage(messaging, (payload) => {
    console.log("Message received. ", payload);
    const notificationTitle =
      payload?.notification?.title || payload?.data?.payload;
    /**
     * Custom key-value pairs that are in use are listed below
     * payload -  Title
     * message -  Message text
     * imageurl - Url of the image to show
     * launchurl - Target path of the page to redirect (target path can be taken from website urls)
     * iconurl - Url of the icon to show on Notification
     */
    const notificationOptions = {
      body: payload?.notification?.body || payload?.data?.message,
      icon: payload?.notification?.image || payload?.data?.iconurl,
    };
    const notification = new Notification(
      notificationTitle,
      notificationOptions
    );

    // Redirection handling
    notification.onclick = (ev) => {
      ev.preventDefault();
      if (payload?.data?.launchurl) {
        // Redirect to provided url here
        window.location.replace(payload?.data?.launchurl);
      }
    };
  });
}

export const setFirebaseUserId = (userId) => {
  if (firebaseAnalytics) {
    setUserId(firebaseAnalytics, userId);
  }
};

const sendCleverTapEvent = (eventName, eventData) => {
  try {
    // console.log(eventName,eventData, "---CT Event")
    if (window.yvschaupal) {
      // Call Android interface
      window.yvschaupal.pushEvent(eventName, JSON.stringify(eventData));
    } else if (
      window.webkit &&
      window.webkit.messageHandlers &&
      window.webkit.messageHandlers.yvschaupal
    ) {
      var message = {
        action: "recordEventWithProps",
        event: eventName,
        properties: eventData,
      };
      // Call iOS interface
      window.webkit.messageHandlers.yvschaupal.postMessage(message);
    } else {
      if (typeof clevertap !== "undefined" && clevertap.event && eventData && Object.keys(eventData)?.length > 0) {
        localStorage.setItem(eventName, JSON.stringify(eventData));
        clevertap.event.push(eventName, eventData);
        // console.log(eventName,eventData, "---CT Event")
      } else {
        console.warn("CleverTap is not defined yet.");
      }
    }
  } catch (e) {
    console.log(e);
  }
};

// Branch.io

export const sendBranchEvent = (eventname, eventData) => {
  // branch
  // console.log(eventname, eventData, "branch");

  const DeviceId = getItem("clientId");
  eventData["platform"] = recoverDeID(DeviceId) || "web";
  eventData["DeviceId"] = DeviceId || "5";
  eventData["DeviceManufacture"] = "123";
  eventData["webVersion"] = "123";
  if (getItem("isloggedin") && isTenentSpecific()) {
    const userDetails = checkUserLogin();
    eventData["userType"] = getUserType(userDetails?.userCategory);
    eventData["deviceModel"] = "";
    eventData["registrationType"] = "Mobile";
    eventData["mobile"] = userDetails?.phoneNumber;
    eventData["email"] = userDetails?.email;
  }
  if (
    appConfig &&
    appConfig?.analyticsConfig?.branchio &&
    clientEventMappings?.[eventname]?.branch
  ) {
    if (isBranch) {
      if (eventData["search_query"]) {
        eventData.Search_Query = eventData.search_query;
        delete eventData["search_query"];
      }
      if (eventData["mobile_number"]) {
        delete eventData["mobile_number"];
      }
      // console.log(eventname, eventData, "branch");
      try {
        window?.branch?.logEvent(eventname, eventData);
      } catch (e) {
        console.log(e);
      }
    }
    // console.log("called branch");
    //  sendBranchEvent(clientEventMappings?.[eventName].branch, dataLayerJson);
  }
};

// GTM
const sendGTMEvent = (eventName, eventData) => {
  eventData["event"] = eventName;
  if (isGTM) {
    try {
      console.log("GTM", eventData);
      // window?.dataLayer.push(eventData);
    } catch (e) {
      console.log(e);
    }
  }
};

// Meta pixel
const sendFBEvent = (pixelId, eventName, eventData, eventType) => {
  if (isFB) {
    try {
      if (eventType == "trackCustom") {
        fbq(eventType, eventName, eventData);
        // console.log("FB Pixel", eventType, eventName, eventData);
      } else {
        // fbq(eventType,pixelId, eventName, eventData);
      }
    } catch (e) {
      console.log(e);
    }
  }
};

// firebase
const triggerFirebaseEvent = (eventName, eventData) => {
  //console.log(eventName, "firebase---")
  try {
    if (firebaseAnalytics) {
      logEvent(firebaseAnalytics, eventName, eventData);
      // console.log('Firebase "' + eventName + '" event triggered', eventData);
    }
  } catch (e) {
    console.log(e);
  }
};

export const sendEvent = (eventName, eventDataParam) => {
  // Dish tv specific
  let { ctEventDataParam, fbEventDataParam, ...firebaseEventData } = eventDataParam || {};
  const eventData = eventDataParam || {};
  // let firebaseEventData = { ...eventDataParam } || {};
  const DeviceId = getItem("clientId");
  eventData["platform"] = recoverDeID(DeviceId) || "Web";
  eventData["DeviceId"] = DeviceId || "5";
  eventData["DeviceManufacturer"] = "123";
  eventData["CTsource"] = "Web";
   let userDetails = {}
  if (getItem("isloggedin") && isTenentSpecific()) {
     userDetails = checkUserLogin();
    if (userDetails.userId) {
      eventData["userId"] = userDetails?.userId;
      // eventData["ott_sms_id"] = userDetails.externalUserId
      //   ? userDetails.externalUserId.toString()
      //   : "NA";
      eventData["user_type"] = getUserType(userDetails?.userCategory);
    } else {
      eventData["user_type"] = "Anonymous User";
      // eventData["ott_sms_id"] = "NA";
    }
  }
  // if (getItem("isloggedin")) {
    firebaseEventData = firebaseUserAndSuperProperties(firebaseEventData, clientEventMappings?.[eventName]?.firebase);
  // }
  if (ctEventDataParam && Object.keys(ctEventDataParam)?.length > 0) {
    ctEventDataParam = cleverTapUserAndSuperProperties(ctEventDataParam);
  }
  const dataLayerJson = JSON.parse(JSON.stringify(eventData));
  const firebaseDataLayerJson = JSON.parse(JSON.stringify(firebaseEventData));
  const ctDataLayerJson = JSON.parse(JSON.stringify(ctEventDataParam || {}));
  const fbDataLayerJson = JSON.parse(JSON.stringify(fbEventDataParam || {}));

  // clevertap
  if (
   appConfig &&
    appConfig?.analyticsConfig?.cleverTap &&
    clientEventMappings?.[eventName]?.cleverTap
  ) {
    sendCleverTapEvent(
      clientEventMappings?.[eventName].cleverTap,
      ctDataLayerJson
    );
  }

  // branch
  // console.log(appConfig?.analyticsConfig?.branchio);
  if (
    appConfig &&
    appConfig?.analyticsConfig?.branchio &&
    clientEventMappings?.[eventName]?.branch
  ) {
    // console.log("called branch");
    // sendBranchEvent(clientEventMappings?.[eventName].branch, dataLayerJson);
  }

  // GTM
  if (
    appConfig &&
    appConfig?.analyticsConfig?.GTM &&
    clientEventMappings?.[eventName]?.gtm
  ) {
    sendGTMEvent(clientEventMappings?.[eventName]?.gtm, dataLayerJson);
  }

  //Fb pixel
  if (
    appConfig &&
    appConfig?.analyticsConfig?.facebook &&
    clientEventMappings?.[eventName]?.facebook
  ) {
    const pixelId = process?.env?.fbPixelId || "";
    const eventType = "trackCustom";
    sendFBEvent(pixelId,clientEventMappings?.[eventName]?.facebook, fbDataLayerJson, eventType);
  }

  // firebase
  if (
    appConfig &&
    appConfig?.analyticsConfig?.firebase &&
    clientEventMappings?.[eventName]?.firebase
  ) {
    // TODO Firebase event triggering function
    triggerFirebaseEvent(
      clientEventMappings?.[eventName]?.firebase,
      firebaseDataLayerJson
    );
  }

  //mailmodo
  if (
    appConfig &&
    appConfig?.analyticsConfig?.mailmodo &&
    clientEventMappings?.[eventName]?.mailmodo &&
    userDetails?.email
  ) {
    triggerMailmodoEvent(
      clientEventMappings?.[eventName]?.mailmodo,
      firebaseDataLayerJson,
      userDetails?.email
    );
  }
};

export const setUserSession = (userDetailsObj) => {
  const userDetails = userDetailsObj?.userDetails || userDetailsObj;
  if (isCTap) {
    
    const DeviceId = getItem("clientId");
    const Platform =  recoverDeID(DeviceId) || "WEB";
    let consumer_Type = "guest";
    if(userDetails && Object.keys(userDetails)?.length > 0){
      consumer_Type =  'free';
    }
    const userData = {
      Consumer_Type : consumer_Type,
      Platform:Platform ,
      App_Version:getItem("app-version") || process.env.VERSION || "0",
      "MSG-whatsapp": true,
    };

    let userLanguage  = "ALL";
    if(userDetails?.languages){
      userLanguage =  userDetails.languages.includes(",") ? "ALL" : userDetails?.languages;
    }
    userData["User_Language"] = userLanguage.toUpperCase();
    let nonTvodPlan = {};
    if(userDetails?.packages?.length > 0){
      const plans = userDetails?.packages.filter(item => !item?.isTransactional);
      nonTvodPlan = plans?.[0] || {};
    }
    if(Object.keys(nonTvodPlan).length > 0){
      if(nonTvodPlan?.name){
        userData['Plan_Name'] = nonTvodPlan?.name;
      }
      if(nonTvodPlan?.effectiveFrom){
        userData["Subscription_Start_Date"] = new Date(nonTvodPlan?.effectiveFrom).toISOString();

      }
      if(nonTvodPlan?.expiryDate){
        userData["Subscription_End_Date"] = new Date(nonTvodPlan?.expiryDate).toISOString();
      }
      if(nonTvodPlan?.recurrenceStatus){
        userData["Ar_Status"] = nonTvodPlan?.recurrenceStatus === "A" ? "True" : "False";
      }
      if(nonTvodPlan?.durationCode){
        userData["plan_duration"] = nonTvodPlan?.durationCode;
      }
      if(nonTvodPlan?.effectiveFrom && nonTvodPlan?.expiryDate){
        userData["Validity_Remaining"] = getValidityInDays(nonTvodPlan?.effectiveFrom, nonTvodPlan?.expiryDate);
      }
      userData["Consumer_Type"] = "paid";
    }
    if (userDetails?.gender) {
      if(userDetails?.gender == "M"){
        userData["Gender"] = "male";
      }else if(userDetails?.gender == "F"){
        userData["Gender"] = "female";
      }
    }
    // if (userDetails?.age) userData["Age"] = `${userDetails.age}`;
    if (userDetails?.dob) userData["Date_Of_Birth"] = converTimeToDateFormat(userDetails?.dob);
    if (userDetails?.userId) {
      userData["User_Id"] = String(userDetails?.userId);
      userData["Identity"] = String(userDetails?.userId);
    } 
    if (userDetails?.firstName){
      userData["User_Name"] = userDetails?.firstName;
      userData["Name"] = userDetails?.firstName;
    } 
    if(userDetails?.phoneNumber){
      userData['Phone'] =  `+${userDetails?.phoneNumber?.toString().replace("-", "")}`;
      userData['Mobile_Number'] =  `+${userDetails?.phoneNumber?.toString().replace("-", "")}`;
    }
    if(userDetails?.email){
      userData['Email'] = userDetails?.email;
    }
    try {
      clevertap?.onUserLogin.push({ Site: userData });
      updateUserSession(userData, "clevertap");
    } catch (e) {
      console.error("Error pushing data to CleverTap:", e);
    }
  }

  if (isFirebase) {
    userDetails?.userId
      ? setFirebaseUserId(userDetails.userId)
      : setFirebaseUserId(userDetails?.setFirebaseUserId);
    userDetails && setFirebaseProperties(userDetails);
  }
};

export function setFirebaseProperties(userDetails = {}) {
  // const userData = {
  //   Name: userDetails?.firstName,
  //   Identity: userDetails?.userId || userDetails?.externalUserId,
  //   Phone: `+${userDetails?.phoneNumber?.replace("-", "")}`,
  //   platform: "web",
  // };
  // let subscription_status = userDetails?.packages?.length ? "true" : "false";
  // userData["subscription_status"] = subscription_status;

  const userProperties = firebaseUserAndSuperProperties();
  if (firebaseAnalytics) {
    // setUserProperties(firebaseAnalytics, userData);
    setUserProperties(firebaseAnalytics, userProperties);
  }
}

export const updateUserSession = (data, type) => {
  if (type == "clevertap" && isCTap) {
    try {
      // console.log(data,"updateUser")
      clevertap?.profile.push({ Site: data });
    } catch (e) {
      console.log(e);
    }
  }
};

export const AnalyticsnotificationSetup = () => {
  if (isCTap) {
    notificationPush();
  }
};

const notificationPush = () => {
  window?.clevertap?.notifications?.push({
    titleText: "Would you like to receive Push Notifications?",
    bodyText:
      "We promise to only send you relevant content and give you updates on your transactions",
    okButtonText: "Yes",
    rejectButtonText: "No thanks",
    okButtonColor: "#F6D917",
    rejectButtonColor: "rgb(139, 136, 136, 0.93)",
    askAgainTimeInSeconds: 7 * 60 * 60 * 24,
  });
};
export const sendProfileAnalyticsEvent = (
  userData,
  analyticsType,
  page_name = ""
) => {
  if (userData?.profileId) {
    const selectedProfile = userData?.profileParentalDetails?.find(
      (profile) => profile?.profileId === userData?.profileId
    );

    if (selectedProfile) {
      const {
        name: profileName,
        isChildren: isChildrenProfile,
        langs: profileLanguage,
      } = selectedProfile;

      sendEvent("select_profile", {
        profile_selected: profileName,
        profile_children: isChildrenProfile ? "Yes" : "No",
        // profile_language: profileLanguage,
        page_name: page_name,
        action: "NA",
      });

      
      const analyticsData = {};
      if(userData?.firstName){
        analyticsData["User_Name"] = userData?.firstName;
      }
  
      let nonTvodPlan = {};
      if(userData?.packages?.length > 0){
        const plans = userData?.packages.filter(item => !item?.isTransactional);
        nonTvodPlan = plans?.[0] || {};
      }
      if(Object.keys(nonTvodPlan).length > 0){
        if(nonTvodPlan?.name){
          analyticsData['Plan_Name'] = nonTvodPlan?.name;
        }
        if(nonTvodPlan?.effectiveFrom){
          analyticsData["Subscription_Start_Date"] = new Date(nonTvodPlan?.effectiveFrom).toISOString();
        }
        if(nonTvodPlan?.expiryDate){
          analyticsData["Subscription_End_Date"] = new Date(nonTvodPlan?.expiryDate).toISOString();
        }
        if(nonTvodPlan?.recurrenceStatus){
          analyticsData["Ar_Status"] = nonTvodPlan?.recurrenceStatus === "A" ? "True" : "False";
        }
        if(nonTvodPlan?.durationCode){
          analyticsData["plan_duration"] = nonTvodPlan?.durationCode;
        }
        if(nonTvodPlan?.effectiveFrom && nonTvodPlan?.expiryDate){
          analyticsData["Validity_Remaining"] = getValidityInDays(nonTvodPlan?.effectiveFrom, nonTvodPlan?.expiryDate);
        }
        analyticsData["Consumer_Type"] = "paid";
      }
      
      updateUserSession(analyticsData, analyticsType);
    }
  }
};

const isTenentSpecific = () => {
  // can add new tentents if they need additional data
  let tenentsSupported = ["dishtv", "news9plus", "chaupal"];
  return tenentsSupported.includes(process?.env?.initJson?.tenantCode);
};

const firebaseUserAndSuperProperties = (firebaseEventProperties , firebaseEventName = "") => {
  let firebaseEventData = firebaseEventProperties || {};
  let userDetails = {};
  if (getItem("isloggedin")) {
     userDetails = checkUserLogin();
  }
  const DeviceId = getItem("clientId");
  const Platform = recoverDeID(DeviceId) || "web";
  const currentProfile = userDetails?.profileParentalDetails?.filter(
    (ele) => ele?.profileId === userDetails?.profileId
  );
  let gender = "NA";
  if (userDetails?.gender == "M") {
    gender = "male";
  } else if (userDetails?.gender == "F") {
    gender = "female";
  }

  let Ar_Status = "NA";
  if (userDetails?.packages?.[0]?.recurrenceStatus) {
    Ar_Status =
      userDetails?.packages?.[0]?.recurrenceStatus === "A" ? "True" : "False";
  }
  let consumer_Type = "guest";
  if(userDetails && Object.keys(userDetails)?.length > 0){
    consumer_Type = userDetails?.packages?.length > 0 ? 'paid' : 'free';
  }
  // firebaseEventData["User_Type"] = getUserType(userDetails?.userCategory);
  firebaseEventData["User_Type"] = consumer_Type,
  firebaseEventData["Platform"] = Platform.toUpperCase();
  // firebaseEventData["Mobile_Number"] = userDetails?.phoneNumber || 0;
  firebaseEventData["Ar_Status"] = Ar_Status;
  if(firebaseEventName != "onboarding_initiated" && firebaseEventName != "signup_completed"){
    firebaseEventData["Profile_Name"] = currentProfile?.[0]?.name || "NA";
  }
  firebaseEventData["User_Name"] = userDetails?.firstName || "NA";
  firebaseEventData["Gender"] = gender;
  firebaseEventData["Date_Of_Birth"] = userDetails?.dob
    ? converTimeToDateFormat(userDetails?.dob)
    : "";
  firebaseEventData["User_Id"] = userDetails?.userId || 0;
  firebaseEventData["Profile_Id"] = userDetails?.profileId || 0;
  // firebaseEventData["App_Version"] = getItem("app-version") || 0;
  firebaseEventData["App_Version"] = getItem("app-version") || process.env.VERSION || 0;
  firebaseEventData["Validity_Remaining"] =
    userDetails?.packages?.[0]?.effectiveFrom &&
    userDetails?.packages?.[0]?.expiryDate
      ? getValidityInDays(
          userDetails?.packages?.[0]?.effectiveFrom,
          userDetails?.packages?.[0]?.expiryDate
        )
      : "NA";
  firebaseEventData["Plan_Name"] = userDetails?.packages?.[0]?.name || "NA";
  firebaseEventData["Plan_Start_Date"] = userDetails?.packages?.[0]
    ?.effectiveFrom
    ? converTimeToDateFormat(userDetails?.packages?.[0]?.effectiveFrom)
    : "";
  firebaseEventData["Plan_End_Date"] = userDetails?.packages?.[0]?.expiryDate
    ? converTimeToDateFormat(userDetails?.packages?.[0]?.expiryDate)
    : "";

  return firebaseEventData;
};
const cleverTapUserAndSuperProperties = (cleverTapEventProperties) => {
  let ctEventDataParam = cleverTapEventProperties || {};
  Object.keys(ctEventDataParam).forEach((key) => {
    const val = ctEventDataParam[key];
    if ( val == null || val === "" || val == "NA" ){
      delete ctEventDataParam[key]; // Remove super properties with null, empty or "NA" values
    }
  });
  let userDetails = {};
  if (getItem("isloggedin")) {
    userDetails = checkUserLogin();
  }
  const DeviceId = getItem("clientId");
  const Platform = recoverDeID(DeviceId) || "WEB";
  let consumer_Type = "guest";
  if(userDetails && Object.keys(userDetails)?.length > 0){
    consumer_Type =  'free';
  }
  ctEventDataParam["Consumer_Type"]= consumer_Type;
  ctEventDataParam["Platform"] = Platform;
  ctEventDataParam["App_Version"] = getItem("app-version") || process.env.VERSION || "0";
  if(userDetails?.dob){
    ctEventDataParam["Date_Of_Birth"] = converTimeToDateFormat(userDetails?.dob);
  }
  if(userDetails?.firstName){
    ctEventDataParam["User_Name"] = userDetails?.firstName;
  }
  if(userDetails?.userId){
    ctEventDataParam["User_Id"] = String(userDetails?.userId);
  }
  if(userDetails?.phoneNumber){
    ctEventDataParam["Mobile_Number"] = `+${userDetails?.phoneNumber?.toString().replace("-", "")}`;
  }
  if(userDetails?.gender){
    if(userDetails.gender == "M"){
      ctEventDataParam["Gender"] = "male";
    }else if(userDetails.gender == "F"){
      ctEventDataParam["Gender"] = "female";
    }
  }

  let nonTvodPlan = {};
  if(userDetails?.packages?.length > 0){
    const plans = userDetails?.packages.filter(item => !item?.isTransactional);
    nonTvodPlan = plans?.[0] || {};
  }
  if(Object.keys(nonTvodPlan).length > 0){
    if(nonTvodPlan?.name){
      ctEventDataParam['Plan_Name'] = nonTvodPlan?.name;
    }
    if(nonTvodPlan?.effectiveFrom){
      ctEventDataParam["Subscription_Start_Date"] = new Date(nonTvodPlan?.effectiveFrom).toISOString();
    }
    if(nonTvodPlan?.expiryDate){
      ctEventDataParam["Subscription_End_Date"] = new Date(nonTvodPlan?.expiryDate).toISOString();

    }
    if(nonTvodPlan?.recurrenceStatus){
      ctEventDataParam["Ar_Status"] = nonTvodPlan?.recurrenceStatus === "A" ? "True" : "False";
    }
    if(nonTvodPlan?.durationCode){
      ctEventDataParam["plan_duration"] = nonTvodPlan?.durationCode;
    }
    if(nonTvodPlan?.effectiveFrom && nonTvodPlan?.expiryDate){
      ctEventDataParam["Validity_Remaining"] = getValidityInDays(nonTvodPlan?.effectiveFrom, nonTvodPlan?.expiryDate);
    }
    ctEventDataParam["Consumer_Type"] = "paid";
  }
  ctEventDataParam["Language"] = getItem('ContentLanguages') ? getItem('ContentLanguages').toLowerCase() : "all"
  return ctEventDataParam;
};

const converTimeToDateFormat = (timestamp) => {
  const date = new Date(Number(timestamp));
  const pad = (n) => n.toString().padStart(2, "0");
  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = date.getFullYear();
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
};

const getValidityInDays = (effectiveFrom, expiryDate) => {
  // const validityInMs = expiryDate - effectiveFrom;
  // const validityInDays = Math.floor(validityInMs / (1000 * 60 * 60 * 24));
  // return validityInDays;
  const now = Date.now();
  const msInDay = 1000 * 60 * 60 * 24;
  if (effectiveFrom > now) {   // pack has not started yet
    return Math.ceil((expiryDate - effectiveFrom) / msInDay); // full validity
  }
 
  if (now > expiryDate) {  // already expired
    return 0;
  }

  return Math.ceil((expiryDate - now) / msInDay); // active pack
};

// mailmodo events
async function triggerMailmodoEvent(eventName, eventParams = {}, email = "") {
  try {
    if (!email) {
      return;
    }
    const response = await fetch("https://api.mailmodo.com/api/v1/addEvent", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        mmApiKey: process.env.MAILMODO_API_KEY,
      },
      body: JSON.stringify({
        email: email, // email is required by Mailmodo
        event_name: eventName,
        // ts: Math.floor(Date.now() / 1000), // timestamp in seconds
        event_properties: eventParams || {},
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      console.error(data?.message || "Mailmodo API error");
    }
    return data;
  } catch (error) {
    console.error("Error triggering Mailmodo event:", error);
  }
}