import React, { useEffect, useState, useRef } from "react";
import defaultStyles from "@/components/header/header.module.scss";
import vestaStyles from "@/components/header-vesta/header.module.scss";
import { actions, useStore } from "@/store/store";
import Link from "next/link";
import useWindowScroll from "@/hooks/useWindowScroll";
import { signoutTheApp } from "@/services/data-manager.service";
import { appConfig } from "@/config/app.config";
import useGetApiMutate from "@/hooks/useGetApidata";
import usePostApiMutate from "@/hooks/usePostApidata";
import {
  getAbsolutePath,
  setUserDetails,
  getNewConfigdata,
} from "@/services/user.service";
import {
  getNookie,
  setItem,
  setNookie,
  getItem,
  setItemEnc,
  deleteItem,
} from "@/services/local-storage.service";
import { useRouter } from "next/router";
import { DHeaderconstant, Packagesconstant } from "@/.i18n/locale";
import dynamic from "next/dynamic";
import { ImageConfig } from "@/config/ImageConfig";
import {
  sendBranchEvent,
  sendEvent,
  sendProfileAnalyticsEvent,
} from "@/services/analytics.service";
import { getPlansDetails, debounceFunction } from "@/services/utility.service";
import PageLoader from "../loader/page-loder.component";
import PartnerModel from "../popups/partner-modal/partner.component";
import { systemConfigs } from "@/services/user.service";
import { get } from "react-hook-form";

const PopupModal = dynamic(() => import("../popups/generic/popup-modal"));
const PinProfile = dynamic(
  () =>
    import("../popups/profile/pin-profile-popup/pin-profile-popup.component")
);
// const LanguageModal = dynamic(
//   () => import("../popups/languages-modal/languages.component")
// );
// const LanguageModal = dynamic(
//   () => import("../popups/languages-modal/contentlanguages.component")
// );
const LanguageModal = dynamic(
  () => import("../languages/languagespage.component")
);

const styles =
  appConfig.header.menuItemsType === "vesta" ? vestaStyles : defaultStyles;

