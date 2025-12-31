import React, { useEffect, useRef, useState } from "react";
import { Dialog } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import styles from "../profile-otp/profile-otp-popup.module.scss";
import { getAbsolutePath } from "@/services/user.service";
import { ProfileOtpconstant } from "@/.i18n/locale";
import { actions, useStore } from "@/store/store";
import { decryptData, encryptData } from "@/services/utility.service";
import usePostApiMutate from "@/hooks/usePostApidata";
import { useRouter } from "next/router";
import { getItem } from "@/services/local-storage.service";
// import { SystemConfig } from "@/store/actions";
import { sendEvent } from "@/services/analytics.service";
import { ImageConfig } from "@/config/ImageConfig";
let Getotpheadings = {
  "Viewing Restrictions": {
    default: {
      heading1: "Get_OTP_To_edit_Viewing_Restrictions",
      heading2:
        "Get_OTP_to_edit_profile_Maturity_Rating_and_Title_Restrictions_for_XXX_Profile",
    },
    inputenable: {
      heading1: "Viewing_Restrictions",
      heading2:
        "Enter_OTP_to_edit_profile_Maturity_Rating_and_Title_Restrictions_for_XXX_Profile",
    },
  },
  "Profile & Video Lock": {
    default: {
      heading1: "Get_OTP_To_edit_Profile_Lock",
      heading2: "Get_OTP_To_edit_Profile_Lock_XXX_Profile",
    },
    inputenable: {
      heading1: "Profile_Lock",
      heading2: "Enter_OTP_To_edit_Profile_Lock_XXX_Profile",
    },
  },
  "Forgot Profile & Video Lock": {
    default: {
      heading1: "Get_OTP_To_edit_Profile_Lock",
      heading2: "Get_OTP_To_edit_Profile_Lock_XXX_Profile",
    },
    inputenable: {
      heading1: "Forgot_Profile_Lock",
      heading2: "Enter_OTP_To_edit_Profile_Lock_XXX_Profile",
    },
  },
  pinotp: {
    default: {
      heading1: "Get_OTP_To_edit_Viewing_Restrictions",
      heading2:
        "Get_OTP_to_edit_profile_Maturity_Rating_and_Title_Restrictions_for_XXX_Profile",
    },
    inputenable: {
      heading1: "Viewing_Restrictions",
      heading2:
        "Enter_OTP_to_edit_profile_Maturity_Rating_and_Title_Restrictions_for_XXX_Profile",
    },
  },
};

