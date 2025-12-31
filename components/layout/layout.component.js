/* eslint-disable react/jsx-no-useless-fragment */
import { Fragment, useState, useEffect } from "react";
import { useRouter } from "next/router";
import { actions, useStore } from "@/store/store";
import {
  validateSession,
  getNewSession,
  checkLocation,
  setNewSessionId,
  setnewBoxId,
  unAuthorisedHandler,
} from "@/services/data-manager.service";
import {
  checkSystemConfig,
  checkSystemFeature,
  getTemplatesList,
  checkUserLogin,
  isloggedinCheck,
  getTemplateData,
  getNewConfigdata,
  checkSystemLanguages,
} from "@/services/user.service";
import { getPagePath, getQueryParams } from "@/services/utility.service";

import AcceptCookies from "@/components/acceptCookies/acceptCookies.component";

import dynamic from "next/dynamic";

import { appConfig } from "@/config/app.config";
import usePostApiMutate from "@/hooks/usePostApidata";
import {
  AnalyticsnotificationSetup,
  initializeAnalytics,
  setUserSession,
} from "@/services/analytics.service";
import {
  getItem,
  setItem,
  clearStorage,
  deleteItem,
  getNookie,
  setNookie,
} from "../../services/local-storage.service";
import { pageNavigationData } from "@/services/analytics.service";

const Header = dynamic(() => import("@/components/header/header.component"));
const DynamicFooter = dynamic(
  () => import("../footers/dynamicFooter.component")
);

