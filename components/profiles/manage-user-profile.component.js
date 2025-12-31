import styles from "@/components/profiles/profiles-list.module.scss";
import { useRouter } from "next/router";
import { useState, useEffect, useRef } from "react";
import { actions, useStore } from "@/store/store";
import useGetApiMutate from "@/hooks/useGetApidata";
import { getAbsolutePath } from "@/services/user.service";
import { appConfig } from "@/config/app.config";
import PageLoader from "../loader/page-loder.component";
import { getItem, setItem } from "@/services/local-storage.service";
import { ManageuserProfileconstant } from "@/.i18n/locale";
import dynamic from "next/dynamic";
import { ImageConfig } from "@/config/ImageConfig";
import { unAuthorisedHandler } from "@/services/data-manager.service";
import { sendEvent } from "@/services/analytics.service";
const PinProfile = dynamic(
  () =>
    import("../popups/profile/pin-profile-popup/pin-profile-popup.component")
);
function ManageUserProfile() {
  const router = useRouter();
  const {
    mutate: mutateGetUserData,
    data: apiResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetApiMutate();
  const refetchUser = useRef(false);
  const [popupData, setPopUpData] = useState({});

  const {
    state: { userDetails, SystemConfig, SystemFeature, localLang, navigateFrom },
    dispatch,
  } = useStore();
  const [userProfiles, setUserProfile] = useState([]);
  const isUtUser = getItem("isUtuser");

  useEffect(() => {
    if (!!userDetails) {
      if (refetchUser.current === false) {
        refetchUser.current = true;
        setUserProfile(userDetails.profileParentalDetails);
        getUserProfiles();
      }
    }
  }, [userDetails]);

  useEffect(() => {
    if (!!apiResponse) {
      if (apiResponse?.data?.status) {
        setUserProfile(apiResponse.data.response);
        userDetails.profileParentalDetails = apiResponse.data.response;
        dispatch({ type: actions.userDetails, payload: { ...userDetails } });
      } else if (apiResponse?.data?.status === false) {
        if (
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
    }
  }, [apiResponse]);

  const getUserProfiles = () => {
    let url =
      process.env.initJson["api"] + "/service/api/auth/list/user/profile";
    mutateGetUserData(url);
  };

  const addPinvalidate = (data) => {
    if (data.subtype == "add") {
      closeTarget();
      router.push("/profiles/create-user-profile");
    }
  };

  const closeTarget = () => {
    setPopUpData({});
  };
  let page_name = getItem('sourceFrom') || 'Sign_in';

  const navigateUpdate = (item) => {
    sendEvent("select_profile", {
      profile_selected: item.name,
      profile_children: item.isChildren ? "Yes" : "No",
      page_name: page_name || 'Sign_in',
      action: "NA",
    });
    router.push(`/profiles/update-user-profile/${item.profileId}`);
  };
  if (isLoading) {
    // return(
    // <PageLoader ></PageLoader>
    // )
  }

  const gotoSelectProfiles = () => {
    setItem('sourceFrom', 'Manage')
    !!isUtUser
      ? (window.location.href = SystemConfig?.configs?.siteURL)
      : router.push("/profiles/select-user-profile");
  };

  
  const handleClick = () => {
    if (isUtUser) {
      return;
    } else {
        router.push("/");
      }
    // router.push("/");
  };
 if (!userDetails || userProfiles?.length === 0) return <></>;

  return (
    <>
      
      <div className={`${styles.manage_profile}`}>
      <img className={` ${styles.tablet_logo}`} src={appConfig?.appLogo}   onClick={handleClick} />
        <h2>{ManageuserProfileconstant[localLang].Manage_Profiles}</h2>
        <div className={`${styles.user_profiles}`}>
          {userProfiles?.map((profile, i) => (
            <div key={i} className={`${styles.profile}`}>
              <div className={`${styles.profile}`}>
                <div className={`${styles.inner}`} onClick={() => navigateUpdate(profile)}>
                  {
                    <img
                      className={`${styles.profile_img}`}
                      src={
                        !!profile.imageUrl
                          ? getAbsolutePath(profile.imageUrl)
                          : ImageConfig?.defaultProfilePic
                      }
                      onError={({ currentTarget }) => {
                        currentTarget.onerror = null; // prevents looping
                        currentTarget.src =
                          ImageConfig?.defaultProfilePic;
                      }}
                      alt={profile.name}
                    />
                  }
                  {!!profile.isPinAvailable &&
                    !!profile.isProfileLockActive && (
                      <img
                        className={`${styles.lock}`}
                        src={`${appConfig.staticImagesPath}profile-lock.svg`}
                        alt="lock"
                      ></img>
                    )}
                  {!!profile.isChildren && (
                    <span className={`${styles.is_children}`}>
                      {ManageuserProfileconstant[localLang].Children}
                    </span>
                  )}
                  <span className={`${styles.overlay}`}></span>
                  <img
                    className={`${styles.edit}`}
                    src={`${ImageConfig.profile.editProfile}`}
                    alt="edit"
                  ></img>
                </div>
                <span className={`${styles.profile_name}`}>{profile.name}</span>
              </div>
            </div>
          ))}
          {!!SystemFeature?.userprofiles?.fields.max_profile_limit &&
            !!userProfiles &&
            SystemFeature?.userprofiles?.fields.max_profile_limit >
              userProfiles.length && (
              <div
                className={`${styles.profile} ${styles.add_profile}`}
                onClick={() => {
                  sendEvent("select_profile", {
                    profile_selected: "New Profile name",
                    profile_children: "No",
                    page_name: page_name || 'Sign_in',
                    action: "Add",
                  });
                  router.push("/profiles/create-user-profile")}
                }
              >
                <div className={`${styles.inner}`}>
                  <img
                    className={`${styles.add_icon}`}
                    src={`${ImageConfig.profile.addProfile}`}
                    alt="add profile"
                  ></img>
                  {/* <span className={`${styles.profile_name}`}>
                 
                  </span> */}
                </div>
                <span className={`${styles.profile_name}`}> &nbsp;   {ManageuserProfileconstant[localLang].Add_Profile} </span>
              </div>
            )}
        </div>

        <button
          className={`${styles.manage__profile__btn} ${styles.theme_bg} `}
          onClick={gotoSelectProfiles}
        >
          {ManageuserProfileconstant[localLang].Done}
        </button>
      </div>
      {!!popupData.isActive && <PinProfile popupData={popupData}></PinProfile>}
    </>
  );
}

export default ManageUserProfile;