export default function ProfileOtp({ popupData, isPasswordOtp = false }) {
  const {
    state: { localLang, SystemFeature, userDetails, SystemConfig },
    dispatch,
  } = useStore();
  const router = useRouter();
  // const [otpPop, otpPage] = useState({});
  const [toggleOtpInput, setToggleOtpInput] = useState(isPasswordOtp);
  const [otpsuccessmsg, setOtpSuccessPage] = useState("");
  const [otperrormsg, setOtpErrorPage] = useState("");
  const [OTPerrorMessage, setOTPShowErrorMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [disbaleBtn, setDisableBtn] = useState(false);
  const otpInputRef = useRef();

  const isUtUser = getItem("isUtuser");
  const {
    mutate: mutateGetOtp,
    data: GetotpapiResponse,
    GeisLoading,
    GetOtpisError,
    GetOtperror,
    GetOtprefetch,
  } = usePostApiMutate();

  const {
    mutate: mutateVerifyOtp,
    data: verifyotpapiResponse,
    VerifyOtpisLoading,
    VerifyOtpisError,
    VerifyOtperror,
    VerifyOtprefetch,
  } = usePostApiMutate();

  const {
    mutate: mutateDeleteAccount,
    data: deleteAcountData,
    isLoading: deleteAccountLoading,
  } = usePostApiMutate();
  // console.log(popupData, "popupdata---");
  const subtypeContent = {
    pin: {
      heading: ProfileOtpconstant[localLang].Get_OTP_To_edit_Profile_Lock,
      message: `${ProfileOtpconstant[localLang].Get_OTP_To_edit_Profile_Lock} ${popupData.userProfile?.name}’s ${ProfileOtpconstant[localLang].Profile}`,
    },
    view: {
      heading:
        ProfileOtpconstant[localLang].Get_OTP_To_edit_Viewing_Restrictions,
      message: `${ProfileOtpconstant[localLang].Get_OTP_to_edit_profile_Maturity_Rating_and_Title_Restrictions_for} ${popupData.userProfile?.name}’s ${ProfileOtpconstant[localLang].Profile}`,
    },
    DeleteAccount: {
      heading: ProfileOtpconstant[localLang].Get_OTP_to_Delete_Account,
      message: `${popupData.userProfile?.firstName} ${ProfileOtpconstant[localLang].Get_OTP_to_Delete_Account}`,
    },
  };

  const ToggleOTPConstants = {
    pin: {
      heading: ProfileOtpconstant[localLang].Profile_Lock,
      message: `${ProfileOtpconstant[localLang].Enter_OTP_To_edit_Profile_Lock_XXX_Profile} ${popupData.userProfile?.name}’s ${ProfileOtpconstant[localLang].Profile}`,
    },
    view: {
      heading: ProfileOtpconstant[localLang].Viewing_Restrictions,
      message: `${ProfileOtpconstant[localLang].Enter_OTP_to_edit_profile_Maturity_Rating_and_Title_Restrictions_for} ${popupData.userProfile?.name}’s ${ProfileOtpconstant[localLang].Profile}`,
    },
    DeleteAccount: {
      heading: ProfileOtpconstant[localLang].Delete_Account,
      message: `${popupData.userProfile?.firstName} ${ProfileOtpconstant[localLang].Enter_OTP_to_delete_your_Account}`,
    },
  };

  const { heading, message } = toggleOtpInput
    ? ToggleOTPConstants[popupData.subtype]
    : subtypeContent[popupData.subtype] || {};

  useEffect(() => {
    if (GetotpapiResponse?.data) {
      let otpresponse;
      if (SystemFeature?.encryptApisList?.fields.getOtp === "true") {
        otpresponse = GetotpapiResponse?.data?.data ? JSON.parse(decryptData(GetotpapiResponse?.data?.data)) : {};
      } else {
        otpresponse = GetotpapiResponse.data;
      }
      if (otpresponse.status === true) {
        setToggleOtpInput(true);
        setOtpSuccessPage(otpresponse?.response?.message);
      } else {
        setOtpErrorPage(otpresponse?.error?.message);
        dispatch({
          type: actions.NotificationBar,
          payload: { message: otpresponse?.error?.message },
        });
      }
      // setDisableBtn(false);
    }
  }, [GetotpapiResponse]);

  useEffect(() => {
    if (deleteAcountData?.data?.status === true) {
      sendEvent("Account_Delete", {});
      if (isUtUser) {
        window.open(
          `${SystemConfig?.configs?.siteURL}/delete-account`,
          "_self"
        );
      } else {
        dispatch({
          type: actions.NotificationBar,
          payload: {
            message: deleteAcountData?.data?.response?.message,
          },
        });
        setTimeout(() => {
          window.open(SystemConfig?.configs?.siteURL, "_self");
        }, 2000);
      }
    } else {
      setErrorMessage(deleteAcountData?.data?.error?.message);
    }
  }, [deleteAcountData]);

  const deleteAccountApi = () => {
    const apiData = {
      otp: otpInputRef.current.value,
      context: "delete_account",
    };
    if (userDetails?.email) {
      apiData["email"] = userDetails.email;
    } else if (userDetails?.phoneNumber) {
      apiData["mobile"] = userDetails.phoneNumber;
      // apiData['mobile']=getItem('mobile')
    }
    const url = `${process.env.initJson.api}/service/api/auth/delete/account`;
    mutateDeleteAccount({ url, apiData });
  };

  useEffect(() => {
    if (verifyotpapiResponse?.data) {
      let verifyotpresponse = verifyotpapiResponse.data;
      if (verifyotpresponse.status === true) {
        // if (popupData.closeTarget) {
        //   const isprofilepinCondition =
        //     ["Profile & Video Lock", "Forgot Profile & Video Lock"].indexOf(
        //       popupData.type
        //     ) > -1;
        //   popupData.closeTarget({
        //     isCreatenewPassword: isprofilepinCondition,
        //     verifyOtpResponse: verifyotpresponse.response,
        //   });
        // }if (apiResponse.data.status) {
        dispatch({
          type: actions.profileUtil,
          payload: verifyotpapiResponse?.data?.response,
        });
        if (popupData.subtype == "pin") {
          router.push(
            `/profiles/profile-lock/${popupData.userProfile.profileId}`
          );
        } else if (popupData.subtype == "DeleteAccount") {
          deleteAccountApi();
        } else if (popupData?.isParentalControl) {
          router.push("/profiles/parental-controls");
        } else {
          router.push(
            `/profiles/view-restrictions/${popupData.userProfile?.profileId}`
          );
        }
      } else {
        // setOtpErrorPage(verifyotpapiResponse?.data?.error?.message,);
        setOTPShowErrorMessage(verifyotpapiResponse?.data?.error?.message);
      }
    }
  }, [verifyotpapiResponse]);

  const handleClose = (e) => {
    e?.preventDefault();
    if (popupData.closeTarget) {
      popupData.closeTarget({ closeorcancel: true });
    }
  };

  const handleSubmit = (e) => {
    // setDisableBtn(true);
    e.preventDefault();
    if (isPasswordOtp) {
    } else {
      if (!toggleOtpInput) {
        handleGetOtp();
        setDisableBtn(false);
      } else {
        if (!otpInputRef.current.value) {
          setOTPShowErrorMessage(ProfileOtpconstant[localLang].OTP_required);
        } else if (otpInputRef.current.value.length < 4) {
          setOTPShowErrorMessage(ProfileOtpconstant[localLang].OTP_length_less);
        } else if (otpInputRef.current.value.length > 4) {
          setOTPShowErrorMessage(ProfileOtpconstant[localLang].OTP_length_greater);
        } else {
          handleVerifyOtp();
          // setDisableBtn(false);
        }
      }
    }
    // setDisableBtn(false);
  };

  const handleVerifyOtp = () => {
    let url =
      process.env.initJson["api"] + "/service/api/auth/user/authentication";
    let apiData = new FormData();

    if (popupData.subtype == "DeleteAccount") {
      apiData.append("context", "delete_account");
    } else {
      apiData.append("context", "user_profiles");
    }
    apiData.append("otp", otpInputRef.current.value);
    // apiData.append("mobile", userDetails.phoneNumber);
    const loginType = getItem("loginType");

    if (userDetails?.email) {
      apiData.append("email", userDetails.email);
    } else if (userDetails?.phoneNumber) {
      apiData.append("mobile", userDetails.phoneNumber);
      // apiData['mobile']=getItem('mobile')
    }
    mutateVerifyOtp({ url, apiData });
  };

  const handleGetOtp = () => {
    let postData = {};
    if (popupData.subtype == "DeleteAccount") {
      postData["context"] = "delete_account";
    } else {
      postData["context"] = "user_profiles";
    }
    const loginType = getItem("loginType");

    if (userDetails?.email) {
      postData["email"] = userDetails?.email;
    } else if (userDetails?.phoneNumber) {
      postData["mobile"] = userDetails?.phoneNumber;
    }
    if (SystemFeature?.encryptApisList?.fields.getOtp === "true") {
      let encryptObj = {
        data: encryptData(JSON.stringify(postData)),
        metadata: encryptData(JSON.stringify({ request: "get/otp" })),
      };
      getOtp(`${process.env.initJson.api}/service/api/v1/send`, encryptObj);
      
    } else {
      getOtp(`${process.env.initJson.api}/service/api/auth/get/otp`, postData);
    }
  };

  const getOtp = (url, apiData) => {
    try {
      let res = mutateGetOtp({
        url,
        apiData,
      });
    } catch (err) {
      console.log(err);
      // setDisableBtn(false);
    }
  };

  const getText = (key) => {
    let heading_type = toggleOtpInput ? "inputenable" : "default";
    return ProfileOtpconstant[localLang][
      Getotpheadings[popupData.type][heading_type][key]
    ];
  };

  const shareDialog = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleInput = (e) => {
    setDisableBtn(false);
    e.target.value = e.target.value.slice(0,4)
  };

  return (
    <Dialog
      open={popupData.isActive ? popupData.isActive : false}
      // onClose={handleClose}
      // onClick={(e) => shareDialog(e)}
    >
      <div className={styles.sharecontent_modal}>
        <div className={styles.main_modal}>
          <div className={styles.modal_wrapper}>
            <div className={styles.modal_content}>
              <CloseIcon
                className={`${styles.cross_icon}`}
                onClick={handleClose}
              ></CloseIcon>
              <div className={`${styles.modal_content_inner}`}>
                <div className={`${styles.profile_img}`}>
                  <img
                    src={
                      !!popupData?.userProfile?.imageUrl
                        ? getAbsolutePath(popupData.userProfile.imageUrl)
                        : ImageConfig?.defaultProfilePic
                    }
                    onError={({ currentTarget }) => {
                      currentTarget.onerror = null; // prevents looping
                      currentTarget.src =
                        ImageConfig?.defaultProfilePic
                    }}
                    alt={popupData.userProfile.name}
                  />
                </div>

                <form className={styles.otp_block}>
                  {/* <h5 className={`${styles.otp_Txt} ${styles.View_Txt}`}>
                    {getText("heading1")}
                  </h5>
                  <p className={`${styles.otp_subTxt} ${styles.View_subTxt}`}>
                    {getText("heading2")?.replace(
                      "xxx",
                      popupData.userProfile?.name || "xxx"
                    )}
                  </p> */}
                  {heading && (
                    <>
                      <h5 className={`${styles.otp_Txt} ${styles.View_Txt}`}>
                        {heading}
                      </h5>
                      {/* <p
                        className={`${styles.otp_subTxt} ${styles.View_subTxt}`}
                      >
                        {message}
                      </p> */}
                    </>
                  )}

                  {toggleOtpInput && (
                    <div className={`${styles.otp_input}`}>
                      <div className={`${styles.input_wrapper}`}>
                        <input
                          id="otp"
                          name="otp"
                          placeholder="OTP"
                          className={`${styles.form_control}`}
                          ref={otpInputRef}
                          type="number"
                          onChange={(e) => handleInput(e)}
                        ></input>
                        {otperrormsg && (
                          <span className={`${styles.err_txt}`}>
                            {otperrormsg}
                          </span>
                        )}
                        {console.log(OTPerrorMessage)}
                        {OTPerrorMessage && (
                          <span className={styles.err_txt}>
                            {OTPerrorMessage}
                          </span>
                        )}
                      </div>
                      {otpsuccessmsg && (
                        <span className={`${styles.otp_sent}`}>
                          {userDetails?.email
                            ? ProfileOtpconstant[localLang]
                                .OTP_sent_to_your_Registered_email
                            : ProfileOtpconstant[localLang]
                                .OTP_sent_to_your_Registered_mobile_number}
                        </span>
                      )}
                    </div>
                  )}

                  <div className={styles.footer_actions}>
                    <button
                      type="button"
                      className={`grey ${styles.Cancel}`}
                      onClick={handleClose}
                    >
                      {ProfileOtpconstant[localLang].Cancel}
                    </button>
                    <button
                      type="submit"
                      className={`primary ${styles.Continue}`}
                      onClick={handleSubmit}
                      disabled={disbaleBtn}
                    >
                      {toggleOtpInput
                        ? ProfileOtpconstant[localLang].Continue
                        : ProfileOtpconstant[localLang].GET_OTP}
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
