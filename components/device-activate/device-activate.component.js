/* eslint-disable react-hooks/exhaustive-deps */
import Link from "next/link";
import styles from "@/components/device-activate/device-activate.module.scss";
import { appConfig } from "@/config/app.config";
import { useEffect, useState } from "react";
import usePostApiMutate from "@/hooks/usePostApidata";
import { actions, useStore } from "@/store/store";
import { useRouter } from "next/router";
import { getPlansDetails, getQueryParams } from "@/services/utility.service";
import { Deviceactivate } from "@/.i18n/locale";
import { getItem } from "@/services/local-storage.service";
import { sendEvent } from "@/services/analytics.service";
import { useForm } from "react-hook-form";
import CustomTextField from "../reactHookFormFields/CustomTextField";
import { ImageConfig } from "@/config/ImageConfig";
import PinInput from "react-pin-input";

const DeviceActivate = () => {
  const {
    state: { userDetails, SystemConfig, navigateFrom, localLang },
    dispatch,
  } = useStore();
  const { mutate: activateDevice, data: activateDeviceData } =
    usePostApiMutate();
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const router = useRouter();
  const isUtUser = getItem("isUtuser");
  const [tvCode, setTvCode] = useState("");
  const {
    register,
    handleSubmit,
    clearErrors,
    formState: { errors },
    trigger,
    setValue,
  } = useForm({ mode: "onChange", shouldFocusError: false });

  const onSubmit = (data) => {
    if (!tvCode || tvCode.length < 6) {
      setErrorMessage(Deviceactivate[localLang].Invalid_Passcode);
      return;
    }
    let page =
      navigateFrom && navigateFrom == "/settings"
        ? "Settings"
        : "Activate_device";
    sendEvent("activate_TV", { Action: "Activate", page: page });
    activateDeviceApi({ key: tvCode });
  };
  // useEffect(() => {
  //   if (activateDeviceData?.data?.status) {
  //     setSuccessMessage(activateDeviceData?.data?.response?.message);
  //     sendEvent("activate_TV_completed", getPlansDetails());
  //     if (navigateFrom) {
  //       router.push(`/${navigateFrom}`);
  //     } else if (isUtUser) {
  //       sendEvent("activate_TV_completed", getPlansDetails());
  //       window.location.href = SystemConfig?.configs?.siteURL;
  //     }
  //   } else if (activateDeviceData?.data?.error?.code === -827) {
  //     setErrorMessage(activateDeviceData?.data?.error?.message);
  //   } else {
  //     setErrorMessage(activateDeviceData?.data?.error?.message);
  //   }
  // }, [activateDeviceData]);
  useEffect(() => {
    if (activateDeviceData?.data?.status) {
      setSuccessMessage(activateDeviceData?.data?.response?.message);
      setErrorMessage("");

      sendEvent("activate_TV_completed", getPlansDetails());

      const timeout = setTimeout(() => {
        setSuccessMessage("");

        if (navigateFrom) {
          router.push(`/${navigateFrom}`);
        } else if (isUtUser) {
          window.location.href = SystemConfig?.configs?.siteURL;
        }
      }, 3000);

      return () => clearTimeout(timeout);
    } else if (activateDeviceData?.data?.error?.code === -827) {
      setErrorMessage(activateDeviceData?.data?.error?.message);
      setSuccessMessage("");
    } else if (activateDeviceData?.data?.error?.message) {
      setErrorMessage(activateDeviceData?.data?.error?.message);
      setSuccessMessage("");
    }
  }, [activateDeviceData]);

  const activateDeviceApi = (apiData) => {
    const url = `${process.env.initJson.api}/service/api/auth/validate/passcode`;
    activateDevice({ url, apiData });
  };

  const validateCode = (event) => {
    const charCode = event.which ? event.which : event.keyCode;
    if (
      charCode > 31 &&
      ((charCode > 47 && charCode < 58) ||
        (charCode > 64 && charCode < 91) ||
        (charCode > 96 && charCode < 123))
    ) {
      return true;
    }
    return false;
  };

  const handleSignIn = () => {
    dispatch({ type: actions.navigateFrom, payload: router.asPath });
    router.push("/signin");
  };
  const handleHome = () => {
    router.push("/");
  };

  useEffect(() => {
    const pagePath = router.asPath;
    const params = getQueryParams(pagePath);
    if (params?.dactivetk) setValue("tvCode", params.dactivetk);
    const dactiveCode =
      pagePath?.split("/").length > 3
        ? pagePath.split("/")[pagePath.split("/").length - 1]
        : "";
    if (dactiveCode && !params?.dactivetk) setValue("tvCode", dactiveCode);
  }, [router.asPath]);

  const handleOtp = (otp) => {
    setErrorMessage("");
    setTvCode(otp);
  };

  return (
    <div className={`${styles.activate_device}`}>
      <Link href="/" aria-label="Back Navigation">
        <img
          className={`${styles.backnav}`}
          src={`${ImageConfig.changePassword.leftArrow}`}
          alt="app-logo"
        />
      </Link>
      {/* {!successMessage && ( */}
      <div className={`${styles.activate_inner}`}>
        <Link href="/" aria-label="app logo">
          <img
            className={` ${styles.tablet_logo}`}
            src={appConfig?.appLogo}
            alt="app-logo"
          />
        </Link>
        <h2>{Deviceactivate[localLang].Activate_Device}</h2>
        {!userDetails && (
          <p className={`${styles.msg2}`}>
            {Deviceactivate[localLang].Please_sign_in_to_activate_your_device}
          </p>
        )}
        {!!userDetails && (
          <>
            <p className={`${styles.msg1}`}>
              {
                Deviceactivate[localLang]
                  .Enter_the_code_shown_on_your_Tv_screen_and_click_on_Activate
              }
            </p>
            <form onSubmit={handleSubmit(onSubmit)}>
              {/* <CustomTextField
                  label={Deviceactivate[localLang].Enter_the_code}
                  name="tvCode"
                  register={register}
                  errors={errors}
                  trigger={trigger}
                  clearErrors={clearErrors}
                  onKeyDown={validateCode}
                /> */}
              <PinInput
                length={6}
                initialValue=""
                type="numeric"
                inputMode="number"
                style={{ padding: "10px 0px" }}
                autoSelect={true}
                // regexCriteria={/^[ A-Za-z0-9_@./#&+-]*$/}
                label={Deviceactivate[localLang].Enter_the_code}
                name="tvCode"
                register={register}
                errors={errors}
                trigger={trigger}
                clearErrors={clearErrors}
                onKeyDown={validateCode}
                values={tvCode}
                onComplete={(value) => {
                  handleOtp(value);
                }}
                onChange={(value) => handleOtp(value)}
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
              />
              <div className={`${styles.text_danger1}`}>{errorMessage}</div>
              <button className={`${styles.btn} primary`} type="submit">
                {Deviceactivate[localLang].Activate}
              </button>
              {/* <button
                type="button"
                className={`${styles.btn} primary`}
                onClick={() => {
                  setSuccessMessage(
                    "You have successfully activated your device (Test)"
                  );

                  const timeout = setTimeout(() => {
                    setSuccessMessage("");

                    if (navigateFrom) {
                      router.push(`/${navigateFrom}`);
                    } else if (isUtUser) {
                      window.location.href = SystemConfig?.configs?.siteURL;
                    } else {
                      router.push("/");
                    }
                  }, 5000);

                  return () => clearTimeout(timeout);
                }}
              >
                Test Success Message
              </button> */}
            </form>
          </>
        )}

        {!userDetails && (
          <button
            className={`${styles.signin_btn} primary`}
            onClick={handleSignIn}
            type="button"
          >
            {Deviceactivate[localLang].Sign_In}
          </button>
        )}
        <p className={`${styles.msg}`}>
          {Deviceactivate[localLang].By_continuing_you_agree_brand_name}
          <Link className={`${styles.link}`} href="/support/terms">
            {Deviceactivate[localLang].Terms_and_Conditions}
          </Link>
        </p>
      </div>
      {/* )} */}
      {successMessage && (
        <div className={styles.toastMessage}>{successMessage}</div>
      )}
      {/* {!!successMessage && (
        <div className={`${styles.stream__pin__validate}`}>
          <div className={`${styles.success_inner}`}>
            <div>
              <h3>{successMessage}</h3>
              <div className={`${styles.bottom_buttons}`}>
                <button
                  className={`${styles.apply}`}
                  onClick={handleHome}
                  type="button"
                >
                  {Deviceactivate[localLang].Go_To_Home}
                </button>
              </div>
            </div>
          </div>
        </div>
      )} */}
    </div>
  );
};

export default DeviceActivate;
