import { useState, useEffect, useRef } from "react";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import styles from "@/components/settings/settings.module.scss";
import Link from "next/link";
import { actions, useStore } from "@/store/store";
import {
  signoutTheApp,
  unAuthorisedHandler,
} from "@/services/data-manager.service";
import { getItem, setItem } from "@/services/local-storage.service";
import { useRouter } from "next/router";
import { appConfig } from "@/config/app.config";
import useGetApiMutate from "@/hooks/useGetApidata";
import { setUserDetails } from "@/services/user.service";
import { Dialog, Switch } from "@mui/material";
import VideoQuality from "./video-quality.component";
import PageLoader from "../loader/page-loder.component";
import { Forgotpassword, Settingsconstant } from "@/.i18n/locale";
import dynamic from "next/dynamic";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { ImageConfig } from "@/config/ImageConfig";
import { sendEvent } from "@/services/analytics.service";
import { getPlansDetails } from "@/services/utility.service";
import ProfileOtp from "../popups/profile/profile-otp/profile-otp-popup.component";

const CPActivationList = dynamic(
  () => import("@/components/settings/cpactivation/cp-activation.component")
);
const ProfilePassword = dynamic(
  () =>
    import(
      "../popups/profile/profile-password/profile-password-popup.component"
    )
);
const PopupModal = dynamic(() => import("../popups/generic/popup-modal"));
const PopupModalDelete = dynamic(
  () => import("../popups/account/delete-popup")
);
const UpdateEmailComponent = dynamic(
  () => import("../update-email/update-email.component")
);
const UpdateMobileComponent = dynamic(
  () => import("../update-mobile/update-mobile.component")
);
const ProfileSettings = dynamic(() => import("./profile-settings.component"));
const DevicesList = dynamic(() => import("./device-list.component"));
const ParentalSettings = dynamic(() => import("./parental-settings.component"));
const SubscitpionList = dynamic(() => import("./subscriptions.component"));
const OtpVerify = dynamic(() => import("../otpVerify/otpVerify.component"));