const DHeader = ({ pagePath }) => {
  const {
    state: {
      SystemConfig,
      userDetails,
      SystemFeature,
      PageData,
      localLang,
      navigateFrom,
    },
    dispatch,
  } = useStore();
  let systemConfigValue = SystemConfig ? SystemConfig : systemConfigs;
  const { mutate: mutatePostProfileSelection, data: apiResponseProfile } =
    usePostApiMutate();
  const router = useRouter();
  const { mutate: mutateGetUData, data: apiUResponse } = useGetApiMutate();
  const [duplicatemenus, setDuplicateMenus] = useState([]);
  const [isloggedin, setIsLoggedIn] = useState(null);
  const [changePlan, setChangePlan] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { scrolledToppx } = useWindowScroll();
  const [activetedmenu, setselectedmenu] = useState("");
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);
  const [popupData, setPopUpData] = useState({});
  const [loder, setLoder] = useState(false);
  // default menu count 5
  const [Menucount, setMenucount] = useState(5);
  const [displaySubscribe, setDisplaySubscribe] = useState(false);
  const headerMenusMoreRef = useRef(null);
  const moremenuCount = useRef(1);
  const [showPaymentBtn, setShowPaymentBtn] = useState(true);
  const [paymentBtnText, setPaymentBtnText] = useState("Subscribe");
  const [Currentprofile, setCurrentprofile] = useState();
  const [allLang, setallLang] = useState([]);
  const [selectedLang, setSelectedLang] = useState([]);
  const { mutate: mutatePostData, data: apiResponse } = usePostApiMutate();
  const [profilesList, setProfileList] = useState([]);
  const isLanguageSelectedOnPageLoad = getItem("isLanguageSelectedOnPageLoad");
  const [toggleResetMenus, setToggleResetMenus] = useState(false);
  const [activeMenu, setActiveMenu] = useState("");
  //const isLanguageSelectedOnPageLoad = getItem("isLanguageSelectedOnPageLoad");
  useEffect(() => {
    if (scrolledToppx !== null) {
      if (scrolledToppx >= 200) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    }
  }, [scrolledToppx]);

  const hasRunOnce = useRef(false);
  useEffect(() => {
    if (
      !getItem("isloggedin") &&
      getItem("FirstOpen") != "true" &&
      !hasRunOnce.current
    ) {
      hasRunOnce.current = true;
      setItem("FirstOpen", "true");
      sendBranchEvent("first_open", {});
    }
  }, []);

  useEffect(() => {
    if (systemConfigs) {
      getMenus();
    }
    if (SystemConfig) {
      showPaymentButton();
      if (SystemConfig?.configs?.showPackages) {
        setDisplaySubscribe(SystemConfig?.configs?.showPackages == "true");
      } else {
        setDisplaySubscribe(appConfig.header.pricing);
      }
    }
    // if(isLanguageSelectedOnPageLoad === undefined || isLanguageSelectedOnPageLoad === null || isLanguageSelectedOnPageLoad.length === 0){
    //   setIsLanguageModalOpen(!isLanguageModalOpen);
    // }
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [SystemConfig, pagePath, toggleResetMenus, router]);

  const handleResize = () => {
    debounceFunction(menusSet(), 500);
  };

  useEffect(() => {
    if (!!SystemConfig && !!SystemConfig.configs.menusMore) {
      menusSet();
    }
  }, [SystemConfig, localLang]);

  useEffect(() => {
    if (userDetails) {
      setIsLoggedIn(true);
      setChangePlan(
        userDetails?.packages?.some((data) => data.expiryDate > Date.now()) ||
          false
      );
    } else {
      setIsLoggedIn(false);
    }
  }, [userDetails]);

  useEffect(() => {
    if (apiResponseProfile) {
      setItem(
        "profile-expiry-time",
        new Date().getTime() + appConfig.profile.expiry * 1000
      );
      const cUserData = getNookie("user-info") || {};
      const newUserData = {
        ...cUserData,
        expiryTime: new Date().getTime() + appConfig.profile.expiry * 1000,
      };
      setNookie("user-info", newUserData);
      const url = `${process.env.initJson.api}/service/api/auth/user/info`;
      mutateGetUData(url);
    }
  }, [apiResponseProfile]);

  useEffect(() => {
    if (apiUResponse) {
      setUserDetails(apiUResponse.data.response);
      sendProfileAnalyticsEvent(
        apiUResponse?.data?.response,
        "clevertap",
        "Manage"
      );
      dispatch({
        type: actions.userDetails,
        payload: apiUResponse.data.response,
      });
      dispatch({ type: actions.PageRefresh, payload: true });

      deleteItem("systemConfigs"); // delete systemConfigs and refetch from API on profile change
      getNewConfigdata()
        .then(() => {
          router.replace(router.asPath);
        })
        .catch((error) => {
          router.replace(router.asPath);
        });
    }
  }, [apiUResponse]);

  const menusSet = (isMore = "") => {
    if (!SystemConfig?.configs?.menusMore) {
      return;
    }
    let Moremenusdata = JSON.parse(SystemConfig.configs.menusMore);
    const resolution = [];
    let stop = false;
    for (const res in Moremenusdata) {
      resolution.push(parseInt(res.split("_")[1]));
    }
    for (let i = 0; i < resolution.length; i++) {
      if (window.innerWidth >= resolution[i]) {
        for (const res in Moremenusdata) {
          if (resolution[i] >= parseInt(res.split("_")[1])) {
            let cardNum;
            if (isMore === "") cardNum = parseInt(Moremenusdata[res]);
            if (isMore) {
              cardNum = parseInt(Moremenusdata[res]) - moremenuCount.current;
              moremenuCount.current += 1;
            }
            setMenucount(cardNum);
            stop = true;
            break;
          }
        }
      }
      if (stop) break;
    }
    setTimeout(() => {
      checkMeusOver();
    }, 100);
  };

  const checkMeusOver = () => {
    const element = headerMenusMoreRef.current;
    const hasOverflowX = element.scrollWidth > element.clientWidth;
    if (hasOverflowX) {
      menusSet(hasOverflowX);
    } else {
      moremenuCount.current = 1;
    }
  };

  const getMenus = () => {
    const dMenus = systemConfigs?.menus;
    if (dMenus?.length > 0) {
      dMenus[0].targetPath = "";
      if (!!dMenus[0]?.subMenus && dMenus[0]?.subMenus?.length > 0) {
        dMenus[0].subMenus[0].targetPath = "";
      }
      setDuplicateMenus(dMenus);
    }
    const selected = selectedMenus(pagePath.path);
    setselectedmenu(selected);
  };

  const selectedMenus = (url) => {
    const Urlsplit = url.split("?")[0].split("/");
    return Urlsplit;
  };

  const toggleLanguageModal = (e) => {
    sendEvent("filter_channel_partner", {});
    setIsLanguageModalOpen(!isLanguageModalOpen);
  };

  const togglePartnerModal = (e) => {
    setIsPartnerModalOpen(!isPartnerModalOpen);
  };

  const signoutHandler = () => {
    sendEvent("Signout", { action: "signout_popup" });
    const pop = {
      type: "signout",
      isActive: true,
      title1:
        DHeaderconstant[localLang]?.Want_To_Signout ||
        "Are You sure, you want to sign out from this device?",
      yesButton1: DHeaderconstant[localLang]?.Cancel || "Cancel",
      yesButtonType: "primary",
      yesButtonTarget1: handleClose,
      noButton1: DHeaderconstant[localLang]?.Sign_Out || "Sign Out",
      noButtontarget1: proccedLogout,
      noButtonType: "secondary",
      close: true,
      closeTarget: handleClose,
    };
    setPopUpData(pop);
  };

  const handleClose = () => {
    setPopUpData({});
  };

  const proccedLogout = () => {
    setLoder(true);
    handleClose();
    signoutTheApp();
  };

  const profileSwitch = (profile) => {
    if (!!profile.isPinAvailable && !!profile.isProfileLockActive) {
      setPopUpData({
        type: "pinprofile",
        subtype: "select",
        isActive: true,
        userProfiles: profile,
        closeTarget: handleClose,
        validated: profilePinvalidate,
      });
    } else {
      proceedWithProfile({ profileId: profile.profileId });
    }
  };

  const proceedWithProfile = (postData) => {
    const url = `${process.env.initJson.api}/service/api/auth/activate/user/profile`;
    mutatePostProfileSelection({ url, apiData: postData });
  };

  const profilePinvalidate = (data) => {
    if (data.subtype == "select") {
      setItem(
        "profile-expiry-time",
        new Date().getTime() + appConfig.profile.expiry * 1000
      );
      const cUserData = getNookie("user-info") || {};
      const newUserData = {
        ...cUserData,
        expiryTime: new Date().getTime() + appConfig.profile.expiry * 1000,
      };
      setNookie("user-info", newUserData);
      handleClose();
      const url = `${process.env.initJson.api}/service/api/auth/user/info`;
      mutateGetUData(url);
    }
  };

  const setNavigation = () => {
    dispatch({ type: actions.navigateFrom, payload: router.asPath });
    sendEvent("signin_initiated", {
      page_action: "Sign_in",
      method: "Phone"
    });
    sendEvent("Onboarding_Started", {
      ctEventDataParam: {
        content_id:PageData?.info?.attributes?.id|| "NA",
        content_title: "NA",
        content_genre: PageData?.info?.attributes?.genre ||"NA",
      } 
    })
  };

  const handleFreeTrialClick = () => {
    dispatch({ type: actions.navigateFrom, payload: "/buy/packages-list" });
    router.push("/signup");
  };
  const showPaymentButton = () => {
    if (userDetails) {
      //console.log("userDetails?.packages? ",userDetails)
      if (userDetails?.packages && userDetails?.packages.length === 0) {
        setShowPaymentBtn(true);
        setPaymentBtnText(Packagesconstant[localLang]?.Pricing);
      } else {
        if (
          userDetails?.attributes?.isGoldPlan &&
          userDetails?.attributes?.isGoldPlan.toString() === "true"
        ) {
          setShowPaymentBtn(false);
          setPaymentBtnText("");
        } else {
          if (userDetails?.packages?.[0]?.gateway == "voucher") {
            setShowPaymentBtn(false);
          } else {
            setShowPaymentBtn(true);
            setPaymentBtnText(Packagesconstant[localLang]?.Change_Plan);
          }
        }
      }
    } else {
      setShowPaymentBtn(true);
      setPaymentBtnText(Packagesconstant[localLang]?.Pricing);
    }
  };

  //languages

  useEffect(() => {
    if (!!userDetails) {
      setProfileList(userDetails.profileParentalDetails);
      if (userDetails.profileId) {
        let currentProfile = userDetails?.profileParentalDetails.filter(
          (ele) => ele.profileId === userDetails.profileId
        );
        setCurrentprofile(currentProfile);
        const preferredLang = currentProfile?.[0]?.langs && currentProfile?.[0]?.langs?.split(",")?.length === 1
          ? currentProfile?.[0]?.langs?.split(",")?.slice(-1)?.join()
          : "all";
        setItem("ContentLanguages", preferredLang);
        let lPartners = currentProfile[0]?.langs?.split(",")?.slice(0, 1);
        if (lPartners?.length === 1 && lPartners[0] === "") {
          lPartners = ["all"];
        }
        let data = "";
        let tempContentLanguageData =
          systemConfigValue?.configs?.contentLanguageData || "";
        if (!tempContentLanguageData) {
          tempContentLanguageData =
            getItem("systemConfigs")?.data?.configs?.contentLanguageData;
        }
        data =
          tempContentLanguageData &&
          JSON.parse(tempContentLanguageData).items?.map((ele) => {
            return { isSelected: lPartners?.includes(ele.code), ...ele };
          });
        setallLang(data);
        let isSelectedlang = data?.filter((ele) => ele.isSelected == true);
        if (!!isSelectedlang && isSelectedlang.length > 0) {
          setSelectedLang(isSelectedlang);
        } else {
          defaultLang();
        }
      } else {
        defaultLang();
      }
    } else {
      defaultLang();
    }
  }, [SystemConfig, systemConfigValue, userDetails]);

  const defaultLang = () => {
    let localLang = getItem("ContentLanguages");
    let tempContentLanguageData =
      systemConfigValue?.configs?.contentLanguageData || "";
    if (!tempContentLanguageData) {
      tempContentLanguageData =
        getItem("systemConfigs")?.data?.configs?.contentLanguageData;
    }
    if (!!localLang && tempContentLanguageData) {
      let lPartners = localLang?.split(",").slice(0, 1);
      let data = "";
      data =
        tempContentLanguageData &&
        JSON.parse(tempContentLanguageData).items?.map((ele, i) => {
          return { isSelected: lPartners.includes(ele.code), ...ele };
        });
      setallLang(data);
      setSelectedLang(data?.filter((ele) => ele.isSelected == true));
    } else {
      let data = "";
      data =
        tempContentLanguageData &&
        JSON.parse(tempContentLanguageData).items?.map((ele, i, arr) => {
          if (i === arr.length - 1) {
            return { isSelected: true, ...ele };
          } else {
            return { isSelected: false, ...ele };
          }
        });
      setallLang(data);
      setSelectedLang(data);
    }
  };
  useEffect(() => {
    if (!!apiResponse?.data.status) {
      let langs = selectedLang
        .map((ele) => ele.code)
        ?.slice(-1)
        .join();
      setItem("ContentLanguages", langs);
      if (
        !!userDetails &&
        !!SystemFeature &&
        !!SystemFeature.userprofiles &&
        SystemFeature.userprofiles.fields.is_userprofiles_supported == "true"
      ) {
        let dd = profilesList.map((profile) => {
          if (profile.profileId == Currentprofile[0].profileId) {
            profile.langs = langs;
          }
          return profile;
        });
        userDetails.profileParentalDetails = dd;
        dispatch({ type: actions.userDetails, payload: { ...userDetails } });
        setItemEnc("uDetails", userDetails);
      }
      const dropdownBox = document.querySelector(`.${styles.dropdownbox}`);
      if (dropdownBox) {
        dropdownBox.style.visibility = "hidden";
        setTimeout(() => {
          dropdownBox.style.visibility = "visible";
        }, 500);
      }
      deleteItem("systemConfigs");
      getNewConfigdata()
        .then(() => {
          setToggleResetMenus((prev) => !prev);
          dispatch({ type: actions.PageRefresh, payload: true });
          if (
            navigateFrom &&
            !navigateFrom.includes("/buy/order-summary") &&
            navigateFrom !== "/languages/languages-list"
          ) {
            dispatch({ type: actions.navigateFrom, payload: router.asPath });
            router.push(navigateFrom);
          } else {
            router.push("/");
          }
        })
        .catch((error) => {
          router.push("/");
        });
    }
  }, [apiResponse]);

  const handleToggle = (e, id) => {
    allLang.forEach((ele) => {
      if (ele.code === id) {
        ele.isSelected = !ele.isSelected;
      } else {
        ele.isSelected = false;
      }
    });

    setallLang([...allLang]);
    createSelectedLang();
  };

  const createSelectedLang = () => {
    let sPartners = allLang.filter((ele) => ele.isSelected == true);
    setSelectedLang(sPartners);
  };

  const applyPreference = () => {
    if (
      isLanguageSelectedOnPageLoad === undefined ||
      isLanguageSelectedOnPageLoad === null ||
      isLanguageSelectedOnPageLoad.length === 0
    ) {
      setItem("isLanguageSelectedOnPageLoad", true);
    }
    // if (!!additionalData && (additionalData.from == 'updateprofile' || additionalData.from == 'createprofile' || additionalData.from == 'settings')) {
    //   callback(selectedLang.map((ele) => ele.code).join())
    // }
    // if (!!userDetails && !!SystemFeature && !!SystemFeature.userprofiles && SystemFeature.userprofiles.fields.is_userprofiles_supported == "true") {
    //   let url = process.env.initJson["api"] + '/service/api/auth/update/user/profile'
    //   let postData = {
    //     "profileId": userDetails.profileId,
    //     "profileName": Currentprofile[0].name,
    //     "langs": selectedLang.map((ele) => ele.code).join(','),
    //     "image": Currentprofile[0].imageUrl,
    //     "isProfileLockActive": Currentprofile[0].isProfileLockActive,
    //     "isChildren": Currentprofile[0].isChildren
    //   }
    //   sendEvent("profile_language",
    //     {
    //       "profile_language": selectedLang.map((ele) => ele.code).join(','),
    //       "profile_children": Currentprofile[0].isChildren,
    //       "profile_name": Currentprofile[0].name,
    //     }
    //   )
    //   mutatePostData({ url, apiData: postData })
    // } else {
    //   const payload = {
    //     selected_lang_codes: selectedLang?.map((ele) => ele.code).join(),
    //   };
    //   if(payload?.selected_lang_codes){
    //     let url =
    //       process.env.initJson["api"] +
    //       "/service/api/auth/update/session/preference";
    //     try {
    //       mutatePostData({ url, apiData: payload });
    //     } catch (e) { }
    //   }
    // }
    if (
      !!userDetails &&
      SystemFeature?.userLanguagePreference?.fields?.considerFromProfiles ==
        "true"
    ) {
      let payload = {
        profileId: userDetails.profileId,
        profileName: Currentprofile[0].name,
        langs: selectedLang
          ?.map((ele) => ele.code)
          ?.slice(-1)
          .join(),
        image: Currentprofile[0].imageUrl,
        isProfileLockActive: Currentprofile[0].isProfileLockActive,
        isChildren: Currentprofile[0].isChildren,
      };
      if (payload?.langs) {
        const previous_selection =  getItem("ContentLanguages")
              ? getItem("ContentLanguages").toLowerCase()
              : "all";
        setTimeout(() => {
          sendEvent("preffered_language", {
            previous_selection: previous_selection,
            current_selection: payload?.langs ? payload?.langs?.toLowerCase() : "all",
            ctEventDataParam: {
              language_selected: payload?.langs?.toLowerCase() == "bho" ? "bhoj" : payload?.langs ? payload?.langs?.toLowerCase() : "all",
            }
          });
        }, 2000);
        
        payload?.langs === "all" ? (payload.langs = null) : payload.langs;
        let url =
          process.env.initJson["api"] + "/service/api/auth/update/user/profile";
        try {
          mutatePostData({ url, apiData: payload });
        } catch (e) {}
      }
    } else {
      let payload = {
        selected_lang_codes: selectedLang
          ?.map((ele) => ele.code)
          ?.slice(-1)
          .join(),
      };
      if (payload?.selected_lang_codes) {
        const previous_selection =  getItem("ContentLanguages")
              ? getItem("ContentLanguages").toLowerCase()
              : "all";
        setTimeout(() => {
          sendEvent("preffered_language", {
            previous_selection: previous_selection,
            current_selection: payload?.selected_lang_codes ? payload?.selected_lang_codes?.toLowerCase() : "all",
            ctEventDataParam: {
              language_selected: payload?.selected_lang_codes?.toLowerCase() == "bho" ? "bhoj" : payload?.selected_lang_codes ? payload?.selected_lang_codes?.toLowerCase() : "all",
            }
          });
        }, 2000);
        payload?.selected_lang_codes === "all"
          ? (payload.selected_lang_codes = "")
          : payload.selected_lang_codes;
        let url =
          process.env.initJson["api"] +
          "/service/api/auth/update/session/preference";
        try {
          mutatePostData({ url, apiData: payload });
        } catch (e) {}
      }
    }
  };

  const dropdownSectionRef = useRef(null);

  useEffect(() => {
    const section = dropdownSectionRef.current;
    const handleMouseLeave = () => {
      defaultLang();
    };
    if (section) {
      section.addEventListener("mouseleave", handleMouseLeave);
    }
    // Clean up the event listener when the component unmounts
    return () => {
      if (section) {
        section.removeEventListener("mouseleave", handleMouseLeave);
      }
    };
  }, []);

  useEffect(() => {
    const currentPath = router.asPath.split("?")[0];

    const activeMenu = duplicatemenus.find(
      (menu) =>
        menu.targetPath === currentPath || currentPath === `/${menu.targetPath}`
    );

    if (activeMenu) {
      setActiveMenu(activeMenu.displayText);

      if (activeMenu.targetPath !== "/search") {
        setItem("tab", activeMenu.displayText);
      }
    }
  }, [router.asPath, duplicatemenus]);

  const handleMenuClick = (obj, e) => {
    sendEvent("tab_viewed", {
      tab: obj?.displayText,
      panel: "Top",
      ctEventDataParam: {
        tab:obj?.displayText,
        source: getItem('tab') || "NA"
      }
    });

    if (
      router.asPath === obj.targetPath ||
      router.asPath === "/" + obj.targetPath ||
      obj.subMenus.length > 0
    ) {
      e.preventDefault();
    }
  };

  return (
    <div
      className={` title ${styles.main_nav}  ${
        isScrolled ? `${styles.nav_fixed}` : `${styles.nav_transparent}`
      }`}
    >
      {appConfig.header?.topHeader && (
        <div className={` ${styles.top_header} `}>
          <div className={` container ${styles.container}`}>
            {!!appConfig?.header?.partners && (
              <span
                className={`${styles.language}`}
                onClick={(e) => togglePartnerModal(e)}
              >
                <img src={`${ImageConfig.desktopHeader.headerFilter}`} alt="" />
                {DHeaderconstant[localLang]?.Filter}
              </span>
            )}
            {!!appConfig?.header?.languages && (
              <span
                className={`${styles.language}`}
                onClick={(e) => toggleLanguageModal(e)}
              >
                <img
                  src={`${ImageConfig.desktopHeader.languageSelectionIcon}`}
                  alt=""
                />
                {DHeaderconstant[localLang]?.Languages}
              </span>
            )}
            <span className={`${styles.help}`}>
              <Link href="/support/about-us">
                <img src={`${ImageConfig.desktopHeader.headerAbout}`} alt="" />
                {DHeaderconstant[localLang]?.About_us}
              </Link>
            </span>
            <span className={`${styles.help}`}>
              <Link href={`mailto:${DHeaderconstant[localLang]?.Support_mail}`}>
                <img
                  src={`${ImageConfig.desktopHeader.headerMailSupport}`}
                  alt=""
                />
                {DHeaderconstant[localLang]?.Support_mail}
              </Link>
            </span>
          </div>
        </div>
      )}
      <div
        className={` title ${styles.nav} ${
          // PageData?.banners?.length > 0 ||
          PageData?.info?.pageType === "details" &&
          PageData?.info?.attributes?.contentType !== "network"
            ? ""
            : styles.nav_bg
        } ${window.location.pathname === "/buy/packages-list" ? styles.nav_bg : ""}`}
      >
        <span className={` ${styles.header_gradient} `} />
        <div className={` title ${styles.nav_left} `}>
          <Link
            href={router.asPath === "/" ? "" : "/"}
            onClick={(e) => {
              if (router.asPath === "/") {
                e.preventDefault();
              }
            }}
            aria-label="app logo"
          >
            {userDetails?.attributes?.isGoldPlan === "true" ? (
              <img
                className="app-logo-gold"
                src={ImageConfig?.logo}
                alt="logo"
              />
            ) : (
              <img className="app-logo" src={ImageConfig?.logo} alt="logo" />
            )}
          </Link>
          <HeaderMenu
            headerMenusMoreRef={headerMenusMoreRef}
            duplicatemenus={duplicatemenus}
            Menucount={Menucount}
            activetedmenu={activetedmenu}
            handleMenuClick={handleMenuClick}
            sendEvent={sendEvent}
          />
        </div>
        <div className={` title ${styles.nav_right} `}>
          {/* {showPaymentBtn && (
            <Link
              href="/buy/packages-list"
              className={`${styles.plans}`}
              onClick={() => sendEvent("View Plans", {})}
            >
              <span className={`${styles.plans_text} `}>{paymentBtnText}</span>
            </Link>
          )} */}
          <Link
            href="/search"
            className={` title ${styles.main_search} `}
            onClick={() =>
            {
              sendEvent("tab_viewed", { tab: "Search", panel: "Top", ctEventDataParam: { tab: 'Search', source: getItem('tab') || "NA"} })
              deleteItem('contentSectionName')
            }
            }
          >
            <div className={` title ${styles.search_icon} `}>
              <img
                src="https://d3pzsvccentnu6.cloudfront.net/images/bottom-menu-search-default.svg"
                // src={`${ImageConfig.desktopHeader.search_img}`}
                alt="search-icon"
              />
            </div>
            {/* {DHeaderconstant[localLang]?.Search && (
              <span className={` ${styles.search} `}>
                {DHeaderconstant[localLang]?.Search}
              </span>
            )} */}
          </Link>
          {appConfig?.header?.displaySettings && (
            <Link href="/settings" className={styles.settingsIconContainer}>
              <img
                src={ImageConfig.desktopHeader?.settingsIcon}
                alt="settings"
              />
            </Link>
          )}
          {!!appConfig?.header?.languages && (
            <div
              ref={dropdownSectionRef}
              className={`${styles.dropdown_section}`}
            >
              <div className={`${styles.dropdown}`}>
                <div className={`${styles.dropdown_heading}`}>
                  <span>
                    <span
                      className={`${styles.language}`}
                      // onClick={(e) => toggleLanguageModal(e)}
                    >
                      <div className={` title ${styles.languages_icon} `}>
                        <img
                          src={`${ImageConfig.desktopHeader.languageSelectionIcon}`}
                          alt=""
                        />
                      </div>
                    </span>
                    <div className={`${styles.dropdownbox}`}>
                      {allLang?.map((lang, index) => (
                        <React.Fragment key={lang.code}>
                          <span
                            className={`${styles.languages} ${lang.isSelected ? styles.selected : ""}`}
                            onClick={(e) => handleToggle(e, lang.code)}
                          >
                            {lang.title}
                            <input
                              type="checkbox"
                              className={`${styles.checkbox}`}
                              checked={lang.isSelected}
                              readOnly
                            />
                          </span>
                          {index !== allLang.length - 1 && <hr></hr>}
                        </React.Fragment>
                      ))}
                      <button onClick={applyPreference}>Apply</button>
                    </div>
                  </span>
                </div>
              </div>
            </div>
            //  <Link href="/languages/languages-list">
            //  <span
            //         className={`${styles.language}`}
            //         onClick={(e) => toggleLanguageModal(e)}
            //       >
            //         <div  className={` title ${styles.languages_icon} `}>
            //         <img
            //           src={`${ImageConfig.desktopHeader.languageSelectionIcon}`}
            //           alt=""
            //         />
            //         </div>
            //   </span>
            //   </Link>
          )}
          {/* {displaySubscribe && ( */}

          {/* // )} */}

          <div className={`${styles.signinbtn}`}>
            {!isloggedin && (
              <Link
                href="/signin"
                onClick={setNavigation}
                className={`${styles.signin}`}
              >
                {DHeaderconstant[localLang]?.SIGN_IN}
              </Link>
            )}
          </div>

          {/* {!isloggedin &&
            !SystemFeature?.aasthasubscriptions?.fields?.SignUpText && (
              <Link href="/signup" className={`primary ${styles.primary}`}>
                {DHeaderconstant[localLang]?.SIGN_UP}
              </Link>
            )} */}

          {!isloggedin &&
            SystemFeature?.aasthasubscriptions?.fields?.SignUpText && (
              <a
                style={{ cursor: "pointer" }}
                className={`primary ${styles.primary}`}
                onClick={handleFreeTrialClick}
              >
                {SystemFeature?.aasthasubscriptions?.fields?.SignUpText}
              </a>
            )}

          {isloggedin && (
            <div className={` ${styles.profile_menu_nav} `}>
              <span className={` ${styles.profile_name_block} `}>
                {!!SystemFeature &&
                !!SystemFeature.userprofiles &&
                SystemFeature.userprofiles.fields.is_userprofiles_supported ==
                  "true" &&
                userDetails ? (
                  userDetails.profileParentalDetails.map((ele, ind) => (
                    <React.Fragment key={ind}>
                      {ele.profileId == userDetails.profileId && (
                        <>
                          <span
                            className={` ${styles.profile_icon} ${styles.with_profiles} `}
                          >
                            <img
                              src={
                                ele.imageUrl
                                  ? getAbsolutePath(ele.imageUrl)
                                  : `${ImageConfig.desktopHeader.profileImage}`
                              }
                            />
                          </span>
                          <span className={` ${styles.profile_name}`}>
                            {ele.name}
                          </span>
                        </>
                      )}
                    </React.Fragment>
                  ))
                ) : (
                  <>
                    <span className={`${styles.profile_icon} `}>
                      {!!userDetails.name && userDetails?.name[0]}
                    </span>
                    <span className={` ${styles.profile_name}`}>
                      {userDetails?.name}
                    </span>
                  </>
                )}
              </span>

              <div
                className={` ${styles.profile_menu} ${
                  !!SystemFeature &&
                  !!SystemFeature.userprofiles &&
                  SystemFeature.userprofiles.fields.is_userprofiles_supported ==
                    "true"
                    ? styles.has__profiles
                    : ""
                } `}
              >
                <ul>
                  <li>
                    <Link
                      href="/settings"
                      onClick={() =>
                        sendEvent("tab_viewed", {
                          tab: "Settings",
                          panel: "Top",
                          ctEventDataParam: {
                            tab : "Settings",
                            source: getItem('tab') || "NA"
                          }
                        })
                      }
                    >
                      <img src="https://d3pzsvccentnu6.cloudfront.net/images/sidemenu_myaccount.svg" />
                      {DHeaderconstant[localLang].My_Account}
                    </Link>
                  </li>
                  {/* <li>
                    <Link href="/activate/device">
                      {DHeaderconstant[localLang].Connect_tv}
                    </Link>
                  </li> */}
                  {!!SystemConfig?.configs?.favouritesTargetPath && (
                    <li>
                      <Link
                        href={`/${SystemConfig.configs.favouritesTargetPath}`}
                        onClick={() =>
                          {
                            sendEvent("tab_viewed", {
                              tab: "Watchlist",
                              panel: "Top",
                              ctEventDataParam: {
                                tab: 'Watchlist',
                                source: getItem('tab') || "NA"
                              }
                            })
                            setItem("tab", "Watchlist")
                          }
                        }
                      >
                        <img src="https://d3pzsvccentnu6.cloudfront.net/images/watchlist-white.svg" />
                        {DHeaderconstant[localLang]?.Watchlist}
                      </Link>
                    </li>
                  )}
                  {/* <li>
                    <Link  href="/settings">
                    <img src="https://d3pzsvccentnu6.cloudfront.net/images/sidemenu_settings.svg" />
                      {DHeaderconstant[localLang].Settings}
                    </Link>
                  </li> */}
                  <li>
                    <Link
                      href="/active/devices"
                      onClick={() => {
                        sendEvent("activate_TV", {
                          Action: "Activate_tv",
                          Page: "Activate_device",
                        });
                        dispatch({
                          type: actions.navigateFrom,
                          payload: router.asPath,
                        });
                      }}
                    >
                      <img src="https://d3pzsvccentnu6.cloudfront.net/images/sidemenu_managedevices.svg" />
                      {DHeaderconstant[localLang].Manage_Devices}
                    </Link>
                  </li>
                  {SystemConfig?.configs?.myPurchasesTargetPathWeb && (
                    <li>
                      <Link
                        href={`/${SystemConfig.configs.myPurchasesTargetPathWeb}`}
                      >
                        {DHeaderconstant[localLang]?.My_Purchases}
                      </Link>
                    </li>
                  )}
                  {SystemConfig?.configs?.myPurchasesTargetPathWeb && (
                    <li>
                      <Link
                        href={`/${SystemConfig.configs.myPurchasesTargetPathWeb}`}
                      >
                        {DHeaderconstant[localLang]?.My_Purchases}
                      </Link>
                    </li>
                  )}
                  <li className={`${styles.devider}`} />
                  {appConfig?.header?.accountDropdown?.map((ele, index) => (
                    <li key={ele.targetPath}>
                      <Link
                        href={ele.targetPath}
                        onClick={() => sendEvent(ele.key, getPlansDetails())}
                      >
                        {DHeaderconstant[localLang]?.[ele.displayName]}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      href="https://help.chaupal.tv/portal/en/kb"
                      target="_blank"
                      // onClick={() =>
                      //   // sendEvent("help_support", getPlansDetails())
                      // }
                    >
                      <img src="https://d3pzsvccentnu6.cloudfront.net/images/sidemenu_contactus.svg" />
                      {DHeaderconstant[localLang]?.Contact_Us}
                    </Link>
                  </li>
                  {/* <li>
                    <Link
                      target="_blank"
                      href="https://about.chaupal.tv/terms-conditions/"
                      onClick={() =>
                        sendEvent("help_support", getPlansDetails())
                      }
                    >
                      <img src="https://d3pzsvccentnu6.cloudfront.net/images/sidemenu_myaccount.svg" />
                      {DHeaderconstant[localLang]?.Share_App}
                    </Link>
                  </li> */}
                  {/* <li>
                    <Link
                      href="/support/terms"
                      onClick={() => sendEvent("faq", getPlansDetails())}
                    >
                      {DHeaderconstant[localLang]?.FAQ}
                    </Link>
                  </li> */}
                  <li onClick={signoutHandler}>
                    <a>
                      {" "}
                      <img src="https://d3pzsvccentnu6.cloudfront.net/images/sidemenu_signout.svg" />
                      {DHeaderconstant[localLang]?.Sign_Out}{" "}
                    </a>
                  </li>
                </ul>
                {!!SystemFeature &&
                  !!SystemFeature.userprofiles &&
                  SystemFeature.userprofiles.fields.is_userprofiles_supported ==
                    "true" && (
                    <ul className={`${styles.users_section}`}>
                      {!!userDetails &&
                        !!userDetails.profileParentalDetails &&
                        userDetails.profileParentalDetails.map((obj, key) => (
                          <React.Fragment key={key}>
                            {obj.profileId != userDetails.profileId && (
                              <li onClick={() => profileSwitch(obj)}>
                                <img
                                  className={` ${styles.user_icon} `}
                                  src={
                                    obj.imageUrl
                                      ? getAbsolutePath(obj.imageUrl)
                                      : `${ImageConfig.desktopHeader.profileImage}`
                                  }
                                />
                                <span className={` ${styles.profile_name_el} `}>
                                  {obj.name}
                                </span>
                                {obj?.isProfileLockActive && (
                                  <img
                                    className={`${styles.profile_lock_icon}`}
                                    alt="lock"
                                    src={`${ImageConfig.desktopHeader.lockIcon}`}
                                  />
                                )}
                              </li>
                            )}
                          </React.Fragment>
                        ))}
                      {userDetails?.profileParentalDetails?.length > 1 && (
                        <li className={`${styles.devider}`} />
                      )}
                      <li>
                        <Link
                          href="/profiles/select-user-profile"
                          onClick={() => setItem("sourceFrom", "Manage")}
                        >
                          {DHeaderconstant[localLang].Exit_profile}
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/profiles/manage-user-profile"
                          // onClick={() => sendEvent("manage_profile", {})}
                          onClick={() => setItem("sourceFrom", "Manage")}
                        >
                          {DHeaderconstant[localLang].Manage_profiles}
                        </Link>
                      </li>
                    </ul>
                  )}
              </div>
            </div>
          )}
        </div>
      </div>
      {isLanguageModalOpen && (
        <LanguageModal
          open={isLanguageModalOpen}
          onClose={() => toggleLanguageModal()}
        />
      )}
      {isPartnerModalOpen && (
        <PartnerModel
          open={isPartnerModalOpen}
          onClose={() => togglePartnerModal()}
        />
      )}
      {popupData.isActive && popupData.type === "signout" && (
        <PopupModal popupData={popupData} />
      )}
      {!!popupData.isActive && popupData.type === "pinprofile" && (
        <PinProfile popupData={popupData} />
      )}
      {loder && <PageLoader />}
    </div>
  );
};

export default DHeader;

const HeaderMenu = ({
  duplicatemenus,
  Menucount,
  activetedmenu,
  headerMenusMoreRef,
  handleMenuClick,
  sendEvent,
}) => {
  const router = useRouter();
  const {
    state: { userDetails, localLang },
  } = useStore();

  const getActivatedMenuForMoreMenu = (arr) => {
    const res = arr.filter((ele) => {
      return ele.targetPath === activetedmenu[0];
    });
    return res.length > 0 ? true : false;
  };

  const Moremenus = [];

  if (appConfig?.header?.menuItemsType === "vesta") {
    return (
      <ul ref={headerMenusMoreRef} className={`${styles.menulist_items}`}>
        {duplicatemenus.map((obj, i) => {
          if (!!Menucount && i < Menucount - 1) {
            return (
              <li
                key={obj.code}
                className={`${obj.subMenus.length > 0 ? styles.more_menu : ""}`}
              >
                {obj.subMenus.length > 0 ? (
                  <div
                    className={`${styles.hasMoreDiv} ${getActivatedMenuForMoreMenu(obj.subMenus) ? `${styles.active}` : ""}`}
                  >
                    {obj.displayText}
                    {!!obj.subMenus && obj.subMenus.length > 0 && (
                      <ul className={`${styles.dropdown}`}>
                        {obj.subMenus.map((subMenu, j) => (
                          <li key={subMenu.code}>
                            <Link
                              target={
                                subMenu.params.targetType == "externalbrowser"
                                  ? "_blank"
                                  : "_self"
                              }
                              href={
                                subMenu.params.targetType == "externalbrowser"
                                  ? subMenu.params.url
                                  : `/${subMenu.targetPath}`
                              }
                            >
                              {subMenu.displayText}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : (
                  <Link
                    target={
                      obj.params.targetType == "externalbrowser"
                        ? "_blank"
                        : "_self"
                    }
                    href={
                      obj.params.targetType == "externalbrowser"
                        ? obj.params.url
                        : `/${obj.targetPath}`
                    }
                    className={`${
                      obj.targetPath == activetedmenu ||
                      (obj.targetPath == "/" && activetedmenu == "")
                        ? styles.active
                        : ""
                    }`}
                    // onClick={(e) => {
                    //   setItem("tab", obj?.displayText);
                    //   sendEvent("tab_viewed", {
                    //     tab: obj?.displayText,
                    //     panel: "Top",
                    //     // previousScreen: localStorage.getItem("Page_view")
                    //     //   ? JSON.parse(localStorage.getItem("Page_view"))
                    //     //       ?.CurrentScreen
                    //     //   : "Home",
                    //     // currentScreen:
                    //     //   obj?.targetPath == "/" ? "Home" : obj?.targetPath,
                    //   });
                    //   if (
                    //     router.asPath === obj.targetPath ||
                    //     router.asPath === "/" + obj.targetPath ||
                    //     obj.subMenus.length > 0
                    //   ) {
                    //     e.preventDefault();
                    //   }
                    // }}
                    onClick={(e) => handleMenuClick(obj, e)}
                  >
                    {obj.targetPath == activetedmenu && (
                      <h1> {obj.displayText}</h1>
                    )}
                    {obj.targetPath != activetedmenu && (
                      <> {obj.displayText} </>
                    )}
                  </Link>
                )}
                <div className={`${styles.tag_class}`}>
                  {!!userDetails &&
                    !!obj.params.login_and_pack_marker &&
                    !!obj.params.login_and_no_pack_marker && (
                      <span
                        className={`${styles.tag} ${!!userDetails.packages && userDetails.packages.length > 0 ? `${styles.bp}` : ""}`}
                      >
                        {!!userDetails.packages &&
                        userDetails.packages.length > 0
                          ? obj.params.login_and_pack_marker
                          : obj.params.login_and_no_pack_marker}
                      </span>
                    )}
                  {!userDetails && !!obj.params.non_login_marker && (
                    <span className={`${styles.tag}`}>
                      {obj.params.non_login_marker}
                    </span>
                  )}
                </div>
              </li>
            );
          } else {
            Moremenus.push(obj);
          }
        })}
        {/* more menus */}
        {Moremenus.length > 0 && (
          <li key="" className={`${styles.more_menu}`}>
            <div
              className={`${styles.hasMoreDiv} ${getActivatedMenuForMoreMenu(Moremenus) ? `${styles.active}` : ""}`}
            >
              {DHeaderconstant[localLang].More}
              <ul className={`${styles.dropdown}`}>
                {Moremenus.map((subObj, j) => (
                  <li key={subObj.code}>
                    <Link
                      target={
                        subObj.params.targetType == "externalbrowser"
                          ? "_blank"
                          : "_self"
                      }
                      href={
                        subObj.params.targetType == "externalbrowser"
                          ? subObj.params.url
                          : `/${subObj.targetPath}`
                      }
                    >
                      {subObj.displayText}
                      {!!subObj.subMenus && subObj.subMenus.length > 0 && (
                        <ul className={`${styles.dropdown}`}>
                          {subObj.subMenus.map((subMenu, j) => (
                            <li key={subMenu.code}>
                              <Link href={subMenu.targetPath}>
                                {subMenu.displayText}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        )}
      </ul>
    );
  }
  return (
    <ul className={`${styles.headerMenusMore}`} ref={headerMenusMoreRef}>
      {duplicatemenus.map((obj, i) => {
        if (!!Menucount && i < Menucount - 1) {
          return (
            <li
              key={obj.code}
              className={`${obj.subMenus.length > 0 ? styles.more_menu : ""}`}
            >
              {obj.subMenus.length > 0 ? (
                <div
                  className={`${styles.hasMoreDiv} ${getActivatedMenuForMoreMenu(obj.subMenus) ? `${styles.active}` : ""}`}
                >
                  {obj.displayText}
                  {!!obj.subMenus && obj.subMenus.length > 0 && (
                    <ul className={`${styles.dropdown}`}>
                      {obj.subMenus.map((subMenu, j) => (
                        <li key={subMenu.code}>
                          <Link
                            target={
                              subMenu.params.targetType == "externalbrowser"
                                ? "_blank"
                                : "_self"
                            }
                            href={
                              subMenu.params.targetType == "externalbrowser"
                                ? subMenu.params.url
                                : `/${subMenu.targetPath}`
                            }
                          >
                            {subMenu.displayText}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <Link
                  target={
                    obj.params.targetType == "externalbrowser"
                      ? "_blank"
                      : "_self"
                  }
                  href={
                    obj.params.targetType == "externalbrowser"
                      ? obj.params.url
                      : `/${obj.targetPath}`
                  }
                  className={`${
                    obj.targetPath == activetedmenu ||
                    (obj.targetPath == "/" && activetedmenu == "")
                      ? styles.active
                      : ""
                  }`}
                  onClick={(e) => {
                    if (
                      router.asPath === obj.targetPath ||
                      router.asPath === `/${obj.targetPath}` ||
                      obj.subMenus.length > 0
                    ) {
                      e.preventDefault();
                    }
                  }}
                >
                  {obj.targetPath == activetedmenu && (
                    <h1> {obj.displayText}</h1>
                  )}
                  {obj.targetPath != activetedmenu && <> {obj.displayText} </>}
                </Link>
              )}
              <div className={`${styles.tag_class}`}>
                {!!userDetails &&
                  !!obj.params.login_and_pack_marker &&
                  !!obj.params.login_and_no_pack_marker && (
                    <span
                      className={`${styles.tag} ${!!userDetails.packages && userDetails.packages.length > 0 ? `${styles.bp}` : ""}`}
                    >
                      {!!userDetails.packages && userDetails.packages.length > 0
                        ? obj.params.login_and_pack_marker
                        : obj.params.login_and_no_pack_marker}
                    </span>
                  )}
                {!userDetails && !!obj.params.non_login_marker && (
                  <span className={`${styles.tag}`}>
                    {obj.params.non_login_marker}
                  </span>
                )}
              </div>
            </li>
          );
        }
        Moremenus.push(obj);
      })}
      {/* more menus */}
      {Moremenus.length > 0 && (
        <li key="" className={`${styles.more_menu}`}>
          <div
            style={{ cursor: "pointer" }}
            className={`${styles.hasMoreDiv} ${getActivatedMenuForMoreMenu(Moremenus) ? `${styles.active}` : ""}`}
          >
            {DHeaderconstant[localLang]?.More}

            <ul className={`${styles.dropdown} ${styles.moreMenuList}`}>
              {Moremenus.map((subObj, j) => (
                <li
                  key={subObj.code}
                  className={
                    subObj?.subMenus?.length > 0 ? styles.arrowForItem : ""
                  }
                >
                  <Link
                    target={
                      subObj.params.targetType == "externalbrowser"
                        ? "_blank"
                        : "_self"
                    }
                    href={
                      subObj.params.targetType == "externalbrowser"
                        ? subObj.params.url
                        : `/${subObj.targetPath}`
                    }
                  >
                    {subObj.displayText}
                    {subObj?.subMenus?.length > 0 && (
                      <ul className={`${styles.subMenu}`}>
                        {subObj.subMenus.map((subMenu, j) => (
                          <li key={subMenu.code}>
                            <Link href={`/${subMenu.targetPath}`}>
                              {subMenu.displayText}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </li>
      )}
    </ul>
  );
};
