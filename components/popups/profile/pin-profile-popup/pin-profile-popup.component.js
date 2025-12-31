import { useEffect, useState } from "react";
import { Dialog } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import styles from "../pin-profile-popup/pin-profile-popup.module.scss";
import usePostApiMutate from "@/hooks/usePostApidata";
import OtpInput from "react-otp-input";
import { PinProfileconstant } from "@/.i18n/locale";
import { appConfig } from "@/config/app.config";
import { getAbsolutePath } from "@/services/user.service";
import { ImageConfig } from "@/config/ImageConfig";
import { useStore } from "@/store/store";
import dynamic from "next/dynamic";

const ProfileOtp = dynamic(
  () => import("../../profile/profile-otp/profile-otp-popup.component")
);
const ProfilePassword = dynamic(
  () => import("@/components/popups/profile/profile-password/profile-password-popup.component")
);
export default function PinProfile({
  popupData,
  isParentalPopup = false,
  validatePincodeCallBack,
  pinProfileResponse,
}) {
  const {
    state: { SystemConfig, SystemFeature, localLang, userDetails },
  } = useStore();
  const [otp, setOtp] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const {
    mutate: mutateOtp,
    data: apiResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = usePostApiMutate();

  useEffect(() => {
    if (pinProfileResponse?.status === false) {
      setErrorMessage(pinProfileResponse?.error?.message);
    }
  }, [pinProfileResponse]);

  useEffect(() => {
    if (popupData?.code == -823) {
      setErrorMessage(popupData?.errorMessage);
      const timeout = setTimeout(() => {
        setErrorMessage("");
      }, 3000);
      return () => clearTimeout(timeout);
    }
  }, [popupData]);

  useEffect(() => {
    if (!!apiResponse) {
      if (!!apiResponse.data.status) {
        popupData.validated(popupData);
      } else {
        setErrorMessage(apiResponse.data.error.message);
        clearingErrorMessage();
      }
    }
    return () => setErrorMessage("");
  }, [apiResponse]);

  const handleClose = (e) => {
    e.preventDefault();
    popupData.closeTarget();
  };

  const clearingErrorMessage = () => {
    let init1 = setTimeout(() => {
      setErrorMessage("");
      clearTimeout(init1);
    }, 3000);
  };

  const handleChange = (newValue) => {
    setOtp(newValue);
  };

  const matchIsNumeric = (text) => {
    const isNumber = typeof text === "number";
    const isString = typeof text === "string";
    return (isNumber || (isString && text !== "")) && !isNaN(Number(text));
  };

  const validateChar = (value, index) => {
    return matchIsNumeric(value);
  };

  const sumbitFrom = (e) => {
    e.preventDefault();
    let valid = validatePassword();
    if (isParentalPopup) {
      validatePincodeCallBack(otp);
      return;
    }
    setTimeout(() => {
      if (!!valid) {
        if (popupData.subtype == "add") {
          !!validatePincodeCallBack && validatePincodeCallBack(otp);
        }

        if (popupData.subtype == "select") {
          let url =
            process.env.initJson["api"] +
            "/service/api/auth/activate/user/profile";
          let apiData = {
            passCode: "" + otp,
            profileId: popupData.userProfiles.profileId,
          };
          mutateOtp({ url, apiData });
        }
      }
    }, 500);
  };

  const validatePassword = () => {
    if (otp == undefined || otp == "") {
      setErrorMessage("PIN Required");
      clearingErrorMessage();
      return false;
    } else if (otp.length < 4) {
      setErrorMessage("Plese Enter Valid PIN");
      clearingErrorMessage();
      return false;
    } else {
      setErrorMessage("");
      clearingErrorMessage();
      return true;
    }
  };

  const verifyPin = (userProfile) => {
    if (userDetails?.isEmailVerified) {
      setPopUpDataOtp({
        type: "pinpassword",
        subtype: "pin",
        isActive: true,
        hasSetPassword: userDetails.hasPassword,
        userProfile: userProfile,
        closeTarget: closeTarget,
      });
    } else {
      setPopUpDataOtp({
        type: "pinotp",
        subtype: "pin",
        isActive: true,
        userProfile: userProfile,
        hasSetPassword: true,
        closeTarget: closeTarget,
      });
    }
  };

  const closeTarget = () => {
    setPopUpDataOtp({});
  };

  const [popUpDataOtp, setPopUpDataOtp] = useState({});
  return popUpDataOtp?.isActive == true ? 
   popUpDataOtp.type == "pinpassword" ?
  (
    <ProfilePassword popupData={popUpDataOtp} />
  ) : (
    <ProfileOtp popupData={popUpDataOtp} />
  )
  : (
    <Dialog open={popupData.isActive ? popupData.isActive : false}>
      <div className={styles.sharecontent_modal}>
        <div className={styles.main_modal}>
          <div className={styles.modal_wrapper}>
            <div className={styles.modal_content}>
              {/* <CloseIcon
                  className={`${styles.cross_icon}`}
                  onClick={handleClose}
                >              
                </CloseIcon> */}
              <div className={`${styles.modal_content_inner}`}>
                {SystemFeature?.userprofiles?.fields
                  ?.is_userprofiles_supported == "true" && (
                  <div className={`${styles.profile_img}`}>
                    <img
                      src={
                        !!popupData?.userProfiles?.imageUrl
                          ? getAbsolutePath(popupData?.userProfiles?.imageUrl)
                          : `${appConfig.staticImagesPath}profile-pic1.svg`
                      }
                      alt={popupData?.userProfiles?.name}
                    ></img>
                  </div>
                )}
                <h5 className={`${styles.otp_Txt} ${styles.View_Txt}`}>
                  {popupData?.userProfiles?.name}
                </h5>
                <p className={`${styles.otp_subTxt} ${styles.View_subTxt}`}>
                  {!isParentalPopup &&
                    (popupData.subtype == "add" ? (
                      <span>
                        {PinProfileconstant[localLang]?.Enter}{" "}
                        {popupData?.userProfiles?.name}{" "}
                        {
                          PinProfileconstant[localLang]
                            .Enter_Master_profile_pin_to_add_new_profile
                        }{" "}
                      </span>
                    ) : (
                      <span>
                        {
                          PinProfileconstant[localLang]
                            .Enter_your_4_Digit_PIN_to_access_your_profile
                        }
                      </span>
                    ))}
                  {isParentalPopup &&
                    SystemConfig.configs.parentalControlPopupMessage}
                </p>

                <form className={styles.otp_block} onSubmit={sumbitFrom}>
                  <OtpInput
                    value={otp}
                    onChange={setOtp}
                    numInputs={4}
                    inputType="number"
                    renderInput={(props) => <input {...props} />}
                  />
                  <div className={`${styles.text_danger1}`}>
                    <span>{errorMessage}</span>
                  </div>
                  <div
                    className={`${styles.forget_pin}`}
                    onClick={() => verifyPin(popupData?.userProfiles)}
                  >
                    {PinProfileconstant[localLang].ForgotPin}
                  </div>
                  <div className={styles.footer_actions}>
                    <button type="button" onClick={handleClose}>
                      {PinProfileconstant[localLang].Cancel}
                    </button>
                    <button className={`${styles.as} primary`} type="submit">
                      {PinProfileconstant[localLang].Continue}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