export default function SettingsPage() {
  const {
    state: {
      SystemFeature,
      SystemConfig,
      userDetails,
      navigateFrom,
      localLang,
    },
    dispatch,
  } = useStore();
  const [isUpdateEmailOpen, setIsUpdateEmailOpen] = useState(false);
  const [isUpdateMobileOpen, setIsUpdateMobileOpen] = useState(false);
  const {
    mutate: mutateGetUserData,
    data: apiResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetApiMutate();
  const [vdquality, setVideoQuality] = useState("Auto");
  const [open, setOpen] = useState(false);
  const [popupData, setPopUpData] = useState({});
  const [otpComponent, setOtpComponent] = useState(false);
  const [passwordComponent, setPasswordComponent] = useState(false);
  const [confirmPopup, setConfirmPopup] = useState(false);
  const [otpData, setOtpData] = useState();
  const [activepackages, setActivePackagesData] = useState("");
  const router = useRouter();
  const refetchUser = useRef(false);
  const [otpNum, setotpNum] = useState();
  const [deviceId, setDeviceId] = useState();
  const [isUtUser, setUtUser] = useState();
  const [loder, setLoder] = useState(false);
  const [qualitySettings, setQualitySettings] = useState();
  const [isGlobalCCEnabled, setGlobalCCEnabled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const fetechuserDetails = () => {
    let url = process.env.initJson["api"] + "/service/api/auth/user/info";
    mutateGetUserData(url);
  };

  useEffect(() => {
    setUtUser(getItem("isUtuser"));
    setDeviceId(getItem("clientId"));
    setGlobalCCEnabled(getItem("closedCaption"));
  }, []);

  useEffect(() => {
    if (!!apiResponse) {
      if (apiResponse?.data?.status === true) {
        setUserDetails(apiResponse.data.response);
        dispatch({
          type: actions.userDetails,
          payload: apiResponse.data.response,
        });
      } else if (
        apiResponse?.data?.status === false &&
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
  }, [apiResponse]);

  useEffect(() => {
    if (!!SystemConfig && SystemConfig?.configs?.videoQualitySettings) {
      let bitrate = !!getItem("selectedBitRate")
        ? getItem("selectedBitRate")
        : "Auto";
      const videoQ = JSON.parse(SystemConfig?.configs?.videoQualitySettings);
      setQualitySettings(videoQ);
      setVideoQuality(bitrate);
    }
  }, [SystemConfig]);

  useEffect(() => {
    if (!!userDetails) {
      if (refetchUser.current == false) {
        dispatch({ type: actions.PageData, payload: null });
        refetchUser.current = true;
        fetechuserDetails();
      }
      setIsLoggedIn(true);
    } else {
      const isLoggedInLocal = getItem("isloggedin");
      if (isLoggedInLocal) {
        setIsLoggedIn(true);
      }
    }
  }, [userDetails]);

  const handleChangequality = (event) => {
    setItem("selectedBitRate", event.target.value);
    setVideoQuality(event.target.value);
  };

  const handleCloseVideoQuality = () => {
    setOpen(false);
  };

  const handleOpen = () => {
    setOpen(true);
  };
  const toggleUpdateEmail = () => {
    setIsUpdateEmailOpen(!isUpdateEmailOpen);
  };
  const toggleUpdateMobile = () => {
    setIsUpdateMobileOpen(!isUpdateMobileOpen);
  };

  const signoutHandler = () => {
    sendEvent("Signout", {action: "signout_popup"})
    sendEvent("Logout",{ctEventDataParam : {Platform:"Web"}})
    let pop = {
      type: "signout",
      isActive: true,
      title1:
        Settingsconstant[localLang]?.Want_To_Signout ||
        "Are You sure, you want to sign out from this device?",
      yesButton1: Settingsconstant[localLang]?.Cancel || "Cancel",
      yesButtonType: "primary",
      yesButtonTarget1: handleClose,
      noButton1: Settingsconstant[localLang]?.Sign_Out || "Sign Out",
      noButtontarget1: proccedLogout,
      noButtonType: "secondary",
      close: true,
      closeTarget: handleClose,
    };
    setPopUpData(pop);
  };

  // const closeTarget = () => {
  //   setPopUpData({});
  // };
  const deleteAccountHandler = () => {
    // setPopUpData({
    //   type: "pinotp",
    //   subtype: "view",
    //   isActive: true,
    //   hasSetPassword: userDetails.hasPassword,
    //   userProfile: userProfile,
    //   closeTarget: closeTarget,
    // });
    let pop = {
      type: "deleteAccount",
      isActive: true,
      title1: `${Settingsconstant[localLang].Title}`,
      description_title: `${Settingsconstant[localLang].Description_title}`,
      description_points: [
        `${Settingsconstant[localLang].Description_point1}`,
        `${Settingsconstant[localLang].Description_point2}`,
        `${Settingsconstant[localLang].Description_point3}`,
        `${Settingsconstant[localLang].Description_point4}`,
        `${Settingsconstant[localLang].Description_point5}`,
      ],
      yesButton1: `${Settingsconstant[localLang].Cancel}`,
      yesButtonType: "primary",
      yesButtonTarget1: handleClose,
      noButton1: `${Settingsconstant[localLang].Delete}`,
      noButtontarget1: proccedDeletion,
      noButtonType: "secondary",
      hasSetPassword: userDetails.hasPassword,
      close: true,
      closeTarget: handleClose,
    };
    setPopUpData(pop);
    setConfirmPopup(true);
    const delete_dataanalytics = {
      "CT App version": process.env.version || "1.0.0",
    };
    sendEvent("Account_Delete", delete_dataanalytics);
  };

  const handleClose = () => {
    setPopUpData({});
  };

  const proccedLogout = () => {
    sendEvent("signout", {});
    setLoder(true);
    handleClose();
    signoutTheApp();
  };

  const proccedDeletion = () => {
    // deleteAccount();
    setConfirmPopup(false);

    if(!userDetails?.isEmailVerified){
      let fd = {
        type: "pinotp",
        subtype: "DeleteAccount",
        isActive: true,
        userProfile: userDetails,
        closeTarget: handleClose,
        hasSetPassword: userDetails.hasPassword,
      };
      setPopUpData(fd);
    }else{
      let fd = {
        type: "deleteAccountPassword",
        subtype: "DeleteAccount",
        isActive: true,
        userProfile: userDetails,
        closeTarget: handleClose,
        hasSetPassword: userDetails.hasPassword,
      };
      setPopUpData(fd);
      setPasswordComponent(true);
    }

    // if (appConfig.deleteAccountType.otp === true) {
    //   setOtpComponent(true);
    // } else {
    //   setPasswordComponent(true);
    // }
  };

  const onBack = () => {
    if (isUtUser) {
      window.location.href = SystemConfig.configs.siteURL;
    } else {
      if (!!navigateFrom) {
        dispatch({ type: actions.navigateFrom, payload: null });
        router.push(navigateFrom);
      } else {
        router.push("/");
      }
    }
  };

  const scprops = {
    border: "none",
    backgroundColor: "#222",
    boxShadow: "none",
  };

  const showSubscriptionBtn = (data) => {
    setActivePackagesData(data);
  };

  const explorePlans = (e) => {
    e?.stopPropagation();
    dispatch({ type: actions.navigateFrom, payload: router.asPath });
    const deviceId = getItem("clientId") ? Number(getItem("clientId")) : 0; // Get ClientId
    if(isUtUser && [6, 7].includes(deviceId)){ // IOS will Handle routing to plans
      window.location.href = SystemConfig?.configs?.siteURL + "settings?url=buy";
      // router.push("/buy/packages-list");
    }else{
      router.push("/buy/packages-list");
    }
  };

  const upgradePlan = (e, activePlans) => {
    let plan = {};
    if(activePlans?.length > 0){
      const plans = activePlans.filter(item => !item?.isTvod);
      plan = plans?.[0] || {};
    }
    e?.stopPropagation();
    const clientId = getItem("clientId") ? Number(getItem("clientId")) : 0; // Get ClientId 
    const androidClientIds = [11];
    const iosClientIds = [6,7];
    let notAllowedGateways = [];
    const paymentUpgradeCancelMessage = SystemConfig?.configs?.paymentUpgradeCancelMessage ? JSON.parse(SystemConfig?.configs?.paymentUpgradeCancelMessage) : [];

    if(isUtUser){
      if(clientId && androidClientIds.includes(clientId)){
        notAllowedGateways = ["appleinapp", "razorpay", "stripe", "rokuinapp"]; // Android Not Allowed Gateways
      }else if(clientId && iosClientIds.includes(clientId)){
        notAllowedGateways = ["googleinapp", "razorpay", "stripe", "rokuinapp"]; // iOS Not Allowed Gateways
      }
    }else{
      notAllowedGateways = ["googleinapp", "appleinapp", "rokuinapp"]; // Web Not Allowed Gateways
    }

    let message = "";
    if(plan?.gateway && notAllowedGateways?.includes(plan?.gateway))
    { 
      if(plan?.gateway === "googleinapp" && paymentUpgradeCancelMessage?.androidUpgradeMessage){
        message = paymentUpgradeCancelMessage?.androidUpgradeMessage;
      }else if(plan?.gateway === "appleinapp" && paymentUpgradeCancelMessage?.appleUpgradeMessage){
        message = paymentUpgradeCancelMessage?.appleUpgradeMessage;
      }else if((plan?.gateway === "razorpay" || plan?.gateway === "stripe") && paymentUpgradeCancelMessage?.webUpgradeMessage){
        message = paymentUpgradeCancelMessage?.webUpgradeMessage;
      }else if(plan?.gateway === "rokuinapp" && paymentUpgradeCancelMessage?.rokuUpgradeMessage){
        message = paymentUpgradeCancelMessage?.rokuUpgradeMessage;
      }
    }
    if(message){
      const pop = {
        isActive: true,
        type: "upgradePlan",
        title1: message,
        yesButton1: "OK",
        yesButtonType: "primary",
        yesButtonTarget1: handleClose,
        close: true,
        closeTarget: handleClose,
      };
      setPopUpData(pop);
      return true;
    }
    
    dispatch({ type: actions.navigateFrom, payload: router.asPath });
    if(isUtUser && [6, 7].includes(clientId)){ // IOS will Handle routing to plans
      window.location.href = SystemConfig?.configs?.siteURL + "settings?url=buy";
      // router.push("/buy/packages-list");
    }else{
      router.push("/buy/packages-list");
    }
  };

  const callbacksuccess = (data) => {
    setOtpData();
    setotpNum(data);
    router.push("/");
  };
  const deleteAccount = () => {
    // if (appConfig.deleteAccountType.otp === true) {
    //   let fd = {
    //     from: "delete_account",
    //     context: "delete_account",
    //     data: {
    //       title1: `${Forgotpassword[localLang].Otp_sent_to_your_mobile} ******${userDetails.phoneNumber.slice(userDetails.phoneNumber.length - 4)}`,
    //       mobile: `${userDetails.phoneNumber}`,
    //     },
    //   };
    //   setOtpData(fd);
    // } else {
    let fd = {
      type: "deleteAccountPassword",
      subtype: "DeleteAccount",
      isActive: true,
      userProfile: userDetails,
      closeTarget: handleClose,
      hasSetPassword: userDetails.hasPassword,
    };
    setPopUpData(fd);
    // }
  };

  const handleClosedCaption = (event) => {
    setItem("closedCaption", event.target.checked);
    setGlobalCCEnabled(event.target.checked);
  };
  const loginWith = getItem("loginType");
  return (
    <div className={`${styles.settings}`}>
      <div className={`${styles.container}`}>
        <span className={` ${styles.mobileBack}`} onClick={onBack}>
          <img
            alt="back"
            className={` ${styles.back}`}
            src={`${ImageConfig.settings.back}`}
          />
          {Settingsconstant[localLang].Account_Settings}
        </span>

        <div className={`settings_inner ${styles.settings_inner}`}>
          {isLoggedIn && (
            <Accordion  defaultExpanded
              sx={{ ...scprops, borderRadius: 14, boxShadow: "0px 3px 6px #00000029",overflow: "hidden", backgroundColor: "transparent !important" }}
            >
              <AccordionSummary
                className={`${styles.account_info}`}
                expandIcon={<ExpandMoreIcon className={`${styles.arrow}`} />}
                aria-controls="panel1a-content"
                id="panel1a-header"
              >
                <div className={`${styles.info_heading}`}>
                  {Settingsconstant[localLang].User_Login_Info}
                </div>
              </AccordionSummary>
              <AccordionDetails className={`${styles.user_details}`}>
                {!!appConfig.settings.personal && (
                  <div className={`${styles.user_values}`}>
                    <div className={`${styles.details_heading}`}>
                      {Settingsconstant[localLang].Personal_Details}
                      <div className={`${styles.sub_hd}`}>
                        {  Settingsconstant[localLang] .Change_your_Name_Age_and_Gender  }
                      </div>
                    </div>
                    <Link
                      href={"/settings/edit-profile"}
                      className={` title ${styles.link} `}
                      // onClick={() =>
                      //   sendEvent("personal_details_edit", getPlansDetails())
                      // }
                    >
                      {" "}
                      {/* {Settingsconstant[localLang].Edit} */}
                      <img src={`${ImageConfig.settings.edit_icon}`}/>
                    </Link>
                  </div>
                )}
                {!!appConfig.settings?.email && userDetails?.email != "" && (
                  <div className={`${styles.user_values}`}>
                    <div className={`${styles.left}`}>
                       <img src={`${ImageConfig.settings.email_icon}`}/>
                      <div className={`${styles.details_hd}`}>
                        {Settingsconstant[localLang]?.Email + " :"}
                      </div>
                      <div className={`${styles.text}`}>
                        {userDetails?.email}
                      </div>
                    </div>
                    {SystemFeature?.globalsettings?.fields
                      ?.changeEmailSupport === "true" && (
                      // userDetails?.loginMode != (5 || "5") &&
                      <div
                        className={` title ${styles.link} `}
                        onClick={toggleUpdateEmail}
                      >
                        {/* {Settingsconstant[localLang].Change} */}
                         <img src={`${ImageConfig.settings.edit_icon}`}/>
                      </div>
                    )}
                  </div>
                )}
                {!!appConfig.settings.mobile &&
                  userDetails?.phoneNumber != "" && (
                    <div className={`${styles.user_values}`}>
                      <div className={`${styles.left}`}>
                         <img src={`${ImageConfig.settings.phone_icon}`}/>
                        <div className={`${styles.details_hd}`}>
                          {Settingsconstant[localLang]?.Mobile_Number + " :"}
                        </div>
                        <div className={`${styles.text}`}>
                          {userDetails?.phoneNumber}
                        </div>
                      </div>
                      {SystemFeature?.globalsettings?.fields
                        ?.changeMobileSupport === "true" && (
                        // userDetails?.loginMode != (5 || "5") &&
                        <div
                          className={` title ${styles.link} `}
                          onClick={toggleUpdateMobile}
                        >
                          {/* {Settingsconstant[localLang].Update} */}
                           <img src={`${ImageConfig.settings.edit_icon}`}/>
                        </div>
                      )}
                    </div>
                  )}
                {!!appConfig.settings.password && userDetails?.email != "" && (
                  <div className={`${styles.user_values}`}>
                    <div className={`${styles.left}`}>
                      <img src={`${ImageConfig.settings. password_icon}`}/>
                      <div className={`${styles.details_hd}`}>
                        {Settingsconstant[localLang].Password + " :"}
                      </div>
                      <div className={`${styles.text}`}>
                        {Settingsconstant[localLang].Hide_Password}
                      </div>
                    </div>
                    <Link
                      href={
                        !!userDetails &&
                        "hasPassword" in userDetails &&
                        userDetails["hasPassword"] === true
                          ? `/change-password`
                          : `/set-password`
                      }
                      className={` title ${styles.link} `}
                    >
                      {!!userDetails &&
                      "hasPassword" in userDetails &&
                      userDetails["hasPassword"] === true
                        // ? `${Settingsconstant[localLang].Change}`
                        // : `${Settingsconstant[localLang].Create}`
                        ?  
                         <img src={`${ImageConfig.settings.edit_icon}`}/>
                        :  
                         <img src={`${ImageConfig.settings.edit_icon}`}/>
                        }
                    </Link>
                  </div>
                )}

                {/* {((appConfig.settings?.showDeleteWeb && !isUtUser) ||
                  (isUtUser &&
                    ((!!appConfig.settings.showDeleteButtonIos &&
                      (deviceId === "6" || deviceId === "7")) ||
                      (!!appConfig.settings.showDeleteButtonAndroid &&
                        deviceId === "11")))) && (
                  <div className={`${styles.user_values}`}>
                    <div className={`${styles.details_hd}`}>
                      {Settingsconstant[localLang].Delete_Account}
                      <div className={`${styles.sub_hd}`}>
                        {
                          Settingsconstant[localLang]
                            .All_your_information_will_be_lost_and_undercoverable
                        }
                      </div>
                    </div>
                    <div
                      className={` title ${styles.link} `}
                      onClick={deleteAccountHandler}
                    >
                      {Settingsconstant[localLang].Delete}
                    </div>
                  </div>
                )}
                {!!appConfig.settings.logout && !isUtUser && (
                  <div className={`${styles.user_values}`}>
                    <div className={`${styles.details_hd}`}>
                      {Settingsconstant[localLang].Sign_Out}
                      <div className={`${styles.sub_hd}`}>
                        {
                          Settingsconstant[localLang]
                            .You_Will_be_Signed_out_from_this_device
                        }
                      </div>
                    </div>
                    <div
                      className={` title ${styles.link} `}
                      onClick={signoutHandler}
                    >
                      {Settingsconstant[localLang].Sign_Out}
                    </div>
                  </div>
                )} */}
              </AccordionDetails>
            </Accordion>
          )}

          {!appConfig.settings.userSettings && isLoggedIn && !isUtUser && (
            <Accordion
            sx={{ ...scprops, borderRadius: 14, boxShadow: "0px 3px 6px #00000029",overflow: "hidden", backgroundColor: "transparent !important" }}
            >
              <AccordionSummary
                className={`${styles.account_info}`}
                expandIcon={<ExpandMoreIcon className={`${styles.arrow}`} />}
                aria-controls="panel2a-content"
                id="panel2a-header"
              >
                <div className={`${styles.info_heading}`}>
                  {Settingsconstant[localLang].Video_Quality}
                </div>
              </AccordionSummary>
              {appConfig.settings?.videoQuality && (
                <AccordionDetails
                  className={`${styles.user_details} ${styles.videoquality_web}`}
                >
                  <div className={styles.video_quality_text}>
                    {Settingsconstant[localLang].Video_Quality}
                  </div>
                  <div>
                    <FormControl sx={{ m: 1, minWidth: 120 }}>
                      {/* PREVIOUSLY ALSO THIS LINE COMMMENTED ---- <InputLabel id="demo-controlled-open-select-label">Video Quality</InputLabel> */}
                      <Select
                        className={`${styles.video_quality}`}
                        labelId="demo-controlled-open-select-label"
                        id="demo-controlled-open-select"
                        open={open}
                        onClose={handleCloseVideoQuality}
                        onOpen={handleOpen}
                        IconComponent={() => (
                          <KeyboardArrowDownIcon
                            onClick={handleOpen}
                            sx={{ color: "currentColor", cursor: "pointer" }}
                          />
                        )}
                        value={vdquality}
                        label="Age"
                        inputProps={{
                          MenuProps: {
                            MenuListProps: {
                              sx: {
                                backgroundColor: "#282828",
                                color: "white",
                                "&:focused": {
                                  border: "none",
                                },
                              },
                            },
                          },
                        }}
                        onChange={handleChangequality}
                      >
                        {qualitySettings?.length > 0 &&
                          qualitySettings?.map((q) => {
                            return (
                              <MenuItem key={q.code} value={q.displayTitle}>
                                {q.displayTitle}
                              </MenuItem>
                            );
                          })}
                      </Select>
                    </FormControl>
                  </div>
                </AccordionDetails>
              )}
              {((appConfig.settings?.showDeleteWeb && !isUtUser) ||
                (appConfig.settings?.ccToggleType ===
                  "insideAccordianForLoggedInUser" &&
                  !isUtUser) ||
                (isUtUser &&
                  ((!!appConfig.settings.showDeleteButtonIos &&
                    (deviceId === "6" || deviceId === "7")) ||
                    (!!appConfig.settings.showDeleteButtonAndroid &&
                      deviceId === "11")))) && (
                <AccordionDetails className={`${styles.user_details}`}>
                  {(appConfig.settings?.ccToggleType ===
                    "insideAccordianForAll" ||
                    (appConfig.settings?.ccToggleType ===
                      "insideAccordianForLoggedInUser" &&
                      isLoggedIn)) &&
                    !isUtUser && (
                      <div className={`${styles.user_values}`}>
                        <div className={`${styles.details_hd}`}>
                          {Settingsconstant[localLang].Closed_Caption}
                        </div>
                        <div className={` title ${styles.link} `}>
                          <Switch
                            {...{
                              inputProps: { "aria-label": "closed caption" },
                            }}
                            color="default"
                            checked={isGlobalCCEnabled}
                            onChange={handleClosedCaption}
                            className="customCC-switch"
                          />
                        </div>
                      </div>
                    )}
                </AccordionDetails>
              )}
            </Accordion>
          )}

          {SystemConfig?.configs?.showPackages == "true" && isLoggedIn && (
            <Accordion  defaultExpanded
              sx={{ ...scprops, borderRadius: 14, boxShadow: "0px 3px 6px #00000029",overflow: "hidden", backgroundColor: "transparent !important" }}
            >
              <AccordionSummary
                className={`${styles.subscriptionInfo}`}
                expandIcon={<ExpandMoreIcon className={`${styles.arrow}`} />}
                aria-controls="panel2a-content"
                id="panel2a-header"
              >
                <div className={`${styles.info_heading}`}>
                  {Settingsconstant[localLang].Subscription}
                </div>
                {(activepackages?.length === 0 || (activepackages?.length === 1 && activepackages[0]?.isTvod == true)) && (
                  <button className={`${styles.activate_btn}`} onClick={explorePlans} >
                    <span>
                      {Settingsconstant[localLang].Explore_Plans}
                    </span>
                  </button>
                )}
                {!!activepackages &&
                  // activepackages?.filter((ele) => ele.isUpGradeable).length >
                  //   0 &&
                  activepackages?.length > 0 &&
                  activepackages?.[0]?.gateway != "voucher" && !(activepackages?.length === 1 && activepackages[0]?.isTvod == true) && (
                    <button type="button" onClick={(e) => upgradePlan(e, activepackages)} className={`${styles.activate_btn}`}>
                      <span>Upgrade</span>
                    </button>
                  )}
              </AccordionSummary>
              <AccordionDetails
                className={`${styles.user_details} ${styles.packages_info} `}
              >
                <SubscitpionList
                  showButton={showSubscriptionBtn}
                  activepackages={activepackages}
                />
              </AccordionDetails>
            </Accordion>
          )}

          {appConfig.settings?.cpactivation && isLoggedIn && (
            <Accordion
            sx={{ ...scprops, borderRadius: 14, boxShadow: "0px 3px 6px #00000029",overflow: "hidden", backgroundColor: "transparent !important" }}
            >
              <AccordionSummary
                className={`${styles.account_info} ${!isUtUser ? `${styles.active}` : ""} `}
                expandIcon={<ExpandMoreIcon className={`${styles.arrow}`} />}
                aria-controls="panel2a-content"
                id="panel2a-header"
              >
                <div className={`${styles.info_heading}`}>
                  {Settingsconstant[localLang].Activate_CP}
                </div>
              </AccordionSummary>
              <AccordionDetails className={`${styles.user_details}`}>
                <CPActivationList />
              </AccordionDetails>
            </Accordion>
          )}

          {/* For ustv, cc should be outside accordian in both logged in/ logged out scenario */}
          {/* For other clients, cc should be outside accordian in logged out state. And inside accordian while logged in */}
          {((appConfig?.settings?.ccToggleType ===
            "insideAccordianForLoggedInUser" &&
            !isLoggedIn) ||
            appConfig?.settings?.ccToggleType === "outsideAccordianForAll") && (
            <Accordion  expanded={true} defaultExpanded
             sx={{ ...scprops, borderRadius: 14, boxShadow: "0px 3px 6px #00000029",overflow: "hidden", backgroundColor: "transparent !important" }}
            >
              <AccordionDetails
                className={`${styles.account_info} ${styles.closed_caption}`}
              >
                <div className={`${styles.info_heading}`}>
                  {Settingsconstant[localLang].Closed_Caption}
                </div>
                <div>
                  <Switch
                    {...{ inputProps: { "aria-label": "closed caption" } }}
                    color="default"
                    checked={isGlobalCCEnabled}
                    onChange={handleClosedCaption}
                    className="customCC-switch"
                  />
                </div>
              </AccordionDetails>
            </Accordion>
          )}

          {/* {!isUtUser && appConfig.settings?.videoQuality && (
            <VideoQuality qualityOptions={qualitySettings}> </VideoQuality>
          )} */}
          {((!!SystemFeature &&
            !!SystemFeature.userprofiles &&
            SystemFeature.userprofiles.fields.is_userprofiles_supported ==
              "true") ||
            !!appConfig.settings.profileControls) &&
            isLoggedIn && (
              <Accordion
              sx={{ ...scprops, borderRadius: 14, boxShadow: "0px 3px 6px #00000029",overflow: "hidden", backgroundColor: "transparent !important" }}
              >
                <AccordionSummary
                  className={`${styles.account_info} ${styles.profile_main}`}
                  expandIcon={<ExpandMoreIcon className={`${styles.arrow}`} />}
                  aria-controls="panel1b-content"
                  id="panel1b-header"
                >
                  <div className={`${styles.info_heading}`}>
                    {Settingsconstant[localLang].Profile_Parental_Controls}
                  </div>
                </AccordionSummary>
                <AccordionDetails className={`${styles.profile}`}>
                  <ProfileSettings></ProfileSettings>
                </AccordionDetails>
              </Accordion>
            )}
 
          {isLoggedIn && (
            <Accordion
            sx={{ ...scprops, borderRadius: 14, boxShadow: "0px 3px 6px #00000029",overflow: "hidden", backgroundColor: "transparent !important", marginTop :"20px" }}
            >
              <AccordionSummary
                className={`${styles.account_info} ${!isUtUser ? `${styles.active}` : ""} `}
                expandIcon={<ExpandMoreIcon className={`${styles.arrow}`} />}
                aria-controls="panel2a-content"
                id="panel2a-header"
              >
                <div className={`${styles.info_heading}`}>
                  {Settingsconstant[localLang].Active_Screens_Devices}
                </div>
                {/* {!isUtUser && (
                  <button className={`${styles.activate_btn}`}>
                    {
                      <Link
                        href={{ pathname: "/activate/device" }}
                        onClick={() => {
                          dispatch({
                            type: actions.navigateFrom,
                            payload: router.asPath,
                          });
                          sendEvent("activate_TV", {
                            Action: "Activate_tv",
                            Page: "Settings",
                          });
                        }}
                      >
                        {Settingsconstant[localLang].Activate_TV}
                      </Link>
                    }
                  </button>
                )} */}
              </AccordionSummary>
              <AccordionDetails className={`${styles.user_details}`}>
                <DevicesList></DevicesList>
                {!isUtUser && (
                  <button className={`${styles.activate_tv_btn}`}>
                    {
                      <Link
                        className={`${styles.activate_tv_txt_btn}`}
                        href={{ pathname: "/activate/device" }}
                        onClick={() => {
                          dispatch({
                            type: actions.navigateFrom,
                            payload: router.asPath,
                          });
                          sendEvent("activate_TV", {
                            Action: "Activate_tv",
                            Page: "Settings",
                          });
                        }}
                      >
                        {Settingsconstant[localLang].Activate_TV}
                      </Link>
                    }
                  </button>
                )}
              </AccordionDetails>
            </Accordion>
          )}

          {/* as per new requirement delete and signout are moved to bottom. We also have the same part commented in setting accordion */}
          {/* <div className={styles.deleteContainer}>
            {((appConfig.settings?.showDeleteWeb && !isUtUser) ||
              (isUtUser &&
                ((!!appConfig.settings.showDeleteButtonIos &&
                  (deviceId === "6" || deviceId === "7")) ||
                  (!!appConfig.settings.showDeleteButtonAndroid &&
                    deviceId === "11")))) && (
              <div className={`${styles.user_values}`}>
                <div className={`${styles.details_hd}`}>
                  {Settingsconstant[localLang].Delete_Account}
                  <div className={`${styles.sub_hd}`}>
                    {
                      Settingsconstant[localLang]
                        .All_your_information_will_be_lost_and_undercoverable
                    }
                  </div>
                </div>
                <div
                  className={` title ${styles.link} `}
                  onClick={deleteAccountHandler}
                >
                  {Settingsconstant[localLang].Delete}
                </div>
              </div>
            )}
            {!!appConfig.settings.logout && !isUtUser && (
              <div className={`${styles.user_values}`}
                style={{display: 'flex',justifyContent: 'center',alignItems: 'center',}}>
                <div className={`${styles.details_hd}`}>
                  {Settingsconstant[localLang].Sign_Out}
                  <div className={`${styles.sub_hd}`}>
                    {
                      Settingsconstant[localLang]
                        .You_Will_be_Signed_out_from_this_device
                    }
                  </div>
                </div>
                <div
                  className={` title ${styles.link} `}
                  onClick={signoutHandler}
                  style={{marginLeft:'0px' ,width:'200px', height:'45px', justifyContent :'center', }}
                >
                  {Settingsconstant[localLang].Sign_Out}
                </div>
              </div>
            )}
          </div> */}
          {!!appConfig.settings.logout && !isUtUser && (
              <div className={`${styles.user_values}`}
                style={{display: 'flex',justifyContent: 'center',alignItems: 'center',}}>
                {/* <div className={`${styles.details_hd}`}>
                  {Settingsconstant[localLang].Sign_Out}
                  <div className={`${styles.sub_hd}`}>
                    {
                      Settingsconstant[localLang]
                        .You_Will_be_Signed_out_from_this_device
                    }
                  </div>
                </div> */}
                <div
                  // className={` title ${styles.link} `}
                  onClick={signoutHandler}
                  className={`title ${styles.sign_out_btn}`}
                  // style={{marginLeft:'0px' ,width:'200px', height:'45px', justifyContent :'center', }}
                >
                  {Settingsconstant[localLang].Sign_Out}
                </div>
              </div>
            )}
            { SystemConfig?.configs?.showDeleteAccount != "false"  && 
            ((appConfig.settings?.showDeleteWeb && !isUtUser) ||
              (isUtUser &&
                ((!!appConfig.settings.showDeleteButtonIos &&
                  (deviceId === "6" || deviceId === "7")) ||
                  (!!appConfig.settings.showDeleteButtonAndroid &&
                    deviceId === "11")))) && (
              <div className={`${styles.del_user_values}`}>
                <div className={`${styles.details_hd}`}>
                  {Settingsconstant[localLang].Delete_Account}
                  <div className={`${styles.sub_hd}`}>
                    {
                      Settingsconstant[localLang]
                        .All_your_information_will_be_lost_and_undercoverable
                    }
                  </div>
                </div>
                <div
                  className={` title ${styles.link} `}
                  onClick={deleteAccountHandler}
                >
                  {/* {Settingsconstant[localLang].Delete} */}
                   <img src={`${ImageConfig.settings.deleteIcon}`}/>
                </div>
              </div>
            )}

          {/* {(SystemFeature?.parentalcontrol?.fields
            ?.is_parental_control_supported == "true" ||
            !!appConfig.settings.parentalControls) &&
            isLoggedIn && (
              <Accordion sx={scprops} expanded={true} defaultExpanded>
                <AccordionSummary
                  className={`${styles.account_info} ${styles.profile_main}`}
                >
                  <div className={`${styles.info_heading}`}>
                    {Settingsconstant[localLang].Profile_Parental_Controls}
                  </div>
                </AccordionSummary>
                <AccordionDetails className={`${styles.profile}`}>
                  <ParentalSettings />
                </AccordionDetails>
              </Accordion>
            )} */}
        </div>
      </div>
      {/* delete account popup */}
      <Dialog open={popupData.isActive ? popupData.isActive : false}>
        {/* {appConfig.deleteAccountType.otp === true
          ? otpComponent && (
              <OtpVerify
                otpData={otpData}
                callbacksuccess={callbacksuccess}
                returnBack={() => handleClose()}
              />
            )
          : passwordComponent &&
            popupData.type === "deleteAccountPassword" && (
              <ProfilePassword popupData={popupData} />
            )} */}

        {popupData.isActive && popupData.type === "pinotp" && (
          <ProfileOtp popupData={popupData} />
        )}
      </Dialog>

      {popupData.isActive && popupData.type === "signout" && (
        <PopupModal popupData={popupData} />
      )}
      {confirmPopup &&
        popupData.isActive &&
        popupData.type === "deleteAccount" && (
          <PopupModalDelete popupData={popupData} />
        )}
      {passwordComponent && popupData.type === "deleteAccountPassword" && (
        <ProfilePassword popupData={popupData} />
      )}
      {isLoggedIn && isUpdateEmailOpen && (
        <UpdateEmailComponent
          isOpen={isUpdateEmailOpen}
          onClose={toggleUpdateEmail}
        />
      )}
      {isLoggedIn && isUpdateMobileOpen && (
        <UpdateMobileComponent
          isOpen={isUpdateMobileOpen}
          onClose={toggleUpdateMobile}
        />
      )}
      {loder && <PageLoader />}
      {popupData.isActive && popupData.type === "upgradePlan" && (
        <PopupModal popupData={popupData} />
      )}
    </div>
  );
}
