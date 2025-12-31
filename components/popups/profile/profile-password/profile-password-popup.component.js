/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import { Dialog } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { getAbsolutePath } from "@/services/user.service";
import { appConfig } from "@/config/app.config";
import useFromApiMutate from "@/hooks/useFromApidata";
import { useRouter } from "next/router";
import { actions, useStore } from "@/store/store";
import { validateP } from "@/services/utility.service";
import usePostApiMutate from "@/hooks/usePostApidata";
import { getItem } from "@/services/local-storage.service";
import PageLoader from "@/components/loader/page-loder.component";
import { ProfilePasswordOtpconstant, Settingsconstant } from "@/.i18n/locale";
import Link from "next/link";
import PasswordField from "@/components/reactHookFormFields/PasswordField";
import { useForm } from "react-hook-form";
import styles from "./profile-password-popup.module.scss";
import { sendEvent } from "@/services/analytics.service";
import { ImageConfig } from "@/config/ImageConfig";

export default function ProfilePassword({ popupData }) {
  const router = useRouter();
  const [visibility, setVisibility] = useState({
    password: false,
  });
  const [errorMessage, setErrorMessage] = useState("");
  const isUtUser = getItem("isUtuser");
  const { mutate: mutateVerifypass, data: apiResponse } = useFromApiMutate();
  const {
    mutate: mutateDeleteAccount,
    data: deleteAcountData,
    isLoading: deleteAccountLoading,
  } = usePostApiMutate();
  const {
    state: { SystemConfig, localLang, userDetails },
    dispatch,
  } = useStore();

  const {
    register,
    handleSubmit,
    clearErrors,
    formState: { errors },
    trigger,
    getValues,
  } = useForm({ mode: "onChange", shouldFocusError: false });

  const handleClose = (e) => {
    e.preventDefault();
    popupData.closeTarget({ closeorcancel: true });
  };

  useEffect(() => {
    if (apiResponse) {
      if (apiResponse.data.status) {
        dispatch({
          type: actions.profileUtil,
          payload: apiResponse.data.response,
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
        setErrorMessage(apiResponse.data.error.message);
        clearingErrorMessage();
      }
    }
  }, [apiResponse]);

  useEffect(() => {
    if (deleteAcountData?.data?.status === true) {
      sendEvent("Account_Delete", {});
      if (isUtUser) {
        window.open(`${SystemConfig.configs.siteURL}/delete-account`, "_self");
      } else {
        dispatch({
          type: actions.NotificationBar,
          payload: {
            message: deleteAcountData?.data?.response?.message,
          },
        });
        setTimeout(() => {
          window.open(SystemConfig.configs.siteURL, "_self");
        }, 2000);
      }
    } else {
      setErrorMessage(deleteAcountData?.data?.error?.message);
    }
  }, [deleteAcountData]);

  const clearingErrorMessage = () => {
    const init1 = setTimeout(() => {
      setErrorMessage("");
      clearTimeout(init1);
    }, 5000);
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

  const onSubmit = (data) => {
    const url = `${process.env.initJson.api}/service/api/auth/user/authentication`;
    const apiData = {
      context: "user_profiles",
      email:   userDetails?.email,
      password: data.password,
    };
    mutateVerifypass({ url, apiData });
  };
  const deleteAccountApi = () => {
    const apiData = {
      context : "delete_account",
      password: getValues("password"),
      email : userDetails?.email,
    };
    const url = `${process.env.initJson.api}/service/api/auth/delete/account`;
    mutateDeleteAccount({ url, apiData });
  };

  if (deleteAccountLoading) {
    <PageLoader />;
  }
  const toggleVisibility = (key) => {
    setVisibility((prevState) => ({
      ...prevState,
      [key]: !prevState[key],
    }));
  };

  const subtypeContent = {
    pin: {
      heading: ProfilePasswordOtpconstant[localLang].Profile_Lock,
      message: `${ProfilePasswordOtpconstant[localLang].Enter_your_account_password_to_edit_profile_lock} ${popupData.userProfile?.name}’s ${ProfilePasswordOtpconstant[localLang].Profile}`,
    },
    view: {
      heading: ProfilePasswordOtpconstant[localLang].Viewing_Restrictions,
      message: `${ProfilePasswordOtpconstant[localLang].Enter_your_password_to_edit_profile_Maturity_Rating_and_Title_Restrictions_for} ${popupData.userProfile?.name}’s ${ProfilePasswordOtpconstant[localLang].Profile}`,
    },
    DeleteAccount: {
      heading: ProfilePasswordOtpconstant[localLang].Delete_Account,
      message: `${popupData.userProfile?.name} ${ProfilePasswordOtpconstant[localLang].Enter_your_password_to_delete_your_Account}`,
    },
  };

  const { heading, message } = subtypeContent[popupData.subtype] || {};
  return (
    <Dialog open={popupData.isActive ? popupData.isActive : false}>
      <div className={styles.sharecontent_modal}>
        <div className={styles.main_modal}>
          <div className={styles.modal_wrapper}>
            <div className={styles.modal_content}>
              <CloseIcon
                className={`${styles.cross_icon}`}
                onClick={handleClose}
              />
              <div className={`${styles.modal_content_inner}`}>
                <div className={`${styles.profile_img}`}>
                  <img
                    src={
                      popupData.userProfile?.imageUrl
                        ? getAbsolutePath(popupData.userProfile?.imageUrl)
                        : ImageConfig?.defaultProfilePic
                    }
                    onError={({ currentTarget }) => {
                      currentTarget.onerror = null; // prevents looping
                      currentTarget.src =
                        ImageConfig?.defaultProfilePic;
                    }}
                    alt={popupData.userProfile?.name}
                  />
                </div>
                {heading && (
                  <>
                    <h5 className={`${styles.otp_Txt} ${styles.View_Txt}`}>
                      {heading}
                    </h5>
                    <p className={`${styles.otp_subTxt} ${styles.View_subTxt}`}>
                      {message}
                    </p>
                  </>
                )}
                {popupData.hasSetPassword ? (
                  <form
                    className={styles.otp_block}
                    onSubmit={handleSubmit(onSubmit)}
                  >
                    <PasswordField
                      name="password"
                      label={ProfilePasswordOtpconstant[localLang].Password}
                      register={register}
                      errors={errors}
                      trigger={trigger}
                      clearErrors={clearErrors}
                      validateFunction={validatePassword}
                      toggleVisibility={toggleVisibility}
                      visibility={visibility.password}
                    />
                    <span className={`${styles.otp_sent}`}>{errorMessage}</span>
                    <div className={styles.footer_actions}>
                      <button type="button" onClick={handleClose}>
                        {ProfilePasswordOtpconstant[localLang].Cancel}
                      </button>
                      <button type="submit" className="primary">
                        {ProfilePasswordOtpconstant[localLang].Continue}
                      </button>
                    </div>
                  </form>
                ) : (
                  <p
                    className={`${styles.otp_subTxt} ${styles.View_subTxt} ${styles.createPass}`}
                  >
                    {
                      ProfilePasswordOtpconstant[localLang]
                        ?.Please_Create_Your_Passoword
                    }
                    <Link className="primary" href="/set-password">
                      {" "}
                      {Settingsconstant[localLang].Create}{" "}
                    </Link>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
