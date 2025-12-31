/* eslint-disable no-param-reassign */
import React, { useEffect, useState } from "react";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import styles from "@/components/header/sidemenu.module.scss";
import Link from "next/link";
import { useRouter } from "next/router";
import { actions, useStore } from "@/store/store";
import { appConfig } from "@/config/app.config";
import { getAbsolutePath, setUserDetails } from "@/services/user.service";
import {
  signoutTheApp,
  unAuthorisedHandler,
} from "@/services/data-manager.service";
import usePostApiMutate from "@/hooks/usePostApidata";
import {
  getNookie,
  setItem,
  setNookie,
} from "@/services/local-storage.service";
import useGetApiMutate from "@/hooks/useGetApidata";
import { MyAccountconstant } from "@/.i18n/locale";
import dynamic from "next/dynamic";
import { ImageConfig } from "@/config/ImageConfig";
import { sendEvent } from "@/services/analytics.service";
import { getPlansDetails } from "@/services/utility.service";
import PartnerModel from "../popups/partner-modal/partner.component";

const PopupModal = dynamic(() => import("../popups/generic/popup-modal"));
const PinProfile = dynamic(
  () =>
    import("../popups/profile/pin-profile-popup/pin-profile-popup.component")
);
const LanguageModal = dynamic(
  () => import("../popups/languages-modal/languages.component")
);

