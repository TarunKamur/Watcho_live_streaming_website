/* eslint-disable react-hooks/exhaustive-deps */
import Link from "next/link";
import Button from "@mui/material/Button";
import ButtonGroup from "@mui/material/ButtonGroup";
import styles from "@/components/signin/signin.module.scss";
import { useRouter } from "next/router";
import { useEffect, useState, useRef } from "react";
import { actions, useStore } from "@/store/store";
import usePostApiMutate from "@/hooks/usePostApidata";
import { ImageConfig } from "@/config/ImageConfig";
import {
  setItemEnc,
  getItem,
  setItem,
  setNookie,
  getNookie,
} from "@/services/local-storage.service";
import {
  handleTokenError,
  unAuthorisedHandler,
} from "@/services/data-manager.service";
import { appConfig } from "@/config/app.config";
import {
  decryptData,
  encryptData,
  fromStyle,
  validateE,
  validateM,
  validateP,
} from "@/services/utility.service";
import { Forgotpassword, signinconstant } from "@/.i18n/locale";
import dynamic from "next/dynamic";
import {
  sendBranchEvent,
  sendEvent,
  setUserSession,
} from "@/services/analytics.service";
import { useForm } from "react-hook-form";
import Loader from "../loader/loader.component";
import CustomTextField from "../reactHookFormFields/CustomTextField";
import MobileNumberField from "../reactHookFormFields/MobileNumberField";
import PasswordField from "../reactHookFormFields/PasswordField";
import { loginEventData } from "@/services/analytics.service";
import useGetApiMutate from "@/hooks/useGetApidata";

// import SocialLogin from "../social-login/socialLogin.component";
// import OtpVerify from "../otpVerify/otpVerify.component";
// import AdditionalUserData from "../additionalUserdata/additionalUserData.component";

const OtpVerify = dynamic(
  () => import("@/components/otpVerify/otpVerify.component")
);

const SocialLogin = dynamic(
  () => import("@/components/social-login/socialLogin.component")
);

const AdditionalUserData = dynamic(
  () => import("@/components/additionalUserdata/additionalUserData.component")
);

const SignInVestaImage = dynamic(
  () => import("@/components/signinVestaImage/signin-vesta-image.component")
);

