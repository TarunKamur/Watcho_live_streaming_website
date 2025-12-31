import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { appConfig } from "@/config/app.config";
import styles from "./managedevice.module.scss";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import useGetApiMutate from "@/hooks/useGetApidata";
import usePostApiMutate from "@/hooks/usePostApidata";
import LaptopIcon from "@mui/icons-material/Laptop";
import PhoneAndroidIcon from "@mui/icons-material/PhoneAndroid";
import TvIcon from "@mui/icons-material/Tv";
import { ImageConfig } from "@/environments/chaupal-beta/config/ImageConfig";
import {
  getItem,
  setItem,
  setItemEnc,
  setNookie,
  getNookie,
} from "@/services/local-storage.service";
import { auth, getBoxId } from "@/services/data-manager.service";
import PopupModal from "../popups/generic/popup-modal";
import { actions, useStore } from "@/store/store";
import { sendEvent, setUserSession } from "@/services/analytics.service";
import { unAuthorisedHandler } from "@/services/data-manager.service";
export default function ManageDevices({ data }) {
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
  const { mutate: mutatelinkdevicesdata, data: apilinkdeviceResponse } =
    useGetApiMutate();
  const { mutate: mutatedelinkResponse, data: apidelinkResponse } =
    usePostApiMutate();
  const {
    mutate: mutateSignin,
    data: apiResponse,
    isLoading,
  } = usePostApiMutate();
  const mounted = useRef(false);
  const [linkedDevices, setLinkedDevices] = useState([]);
  const [delinkDeviceData, setDelinkDeviceData] = useState({});
  const router = useRouter();
  const [popupData, setPopUpData] = useState({});
  const auth_token = getItem("authtoken");
  const mobile = getItem("mobile");
  const email  = getItem("email");
  let login_id = mobile;
  if(!mobile && email){
    login_id = email;
  }
  const maxSessionCount = getItem("maxSessionCount");
  const [open, setOpen] = useState(false);
  const [userRes, setUserRes] = useState("");
  const handleClickOpen = (device) => {
    setDelinkDeviceData(device);
    setOpen(true);
    popupDataSet();
  };

  const handleClose = () => {
    setDelinkDeviceData({});
    setOpen(false);
    setPopUpData({});
  };
  useEffect(() => {
    if (delinkDeviceData?.boxId && open) {
      popupDataSet();
    }
  }, [delinkDeviceData, open]);
  useEffect(() => {
    getlinkdevices();
  }, []);
  useEffect(() => {
    if (!!apilinkdeviceResponse) {
      setLinkedDevices(apilinkdeviceResponse?.data?.response);
    }
  }, [apilinkdeviceResponse]);

  const getlinkdevices = () => {
    let url =
      process.env.initJson["api"] +
      "/service/api/auth/linked/devices/list?auth_token=" +
      auth_token;

    try {
      mutatelinkdevicesdata(url);
    } catch (e) {}
  };
  const delinkDevice = async () => {
    const apiData = {
      box_id: delinkDeviceData.boxId,
      device_type: delinkDeviceData.deviceId,
      " auth_token": auth_token,
    };
    let url =
      process.env.initJson["api"] +
      "/service/api/auth/delink/device?box_id=" +
      getBoxId();

    try {
      mutatedelinkResponse({ url, apiData });
    } catch (e) {}
  };

  const link_Devices_list = () => {
    delinkDevice();
  };
  useEffect(() => {
    if (apidelinkResponse?.data?.status == true) {
      handleClose();
      signin();
    }
  }, [apidelinkResponse]);

  const hitapiSigin = (apiData) => {
    const url = `${process.env.initJson.api}/service/api/auth/v1/signin`;
    mutateSignin({ url, apiData });
  };
  const onPopupCancel = () => {
    handleClose();
  };
  useEffect(() => {
    if (apiResponse?.data) {
      // console.log("apiResponse",apiResponse?.data)
      setResponseData(apiResponse?.data);
    }
  }, [apiResponse]);
  const setUserLogin = (userResponse) => {
    mounted.current = true; // set to aviod unwanted unserdetails check after success login
    setItemEnc("uDetails", userResponse);
    setItem("isloggedin", true);
    const cUserData = getNookie("user-info") || {};
    const newUserData = { ...cUserData, isLoggedIn: true };
    setNookie("user-info", newUserData);
    dispatch({ type: actions.userDetails, payload: userResponse });
    // clevertap session initiation
    setUserSession(userResponse);
    const ar_status =
      userResponse?.packages &&
      userResponse?.packages?.[0]?.recurrenceStatus == "A"
        ? "true"
        : "false";
    const subscription_status = userResponse?.packages?.length
      ? "true"
      : "false";
    sendEvent("signin_completed", { ar_status, subscription_status });
    if (
      !!SystemFeature &&
      !!SystemFeature.userprofiles &&
      SystemFeature.userprofiles.fields.is_userprofiles_supported == "true" &&
      !navigateFrom?.includes("activate/device")
    ) {
      router.push("/profiles/select-user-profile");
    } else if (navigateFrom) {
      dispatch({ type: actions.navigateFrom, payload: null });

      router.push(navigateFrom);
    } else {
      router.push("/");
    }
  };
  const setResponseData = (res) => {
    if (res?.status) {
      // if (res?.response?.actionCode == 2 || res?.response?.actionCode == 4) {
      if (res?.response?.actionCode == 2) {
        signinErrorCase(res?.response);
      } else {
        setUserLogin(res?.response);
        // loginEventData("no",apiResponse?.data?.languages)
      }
    } else if (res?.error && res?.error?.code === 401) {
      unAuthorisedHandler();
    } else if (res?.error && res?.error?.code === 101) {
   
      let url =
      process.env.initJson["api"] +
      "/service/api/auth/linked/devices/list?auth_token=" +
      res?.error?.details?.auth_token;

    try {
      mutatelinkdevicesdata(url);
    } catch (e) {}
    }
    
    else {
      signinErrorCase(res?.error);
    }
  };
  const signinErrorCase = (errorObj) => {
    // setErrorMessage(errorObj?.message);
    clearingErrorMessage();
  };
  const clearingErrorMessage = () => {
    const timeout = setTimeout(() => {
      // setErrorMessage("");
      clearTimeout(timeout);
    }, 5000);
  };
  const signin = (data) => {
    if (isLoading) return;

    const apiData = {
      login_id: login_id,
      login_key: auth_token,
      manufacturer: "123",
      login_mode: 10,
    };

    hitapiSigin(apiData);
  };

  const popupDataSet = () => {
    const pop = {
      type: "signin",
      isActive: true,
      title1: "Log Out from device?",
      title2: "Are you sure you want to logout from selected device?",
      yesButton1: "Cancel",
      yesButtonType: "secondary",
      yesButtonTarget1: handleClose,
      noButton1: " Confirm",
      noButtontarget1: link_Devices_list,
      noButtonType: " primary",
      close: true,
      closeTarget: handleClose,
    };
    setPopUpData(pop);
  };
  return (
    <>
      <div className={styles.managedevices_section}>
        <Link href="/" aria-label="app logo">
          <img
            className={`${styles.tablet_logo}`}
            src={appConfig?.appLogo}
            alt="app-logo"
          />
        </Link>
        <div className={styles.activeplans_device_limit}>
          <div className={styles.activeplans_data}>
            <div className={styles.managedevices_logo}>
              <img
                src={
                  "https://d3pzsvccentnu6.cloudfront.net/images/active_screens.png"
                }
                className={styles.active_screens_img}
                alt="Activescreens_img"
                onError={({ currentTarget }) => {
                  currentTarget.onerror = null;
                  currentTarget.src =
                    "https://d3pzsvccentnu6.cloudfront.net/images/active_screens.png";
                }}
              />
              <p className={styles.title}>Manage Devices</p>
              <p className={styles.subtitle}>
                Maximum {maxSessionCount} devices are allowed. Manage your
                devices from here.
              </p>
            </div>
            <span className={styles.divider_line}>
              <img src={`${ImageConfig.managedevices.vertical_divider_line}`}/>
            </span>
            <div className={styles.currentdevices_section}>
              {linkedDevices?.map((device) => (
                <div key={device.loggedinTime} className={styles.active_device}>
                  <div className={`${styles.device_img}`}>
                    {device.deviceId != 11 &&
                      device.deviceId != 7 &&
                      device.deviceId != 5 &&
                      device.deviceId != 61 && (
                        <span>
                          <TvIcon fontSize="large"></TvIcon>
                        </span>
                      )}
                    {(device.deviceId == 7 ||
                      device.deviceId == 11 ||
                      device.deviceId == 61) && (
                      <span>
                        <PhoneAndroidIcon fontSize="large"></PhoneAndroidIcon>
                      </span>
                    )}
                    {device.deviceId == 5 && (
                      <span>
                        <LaptopIcon fontSize="large"></LaptopIcon>
                      </span>
                    )}
                  </div>
                  <div className={styles.device_info}>
                    <h4 className={styles.device_name}>
                      {device.deviceSubType}
                    </h4>
                    <p>Type : {device.deviceType}</p>
                    {device.isCurrentDevice == true ? (
                      <p>This Device</p>
                    ) : (
                      <>
                        <p>Last Used: {device.lastUsedDate}</p>
                        <button
                          className={styles.activeprofile_logout_btn}
                          onClick={() => handleClickOpen(device)}
                        >
                          Log Out
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {popupData && popupData?.isActive && popupData?.type === "signin" && (
        <PopupModal popupData={popupData} />
      )}
    </>
  );
}