const Sidemenu = ({ setIsopen, isOpen }) => {
  const router = useRouter();
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);
  const [popupData, setPopUpData] = useState({});
  const {
    state: {
      SystemConfig,
      SystemFeature,
      userDetails,
      navigateFrom,
      localLang,
    },
    dispatch,
  } = useStore();
  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };
  const { mutate: mutatePostProfileSelection, data: apiResponseProfile } =
    usePostApiMutate();
  const { mutate: mutateGetUData, data: apiUResponse } = useGetApiMutate();

  const selectedProfile = userDetails?.profileParentalDetails?.filter((ele) => {
    return ele?.profileId == userDetails?.profileId;
  });

  useEffect(() => {
    if (apiResponseProfile) {
      if (apiResponseProfile?.data?.status === true) {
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
      } else if (apiResponseProfile?.data?.status === false) {
        if (apiResponseProfile?.data?.error?.code === 401) {
          dispatch({
            type: actions.NotificationBar,
            payload: { message: "Session expired!" },
          });
          unAuthorisedHandler();
        }
      }
    }
  }, [apiResponseProfile]);

  useEffect(() => {
    if (apiUResponse) {
      if (apiUResponse.data?.status === true) {
        setUserDetails(apiUResponse.data.response);
        dispatch({
          type: actions.userDetails,
          payload: apiUResponse.data.response,
        });
        dispatch({ type: actions.PageRefresh, payload: true });
        if (navigateFrom) {
          dispatch({ type: actions.navigateFrom, payload: router.asPath });
          router.push(navigateFrom);
        } else {
          router.push("/");
        }
      } else if (apiUResponse?.data?.status === false) {
        if (apiUResponse?.data?.error?.code === 401) {
          dispatch({
            type: actions.NotificationBar,
            payload: { message: "Session expired!" },
          });
          unAuthorisedHandler();
        }
      }
    }
  }, [apiUResponse]);

  const navigateTo = (state) => {
    // eslint-disable-next-line default-case
    switch (state) {
      case "signin": {
        router.push("/signin");
        sendEvent("signin", {});
        break;
      }
      case "fav":
        // sendEvent("my_favorites", {});
        setItem("tab", "Watchlist")
        router.push(`/${SystemConfig.configs.favouritesTargetPath}`);
        dispatch({ type: actions.navigateFrom, payload: router.asPath });
        break;
      case "signup":
        router.push("/signup");
        break;
      case "favourites": {
        router.push(`/${SystemConfig.favouritesTargetPath}`);
        sendEvent("tab_viewed", {
          tab: "Watchlist",
          panel: "Left",
        });
        break;
      }
      case "settings": {
        // router.push("/settings");
        router.replace("/settings?t=" + Date.now(), "/settings");
        // sendEvent("tab_viewed", {tab: 'Settings',panel: "Left"})
        // dispatch({ type: actions.navigateFrom, payload: router.asPath });
        break;
      }
      case "bookDTH":
        router.push("/bookDTH");
        break;
      case "support":
        router.push("/support");
        sendEvent("help_support", getPlansDetails());
        break;
      case "purchased-movies":
        router.push(`/${SystemConfig?.myPurchasesTargetPathWeb}`);
        break;
      case "purchased-movies-config":
        router.push(`/${SystemConfig.configs.myPurchasesTargetPathWeb}`);
        break;
      case "language":
        toggleLanguageModal(true);
        break;
      case "filter":
        togglePartnerModal(true);
        break;
      case "help":
        // sendEvent("help_support", getPlansDetails());
        router.push("/support/help");
        break;
      case "help-center":
        router.push("/support/help-center");
        break;
      case "terms":
        // router.push("/support/terms");
        router.push("https://about.chaupal.tv/terms-conditions/");
        break;
      case "privacy-policy":
        // router.push("/support/privacy-policy");
        router.push("https://about.chaupal.tv/privacy-policy/");
        break;
      case "cookie-policy":
        // router.push("/support/cookie-policy");
        router.push("https://about.chaupal.tv/cookie/");
        break;
      case "contact-us":
        router.push("/support/contact-us");
        break;
      case "aboutus":
        // router.push("/support/about-us");
        router.push("https://about.chaupal.tv/");
        break;
      case "redeem-voucher":
        router.push("/redeem-voucher");
      case "redeem":
        router.push("/redeem");
        break;
      case "refund-policy":
        router.push("/support/refund-policy");
        break;
      case "faq":
        // router.push("/support/faq");
        router.push("https://about.chaupal.tv/faq/");
        break;
      case "grievance":
        router.push("/support/grievance");
        break;
      case "compliance":
        router.push("/support/compliance");
        break;
      case "packages":
        router.push("buy/packages-list");
        break;
      case "activateTV": {
        dispatch({ type: actions.navigateFrom, payload: router.asPath });
        sendEvent("activate_TV_initiated", getPlansDetails());
        router.push("/activate/device?nf=settings");
        break;
      }
      case "activate": {
        sendEvent("activate_TV", {
          Action: "Activate_tv",
          Page: "Activate_device",
        });
        router.push("/activate/device");
        break;
      }
      case "manage_devices": {
        router.push("/active/devices");
        dispatch({ type: actions.navigateFrom, payload: router.asPath });
      }
    }
  };

  const toggleLanguageModal = () => {
    setIsLanguageModalOpen(!isLanguageModalOpen);
  };

  const togglePartnerModal = () => {
    setIsPartnerModalOpen(!isPartnerModalOpen);
    sendEvent("filter_channel_partner", {});
  };

  const signoutHandler = () => {
    sendEvent("Signout", { action: "signout_popup" });
    const pop = {
      type: "signout",
      isActive: true,
      title1:
        MyAccountconstant[localLang]?.Want_To_Signout ||
        "Are You sure, you want to sign out from this device?",
      yesButton1: MyAccountconstant[localLang]?.Cancel || "Cancel",
      yesButtonType: "primary",
      yesButtonTarget1: handleClose,
      noButton1: MyAccountconstant[localLang]?.Sign_Out || "Sign Out",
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
    handleClose();
    signoutTheApp();
  };

  const onBack = (event) => {
    event.stopPropagation();
    if (navigateFrom) {
      dispatch({ type: actions.navigateFrom, payload: null });
      router.push(navigateFrom);
    } else {
      router.push("/");
    }
  };

  const proceedWithProfile = (postData) => {
    const url = `${process.env.initJson.api}/service/api/auth/activate/user/profile`;
    mutatePostProfileSelection({ url, apiData: postData });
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

  const scprops = {
    border: "none",
    backgroundColor: "#222",
    boxShadow: "none",
  };
  const toggleOpen = () => {
    setIsopen(!isOpen); // Properly toggling the state
  };

  const otherPaymentGateways = ["googleinapp", "appleinapp"];
  const handleChangePlan = (e, plan) => {
   setItem("fromHamburgermenu","true");
    if (plan?.gateway && otherPaymentGateways?.includes(plan?.gateway)) {
      let message = "";
      const paymentUpgradeCancelMessage = SystemConfig?.configs
        ?.paymentUpgradeCancelMessage
        ? JSON.parse(SystemConfig?.configs?.paymentUpgradeCancelMessage)
        : [];
      if (
        plan?.gateway === "googleinapp" &&
        paymentUpgradeCancelMessage?.androidUpgradeMessage
      ) {
        message = paymentUpgradeCancelMessage?.androidUpgradeMessage;
      } else if (
        plan?.gateway === "appleinapp" &&
        paymentUpgradeCancelMessage?.appleUpgradeMessage
      ) {
        message = paymentUpgradeCancelMessage?.appleUpgradeMessage;
      }
      if (message) {
        e.preventDefault();
        const pop = {
          isActive: true,
          type: "changePlan",
          title1: message,
          yesButton1: "Close",
          yesButtonType: "primary",
          yesButtonTarget1: handleClose,
          close: true,
          closeTarget: handleClose,
        };
        setPopUpData(pop);
      }
    }
  };
  return (
    <>
      <div className={`${styles.my_account}`}>
        <div className={`${styles.mega_menu}`}>
          <div className={`${styles.mega_menu_parent}`}>
            <div className={`${styles.mega_menu_inner}`}>
              {/* <div className={`${styles.mega_menu_header}`}>
                <span className={`${styles.menu_header}`}>
                  <span
                    className={styles.close}
                    onClick={() => setIsopen(!isOpen)}
                  ></span>
                  <Link href="/" aria-label="app logo">
                    {userDetails?.attributes?.isGoldPlan === "true" ? (
                      <img
                        className="app-logo-gold"
                        src={ImageConfig?.mobilelogo}
                        alt="logo"
                      />
                    ) : (
                      <img
                        className="app-logo"
                        src={ImageConfig?.mobilelogo}
                        alt="logo"
                      />
                    )}
                  </Link>
                </span>
              </div> */}

              {!userDetails && (
                <div className={styles.signin_details}>
                  <span className={`${styles.profile_icon}`}>
                    <img
                      src="https://d3pzsvccentnu6.cloudfront.net/images/sidemenu_myaccount.svg"
                      alt="myaccount"
                    />
                  </span>
                  <h1>
                    <Link href="/signin">
                      {MyAccountconstant[localLang].Sign_in_Sign_Up}/Sign Up
                    </Link>
                  </h1>
                </div>
              )}
              {!!userDetails && (
                // eslint-disable-next-line react/jsx-no-useless-fragment
                <>
                  {!!SystemFeature &&
                  !!SystemFeature.userprofiles &&
                  SystemFeature.userprofiles.fields.is_userprofiles_supported ==
                    "true" ? (
                    <div className={`${styles.mega_menu_headerAcc}`}>
                      <div className={`${styles.profile_info}`}>
                        <div className={`${styles.img_nd_info}`}>
                          <img
                            className={`${styles.profile_img}`}
                            src={
                              selectedProfile[0]?.imageUrl
                                ? getAbsolutePath(selectedProfile[0]?.imageUrl)
                                : `${ImageConfig.myAccount.defaultProfilePic}`
                            }
                            alt={selectedProfile[0]?.name}
                            onError={({ currentTarget }) => {
                              currentTarget.onerror = null; // prevents looping
                              currentTarget.src = `${ImageConfig.myAccount.helpBackArrow}`;
                            }}
                          />
                          <div className={`${styles.name_nd_number}`}>
                            <p>{selectedProfile[0]?.name}</p>
                            <span>{userDetails?.phoneNumber}</span>
                          </div>
                        </div>
                        <Link
                          className={`${styles.switch}`}
                          href="/profiles/select-user-profile"
                        >
                          {MyAccountconstant[localLang].Switch_Profile}
                        </Link>
                      </div>
                      <span className={`${styles.divider}`}>
                        <img
                          src={`${ImageConfig.sidemenu.menu_divider}`}
                          alt="divider"
                        />
                      </span>
                      {userDetails?.packages?.[0] ? (
                        <Link
                          href="/buy/packages-list"
                          onClick={(e) =>
                            handleChangePlan(e, userDetails?.packages?.[0])
                          }
                        >
                          <div className={`${styles.current_plan}`}>
                            <div className={`${styles.plan}`}>
                              <img
                                src={`${ImageConfig.sidemenu.star_active}`}
                                alt="active star"
                              />
                              <div className={`${styles.plan_details}`}>
                                <p>{userDetails?.packages[0]?.name}</p>
                                <span>
                                  {MyAccountconstant[localLang].Expires_on}{" "}
                                  {formatDate(
                                    userDetails.packages[0].expiryDate
                                  )}
                                </span>
                              </div>
                            </div>
                            <Link
                              href="/buy/packages-list"
                              onClick={(e) =>
                                handleChangePlan(e, userDetails?.packages?.[0])
                              }
                            >
                              <button>
                                {MyAccountconstant[localLang].Change_Plan}
                              </button>
                            </Link>
                          </div>
                        </Link>
                      ) : (

                        <Link href="/buy/packages-list" 
                        onClick={(e) =>
                                handleChangePlan(e, userDetails?.packages?.[0])
                              }
                        >
                          <div className={`${styles.current_plan}`}>
                            <div className={`${styles.plan}`}>
                              <img
                                src={`${ImageConfig.sidemenu.star_active}`}
                                alt="active star"
                              />
                              <div className={`${styles.plan_details}`}>
                                <p>
                                  {MyAccountconstant[localLang].No_Active_Plans}
                                </p>
                              </div>
                            </div>
                            <Link href="/buy/packages-list">
                              <button>
                                {MyAccountconstant[localLang].Subscribe}
                              </button>
                            </Link>
                          </div>
                        </Link>
                      )}
                    </div>
                  ) : (
                    <div
                      className={`${styles.mega_menu_headerAcc} ${styles.normalMobile_header}`}
                    >
                      <div className={`${styles.profileNameTop}`}>
                        <div
                          className={`${styles.accountMobile_Info} ${styles.accountMobile_Info_noPfl}`}
                        >
                          <div className={`${styles.profile_info}`}>
                            <span
                              onClick={onBack}
                              className={`${styles.back_btn}`}
                            >
                              <img
                                src={`${ImageConfig.myAccount.helpBackArrow}`}
                                alt="back"
                              />
                            </span>
                            {!!SystemFeature &&
                            !!SystemFeature.userprofiles &&
                            SystemFeature.userprofiles.fields
                              .is_userprofiles_supported == "true" &&
                            userDetails ? (
                              <img
                                className={`${styles.profile_img}  ${!selectedProfile[0]?.imageUrl && styles.OrkprofileFile}`}
                                src={
                                  selectedProfile[0]?.imageUrl
                                    ? getAbsolutePath(
                                        selectedProfile[0]?.imageUrl
                                      )
                                    : `${ImageConfig.myAccount.userProfilePic}`
                                }
                                alt={selectedProfile[0]?.name}
                                onError={({ currentTarget }) => {
                                  currentTarget.onerror = null; // prevents looping
                                  currentTarget.src = `${ImageConfig.myAccount.userProfilePic}`;
                                }}
                              />
                            ) : (
                              <span className={`${styles.profile_img} `}>
                                {!!userDetails.name && userDetails?.name[0]}
                              </span>
                            )}
                            <span>{userDetails?.name}</span>
                          </div>
                          {/* <Link href="/search" aria-label="search icon">
                            <img
                              className={`${styles.searchIcon}`}
                              src={`${ImageConfig.myAccount.searchIcon}`}
                              alt="search"
                            />
                          </Link> */}
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
              <div className={`${styles.mobile_oth_menu}`}>
                <ul className={`${userDetails ? "" : `${styles.ulPadTop}`}`}>
                  {appConfig?.myAccountMenus?.map((menuItem) => {
                    // If menu is only for logged in users and user details are not present, returning null
                    if (menuItem.postLoginMenu && !userDetails) {
                      return null;
                    }
                    // Menu visibility is based on system config and any value
                    if (
                      menuItem.systemConfigKey &&
                      !menuItem?.systemConfigValue &&
                      !SystemConfig?.configs?.[menuItem?.systemConfigKey]
                    ) {
                      return null;
                    }
                    // Menu visibility is based on system config with particular value
                    if (
                      menuItem.systemConfigKey &&
                      menuItem?.systemConfigValue &&
                      SystemConfig?.configs?.[menuItem?.systemConfigKey] !=
                        menuItem.systemConfigValue
                    ) {
                      return null;
                    }
                    let { displayName } = menuItem;
                    if (
                      menuItem.displayName == "SUBSCRIBE" &&
                      userDetails?.packages?.some(
                        (data) => data.expiryDate > Date.now()
                      )
                    ) {
                      displayName = menuItem.ifSubscribed;
                    }

                    let eventName =
                      MyAccountconstant?.[localLang]?.[displayName];
                    if (displayName == "Account_Settings") {
                      eventName = "Settings";
                    }
                    return (
                      <li
                        className={`${styles.accordian}`}
                        onClick={() => {
                          sendEvent("tab_viewed", {
                            tab: eventName,
                            panel: "Left",
                          });
                          navigateTo(menuItem.targetPath);
                          setIsopen(!isOpen);
                        }}
                        key={menuItem.targetPath}
                      >
                        <img src={menuItem.img} />
                        {MyAccountconstant?.[localLang]?.[displayName]}
                      </li>
                    );
                  })}

                  {/* {!!userDetails && (
                   <li className={styles.accordian} onClick={signoutHandler}>
                    <img src="https://d3pzsvccentnu6.cloudfront.net/images/sidemenu_signout.svg" alt="signout"/>
                  <button
                    type="button"
                    className={`${styles.sign_out}`}
                  >
                    {MyAccountconstant[localLang].Sign_Out}
                  </button>
                  </li>
                )} */}
                </ul>

                {!!userDetails && (
                  <div
                    onClick={signoutHandler}
                    className={`${styles.sign_outBtn}`}
                  >
                    {/* <img src="https://d3pzsvccentnu6.cloudfront.net/images/sidemenu_signout.svg" alt="signout"/> */}
                    <button type="button" className={`${styles.sign_out}`}>
                      {MyAccountconstant[localLang].Sign_Out}
                    </button>
                  </div>
                )}

                <p className={`${styles.version}`}>Version {process?.env?.VERSION} </p>
              </div>
              {/* {!userDetails && (
                <div className={styles.bottom_data}>
                  <h1 className={styles.signin}>
                    <Link href="/signin">
                      {MyAccountconstant[localLang].Sign_in_Sign_Up}
                    </Link>
                  </h1>

                  <Link href="/buy/packages-list" className={`${styles.plans}`}>
                    <span className={`${styles.plans_text} `}>Subscribe</span>
                  </Link>
                </div>
              )} */}
            </div>
          </div>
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
      {popupData.isActive && popupData.type === "changePlan" && (
        <PopupModal popupData={popupData}></PopupModal>
      )}
    </>
  );
};

export default Sidemenu;