const SignIn = () => {
  // console.log(appConfig?.signin?.primary);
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
  const mounted = useRef(false);
  const [signInWithEmail, setSignInWithEmail] = useState(
    appConfig?.signin?.primary === "email"
  );
  const [selectCountry, setSelectCountry] = useState("");
  const [otpData, setOtpData] = useState();
  // const [newuser,setnewuser]=useState(false)
  const [socialUserDetails, setSocialUserDetails] = useState();
  const [continueSocial, setContinueSocial] = useState(0);
  const [navtoVerifyOTP, setNavtoVerifyOTP] = useState(false);
  const [inputData, setInputData] = useState({});
  // const [refkey,setrefkey]=useState("")
  const [mobileRegExp, setMobileRegExp] = useState("");
  const [enableverify, setEnableVerify] = useState(true);
  const otpMedium = useRef('mobile');

  const {
    mutate: mutateSignin,
    data: apiResponse,
    isLoading,
  } = usePostApiMutate();
  // const {
  //   mutate: mutateSignupcomplete,
  //   data: apiResponseSignupComplete,
  // } = usePostApiMutate();
  const { mutate: mutateSignup, data: apiResponsesignup } = usePostApiMutate();
  const { mutate: mutateSigninEnc, data: EncApiResponse } = usePostApiMutate();
  const { mutate: mutateGetOTP, data: otpGetResponse } = usePostApiMutate();
  const { mutate: mutateCheckNewUser, data: checkNewUserResponse } =
    useGetApiMutate();
  const { mutate: mutateSignupEnc, data: EncSignupApiResponse } =
    usePostApiMutate();

  const [otpReponse, setOtpResponse] = useState();

  const [userRes, setUserRes] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isIndia, setisIndia] = useState(false);
  const [counter, setCounter] = useState(0);
  const router = useRouter();
  const [emailPasswordEnabled, setEmailPasswordEnabled] = useState(false);
  const [isNewUser, setIsNewUser] = useState(true);
  const [isValidField, setIsValidField] = useState({
    mobile: false,
    email: false,
  });

  const onboardingContent = localStorage.getItem("Onboarding Started") ?  JSON.parse(localStorage.getItem("Onboarding Started")) : {};
  const {
    register,
    handleSubmit,
    clearErrors,
    formState: { errors },
    trigger,
    setValue,
    setError,
  } = useForm({ mode: "onChange", shouldFocusError: false });
  const [visibility, setVisibility] = useState({
    password: false,
  });

  const toggleVisibility = (key) => {
    setVisibility((prevState) => ({
      ...prevState,
      [key]: !prevState[key],
    }));
  };

  useEffect(() => {
    if (selectCountry) {
      clearErrors("mobile");
      setMobileRegExp(selectCountry?.mobileRegex || "");
    }
  }, [selectCountry]);

  useEffect(() => {
    const { data } = getItem("LocationData") || {};
    if (data?.ipInfo.countryCode == "IN") {
      setisIndia(true);
    }
    if (
      SystemFeature?.globalsettings?.fields?.isEmailSupported !== "true" &&
      appConfig.signin.primary == "email"
    ) {
      setSignInWithEmail(true);
    } else if (
      SystemFeature?.globalsettings?.fields?.isMobileSupported !== "true" &&
      appConfig.signin.primary == "mobile"
    ) {
      setSignInWithEmail(false);
    } else {
      setSignInWithEmail(
        SystemFeature?.globalsettings?.fields?.isEmailSupported !== "true"
      );
    }
  }, [SystemFeature]);

  const onSubmit = (data) => {
    // console.log(data,"data---")
    setItem("mobileNo", data?.mobile);
    setItem("email", data?.email);
    // setItem("password", data?.password);
    // let dataanalytics = {
    //   "CT Soruce": "Web",
    //   UserId: "NA",
    //   "register type": signInWithEmail ? "email" : "mobile",
    //   SourceURL:
    //     JSON.parse(localStorage.getItem("Page_view"))?.CurrentScreen ||
    //     "https://www.news9plus.com/login",
    // };
    // sendEvent("Login_initiated", dataanalytics);
    if (signInWithEmail && !emailPasswordEnabled) {
      handleEmailPasswordEnable();
      return;
    }
    setInputData(data);
    if (isLoading) return;
    let fd;
    {
      signInWithEmail
        ? (fd = {
            from: "signin",
            verification: "email",
            context: "login",
            data: {
              title1: `${Forgotpassword[localLang].Otp_sent_to_your_email} ${data?.mobile}`,
              mobile: `${data.mobile}`,
            },
          })
        : (fd = {
            from: "signin",
            verification: "mobile",
            context: "login",
            data: {
              title1: `${Forgotpassword[localLang].Otp_sent_to_your_mobile} ${data?.mobile}`,
              mobile: `${selectCountry.isdCode}${data.mobile}`,
            },
          });
    }
    const apiData = {
      login_id: signInWithEmail
        ? data.email
        : `${selectCountry.isdCode}-${data.mobile}`,
      login_key: data.password,
      manufacturer: "123",
    };
    if (SystemFeature?.encryptApisList?.fields?.signin === "true") {
      if (!signInWithEmail) {
        // console.log("signin with mobile")
        //   const encryptObj = {
        //     data: encryptData(JSON.stringify(apiData)),
        //     metadata: encryptData(JSON.stringify({ request: "signin" })),
        //   };
        //   hitapiSiginEnc(encryptObj);
        setOtpData(fd);
        setEnableVerify(false);
      } else {
        apiData.login_mode = "1";
        const encryptObj = {
          data: encryptData(JSON.stringify(apiData)),
          metadata: encryptData(JSON.stringify({ request: "signin" })),
        };
        hitapiSiginEnc(encryptObj);
      }
    } else {
      apiData.login_mode = 1;
      if (signInWithEmail) {
        hitapiSigin(apiData);
      } else {
        const fd = {
          from: "signin",
          verification: "mobile",
          context: "login",
          data: {
            title1: `${Forgotpassword[localLang].Otp_sent_to_your_mobile} ${data.mobile}`,
            // title1: `${Forgotpassword[localLang].Otp_sent_to_your_mobile} ${data.mobile}`,
            mobile: `${selectCountry.isdCode}${data.mobile}`,
            // email
          },
        };
        setEnableVerify(false);
        setOtpData(fd);
      }
    }
  };

  const hitapiSigin = (apiData) => {
    const url = `${process.env.initJson.api}/service/api/auth/v1/signin`;
    mutateSignin({ url, apiData });
  };

  const hitapiSiginEnc = (apiData) => {
    const url = `${process.env.initJson.api}/service/api/v1/send`;
    mutateSigninEnc({ url, apiData });
  };

  useEffect(() => {
    if (apiResponsesignup?.data) {
      if (
        apiResponsesignup?.data?.status &&
        apiResponsesignup?.data?.response?.userDetails?.userId
      ) {
        setResponseData(apiResponsesignup?.data);
        return;
      }
      let mobile = getItem("mobileNo");
      let email = getItem("email");
      const fd = {
        from: "signup",
        verification: signInWithEmail ? "email" : "mobile",
        context: "signup",
        data: {
          // title1: signInWithEmail
          //   ? `${Forgotpassword[localLang].Otp_sent_to_your_email}  ${email.slice(0, 5)}******${email.substring(8)}`
          //   : `${Forgotpassword[localLang].Otp_sent_to_your_mobile} ******${mobile.slice(mobile.length - 4)}`,
          title1: signInWithEmail
            ? `${Forgotpassword[localLang].Otp_sent_to_your_email}  ${email}`
            : `${Forgotpassword[localLang].Otp_sent_to_your_mobile} ${mobile}`,
          mobile: mobile,
          email: mobile,
          referenceKey:
            apiResponsesignup?.data?.response?.details?.referenceKey,
          referenceId:
            apiResponsesignup?.data?.response?.details?.otpReferenceId,
          // email: getItem("mobileNo"),
        },
      };
      setEnableVerify(true);
      setOtpData(fd);
      otpMedium.current = apiResponsesignup?.data?.response?.details?.targetType || "mobile"
    }
  }, [apiResponsesignup]);

  useEffect(() => {
    if (EncSignupApiResponse?.data) {
      const decrypteData = JSON.parse(
        decryptData(EncSignupApiResponse?.data?.data)
      );
      if (
        decrypteData?.status &&
        decrypteData?.response?.userDetails?.userId
      ) {
        setResponseData(decrypteData);
        return;
      }
      let mobile = getItem("mobileNo");
      let email = getItem("email");
      const fd = {
        from: "signup",
        verification: signInWithEmail ? "email" : "mobile",
        context: "signup",
        data: {
          title1: signInWithEmail
            ? `${Forgotpassword[localLang].Otp_sent_to_your_email}  ${email}`
            : `${Forgotpassword[localLang].Otp_sent_to_your_mobile} ${mobile}`,
          mobile: mobile,
          email: mobile,
          referenceKey: decrypteData?.response?.details?.referenceKey,
          referenceId: decrypteData?.response?.details?.otpReferenceId,
        },
      };
      setEnableVerify(true);
      setOtpData(fd);
      otpMedium.current = decrypteData?.response?.details?.targetType || "mobile"
    }
  }, [EncSignupApiResponse]);

  // useEffect(() => {
  //   if (EncApiResponse?.data) {
  //     const decrypteData = JSON.parse(decryptData(EncApiResponse?.data?.data));
  //     setResponseData(decrypteData);
  //   }
  // }, [EncApiResponse]);

  useEffect(() => {
    if (EncApiResponse?.data && !signInWithEmail) {
      const decrypteData =
        EncApiResponse?.data?.data &&
        JSON.parse(decryptData(EncApiResponse?.data?.data));
      if (decrypteData?.response?.context == "login") {
        setEnableVerify(true);
        setOtpResponse(decrypteData?.response);
      } else if (decrypteData?.status == false || decrypteData?.error) {
        if (decrypteData?.error?.code == -4) {
          setEnableVerify(true);
          signup();
        } else {
          setEnableVerify(false);
          setErrorMessage(decrypteData?.error?.message);
        }
        // let dataanalytics = {
        //   "CT Soruce": "home",
        //   "register type": signInWithEmail ? "email" : "mobile",
        //   SourceURL:
        //     JSON.parse(localStorage.getItem("Page View"))?.currentPage ||
        //     "https://www.news9plus.com/login",
        //   status: decrypteData?.response?.status,
        //   FailureReason: decrypteData?.response?.error?.message,
        //   Errorcode: decrypteData?.response?.error?.code,
        // };
        // sendEvent("Login_failed", dataanalytics);
        // setErrorMessage(decrypteData?.error?.message);
      } else {
        setResponseData(decrypteData);
      }
    } else if (EncApiResponse?.data && signInWithEmail) {
      const decrypteData =
        EncApiResponse?.data?.data &&
        JSON.parse(decryptData(EncApiResponse?.data?.data));
      if (decrypteData?.status == false || decrypteData?.error) {
        if (
          decrypteData?.error?.code == -4 ||
          decrypteData?.error?.code == -1000
        ) {
          signup();
        }
        // let dataanalytics = {
        //   "CT Soruce": "home",
        //   UserId: "",
        //   "register type": signInWithEmail ? "email" : "mobile",
        //   SourceURL: "home",
        //   status: EncApiResponse?.status,
        //   FailureReason: EncApiResponse?.error?.message,
        //   Errorcode: EncApiResponse?.error?.code,
        // };
        // sendEvent("Login_failed", dataanalytics);
        if (decrypteData.error && decrypteData.error?.code === 101) {
          setItem("mobile", inputData.email);
          setItem("authtoken", decrypteData.error?.details?.auth_token);
          setItem(
            "maxSessionCount",
            decrypteData.error?.details?.maxSessionCount
          );
          router.push("/manage_devices");
        }
        if (
          decrypteData?.error?.code != -4 &&
          decrypteData?.error?.code != -1000 &&
          decrypteData.error?.code != 101
        ) {
          setErrorMessage(decrypteData?.error?.message);
          sendEvent("login_errors", {
            error_message: decrypteData?.error?.message,
          });
        }
        // else
        // {
        //   setErrorMessage(decrypteData?.error?.message);
        // }
      } else {
        setResponseData(decrypteData);
      }
    }
  }, [EncApiResponse]);

  useEffect(() => {
    if (otpGetResponse?.data.status == true) {
      //  sendEvent("Login_Started", { registration_method: "registration_method" });
    if(!signInWithEmail){
      sendEvent("Login_Started", {
        ctEventDataParam: {
          login_method: 'phone'
        }
      });
    }
    setTimeout(() => {
      sendEvent("OTP_Sent", {
        ctEventDataParam: {
        registration_method: signInWithEmail ? "email" : "phone",
        otp_medium: otpMedium.current
        }
      });
    }, 2000);
    

      setEnableVerify(true);
      setOtpResponse(otpGetResponse?.data?.response);
    } else if (otpGetResponse?.data?.error) {
      if (otpGetResponse?.data?.error?.code == -4) {
        if(!signInWithEmail){
          sendEvent("Registration_Started", {
            page_action: "Get OTP",
            method: 'phone',
            email : 'no',
            phone : inputData?.mobile ? "yes" : "no",
            social_account: "",
            country: getItem("LocationData")?.data?.ipInfo?.countryCode || "",
            installation_id: "",
            // signup_timestamp: Date.now(),
            ctEventDataParam: {
              registration_method: 'phone',
              content_id: onboardingContent?.content_id || "NA",
              content_title: onboardingContent?.content_title || "NA",
              content_genre: onboardingContent?.content_genre || "NA",
            }
          });
        }
        setTimeout(() => {
          sendEvent("OTP_Sent", {
            ctEventDataParam: {
              registration_method: signInWithEmail ? "email" : "phone",
              otp_medium: otpMedium.current
            }
          });
        }, 2000);
        
        // sendEvent("Registration_Started", {});
        signup();
        setEnableVerify(true);
      }
      setErrorMessage(otpGetResponse?.data?.error.message);
      if(otpGetResponse?.data?.error?.code != -4){
        sendEvent("login_errors", {
          error_message: otpGetResponse?.data?.error.message,
        });
      }
      
      clearingErrorMessage();
    }
  }, [otpGetResponse]);

  useEffect(() => {
    if (otpData) {
      if (otpData.from == "signin") {
        if (otpData.verification == "mobile") {
          const apiPayload = {
            context: "login",
            mobile: otpData.data.mobile,
          };
          // sendEvent("signin_initiated", {
          //   page_action: "Proceed",
          //   method: "Phone",
          // });
          // apiData.login_mode = signInWithEmail ? "1" : apiData.login_mode;
          if (SystemFeature?.encryptApisList?.fields?.signin === "true") {
            const encryptObj = {
              data: encryptData(JSON.stringify(apiPayload)),
              metadata: encryptData(JSON.stringify({ request: "get/otp" })),
            };
            hitapiSiginEnc(encryptObj);
          } else {
            getOtp(apiPayload);
          }
        } else if (otpData.verification == "email") {
          const apiPayload = {
            context: "signin",
            email: otpData.data.email,
          };
          getOtp(apiPayload);
        }
      } else if (otpData.from == "verify_signup") {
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
          // validateResponse(otpData.apiResponse);
        }
      }
    }
  }, [otpData]);

  const getOtp = (apiData) => {
    const url = `${process.env.initJson.api}/service/api/auth/get/otp`;
    mutateGetOTP({ url, apiData });
  };

  const checkNewUser = (identifier) => {
    const url = `${process.env.initJson.api}/service/api/auth/validate/identifier?identifier=${identifier}`;
    mutateCheckNewUser(url);
  };

  useEffect(() => {
    if (checkNewUserResponse?.data) {
      if (
        checkNewUserResponse?.data?.status == true
        // &&
        // checkNewUserResponse?.data?.response?.message ==
        //   "RES_S_NO_IDENTIFIER_EXIST"
      ) {
        setIsNewUser(true);
        sendEvent("Registration_Started", {
          page_action: "Continue",
          method: 'email',
          email : document.querySelector('input[name="email"]')?.value ? "yes" : "no",
          phone : 'no',
          social_account: "",
          country: getItem("LocationData")?.data?.ipInfo?.countryCode || "",
          installation_id: "",
          // signup_timestamp: Date.now(),
          ctEventDataParam: {
            registration_method: 'email',
            content_id: onboardingContent?.content_id || "NA",
            content_title: onboardingContent?.content_title || "NA",
            content_genre: onboardingContent?.content_genre || "NA",
          }
        });
      } else {
        sendEvent("Login_Started", {
          ctEventDataParam: {
            login_method: 'email'
          }
        });
        setIsNewUser(false);
      }
    }
  }, [checkNewUserResponse]);

  useEffect(() => {
    if (apiResponse?.data) {
      if(apiResponse?.data?.status && socialUserDetails?.login_id){
        sendEvent("Login_Started", {
          ctEventDataParam: {
            login_method: 'social'
          }
        });
      }
      setResponseData(apiResponse?.data);
    }
  }, [apiResponse]);
  useEffect(() => {
    if (userDetails) {
      if (mounted.current == false) {
        dispatch({
          type: actions.NotificationBar,
          payload: { message: "User already LoggedIn" },
        });
        setTimeout(() => {
          router.push("/");
        }, 1000);
      }
    }
  }, [userDetails]);

  // const setResponseData = (res) => {
  //   if (res?.status) {
  //     if (res?.response?.actionCode == 2 || res?.response?.actionCode == 4) {
  //       signinErrorCase(res?.response);
  //     } else {
  //       setUserLogin(res?.response);
  //       loginEventData("no", apiResponse?.data?.languages);
  //     }
  //   } else if (res?.error && res?.error?.code === 401) {
  //     unAuthorisedHandler();
  //   } else if (
  //     (res?.error && res?.error?.code === -4) ||
  //     (res?.error && res?.error?.code === -1000)
  //   ) {
  //     signup();
  //   } else {
  //     signinErrorCase(res?.error);
  //   }
  // };

  const setResponseData = (res) => {
    if (res?.status) {
      if (res?.response?.actionCode == 2 || res?.response?.actionCode == 4) {
        signinErrorCase(res?.response);
      } else {
      //  sendEvent("Login_Started", {
      //   ctEventDataParam: {
      //     login_method: "registration_method"
      //   }
      // });
        setUserLogin(res?.response);
        // loginEventData("no",apiResponse?.data?.languages)
      }
    } else if (res?.error && res?.error?.code === 401) {
      // let dataanalytics = {
      //   "CT Soruce": "home",
      //   UserId: "",
      //   "register type": signInWithEmail ? "email" : "mobile",
      //   SourceURL: "home",
      //   status: res?.status,
      //   FailureReason: res?.error?.message,
      //   Errorcode: res?.error?.code,
      // };
      // sendEvent("Login_failed", dataanalytics);
      sendEvent("login_errors", {
        error_message: res?.error?.message,
      });
      unAuthorisedHandler();
    } else if (res?.error && res?.error?.code === 101) {
      setItem("mobile", inputData.email);
      setItem("authtoken", res?.error?.details?.auth_token);
      setItem("maxSessionCount", res?.error?.details?.maxSessionCount);
      router.push("/manage_devices");
    } else if (res?.error && res?.error?.code === -1000) {
      signup();
    } else {
      signinErrorCase(res?.error);
    }
  };

  const hitapiSigupEnc = (apiData) => {
    const url = `${process.env.initJson.api}/service/api/v1/send`;
    mutateSignupEnc({ url, apiData });
  };

  const signup = () => {
    // setSignUpData(data);
    const mobile = getItem("mobileNo") || "";
    const apiPayload = {
      additional_params: {
        isOptedForPromotions: "true",
      },
      app_version: "",
      cookie: "",
      manufacturer: "123",
      os_version: "",
      referral_id: "",
      referral_type: "",
      // first_name: data.firstName || "",
      // last_name: data.lastName || "",
      // email: inputData.email || "",
      // mobile: `${selectCountry.isdCode}${getItem("mobileNo")}`,
      password: "Chaupal@123",
    };
    if (!signInWithEmail) {
      apiPayload["mobile"] = `${selectCountry.isdCode}${getItem("mobileNo")}`;
    } else if (signInWithEmail) {
      apiPayload["email"] = getItem("email");
      // apiPayload["password"] = getItem("password");
      apiPayload["password"] = inputData?.password || "";

      if(!socialUserDetails?.login_id){
        setTimeout(() => {
          sendEvent("OTP_Sent", {
            ctEventDataParam: {
              registration_method: "email",
              otp_medium: otpMedium.current
            }
          });
        }, 2000);
        
      }
    }
    if (socialUserDetails?.login_id && socialUserDetails?.login_type) {
      apiPayload["other_login"] = {
        [socialUserDetails.login_type]: socialUserDetails.login_id,
      };
      sendEvent("Registration_Started", {
        page_action: socialUserDetails?.login_type,
        method: 'social',
        email : socialUserDetails?.email ? "yes" : "no",
        phone : 'no',
        social_account: socialUserDetails?.login_type || "",
        country: getItem("LocationData")?.data?.ipInfo?.countryCode || "",
        installation_id: "",
        // signup_timestamp: Date.now(),
        ctEventDataParam: {
          registration_method: 'social',
          content_id: onboardingContent?.content_id || "NA",
          content_title: onboardingContent?.content_title || "NA",
          content_genre: onboardingContent?.content_genre || "NA",
        }
      });
      setItem("isNewUser", true);
    }
    if (
      SystemFeature?.encryptApisList?.fields?.signup === "true" &&
      apiPayload.other_login
    ) {
      apiPayload.other_login = JSON.stringify(apiPayload.other_login);
    }

    // if (data.dateOfBirth) {
    //   apiPayload.additional_params.dob = `${data.dateOfBirth}`;
    // }
    // if (data.gender) {
    //   apiPayload.additional_params.gender = `${data.gender}`;
    // }

    apiPayload.additional_params =
      SystemFeature?.encryptApisList?.fields?.signup === "true"
        ? JSON.stringify(apiPayload.additional_params)
        : // ? apiPayload.additional_params
          apiPayload.additional_params;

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
  const setUserLogin = (userApiResponse) => {
    mounted.current = true; // set to aviod unwanted unserdetails check after success login
    const userResponse = userApiResponse?.userDetails || userApiResponse;
    setItemEnc("uDetails", userResponse);
    setItem("isloggedin", true);
    const cUserData = getNookie("user-info") || {};
    const newUserData = { ...cUserData, isLoggedIn: true };
    setNookie("user-info", newUserData);
    dispatch({ type: actions.userDetails, payload: userResponse });
    // clevertap session initiation
    setUserSession(userResponse);
    setItem("loginType", signInWithEmail ? "email" : "mobile");

    const loginMethod = socialUserDetails?.login_id ? "social" : signInWithEmail ? "email" : "phone";
    const isNewSocialUser = localStorage.getItem("Registration Started") ? JSON.parse(localStorage.getItem("Registration Started")) : {};
    if(isNewSocialUser?.registration_method === 'social' || getItem("isNewUser")){
      sendEvent("Registration_Completed", {
        method: 'social',
        email : socialUserDetails?.email ? "yes"  :  "no",
        phone : 'no',
        social_account: socialUserDetails?.login_type || "",
        country: getItem("LocationData")?.data?.ipInfo?.countryCode || "",
        installation_id: "",
        signup_timestamp: Date.now(),
        ctEventDataParam: {
          registration_method: "social",
        },
        fbEventDataParam : {
          fb_registration_method : socialUserDetails?.login_type || "",
        }
      });
    }else{
      setTimeout(() => {
        sendEvent("User_Logged_In", {
          method: loginMethod,
          email : getItem("email") ? "yes" : "no",
          phone : getItem("mobileNo") ? "yes" : "no",
          social_account: socialUserDetails?.login_type || "",
          country: getItem("LocationData")?.data?.ipInfo?.countryCode || "",
          installation_id: "",
          ctEventDataParam: {
            login_method: loginMethod,
            status:"completed",
            failed_error:"NA",
          }
        });
      }, 2000);
    }
    
    const ar_status =
      userResponse?.packages &&
      userResponse?.packages?.[0]?.recurrenceStatus == "A"
        ? "true"
        : "false";
    const subscription_status = userResponse?.packages?.length
      ? "true"
      : "false";
    // sendEvent("Login_completed", {
    //   "register type": signInWithEmail ? "email" : "mobile",
    //   sourceURL:
    //     JSON.parse(localStorage.getItem("Page_view"))?.CurrentScreen ||
    //     "https://www.news9plus.com/login",
    // });
    // sendBranchEvent("Login_completed", {});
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

  const signinErrorCase = (errorObj) => {
    let fd = {};
    const actionCode = parseInt(errorObj?.actionCode);
    setUserRes(errorObj);
    if (actionCode == 1 || actionCode == 2) {
      // mobile verify
      const mobile = errorObj?.details?.identifier || errorObj?.phoneNumber;
      fd = {
        from: "signin",
        verification: "mobile",
        context: "signin",
        data: {
          title1: `${Forgotpassword[localLang].Otp_sent_to_your_mobile} ${mobile}`,
          mobile,
          email: mobile,
        },
      };
      setOtpData(fd);
    } else if (actionCode == 3 || actionCode == 4) {
      // email verify
      const email = errorObj?.details?.identifier || errorObj?.email;
      fd = {
        from: "signin",
        verification: "email",
        context: "signin",
        data: {
          title1: `${Forgotpassword[localLang].Otp_sent_to_your_email} ${email}`,
          mobile: email,
          email,
        },
      };
      setOtpData(fd);
    } else if (parseInt(errorObj?.code) == -1000) {
      setContinueSocial(1);
    } else if (parseInt(errorObj?.code) == -17) {
      handleTokenError();
    } else {
      setErrorMessage(errorObj?.message);
      sendEvent("login_errors", {
        error_message: errorObj?.message,
      });
      clearingErrorMessage();
    }
  };

  const clearingErrorMessage = () => {
    const init1 = setTimeout(() => {
      setErrorMessage("");
      clearTimeout(init1);
    }, 5000);
  };

  const validateEmail = (value) => {
    setIsValidField((prevState) => ({
      ...prevState,
      email: false,
    }));
    if (value && value.length > 0) {
      setIsValidField((prevState) => ({
        ...prevState,
        email: true,
      }));
    }
    const result = validateE(value, appConfig?.authEmailPattern, "", localLang);
    return result.valid || result.error;
  };

  const validateMobile = (value) => {
    setIsValidField((prevState) => ({
      ...prevState,
      mobile: false,
    }));

    if (value && value.length > 0) {
      setIsValidField((prevState) => ({
        ...prevState,
        mobile: true,
      }));
    }
    const result = validateM(
      value,
      // SystemConfig?.configs?.validMobileRegex
      //   // ? SystemConfig.configs.validMobileRegex
      //   ?"[6|7|8|9][0-9]{9}"
      //   : appConfig?.authMobilePattern,
      mobileRegExp,
      localLang
    );
    return result.valid || result.error;
  };

  const validatePassword = (value) => {
    const result = validateP(
      value,
      appConfig.authMinLength,
      appConfig.authMaxLength,
      localLang
    );
    return result.valid || result.error;
  };

  const callbacksuccess = (data, context) => {
    setItem("isloggedin", true);
    const cUserData = getNookie("user-info") || {};
    const newUserData = { ...cUserData, isLoggedIn: true };
    loginEventData("no", "", counter);
    setNookie("user-info", newUserData);
    setItem("loginType", signInWithEmail ? "email" : "mobile");
    // let dataanalytics = {
    //   "CT Soruce": "home",
    //   "register type": signInWithEmail ? "email" : "mobile",
    //   SourceURL:
    //     JSON.parse(localStorage.getItem("Page_view"))?.CurrentScreen ||
    //     "https://www.news9plus.com/login",
    // };
    setUserSession(data);
    if (context == "signup") {
      setTimeout(() => {
        sendEvent("Registration_Completed", {
              method: signInWithEmail ? "email" : "mobile",
              email : getItem("email") ? "yes" : "no",
              phone : getItem("mobileNo") ? "yes" : "no",
              social_account: "",
              country: getItem("LocationData")?.data?.ipInfo?.countryCode || "",
              installation_id: "",
              signup_timestamp: Date.now(),
              ctEventDataParam: {
                registration_method: signInWithEmail ? "email" : "phone",
              },
              fbEventDataParam : {
                fb_registration_method : signInWithEmail ? "email" : "phone",
              }
        });
      }, 2000);
      setUserSession(data);
    } else {
      setTimeout(() => {
        sendEvent("User_Logged_In", {
          method: signInWithEmail ? "email" : "phone",
          email : getItem("email") ? "yes" : "no",
          phone : getItem("mobileNo") ? "yes" : "no",
          social_account:  "",
          country: getItem("LocationData")?.data?.ipInfo?.countryCode || "",
          installation_id: "",
          ctEventDataParam: {
            login_method: signInWithEmail ? "email" : "mobile",
            status:"completed",
            failed_error:"NA",
          }
        });
      }, 2000);
      // sendEvent("Login_completed", {
      //   "register type": signInWithEmail ? "email" : "mobile",
      //   sourceURL:
      //     JSON.parse(localStorage.getItem("Page_view"))?.CurrentScreen ||
      //     "https://www.news9plus.com/login",
      // });
      // sendBranchEvent("Login_completed", {});
    }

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

  const socialLoginCallBck = (apiData) => {
    // const url = `${process.env.initJson.api}/service/api/auth/v1/signin`;
    // mutateSignin({ url, apiData });
    setItem("email", apiData?.email);
    // setItem('password', '123456')
    setSocialUserDetails(apiData);
    if (SystemFeature?.encryptApisList?.fields?.signin === "true") {
      const encryptObj = {
        data: encryptData(JSON.stringify(apiData)),
        metadata: encryptData(JSON.stringify({ request: "signin" })),
      };
      hitapiSiginEnc(encryptObj);
    } else {
      const url = `${process.env.initJson.api}/service/api/auth/v1/signin`;
      mutateSignin({ url, apiData });
    }
  };

  const continueSocialUser = (apiData) => {
    let fd = {};
    if (apiData.actionCode === 1) {
      // user not register until OTP verification for mobile
      fd = {
        from: "signup",
        verification: "mobile",
        context: "signup",
        data: {
          title1: `${Forgotpassword[localLang].Otp_sent_to_your_mobile} ${apiData.details.mobile}`,
          mobile: apiData.details.mobile,
          email: apiData.details.email,
          referenceKey: apiData?.details?.referenceKey,
        },
      };
      otpMedium.current = apiData?.details?.targetType || "mobile"
      const dupDetails = socialUserDetails;
      dupDetails.mobile = apiData.details.mobile;
      setSocialUserDetails(dupDetails);
      setContinueSocial(0);
      setNavtoVerifyOTP(true);
      setOtpData(fd);
    } else {
      setUserLogin(apiData.userDetails);
    }
  };
  const handleLoginType = () => {
    setSignInWithEmail((signInWithEmail) => !signInWithEmail);
  };
  const backfromOpt = () => {
    if (navtoVerifyOTP) {
      setContinueSocial(1);
      setNavtoVerifyOTP(false);
    }
    if (userRes?.actionCode == 2 || userRes?.actionCode == 4) {
      setUserLogin(userRes);
    }
    setOtpData();
    setOtpResponse();
    setErrorMessage("");
    setSocialUserDetails({}); // reset social user details if he returns back from OTP page
  };

  const handleGuestLogin = () => {
    if (navigateFrom) {
      sendEvent("signin_guest", {});
      dispatch({ type: actions.navigateFrom, payload: null });
      router.push(navigateFrom);
    } else {
      router.push("/");
    }
  };

  const handleSigninWithNumber = () => {
    setSignInWithEmail(false);
  };

  const handleSigninWithEmail = () => {
    setSignInWithEmail(true);
  };

  const handleEmailPasswordEnable = () => {
    const email = document.querySelector('input[name="email"]').value;
    if (validateEmail(email) == true) {
      checkNewUser(email);
      setEmailPasswordEnabled(true);
    } else {
      if (!errors?.email?.message) {
        setError("email", {
          message: signinconstant?.[localLang].Enter_valid_email_address,
        });
      }
    }
  };

  return (
    <div className={` ${styles.signin_cont_page}`}>
      {/* <Link href="/" aria-label="app logo">
        <img
          className={`${styles.tablet_logo}`}
          src={appConfig?.appLogo}
          alt="app-logo"
        />
      </Link> */}

      {/* <Link href="/" aria-label="app logo">
        {otpData ?
          <img className={`${styles.otp_backnav}`} src={`${ImageConfig.changePassword.arrowBack}`} alt="app-logo" L />
          : ''}
      </Link> */}

      {otpData ? (
        ""
      ) : (
        <div className={`${styles.signin_skip}`}>
          {/* <Link href="/" aria-label="Skip">
            <h4>Skip</h4>
          </Link> */}
        </div>
      )}
      {/* <Link className={`${styles.signin_help}`} href="/support/contact-us">
         <h4> {signinconstant?.[localLang]?.Help} </h4>
        </Link> */}
      <Link href="/" aria-label="Back Navigation">
        <img
          className={`${styles.otp_backnav}`}
          src={`${ImageConfig.changePassword.leftArrow}`}
          alt="app-logo"
        />
      </Link>
      {/* {!signInWithEmail && ( */}
      <Link
        className={`${styles.signin_help_link}`}
        href="https://help.chaupal.tv/portal/en/kb"
      >
        {signinconstant?.[localLang]?.Help}
      </Link>
      {/* )} */}

      {appConfig?.signin?.helpInMobile && (
        <Link className="helpText" href="https://help.chaupal.tv/portal/en/kb">
          {signinconstant?.[localLang]?.Help}
        </Link>
      )}
      {process.env.initJson?.tenantCode === "vesta" && <SignInVestaImage />}
      {continueSocial == 0 ? (
        <div className={!otpData ? styles.signin_cont : styles.signin_cont}>
          {otpData && enableverify ? (
            <OtpVerify
              otpData={otpData}
              otpResponse={otpReponse}
              callbacksuccess={callbacksuccess}
              returnBack={() => backfromOpt()}
              inputData={inputData}
              setOtpResponse={setOtpResponse}
              otpMedium={otpMedium}
            />
          ) : (
            <>
              <div className={`${styles.signinlogo}`}>
                <Link href="/" aria-label="app logo">
                  <img
                    className={`${styles.signin_logo}`}
                    src={ImageConfig?.logo}
                    alt="app-logo"
                  />
                </Link>
              </div>
              <span className={styles.signInWith}>
                {isNewUser && emailPasswordEnabled && signInWithEmail
                  ? "Create account with"
                  : signinconstant[localLang].Sign_In_with}
              </span>
              <div className={`${styles.signin_options}`}>
                {/* {`${styles.text_danger1}` */}
                <ButtonGroup
                  disableRipple
                  className={`${styles.btns_group}`}
                  variant="contained"
                  aria-label="Basic button group"
                >
                  <Button
                    className={!signInWithEmail && styles.signin_tab_active}
                    onClick={handleSigninWithNumber}
                  >
                    Phone Number
                  </Button>
                  <Button
                    className={signInWithEmail && styles.signin_tab_active}
                    onClick={handleSigninWithEmail}
                  >
                    Email Address
                  </Button>
                </ButtonGroup>
              </div>
              <form onSubmit={handleSubmit(onSubmit)}>
                {signInWithEmail ? (
                  <CustomTextField
                    label={signinconstant[localLang]?.Email_ID}
                    name="email"
                    register={register}
                    errors={errors}
                    trigger={trigger}
                    clearErrors={clearErrors}
                    validateFunction={validateEmail}
                    fromStyle={fromStyle}
                    sx={{
                      "& .MuiOutlinedInput-notchedOutline legend": { width: 0 },
                      "& .MuiInputLabel-root": { transition: "none" },
                      "& .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiInputLabel-shrink":
                        { opacity: 0 },
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderWidth: "1px !important",
                      },
                      "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline":
                        {
                          border: "none",
                        },
                    }}
                  />
                ) : (
                  <MobileNumberField
                    label={signinconstant[localLang]?.Mobile_Number}
                    name="mobile"
                    onWheel={(e) => e.target.blur()}
                    register={register}
                    errors={errors}
                    trigger={trigger}
                    clearErrors={clearErrors}
                    validateFunction={validateMobile}
                    setSelectCountry={setSelectCountry}
                    fromStyle={fromStyle}
                    onKeyDown={(e) => {
                      if ([38, 40].indexOf(e.keyCode) > -1) {
                        e.preventDefault();
                      }
                    }}
                    setValue={setValue}
                  />
                )}
                {signInWithEmail && emailPasswordEnabled && (
                  <PasswordField
                    name="password"
                    label={signinconstant[localLang]?.Password}
                    register={register}
                    errors={errors}
                    trigger={trigger}
                    clearErrors={clearErrors}
                    validateFunction={validatePassword}
                    toggleVisibility={toggleVisibility}
                    visibility={visibility.password}
                    displayForgotPassword={!isNewUser}
                    forgotPasswordText={
                      signinconstant?.[localLang]?.Forgot_Password
                    }
                  />
                )}
                <div className={`${styles.text_danger1}`}>
                  <span>{errorMessage}</span>
                </div>
                {!signInWithEmail && (
                  <div
                    id="otp_sent_to_text"
                    className={`${styles.otp_sent_to_text}`}
                  >
                    {signinconstant?.[localLang]?.Otp_sent_to_this_number}
                  </div>
                )}
                {(emailPasswordEnabled || !signInWithEmail) && (
                  <button
                    className={`${styles.button} ${isValidField?.mobile ? styles.active : ""}`}
                    type="submit"
                  >
                    {isLoading ? (
                      <span className={` ${styles.loader}`}>
                        <Loader type="button" />
                      </span>
                    ) : signInWithEmail ? (
                      <span>
                        {isNewUser
                          ? signinconstant?.[localLang]?.Sign_up
                          : signinconstant?.[localLang]?.Sign_In}{" "}
                      </span>
                    ) : (
                      <span>{"Get OTP"} </span>
                    )}
                  </button>
                )}
                {signInWithEmail && !emailPasswordEnabled && (
                  <button
                    className={` ${styles.button} ${isValidField?.email ? styles.active : ""}`}
                    type="button"
                    onClick={() => {
                      handleEmailPasswordEnable();
                    }}
                  >
                    {signinconstant?.[localLang]?.Continue}
                  </button>
                )}
                {/* {appConfig.signin?.guestLogin && (
                  <button
                    type="button"
                    className={`${styles.button} ${styles.guest}`}
                    onClick={handleGuestLogin}
                  >
                    {signinconstant[localLang]?.Continue_as_Guest}
                  </button>
                )} */}
              </form>
              {((!!SystemFeature?.sociallogin &&
                (SystemFeature?.sociallogin?.fields?.apple == "true" ||
                  SystemFeature?.sociallogin?.fields?.facebook == "true" ||
                  SystemFeature?.sociallogin?.fields?.google == "true")) ||
                (SystemFeature?.globalsettings?.fields?.isMobileSupported ===
                  "true" &&
                  SystemFeature?.globalsettings?.fields?.isEmailSupported ===
                    "true")) && (
                <div className={` ${styles.links_or} `}>
                  <span />
                </div>
              )}
              {/* {isIndia&&<button
                    type="button"
                    className={`${styles.button} ${styles.guest}`}
                    onClick={handleLoginType}
                  >
                   {!signInWithEmail?" Sign in with Email":"Sign in with Mobile Number"} 
                  </button>}  */}
              {SystemFeature?.globalsettings?.fields?.isMobileSupported ===
                "true" &&
                SystemFeature?.globalsettings?.fields?.isEmailSupported ===
                  "true" &&
                !!appConfig?.signin?.emailPhoneToggle &&
                isIndia && (
                  // <button
                  //   type="button"
                  //   className={` ${styles.button} ${styles.signInWithEmail} `}
                  //   onClick={() => {
                  //     setSignInWithEmail(!signInWithEmail);
                  //   }}
                  // >
                  //   {signinconstant[localLang].Sign_In}
                  //   {" / "}
                  //   {signinconstant[localLang].Sign_Up_With}{" "}
                  //   {signInWithEmail
                  //     ? signinconstant[localLang]?.Mobile_Number
                  //     : signinconstant[localLang]?.Email_ID}
                  // </button>
                  <></>
                )}
              {signInWithEmail && !emailPasswordEnabled
                ? //  (
                  //   <button
                  //     className={` ${styles.create_accbtn}`}
                  //     type="button"
                  //   >
                  //   {signinconstant?.[localLang]?.Create_account_with_email_ID}
                  //   </button>
                  //  )
                  !!SystemFeature?.sociallogin &&
                  (SystemFeature?.sociallogin?.fields?.apple == "true" ||
                    SystemFeature?.sociallogin?.fields?.facebook == "true" ||
                    SystemFeature?.sociallogin?.fields?.google == "true") && (
                    <SocialLogin
                      socialLoginCallBck={socialLoginCallBck}
                      setSignInWithEmail={setSignInWithEmail}
                    />
                  )
                : !!SystemFeature?.sociallogin &&
                  (SystemFeature?.sociallogin?.fields?.apple == "true" ||
                    SystemFeature?.sociallogin?.fields?.facebook == "true" ||
                    SystemFeature?.sociallogin?.fields?.google == "true") && (
                    <SocialLogin
                      socialLoginCallBck={socialLoginCallBck}
                      setSignInWithEmail={setSignInWithEmail}
                    />
                  )}
              <div className={` ${styles.signin_footer}`}>
                <p className={` ${styles.sm_label}`}>
                  <label className={styles.checkboxWrapper}>
                    <input type="checkbox" defaultChecked disabled />
                    <span className={styles.customBox}></span>
                  </label>
                  {
                    signinconstant[localLang]
                      .By_Signing_in_you_agree_to_brand_name
                  }
                  <Link
                    href="https://about.chaupal.tv/terms-conditions/"
                    target="_blank"
                    className={styles.linkTerms}
                  >
                    {signinconstant[localLang].Terms_and_Conditions}
                  </Link>
                  {signinconstant[localLang].And}
                  <br />
                  <Link
                    href="https://about.chaupal.tv/privacy-policy/"
                    target="_blank"
                  >
                    {signinconstant[localLang].Privacy_Policy}
                  </Link>
                  {signinconstant[localLang].Confirm_acceptance}
                </p>

                {/* <p className={` ${styles.md_label}`}>
                  {signinconstant[localLang].Dont_have_an_account}
                  <Link href="signup">{signinconstant[localLang].Sign_up}</Link>
                </p> */}
              </div>
            </>
          )}
        </div>
      ) : (
        <AdditionalUserData
          socialDetails={socialUserDetails}
          continueSocialUser={continueSocialUser}
        />
      )}
    </div>
  );
};

export default SignIn;
