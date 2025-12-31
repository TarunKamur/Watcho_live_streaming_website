import styles from "@/components/otpVerify/otpVerify.module.scss";
import TextField from "@mui/material/TextField";
import { appConfig } from "@/config/app.config";
import { useEffect, useState, useRef } from "react";
import usePostApiMutate from "@/hooks/usePostApidata";
import Link from "next/link";
import { ImageConfig } from "@/config/ImageConfig";
import { unAuthorisedHandler } from "@/services/data-manager.service";
import {
  decryptData,
  encryptData,
  fromStyle,
  validateO,
} from "@/services/utility.service";
import { useStore } from "@/store/store";
import { getItem, setItem, deleteItem } from "@/services/local-storage.service";
import CloseIcon from "@mui/icons-material/Close";
import { useRouter } from "next/router";
import { OtpVerification  } from "@/.i18n/locale";
import Loader from "@/components/loader/loader.component";
import PinInput from "react-pin-input";
import { sendEvent } from "@/services/analytics.service";

const OtpVerify = ({
  otpData,
  callbacksuccess,
  returnBack,
  updateOtpCounts,
  otpResponse,
  otpMedium
}) => {
  const otpRef = useRef("");
  const [otp, setOtp] = useState("");
  const [otpV, setOtpV] = useState({ valid: false, error: "" });
  const [refkey, setrefkey] = useState("");
  const [timersend, setTimersend] = useState({
    timer: "00:30",
    endtimer: false,
  });
  const [startTimer, setStartTimer] = useState(false);
  let timer = 30;
  const [otpReponse, setOtpResponse] = useState();
  const [errorMessage, setErrorMessage] = useState("");
  const [newuser, setnewuser] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [resendOTPdata, setResendOtpData] = useState("");
  const { mutate: mutateDeleteAccount, data: deleteAcountData } =
    usePostApiMutate();
  const { mutate: mutateResend, data: apiResponseResend } = usePostApiMutate();
  const isUtUser = getItem("isUtuser");
  const { mutate: mutateSignup, data: apiResponsesignup } = usePostApiMutate();
  const { mutate: mutateSignupcomplete, data: apiResponseSignupComplete } =
    usePostApiMutate();
  const {
    mutate: mutateVerifyOTP,
    data: verifyOTPApiResponse,
    isLoading,
  } = usePostApiMutate();
  const { mutate: mutateGetOTP, data: otpGetResponse } = usePostApiMutate();
  const {
    state: { SystemFeature, SystemConfig, localLang },
  } = useStore();
  const { mutate: mutateSigninEnc, data: EncApiResponse } = usePostApiMutate();
  const { mutate: mutateSignupEnc, data: EncSignupApiResponse } =
    usePostApiMutate();
  const router = useRouter();
  const pinRef = useRef(null);
  useEffect(() => {
    if (otpData) {
      if (otpData?.from == "signup") {
        setStartTimer(true);
      } else if (otpData?.from == "signin") {
        setStartTimer(true);
      }
    }
  }, [otpData]);

  useEffect(() => {
    if (otpData) {
      if (otpData.from == "signup") {
        setStartTimer(true);
        // if (otpData.verification == "mobile") {
        //   const apiPayload = {
        //     context: "signup",
        //     mobile: otpData.data.mobile,
        //   };

        //   getOtp(apiPayload);
        // } else if (otpData.verification == "email") {
        //   const apiPayload = {
        //     context: "signup",
        //     email: otpData.data.email,
        //   };
        //   getOtp(apiPayload);
        // }
      }
      // else if (otpData.from == "signin") {
      //   if (otpData.verification == "mobile") {
      //     const apiPayload = {
      //       context: "login",
      //       mobile: otpData.data.mobile,
      //     };

      //     // apiData.login_mode = signInWithEmail ? "1" : apiData.login_mode;
      //     if (SystemFeature?.encryptApisList?.fields?.signin === "true") {
      //       const encryptObj = {
      //         data: encryptData(JSON.stringify(apiPayload)),
      //         metadata: encryptData(JSON.stringify({ request: "get/otp" })),
      //       };
      //       hitapiSiginEnc(encryptObj);
      //     } else {
      //       getOtp(apiPayload);
      //     }
      //   } else if (otpData.verification == "email") {
      //     const apiPayload = {
      //       context: "signin",
      //       email: otpData.data.email,
      //     };
      //     getOtp(apiPayload);
      //   }
      // }
      else if (otpData.from == "verify_signup") {
        if (otpData.verification == "mobile") {
          const apiPayload = {
            context: otpData?.context,
            mobile: otpData.data.mobile,
          };
          getOtp(apiPayload);
        } else if (otpData.verification == "email") {
          const apiPayload = {
            context: otpData?.context,
            email: otpData.data.email,
          };
          getOtp(apiPayload);
        }
      } else if (otpData.from == "delete_account") {
        const apiPayload = {
          context: "delete_account",
          mobile: otpData.data.mobile,
        };
        getOtp(apiPayload);
      } else if (otpData.from == "player") {
        const apiPayload = {
          context: otpData.context,
        };
        if (otpData.verification == "email") {
          apiPayload.email = otpData.data.email;
        } else if (otpData.verification == "mobile") {
          apiPayload.mobile = otpData.data.mobile;
        }
        getOtp(apiPayload);
      } else if (
        otpData.from == "forgot" ||
        otpData.from == "update_email" ||
        otpData.from == "update_mobile"
      ) {
        if (otpData.apiResponse) {
          let hideSuccessMessage = otpData.from == "forgot" ? true : false;
          validateResponse(otpData.apiResponse, hideSuccessMessage);
        }
      }
    }
  }, [otpData]);

  useEffect(() => {
    if (EncSignupApiResponse?.data) {
      const decrypteData = JSON.parse(
        decryptData(EncSignupApiResponse?.data?.data)
      );
      setResponseData(decrypteData);
    }
  }, [EncSignupApiResponse]);

  // useEffect(() => {
  //   if (otpData) {
  //     if (otpData.from == "signup") {
  //       if (otpData.verification == "mobile") {
  //         const apiPayload = {
  //           context: "signup",
  //           mobile: otpData.data.mobile,
  //         };
  //         getOtp(apiPayload);
  //       } else if (otpData.verification == "email") {
  //         const apiPayload = {
  //           context: "signup",
  //           email: otpData.data.email,
  //         };
  //         getOtp(apiPayload);
  //       }
  //     } else if (otpData.from == "signin") {
  //       if (otpData.verification == "mobile") {
  //         const apiPayload = {
  //           context: "login",
  //           mobile: otpData.data.mobile,
  //         };
  //         getOtp(apiPayload);
  //       } else if (otpData.verification == "email") {
  //         const apiPayload = {
  //           context: "signin",
  //           email: otpData.data.email,
  //         };
  //         getOtp(apiPayload);
  //       }
  //     } else if (otpData.from == "verify_signup") {
  //       if (otpData.verification == "mobile") {
  //         const apiPayload = {
  //           context: otpData?.context,
  //           mobile: otpData.data.mobile,
  //         };
  //         getOtp(apiPayload);
  //       } else if (otpData.verification == "email") {
  //         const apiPayload = {
  //           context: otpData?.context,
  //           email: otpData.data.email,
  //         };
  //         getOtp(apiPayload);
  //       }
  //     } else if (otpData.from == "delete_account") {
  //       const apiPayload = {
  //         context: "delete_account",
  //         mobile: otpData.data.mobile,
  //       };
  //       getOtp(apiPayload);
  //     } else if (otpData.from == "player") {
  //       const apiPayload = {
  //         context: otpData.context,
  //       };
  //       if (otpData.verification == "email") {
  //         apiPayload.email = otpData.data.email;
  //       } else if (otpData.verification == "mobile") {
  //         apiPayload.mobile = otpData.data.mobile;
  //       }
  //       getOtp(apiPayload);
  //     } else if (
  //       otpData.from == "forgot" ||
  //       otpData.from == "update_email" ||
  //       otpData.from == "update_mobile"
  //     ) {
  //       if (otpData.apiResponse) {
  //         validateResponse(otpData.apiResponse);
  //       }
  //     }
  //   }
  // }, [otpData]);

  useEffect(() => {
    if (otpResponse?.data) {
      if (
        otpGetResponse?.data.status == false &&
        (otpGetResponse?.data.error.code == -4 ||
          otpGetResponse?.data.error.code == -1000)
      ) {
        // sendEvent("Registration_Started", {
        //   registrationType: "Number",
        //   SourceURL: JSON.parse(localStorage.getItem("Page View"))?.currentPage,
        // });
        setnewuser(true);
        signup();
        otpData.from = "signup";
      }
      validateResponse(otpGetResponse);
    }
  }, [otpResponse]);

  useEffect(() => {
    if (apiResponsesignup?.data.status) {
      sendEvent("Registration_Complete", {
        userId: "",
        status: "true",
        SourceURL: JSON.parse(localStorage.getItem("Page View"))?.currentPage,
      });
      const date = new Date();
      const formattedDate = date
        .toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
        .replace(/ /g, "-");
      sendBranchEvent("Registration_Complete", {
        userCountry: getItem("LocationData")?.ipInfo?.country || "NA",
        registrationDate: formattedDate,
      });
      setrefkey(apiResponsesignup?.data.response.details.referenceKey);
    }
  }, [apiResponsesignup]);

  const validateResponse = (apiRes, hideSuccessMessage = false) => {
    if (apiRes?.data?.status) {
      // updateOtpCounts((prevCounter) => prevCounter + 1);
      setTimersend({ timer: "00:30", endtimer: false });
      timer = apiRes?.data?.response.resendTime
        ? apiRes.data.response.resendTime
        : 30;
      // console.log(apiRes?.data?.response, "repsonse---");
      setOtpResponse(apiRes.data.response);
      setErrorMessage("");
      if (!hideSuccessMessage) {
        setSuccessMessage(apiRes.data.response.message);
      }
      clearingSuccessMessage();
      setStartTimer(true);
    } else {
      setSuccessMessage("");
      // console.log("error", apiRes?.data);
      if (
        apiRes?.data?.error?.code !== -4 &&
        apiRes?.data?.error?.code != -1000
      ) {
        setErrorMessage(apiRes?.data?.error?.message);
      }

      clearingErrorMessage();
    }
  };

  useEffect(() => {
    if (apiResponseResend?.data) {
      setResendOtpData(apiResponseResend?.data?.response);
      validateResponse(apiResponseResend);
      // if (!!apiResponseResend?.data?.status) {
      //   setTimersend({timer: "00:30",endtimer: false})
      //   timer =  apiResponseResend?.data?.response.resendTime ?  apiResponseResend.data.response.resendTime : 30
      //   setOtpResponse(apiResponseResend.data.response);
      //   setErrorMessage("");
      //   setSuccessMessage(apiResponseResend.data.response.message)
      //   clearingSuccessMessage()
      //   setStartTimer(true)
      // }else{
      //   setSuccessMessage('');
      //   setErrorMessage(apiResponseResend?.data?.error.message)
      //   clearingErrorMessage()
      // }
    }
  }, [apiResponseResend]);

  const getOtp = (apiData) => {
    const url = `${process.env.initJson.api}/service/api/auth/get/otp`;
    mutateGetOTP({ url, apiData });
  };
  const signup = () => {
    // setSignUpData(data);
    const apiPayload = {
      additional_params: {},
      app_version: "",
      cookie: "",
      manufacturer: "123",
      os_version: "",
      referral_id: "",
      referral_type: "",
      // first_name: data.firstName || "",
      // last_name: data.lastName || "",
      // email: data.email || "",
      mobile: otpData.data.mobile ? `${otpData.data.mobile}` : "",
      password: "Chaupal@123",
    };

    apiPayload.additional_params =
      SystemFeature?.encryptApisList?.fields?.signup === "true"
        ? JSON.stringify(apiPayload.additional_params)
        : apiPayload.additional_params;
    if (SystemFeature?.encryptApisList?.fields?.signup === "true") {
      apiPayload.is_header_enrichment = "false";
      const encryptObj = {
        data: encryptData(JSON.stringify(apiPayload)),
        metadata: encryptData(JSON.stringify({ request: "signup/validate" })),
      };
      hitapiSigupEnc(encryptObj);
    } else {
      apiPayload.is_header_enrichment = false;
      const url = `${process.env.initJson.api}/service/api/auth/signup/validate`;
      mutateSignup({ url, apiData: apiPayload });
    }
  };

  const hitapiSigupEnc = (apiData) => {
    const url = `${process.env.initJson.api}/service/api/v1/send`;
    mutateSignupEnc({ url, apiData });
  };

  const verifyOTP = (event) => {
    event.preventDefault();
    sendEvent("signin_OTP", {
      action: "Verify_OTP",
    });
    setErrorMessage("");
    const isValidOtp = validateOtp();
    if (isValidOtp) {
      if (newuser) {
        const apiPayload = {
          otp: otp.toString(),
          reference_key: refkey,
        };

        const url = `${process.env.initJson.api}/service/api/auth/signup/complete`;
        mutateSignupcomplete({ url, apiData: apiPayload });
        return;
      }
      deleteItem('isNewUser');
      if(otpData?.data?.referenceKey){
        setItem('isNewUser', true)
      }
      if (otpData.from === "signup") {
        const postData = {
          context: otpData.context,
          reference_key: otpData?.data?.referenceKey,
        };
        if (SystemFeature?.encryptApisList?.fields?.signup === "true") {
          postData.otp = otp;
          const encryptObj = {
            data: encryptData(JSON.stringify(postData)),
            metadata: encryptData(
              JSON.stringify({ request: "signup/complete" })
            ),
          };
          hitVerifyOTPApi("v1/send", encryptObj);
        } else {
          postData.otp = parseInt(otp);
          hitVerifyOTPApi("auth/signup/complete", postData);
        }
      } else if (otpData.from === "verify_signup") {
        if (otpData.verification == "mobile") {
          const postData = {
            context: otpData.context,
            mobile: otpData?.data?.mobile,
            otp: parseInt(otp),
          };
          hitVerifyOTPApi("auth/verify/otp", postData);
        } else {
          const postData = {
            context: otpData.context,
            email: otpData?.data?.email,
            otp: parseInt(otp),
          };
          hitVerifyOTPApi("auth/verify/otp", postData);
        }
      } else if (otpData.from === "signin") {
        if (otpData.verification == "mobile") {
          const encPostData = {
            login_id: otpData.data.mobile,
            manufacturer: "123",
            login_mode: "2",
            // additional_params: { isOptedForPromotions: "true" },
            login_key: otp,
            os_version: "10",
            app_version: "1",
          };

          const postData = {
            login_id: otpData.data.mobile,
            manufacturer: "123",
            login_mode: 2,
            additional_params: { isOptedForPromotions: "true" },
            login_key: otp,
          };

          if (SystemFeature?.encryptApisList?.fields?.signin === "true") {
            const encryptObj = {
              data: encryptData(JSON.stringify(encPostData)),
              metadata: encryptData(JSON.stringify({ request: "signin" })),
            };
            // hitVerifyOTPApiEnc("v1/send",encryptObj)
            // hitapiSiginEnc("v1/send",encryptObj)
            hitapiSiginEnc(encryptObj);
          } else {
            hitVerifyOTPApi("auth/v1/signin", postData);
          }
        } else {
          const postData = {
            context: otpData.context,
            email: otpData?.data?.email,
            otp: parseInt(otp),
          };
          hitVerifyOTPApi("auth/verify/otp", postData);
        }
      } else if (otpData.from === "forgot" || otpData.from === "player") {
        if (otpData.verification == "mobile") {
          const postData = {
            context: otpData.context,
            mobile: otpData?.data?.mobile,
            otp: parseInt(otp),
          };
          hitVerifyOTPApi("auth/verify/otp", postData);
        } else {
          const postData = {
            context: otpData.context,
            email: otpData?.data?.email,
            otp: parseInt(otp),
          };
          hitVerifyOTPApi("auth/verify/otp", postData);
        }
      } else if (otpData.from === "update_email") {
        const postData = {
          context: otpData.context,
          otp: parseInt(otp),
          new_identifier: otpData?.data?.newemail || otpData?.data?.email,
        };
        if (otpData?.data?.mobile) {
          postData.mobile = otpData?.data?.mobile;
        } else postData.email = otpData?.data?.email;
        hitVerifyOTPApi("auth/verify/otp", postData);
      } else if (otpData.from === "update_mobile") {
        const postData = {
          context: otpData.context,
          otp: parseInt(otp),
          new_identifier: otpData?.data?.newmobile || otpData?.data?.mobile,
        };
        if (otpData?.data?.email) {
          postData.email = otpData?.data?.email;
        } else postData.mobile = otpData?.data?.mobile;
        hitVerifyOTPApi("auth/verify/otp", postData);
      } else if (otpData.from === "delete_account") {
        const postData = {
          context: otpData.context,
          mobile: otpData?.data?.mobile,
          otp: parseInt(otp),
          new_identifier: otpData?.data?.mobile,
        };
        hitVerifyOTPApi("auth/verify/otp", postData);
      }
    }
  };

  const hitVerifyOTPApi = (urlPostfix, apiData) => {
    const url = `${process.env.initJson.api}/service/api/${urlPostfix}`;
    mutateVerifyOTP({ url, apiData });
  };

  const hitapiSiginEnc = (apiData) => {
    const url = `${process.env.initJson.api}/service/api/v1/send`;
    mutateSigninEnc({ url, apiData });
  };

  useEffect(() => {
    if (EncApiResponse?.data) {
      const decrypteData = JSON.parse(decryptData(EncApiResponse?.data?.data));
      // console.log(decrypteData, "decrypt data----")
      setResponseData(decrypteData);
    }
  }, [EncApiResponse]);

  const deleteAccountApi = () => {
    const apiData = {
      otp: parseInt(otp),
      mobile: otpData.data.mobile,
      context: "delete_account",
    };
    const url = `${process.env.initJson.api}/service/api/auth/delete/account`;
    mutateDeleteAccount({ url, apiData });
  };

  const clearingErrorMessage = () => {
    const init1 = setTimeout(() => {
      setErrorMessage("");
      clearTimeout(init1);
    }, 5000);
  };

  const clearingSuccessMessage = () => {
    const init1 = setTimeout(() => {
      setSuccessMessage("");
      clearTimeout(init1);
    }, 5000);
  };

  useEffect(() => {
    if (verifyOTPApiResponse?.data) {
      //  verify OTP
      if (verifyOTPApiResponse?.data?.status) {
        let registration_method = "social";
          if (otpData.verification === "email") {
            registration_method = "email";
          } else if (otpData.verification === "mobile") {
            registration_method = "phone";
          }
          sendEvent("OTP_Verified", {
            ctEventDataParam: {
              registration_method: registration_method,
              otp_medium: otpMedium && otpMedium?.current ? otpMedium.current : "mobile"
            }
          });
      }
      setResponseData(verifyOTPApiResponse);
      if (isUtUser) {
        deleteAccountApi();
      }
    }
  }, [verifyOTPApiResponse]);

  useEffect(() => {
    if (apiResponseSignupComplete?.data) {
      setResponseData(apiResponseSignupComplete);
      if (isUtUser) {
        deleteAccountApi();
      }
      if (apiResponseSignupComplete?.data.status) {
         let registration_method = "social";
        if (otpData.verification === "email") {
          registration_method = "email";
        } else if (otpData.verification === "mobile") {
          registration_method = "phone";
        }
        sendEvent("OTP_Verified", {
          ctEventDataParam: {
            registration_method: registration_method,
            otp_medium: otpMedium && otpMedium?.current ? otpMedium.current : "mobile"
          }
        });
        sendEvent("Registration_Complete", {
          userId: "",
          status: "true",
          SourceURL: JSON.parse(localStorage.getItem("Page View"))?.currentPage,
        });
        sendBranchEvent("Registration_Complete", {
          userCountry: "india",
          registrationDate: formattedDate,
        });
        router.push("/");
      }
    }
  }, [apiResponseSignupComplete]);
  useEffect(() => {
    if (deleteAcountData?.data) {
      if (deleteAcountData?.data?.data?.status) {
        sendEvent("Account_Delete", {});
        if (!!isUtUser || otpData.from === "update_email") {
          window.location.href = SystemConfig?.configs?.siteURL;
        } else {
          router.push("/");
        }
      }
    }
  }, [deleteAcountData]);

  // const setResponseData = (res) => {
  //   if (SystemFeature?.encryptApisList?.fields?.signup === "true") {
  //     if (otpData.from === "signup") {
  //       res = {
  //         data: JSON.parse(decryptData(res?.data?.data)),
  //       };
  //     }
  //   }
  //   if (res?.data?.status) {
  //     if (otpData.from == "forgot") {
  //       callbacksuccess({ otp: parseInt(otp) });
  //     } else if (otpData.from == "delete_account") {
  //       callbacksuccess({ otp: parseInt(otp) });
  //     } else if (SystemFeature?.encryptApisList?.fields?.signup === "true") {
  //       callbacksuccess(res?.data?.response);
  //     } else {
  //       callbacksuccess(res?.data?.response);
  //     }
  //   } else if (res?.data?.error && res?.data?.error?.code === 401) {
  //     unAuthorisedHandler();
  //   } else {
  //     setSuccessMessage("");
  //     setErrorMessage(res?.data?.error?.message);
  //     clearingErrorMessage();
  //   }
  // };

  const setResponseData = (res) => {
    if (
      otpData.from === "signup" &&
      SystemFeature?.encryptApisList?.fields?.signup === "true"
    ) {
      if (otpData.from === "signup") {
        res = {
          data: JSON.parse(decryptData(res?.data?.data)),
        };
        if (res?.data?.status == false || res?.data?.error) {
          sendEvent("login_errors", {
            error_message: res?.data?.error
          });
          setOtpV({ valid: false, error: res?.data?.error?.message });
        } else {
          sendEvent("otp_verification", {
            status: "success",
            accountFlat: "singup",
            action: "verify otp",
          });
          callbacksuccess(res?.data?.response);
        }
      }
    } else if (
      otpData.from === "signin" &&
      SystemFeature?.encryptApisList?.fields?.signin == "true"
    ) {
      if (res?.status == false || res?.error) {
        if (res?.error && res?.error?.code === 101) {
                   setItem("mobile", otpData.data.mobile);
                    setItem("authtoken", res?.error?.details?.auth_token);
                    setItem("maxSessionCount", res?.error?.details?.maxSessionCount);
                    router.push("/manage_devices");
                  }
                  else{
                    sendEvent("login_errors", {
                      error_message: res?.error?.message
                    });
                    setOtpV({ valid: false, error: res?.error?.message });
                  }
      } else {
        // sendEvent("otp_verification", {
        //   status: "success",
        //   accountFlat: "singup",
        //   action: "verify otp",
        // });
        callbacksuccess(res);
      }
    } else if (
      res?.data?.status ||
      res?.response?.message === "Login Successful."
    ) {
      if (otpData.from == "forgot") {
        callbacksuccess({ otp: parseInt(otp) });
      } else if (otpData.from == "delete_account") {
        callbacksuccess({ otp: parseInt(otp) });
        sendEvent("otp_verification", {
          status: "success",
          accountFlat: "delete",
          action: "verify otp",
        });
      } else if (SystemFeature?.encryptApisList?.fields?.signup === "true") {
        callbacksuccess(res?.data?.response);
      } else {
        sendEvent("otp_verification", {
          status: "success",
          accountFlat: otpData?.context,
          action: "verify otp",
        });
        callbacksuccess(res?.data?.response, otpData?.context);
      }
    } else if (res?.data?.error && res?.data?.error?.code === 401) {
      sendEvent("login_errors", {
        error_message: res?.data?.error?.message || "Invalid OTP",
      });
      unAuthorisedHandler();
    } else if (res?.data?.error && res?.data?.error?.code === 101) {
      setItem("mobile", otpData.data.mobile);
      setItem("authtoken", res?.data?.error?.details?.auth_token);
      setItem("maxSessionCount", res?.data?.error?.details?.maxSessionCount);
      router.push("/manage_devices");
    } else {
      sendEvent("login_errors", {
        error_message: res?.data?.error?.message || "Invalid OTP",
      });
      setSuccessMessage("");
      setErrorMessage(res?.data?.error?.message);
      clearingErrorMessage();
    }
  };
  useEffect(() => {
    if (startTimer) {
      const interval = setInterval(() => {
        timer = --timer;
        const minutes = Math.floor(timer / 60);
        const remainingSeconds = timer % 60;
        const formattedMinutes = String(minutes).padStart(2, "0");
        const formattedSeconds = String(remainingSeconds).padStart(2, "0");
        const formattedTime = `${formattedMinutes}:${formattedSeconds}`;
        setTimersend({ timer: formattedTime, endtimer: false });
        if (timer == 0) {
          clearInterval(interval);
          setTimersend({ timer: "00:30", endtimer: true });
          setStartTimer(false);
        }
      }, 1000);
      return () => {
        !!interval && clearInterval(interval);
      };
    }
  }, [startTimer]);

  const validateOtp = () => {
    const result = validateO(
      otp,
      appConfig.otpMinLength,
      appConfig.otpMaxLength,
      localLang
    );
    setOtpV(result);
    return result.valid;
  };

  const resendOtp = (e) => {
    e.preventDefault();
    sendEvent("signin_OTP", {
      action: "Resend_OTP",
    });
    setOtp("");
    setOtpV({ valid: false, error: "" });
    pinRef.current?.clear();
    let apiData = {};
    if (otpData?.from == "signin") {
      apiData["reference_id"] =
        resendOTPdata?.referenceId || otpResponse?.referenceId;
    } else if (otpData?.from == "signup") {
      apiData["reference_id"] =
        resendOTPdata?.referenceId || parseInt(otpData?.data?.referenceId);
    } else if (
      otpData?.from == "update_email" ||
      otpData?.from == "update_mobile" ||
      otpData?.from == "forgot"
    ) {
      apiData["reference_id"] =
        resendOTPdata?.referenceId ||
        parseInt(otpData?.apiResponse?.data?.response?.referenceId);
    }

    const url = `${process.env.initJson.api}/service/api/auth/resend/otp`;
    mutateResend({ url, apiData });
  };

  const goback = (type = "mobile") => {
    sendEvent("signin_OTP", {
      action: type === "mobile" ? "change_mobile" : "change_email",
    });
    returnBack();
  };
  const handleOtp = (otp) => {
    // console.log("otp", otp);
    setOtp(otp);
    // const isPinComplete = otp.every(value => value !== '')
    // setIsPinCompleted(isPinComplete)
    // if(!isPinComplete){
    //     setErrorMsg("Please enter a valid pin.");
    // }
    // else{
    //     setErrorMsg("");
    // }
  };
  return (
    <div className={`${styles.otp_main}`}>
      <div className={` ${styles.otp_cont}`}>
        <div className={`${styles.otp_inner}`}>
          <div className={`${styles.signinlogo}`}>
            <Link href="/" aria-label="app logo" 
             onClick={(e) => { if(window.innerWidth<=1025){
              e.preventDefault();
             }else{
              router.push("/");
             }
              }}
            >
              <img
                className={`${styles.signin_logo}`}
                src={ImageConfig?.logo}
                alt="app-logo"
              />
            </Link>
          </div>
          <h1 className={`${styles.p_title}`}>
            {OtpVerification[localLang].Enter_One_Time_Passcode}
          </h1>
          {/* {otpData.from == 'delete_account' && */}
          {/* <CloseIcon className={`${styles.cross_icon}`} onClick={goback} /> */}
          {/* } */}
          <div className={`${styles.m_change}`}>
            <p className={`${styles.sub_heading}`}>{otpData?.data?.title1}</p>
            {/* <h4 onClick={goback}>Change</h4> */}
          </div>
          <form onSubmit={verifyOTP}>
            <div className={` ${styles.forgot} `}>
              <div className={` ${styles.pininput} `}>
                <PinInput
                  ref={pinRef}
                  length={4}
                  initialValue=""
                  inputStyle={{
                    transition: "none",
                    transform: "none",
                    boxShadow: "none",
                    outline: "none",
                    WebkitAppearance: "none",
                    MozAppearance: "textfield",
                    appearance: "none",
                    caretColor: "black",
                    verticalAlign: "middle",
                    lineHeight: "1",
                    boxSizing: "border-box",
                  }}
                  values={otp}
                  onChange={(value, index, otp) => handleOtp(value)}
                  style={{ padding: "10px 0px" }}
                  type="numeric"
                  inputMode="numeric"
                  onComplete={(value, index) => {
                    handleOtp(value);
                  }}
                  autoSelect={false}
                  regexCriteria={/^[ A-Za-z0-9_@./#&+-]*$/}
                />
              </div>
              {/* <TextField
                fullWidth
                id="otp"
                key="otp"
                label="OTP"
                name="otp"
                margin="normal"
                variant="outlined"
                type="number"
                sx={fromStyle}
                inputRef={otpRef}
                onBlur={validateOtp}
                onKeyDown={(e) => {
                  if ([38, 40].indexOf(e.keyCode) > -1) {
                    e.preventDefault();
                  }
                }}
                onWheel={(e) => e.target.blur()}
                inputProps={{ maxLength: appConfig.otpMaxLength }}
                onFocus={() => setOtpV({ valid: true, error: "" })}
              /> */}
              {/* <div className={` ${styles.valid_error} `}>{otpV.error}</div> */}
              {!timersend.endtimer ? (
                <span className={`${styles.resendCode} ${styles.resendCount} `}>
                  <p>{timersend.timer} </p>
                  <img
                    src="https://d3pzsvccentnu6.cloudfront.net/images/or_resendotp.svg"
                    alt="or_resend"
                  />{" "}
                  {OtpVerification[localLang].RESEND_OTP}
                  {/* {OtpVerification[localLang].secs} */}
                </span>
              ) : (
                <span
                  onClick={resendOtp}
                  className={` ${styles.valid_error}  ${styles.resendCode} `}
                >
                  {OtpVerification[localLang].RESEND_OTP}
                </span>
              )}
            </div>

            <div className={`${styles.text_danger1}`}>
              <span>{errorMessage}</span>
              <div className={` ${styles.valid_error} `}>{otpV.error}</div>
            </div>
            <div className={`${styles.text_success1}`}>
              <span>{successMessage}</span>
            </div>
            <button
              className={` ${styles.button}`}
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader type="button" />
              ) : (
                OtpVerification[localLang].Verify
              )}
            </button>
          </form>
          <div className={` ${styles.signin_footer}`}>
            <p className={` ${styles.md_label}`}>
              {(otpData?.from === "signup" ||
                otpData?.from === "signin" ||
                otpData?.from === "forgot") &&
                otpData?.verification == "mobile" && (
                  <span onClick={ () => goback("mobile")}>
                    {OtpVerification[localLang].Change_Mobile_Number}
                  </span>
                )}
              {(otpData?.from === "signup" ||
                otpData?.from === "signin" ||
                otpData?.from === "forgot") &&
                otpData?.verification == "email" && (
                  <span onClick={ () => goback("email")}>
                    {OtpVerification[localLang].Change_Email_Id}
                  </span>
                )}
            </p>
          </div>

          {otpData.from != "forgot" &&
            otpData.from != "update_email" &&
            otpData.from != "update_mobile" && (
              <div className={` ${styles.signin_footer}`}>
                {/* <p className={` ${styles.sm_label}`}>
                  {
                    OtpVerification[localLang]
                      .By_Continuing_you_agree_to_brand_name
                  }
                  <Link
                    href="https://about.chaupal.tv/terms-conditions/"
                    target="_blank"
                    className={styles.linkTerms}
                  >
                    {OtpVerification[localLang].Terms_and_Conditions}
                  </Link>
                  {OtpVerification[localLang].And}
                  <Link href="https://about.chaupal.tv/privacy-policy/" target="_blank">
                    {OtpVerification[localLang].Privacy_Policy}
                  </Link>
                </p> */}
                <p className={` ${styles.sm_label}`}>
                  <label className={styles.checkboxWrapper}>
                    <input type="checkbox" defaultChecked disabled />
                    <span className={styles.customBox}></span>
                  </label>
                  {
                    OtpVerification[localLang]
                      .By_Signing_in_you_agree_to_brand_name
                  }
                  <Link
                    href="https://about.chaupal.tv/terms-conditions/"
                    target="_blank"
                    className={styles.link}
                  >
                    {OtpVerification[localLang].Terms_and_Conditions}
                  </Link>
                  {OtpVerification[localLang].And}
                  <br />
                  <Link
                    href="https://about.chaupal.tv/privacy-policy/"
                    target="_blank"
                    className={styles.link}
                  >
                    {OtpVerification[localLang].Privacy_Policy}
                  </Link>
                  {OtpVerification[localLang].Confirm_acceptance}
                </p>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default OtpVerify;