function Layout(props) {
  const { dispatch , state : { PageData } } = useStore();
  const router = useRouter();
  const [pagePath, setPagePath] = useState({});
  const [isSSOUser, setisSSOUser] = useState(false);
  const { mutate: mutatePostData, data: apiResponse } = usePostApiMutate();
  const [selectedLanguage, setSelectedLanguage] = useState(null);
  const staticpaths = [
    "signup",
    "signin",
    "forget-passwrod",
    "support",
    "support/about-us",
    "support/terms",
    "support/privacy-policy",
    "support/contact-us",
    "support/cookie-policy",
    "support/cancellation-policy",
    "support/refund-policy",
    "support/faq",
    "profiles/",
    "change-password",
    "forgot-password",
    "set-password",
    "profiles/create-user-profile",
    "profiles/select-user-profile",
    "profiles/manage-user-profile",
    "profiles/update-user-profile",
    "profiles/view-restrictions",
    "profiles/parental-controls",
    "profiles/add-your-profile",
    "profiles/add-profile-name",
    "profiles/profile-lock",
    "buy/packages-list",
    "languages/languages-list",
    "redeem",
    "activate/device",
    "delete-account",
    "support/help-center",
    "support/grievance",
    "support/compliance",
    "openlink",
    "myaccount",
    "invoice",
    "movie/play",
    "manage_devices",
    "support/help",
    "buy/payment-success",
    "buy/payment-failure",
    "buy/rent-packages-list",
  ];

  const footerStaticpaths = [...staticpaths, "shorts"];

  const acceptUnknowUrlLng = [
    "profiles/update-user-profile",
    "profiles/view-restrictions",
    "profiles/profile-lock",
    "activate/device",
    "buy/order-summary",
    "movie/play",
    "tvshow/play",
    "video/play/trailer"
  ];

  async function init() {
    // setlocation
    const _loc = await checkLocation();
    if (_loc) dispatch({ type: actions.Location, payload: _loc });

    if (validateSession()) {
      // session
      const _sec = await validateSession();
      if (_sec) dispatch({ type: actions.Session, payload: _sec });
      // system config
      const _SC = await checkSystemConfig();
      if (_SC) dispatch({ type: actions.SystemConfig, payload: _SC });
      // user login
      const _UserLogin = await isloggedinCheck();
      if (!!_UserLogin || !!isSSOUser) {
        const _UD = await checkUserLogin();
        if (_UD) {
          dispatch({ type: actions.userDetails, payload: _UD });
          if(getItem("onUserLoginToSSOUser")){
            deleteItem("onUserLoginToSSOUser");
            setUserSession(_UD);
          }
        }
      }
      // system feature
      const _SF = await checkSystemFeature();
      if (_SF) dispatch({ type: actions.SystemFeature, payload: _SF });

      // static language
      if (
        appConfig?.languages?.isContentandDisplay &&
        process?.env?.localLangconfig
      ) {
        const _SL = await checkSystemLanguages();
        if (_SL) dispatch({ type: actions.SystemLanguages, payload: _SL });
      }

      // templatesData
      getTemplatesList();
    } else {
      const _SCDATA = await getNewSession();
      if (_SCDATA) {
        dispatch({ type: actions.Session, payload: _SCDATA });
        // system config
        const _SC = await checkSystemConfig();
        if (_SC) dispatch({ type: actions.SystemConfig, payload: _SC });
        // system feature
        const _SF = await checkSystemFeature();
        if (_SF) dispatch({ type: actions.SystemFeature, payload: _SF });

        // static language
        if (
          appConfig?.languages?.isContentandDisplay &&
          process?.env?.localLangconfig
        ) {
          const _SL = await checkSystemLanguages();
          if (_SL) dispatch({ type: actions.SystemLanguages, payload: _SL });
        }

        // templatesData
        getTemplateData();
      }
    }
  }

  async function ssoInit() {
    setisSSOUser(true);
    const pPath = router.asPath;
    const up = getQueryParams(pPath);
    //console.log("up : ",up);
    const token = getItem("sessionId");
    if (token != undefined && up.si != token) {
      clearStorage();
    }
    if (!!up.si && !!up.bi) {
      setItem("isUtuser", true);
      setItem("boxId", up.bi);
      setnewBoxId(up.bi);
      setItem("sessionId", up.si);
      setNewSessionId(up.si);
      setItem(
        "profile-expiry-time",
        (new Date().getTime() + 5 * 24 * 60 * 60 * 1000).toString()
      );
      setItem("isloggedin", true);
      const cUserData = getNookie("user-info") || {};
      const newUserData = {
        ...cUserData,
        expiryTime: new Date().getTime() + appConfig.profile.expiry * 1000,
        isLoggedIn: true,
        isUtUser: true,
      };
      setNookie("user-info", newUserData);
      if( up?.ci && ["17", "43", "93"].includes(up.ci) ){ // Android TV and Samsung TV
        setItem("onUserLoginToSSOUser", true);
      }
    }
    if (!!up.orderId) {
      setItem("invoice_orderId", up.orderId);
    }
    if (up.ci) {
      setItem("clientId", up.ci);
      if (["6", "7", "11"].includes(up.ci)) {
        // handle back button for ios
        if (up.hideBack) {
          setItem("hideBackBtn", up.hideBack);
        }
      }
    }
    if (up.validity) {
      setItem("utUserValidity", up.validity);
    } else {
      deleteItem("utUserValidity");
    }
    if (up.av) {
      setItem("app-version", up.av);
    }
    if (up.from) {
      setItem("from", up.from);
    }
    if (up?.packageType) {
      setItem("package_type", up.packageType);
    }else {
      deleteItem("package_type");
    }
    const keys = [
      'contentId',
      'contentType',
      'contentTitle',
      'pageSource'
    ];
    keys.forEach((key) => {
      if (up?.[key]) {
        setItem(key, up[key]);
      } else {
        deleteItem(key);
      }
    });

    if (up.redirect) {
      if (up.redirect === "buy/juspay") {
        setTimeout(() => {
          router.push(`/${up.redirect}/${up?.pi}/${up?.tk}`);
        }, 1000);
      } else {
        setTimeout(() => {
          router.replace(`/${up.redirect}`);
        }, 1000);
      }
    }
    if (up.lang) {
      handleLanguageUpdate(up.lang.toLowerCase());
      setSelectedLanguage(up.lang.toLowerCase());
    }
  }
  useEffect(() => {
    const pPath = router.asPath;
    setPagePath({
      path: getPagePath(pPath),
      query: getQueryParams(pPath),
    });

    if (router.asPath.includes("[...") || router.asPath == "/delete-account") {
      return;
    }

    if (getItem("isloggedin") != getNookie("user-info")?.isLoggedIn) {
      clearStorage();
    }
    const validity = getItem("utUserValidity");
    if(validity && Date.now() > parseInt(validity)){
      clearStorage();
    }

    if (router.asPath.includes("/sso/manage")) {
      //alert();
      console.log("ssoInit");
      ssoInit();
    } else {
      init();
    }

    setisSSOUser(getItem("isUtuser"));
  }, [router.asPath]);

  const checkPath = (notAllowPaths) => {
    let showheader = false;
    notAllowPaths.forEach((path) => {
      if (pagePath?.path === path) {
        showheader = true;
      }
    });

    if (acceptUnknowUrlLng.some((it) => pagePath?.path?.includes(it))) {
      showheader = true;
    }
    return showheader;
  };

  useEffect(() => {
    pagePath && Object.keys(pagePath)?.length > 0 && pageNavigationData(pagePath.path, PageData);
  }, [pagePath, PageData]);

  useEffect(() => {
    initializeAnalytics();
    // notification push work-around
    setTimeout(() => {
      AnalyticsnotificationSetup();
    }, 2000);
  }, []);
  const handleLanguageUpdate = (selectedLang) => {
    const payload = {
      display_lang_code: selectedLang.toUpperCase(),
    };
    const url = `${process.env.initJson.api}/service/api/auth/update/session/preference`;
    try {
      mutatePostData({ url, apiData: payload });
    } catch (e) {
      // err
    }
  };

  useEffect(() => {
    (async () => {
      if (apiResponse?.data?.status) {
        setNookie("userLanguage", selectedLanguage);
        dispatch({ type: actions.LocalLang, payload: selectedLanguage });
        const _SC = await getNewConfigdata();
        if (_SC) {
          dispatch({ type: actions.SystemConfig, payload: _SC });
        }
      } else if (apiResponse?.data?.status === false) {
        if (
          apiResponse?.data?.error &&
          apiResponse?.data?.error?.code === 401
        ) {
          dispatch({
            type: actions.NotificationBar,
            payload: { message: "Session expired!" },
          });
          unAuthorisedHandler();
        }
      }
    })();
  }, [apiResponse]);

  return (
    <>
      {!(checkPath(staticpaths) || isSSOUser) && <Header pagePath={pagePath} />}
      <main style={{ minHeight: "100vh" }}>{props?.children}</main>
      {!(checkPath(footerStaticpaths) || isSSOUser) && (
        <>
          {pagePath && Object.keys(pagePath).length > 0 && (
            <DynamicFooter
              pagePath={pagePath}
              contentLanguage={getItem("ContentLanguages")}
            />
          )}
          <AcceptCookies />
        </>
      )}
    </>
  );
}

export default Layout;
