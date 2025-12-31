import Link from "next/link";
import styles from "./create-password.module.scss";
import TextField from "@mui/material/TextField";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { actions, useStore } from "@/store/store";
import { appConfig } from "@/config/app.config";
import usePostApiMutate from "@/hooks/usePostApidata";
import { unAuthorisedHandler } from "@/services/data-manager.service";
import { validateP, validateCP } from "@/services/utility.service";
import { CreatePaassword } from "@/.i18n/locale";
import { ImageConfig } from "@/config/ImageConfig";
import { getItem } from "@/services/local-storage.service";
import dynamic from "next/dynamic";
const SignInVestaImage = dynamic(
  () => import("@/components/signinVestaImage/signin-vesta-image.component")
);

const CreatePassword = () => {
  const {
    state: { userDetails, localLang, navigateFrom, SystemConfig },
    dispatch,
  } = useStore();
  const passwordRef = useRef("");
  const newPasswordRef = useRef("");
  const [creatV, setCreatV] = useState({ valid: false, error: "" });
  const [newV, setNewV] = useState({ valid: false, error: "" });
  const [isVisible, setIsVisible] = useState(false);
  const [isVisibleold, setIsVisibleold] = useState(false);
  const [isVisiblenew, setIsVisiblenew] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const { mutate: createPaasswordApi, data: createPasswordData } =
    usePostApiMutate();
  const router = useRouter();

  useEffect(() => {
    if (createPasswordData?.data?.status) {
      dispatch({
        type: actions.NotificationBar,
        payload: { message: createPasswordData?.data?.response?.message },
      });
      router.back();
    } else if (createPasswordData?.data?.status === false) {
      if (
        createPasswordData?.data?.error &&
        createPasswordData?.data?.error?.code === 401
      ) {
        unAuthorisedHandler();
      } else {
        setErrorMessage(createPasswordData?.data?.error.message);
        clearingErrorMessage();
      }
    }
  }, [createPasswordData]);

  const handleClick = (event) => {
    event.preventDefault();
    if (
      validatePassword(event.target.oldpassword.value) &&
      validateNewPassword(event.target.newpassword.value)
    ) {
      const apiData = {
        newPassword: newPasswordRef.current.value,
      };
      let url =
        process.env.initJson["api"] + "/service/api/auth/change/password";
      createPaasswordApi({ url, apiData });
    }
  };

  const validatePassword = (value) => {
    let result = validateP(
      value,
      appConfig.authMinLength,
      appConfig.authMaxLength,
      localLang
    );
    setCreatV(result);
    return result.valid;
  };

  const validateNewPassword = (value) => {
    let result = validateCP(value, passwordRef.current.value, localLang);
    setNewV(result);
    return result.valid;
  };

  const clearingErrorMessage = () => {
    let init1 = setTimeout(() => {
      setErrorMessage("");
      clearTimeout(init1);
    }, 5000);
  };

  function onBack() {
    router.push("/settings");
  }
  const handlebackNavigation = (event) => {
    event.preventDefault();
    let isUtuser = getItem("isUtuser");
    if (!!isUtuser) {
      window.location.href = SystemConfig?.configs?.siteURL;
    } else if (navigateFrom) {
      router.push(navigateFrom);
    } else {
      router.push("/");
    }
  };
  return (
    <>
      <div className={` ${styles.signin_cont_page}`}>
        {process.env.initJson?.tenantCode === "vesta" && (
          <SignInVestaImage></SignInVestaImage>
        )}
        <Link
          href="/"
          aria-label="Back Navigation"
          onClick={handlebackNavigation}
        >
          <img
            className={`${styles.backnav}`}
            src={`${ImageConfig.changePassword.leftArrow}`}
            alt="app-logo"
          />
        </Link>
        <Link
          className={`${styles.help_link}`}
          href="https://help.chaupal.tv/portal/en/kb"
        >
          {CreatePaassword[localLang].Help}
        </Link>
        <div className={` ${styles.mobileBack}`}>
          <span className={`${styles.back_btn}`} onClick={handlebackNavigation}>
            <img
              alt="back"
              className={` ${styles.back}`}
              src={`${ImageConfig.changePassword.arrowBack}`}
            />
          </span>
          <h2>{CreatePaassword[localLang].create_password}</h2>
        </div>

        <div className={`${styles.signin_cont}`}>
          <div className={`${styles.logo}`}>
            <Link href="/" aria-label="app logo"       
             onClick={(e) => { if(window.innerWidth <= 1025){
              e.preventDefault();
             }else{
              router.push("/");
             }
              }}
            >
              <img
                className={` ${styles.tablet_logo}`}
                src={appConfig?.appLogo}
              />
            </Link>
          </div>
          <h1>{CreatePaassword[localLang].create_password}</h1>
          <div>
            <form onSubmit={handleClick}>
              <div className={` ${styles.forgot} `}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="oldpassword"
                  label={CreatePaassword[localLang].New_Password}
                  type={isVisibleold ? "text" : "password"}
                  // sx={fromStyle}
                  sx={{
                    "& .MuiOutlinedInput-notchedOutline legend": { width: 0 },
                    "& .MuiInputLabel-root": { transition: "none" },
                    "& .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiInputLabel-shrink":
                      { opacity: 0 },
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderWidth: "1px !important",
                    },
                  }}
                  inputRef={passwordRef}
                  autoComplete="off"
                  inputProps={{ maxLength: appConfig.authMaxLength }}
                  onBlur={(e) => validatePassword(e.target.value)}
                  onFocus={() => setCreatV({ valid: true, error: "" })}
                />
                <span
                  className={` ${styles.show}`}
                  onClick={() => setIsVisibleold(!isVisibleold)}
                >
                  {
                    isVisibleold ? (
                      <img src={ImageConfig.password.password_eye_slashed} />
                    ) : (
                      // `${CreatePaassword[localLang].Hide}`
                      <img src={ImageConfig.password.password_eye} />
                    )
                    // `${CreatePaassword[localLang].Show}`}
                  }
                </span>
                <div className={` ${styles.valid_error} `}>{creatV.error}</div>
              </div>

              <div className={` ${styles.forgot} `}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="newpassword"
                  label={CreatePaassword[localLang].Confirm_New_Password}
                  type={isVisiblenew ? "text" : "password"}
                  // sx={fromStyle}
                  sx={{
                    "& .MuiOutlinedInput-notchedOutline legend": { width: 0 },
                    "& .MuiInputLabel-root": { transition: "none" },
                    "& .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiInputLabel-shrink":
                      { opacity: 0 },
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderWidth: "1px !important",
                    },
                  }}
                  inputRef={newPasswordRef}
                  autoComplete="off"
                  inputProps={{ maxLength: appConfig.authMaxLength }}
                  onChange={(e) => validateNewPassword(e.target.value)}
                  onFocus={() => setNewV({ valid: true, error: "" })}
                />
                <span
                  className={` ${styles.show}`}
                  onClick={() => setIsVisiblenew(!isVisiblenew)}
                >
                  {
                    isVisiblenew ? (
                      <img src={ImageConfig.password.password_eye_slashed} />
                    ) : (
                      // `${CreatePaassword[localLang].Hide}`
                      <img src={ImageConfig.password.password_eye} />
                    )
                    // `${CreatePaassword[localLang].Show}`}
                  }
                </span>
                <div className={` ${styles.valid_error} `}>{newV.error}</div>
              </div>
              <div className={`${styles.text_danger1}`}>
                <span>{errorMessage}</span>
              </div>
              <button className={`${styles.button} primary`} type="submit">
                <span className={` ${styles.tabletHide} `}>
                  {CreatePaassword[localLang].create_password}
                </span>
                <span className={` ${styles.mobileShow}`}>
                  {CreatePaassword[localLang].Save}
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default CreatePassword;
