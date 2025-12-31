import styles from "@/components/profiles/profiles-list.module.scss";
import { useRouter } from "next/router";
import { useState, useEffect, useRef } from "react";
import { actions, useStore } from "@/store/store";
import useGetApiMutate from "@/hooks/useGetApidata";
import usePostApiMutate from "@/hooks/usePostApidata";
import { getAbsolutePath, getNewConfigdata } from "@/services/user.service";
import { setUserDetails } from "@/services/user.service";
import {
  getItem,
  setItem,
  deleteItem,
  getNookie,
  setNookie,
} from "@/services/local-storage.service";
import { appConfig } from "@/config/app.config";
import Loader from "../loader/loader.component";
import { SelectuserProfileconstant } from "@/.i18n/locale";
import dynamic from "next/dynamic";
import { ImageConfig } from "@/config/ImageConfig";
import { sendEvent, sendProfileAnalyticsEvent, setFirebaseProperties } from "@/services/analytics.service";
import { unAuthorisedHandler } from "@/services/data-manager.service";
 
const PinProfile = dynamic(
  () =>
    import("../popups/profile/pin-profile-popup/pin-profile-popup.component")
);
export default function SelectUserProfile({ redirectionPath }) {
  const router = useRouter();
  const { mutate: mutateGetUserData, data: apiResponse } = useGetApiMutate();
  const {
    mutate: mutatePostProfileSelection,
    data: apiResponseProfile,
    isLoading,
    isError,
    error,
    refetch,
  } = usePostApiMutate();
  const { mutate: mutateGetUData, data: apiUResponse } = useGetApiMutate();
  const [popupData, setPopUpData] = useState({});
  const refetchUser = useRef(false);
  const [Loadervalue, Setlodervalue] = useState();
  const {
    state: { userDetails, SystemFeature, navigateFrom, localLang },
    dispatch,
  } = useStore();
  const [userProfiles, setUserProfile] = useState([]);
 
  useEffect(() => {
    if (!!userDetails) {
      if (refetchUser.current === false) {
        deleteItem("profile-expiry-time");
        const cUserData = getNookie("user-info") || {};
        const newUserData = { ...cUserData, expiryTime: null };
        setNookie("user-info", newUserData);
        refetchUser.current = true;
        if (userDetails.profileParentalDetails) {
          setUserProfile(userDetails.profileParentalDetails);
        }
        getUserProfiles();
      }
    }
  }, [userDetails]);
 
  useEffect(() => {
    if (!!apiResponse) {
      if (apiResponse.data?.status === true) {
        setUserProfile(apiResponse.data.response);
        userDetails.profileParentalDetails = apiResponse.data.response;
        dispatch({ type: actions.userDetails, payload: { ...userDetails } });
        let masterProfileData = apiResponse.data.response?.filter(
          (profile) => !!profile.isMasterProfile
        );
        let phoneno =
          /^(?:(0{0,2})91(\s*[\ -]\s*)?|[0]?)?[789]\d{9}|(\d[ -]?){10}\d$/;
        if (
          masterProfileData?.length > 0 &&
          !!masterProfileData[0] &&
          (phoneno.test(masterProfileData[0]?.name) ||
            masterProfileData[0]?.name == "" ||
            !masterProfileData[0]?.name)
        ) {
          router.push("/profiles/add-profile-name");
        }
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
    if (!!apiResponseProfile) {
      setItem(
        "profile-expiry-time",
        new Date().getTime() + appConfig.profile.expiry * 1000
      );
      const cUserData = getNookie("user-info") || {};
      const newUserData = {
        ...cUserData,
        expiryTime: new Date().getTime() + appConfig.profile.expiry * 1000,
      };
      setNookie("user-info", newUserData);
      let url = process.env.initJson["api"] + "/service/api/auth/user/info";
      mutateGetUData(url);
    }
  }, [apiResponseProfile]);
 
  let page_name = getItem('sourceFrom') || 'Sign_in';
  useEffect(() => {
    if (!!apiUResponse) {
      setUserDetails(apiUResponse.data.response);
      sendProfileAnalyticsEvent(apiUResponse.data.response, "clevertap", page_name);
      deleteItem('sourceFrom');
      dispatch({
        type: actions.userDetails,
        payload: apiUResponse.data.response,
      });
      try {
        setFirebaseProperties()
      } catch (error) { 
      }
      let localLang = getItem("ContentLanguages");
      let isNewUser = getItem("isNewUser") || false;
      // if(!!localLang || apiUResponse?.data?.response?.languages?.length === 3)
      deleteItem('systemConfigs');
      getNewConfigdata().then(() => {
      if(!isNewUser)
      {
        let redirectTo = redirectionPath || "/";
        if (navigateFrom && navigateFrom !== "/languages/languages-list") {
          redirectTo = navigateFrom;
        }        
        redirectTo = router?.query?.referer && router.query.referer !== "/" ? router.query.referer : redirectTo;

        dispatch({ type: actions.navigateFrom, payload: null });
        if (redirectTo === router.asPath || redirectTo.includes("profiles/select-user-profile")) {
          redirectTo = "/";
        } 
        router.replace({ pathname: redirectTo, query: { "t": Date.now() } }, redirectTo); // Cache issue fix
        // if(router?.query?.referer){
        //   router.replace({ pathname: redirectTo, query: { "t": Date.now() } }, redirectTo); // Cache issue fix
        // }else{
        //   router.push(redirectTo);
        // }
              
      }
      else {
        deleteItem("isNewUser");
        dispatch({ type: actions.navigateFrom, payload: '/buy/packages-list' });
        router.push("/languages/languages-list");
      }
      }).catch((error) => {
        router.push("/");
      });  
     
    }
  }, [apiUResponse]);
  const getUserProfiles = () => {
    let url =
      process.env.initJson["api"] + "/service/api/auth/list/user/profile";
    mutateGetUserData(url);
  };
 
  const pProfile = (profile, i) => {
    Setlodervalue(i);
    if (!!profile.isPinAvailable && !!profile.isProfileLockActive) {
      setPopUpData({
        type: "pinprofile",
        subtype: "select",
        isActive: true,
        userProfiles: profile,
        closeTarget: closeTarget,
        validated: profilePinvalidate,
      });
    } else {
      proceedWithProfile({ profileId: profile.profileId });
    }
  };
 
  const proceedWithProfile = (postData) => {
    let url =
      process.env.initJson["api"] + "/service/api/auth/activate/user/profile";
    mutatePostProfileSelection({ url, apiData: postData });
  };
 
  const profilePinvalidate = (data) => {
    if (data.subtype == "select") {
      setItem(
        "profile-expiry-time",
        new Date().getTime() + appConfig.profile.expiry * 1000
      );
      const cUserData = getNookie("user-info") || {};
      const newUserData = {
        ...cUserData,
        expiryTime: new Date().getTime() + appConfig.profile.expiry * 1000,
      };
      setNookie("user-info", newUserData);
      closeTarget();
      let url = process.env.initJson["api"] + "/service/api/auth/user/info";
      mutateGetUData(url);
    }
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
  const handleClick = () => {
    router.push("/");
  };
  if (!userDetails || userProfiles?.length === 0) return <></>;
  return (
    <>
     
      <div className={`${styles.select_profile}`}>
      <img className={` ${styles.tablet_logo}`} src={appConfig?.appLogo} onClick={handleClick} />
        <h2>{SelectuserProfileconstant[localLang].Who_watching}</h2>
        <div className={`${styles.user_profiles}`}>
          {userProfiles?.map((profile, i) => (
            <div key={i} className={`${styles.profile}`}>
              <div
                className={`${styles.inner}`}
                onClick={() => pProfile(profile, i)}
              >
                {isLoading && Loadervalue == i && (
                  <div className={`${styles.btn_loader}`}>
                    <Loader type={"button"}></Loader>
                  </div>
                )}
                <img
                  className={`${styles.profile_img} ${isLoading && Loadervalue == i ? `${styles.loader_active}` : ""}`}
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
 
                {/* {!!profile.isPinAvailable && !!profile.isProfileLockActive && (
                  <img
                    className={`${styles.lock}`}
                    src={`${appConfig.staticImagesPath}profile-lock.svg`}
                    alt="lock"
                  ></img>
                )} */}
                {!!profile.isChildren && (
                  <span className={`${styles.is_children}`}>
                    {SelectuserProfileconstant[localLang].Children}
                  </span>
                )}
                {/* {<img src="https://d2ivesio5kogrp.cloudfront.net/static/gotv/images/loader-icon.png" className={`${styles.rotate}`} alt="rotate" /> } */}
              </div>
              {!!profile.isPinAvailable && !!profile.isProfileLockActive && (
                  <img
                    className={`${styles.lock}`}
                    src={`${appConfig.staticImagesPath}profile-lock.svg`}
                    alt="lock"
                  ></img>
                )}
              <span className={`${styles.profile_name}`}>{profile.name}</span>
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
                  router.push("/profiles/create-user-profile")
                }}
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
                <span className={`${styles.profile_name}`}> &nbsp; {SelectuserProfileconstant[localLang].Add_Profile} </span>
              </div>
            )}
        </div>
 
        <button
          className={`${styles.manage__profile__btn} ${styles.theme_bg} `}
          onClick={() => router.push("/profiles/manage-user-profile")}
        >
          {SelectuserProfileconstant[localLang].Manage_Profiles}
        </button>
      </div>
      {!!popupData.isActive && <PinProfile popupData={popupData}></PinProfile>}
    </>
  );
}
 
 