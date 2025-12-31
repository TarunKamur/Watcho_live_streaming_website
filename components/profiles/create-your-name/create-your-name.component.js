import React, { useEffect, useRef, useState } from "react";
import styles from "@/components/profiles/create-your-name/create-your-name.module.scss";
import { appConfig } from "@/config/app.config";
import { actions, useStore } from "@/store/store";
import usePostApiMutate from "@/hooks/usePostApidata";
import Link from "next/link";
import { useRouter } from "next/router";
import TextField from "@mui/material/TextField";
import { fromStyle, validateN } from "@/services/utility.service";
import { CreateYourNameconstant } from "@/.i18n/locale";
import { sendEvent } from "@/services/analytics.service";
import { ImageConfig } from "@/config/ImageConfig";
import useGetApiMutate from "@/hooks/useGetApidata";
import ChooseProfile from "@/components/popups/profile/choose-emoji/choose-emoji-popup.component";
import { getAbsolutePath } from "@/services/user.service";
const CreateYourName = () => {
  const {
    state: { SystemConfig, userDetails, localLang },
    dispatch,
  } = useStore();
  const router = useRouter();
  const nameRef = useRef("");
  const [lang, setLang] = useState("");
  const { mutate: mutatePostData, data: apiPostResponse } = usePostApiMutate();
  const { mutate: mutateGetData, data: apiResponse } = useGetApiMutate();
  const [nameV, setNameV] = useState({ valid: false, error: "" });
  const [inputValue, setInputValue] = useState("");
  const [masterProfile, setMasterProfile] = useState({});
  const [popupData, setPopUpData] = useState({});
  const [emojiList, SetEmojiList] = useState([]);
  const [profileData, setProfileData] = useState({});

  useEffect(() => {
    let localLang = SystemConfig?.contentLanguages?.reduce((acc, v) => {
      return `${acc},${v.code}`;
    }, "");
    setLang(localLang?.slice(1));
  }, [SystemConfig]);

  useEffect(() => {
    if (!!userDetails) {
      setMasterProfile(
        userDetails?.profileParentalDetails?.filter(
          (profile) => !!profile.isMasterProfile
        )
      );
      let url = process.env.initJson["api"] + "/service/api/auth/get/user/emojis";
      mutateGetData(url);
    }
  }, [userDetails]);

  useEffect(() => {
    if (!!apiResponse) {
      if (apiResponse.data.status) {
        SetEmojiList(apiResponse.data.response.userEmojis);
        if (
          userDetails?.profileParentalDetails?.length > 0 &&
          apiResponse.data.response.userEmojis?.length > 0
        ) {
          if (!userDetails?.profileParentalDetails[0]?.imageUrl) {
            userDetails.profileParentalDetails[0].imageUrl =
              apiResponse.data.response.userEmojis[0]?.imageUrl;
          }
          setProfileData(userDetails?.profileParentalDetails[0]);
        }
      }
    }
  }, [apiResponse]);
  useEffect(() => {
    if (!!apiPostResponse?.data) {
      if (!!apiPostResponse.data.status) {
        sendEvent("Profile_Add", {
          ProfileType: "master",
          isPinset: "false",
          ProfileName: nameRef.current.value,
        });
        masterProfile.name = nameRef.current.value;
        userDetails?.profileParentalDetails?.forEach((profile) => {
          if (!!profile.isMasterProfile) {
            profile = masterProfile;
          }
        });
        dispatch({ type: actions.userDetails, payload: { ...userDetails } });
        router.push("/profiles/select-user-profile");
      } else {
      }
    }
  }, [apiPostResponse]);

  const addProfileName = (event) => {
    event.preventDefault();
    nameV.valid && addProfile(nameRef.current.value);
    // sendEvent("Registration_Completed", {
    //   ctEventDataParam: {
    //     registration_method: "registration_method"
    //   }
    // });
  };

  const handleClose = () => {
    setPopUpData({});
  };

  const emojiSelected = (item) => {
    profileData.imageUrl = item;
    setProfileData({ ...profileData });
    handleClose();
  };

  const emojiupdate = () => {
    let pop = {
      type: "emoji",
      isActive: true,
      closeTarget: handleClose,
      emojiList: emojiList,
      emojiSelected: emojiSelected,
      currentSelected: profileData,
    };
    setPopUpData(pop);
  };

  const addProfile = (profileName) => {
    if (nameRef.current.value == undefined || nameRef.current.value == "") {
      setNameV({ valid: false, error: "Name is Required" });
    } else {
      const data = {
        profileName: profileName,
        profileId: masterProfile[0]?.profileId,
        isChildren: masterProfile[0]?.isChildren,
        isProfileLockActive: masterProfile[0]?.isProfileLockActive,
        image: profileData?.imageUrl,
        langs: lang,
      };
      let url =
        process.env.initJson["api"] + "/service/api/auth/update/user/profile";
      try {
        mutatePostData({ url, apiData: data });
      } catch (e) {}
    }
  };

  // const validateName = (e) => {
  //   const value = e.target.value;
  //   const regexValue = value.replace(/[^\w\s]/gi, "").trim();
  //   if (regexValue.length !== 0) {
  //     setNameV({ valid: true, error: "" });
  //   } else {
  //     setNameV({ valid: false, error: "Name is Required" });
  //   }
  //   setInputValue(regexValue);
  // };

  const validateName = () => {
    let result = validateN(
      nameRef.current.value,
      appConfig.namePattern,
      "Profile Name",
      localLang
    );
    setNameV(result);
  };

  return (
    <>
      {/* <img className={` ${styles.tablet_logo}`} src={appConfig?.appLogo} /> */}
      <div className={`${styles.profile_page}`}>
        <Link href="/" aria-label="Back Navigation">
          <img
            className={`${styles.backnav}`}
            src={`${ImageConfig.changePassword.leftArrow}`}
            alt="app-logo"
          />
        </Link>
        <div className={`${styles.create_profile_page}`}>
          <div className={`${styles.logo}`}>
              <Link href="/" aria-label="app logo">
                <img
                  className={`${styles.chaupal_logo}`}
                  src="https://d3pzsvccentnu6.cloudfront.net/images/logo.png"
                  alt="app-logo"
                  />
              </Link>              
          </div>
          <h1>{CreateYourNameconstant[localLang].Create_Your_Profile}</h1>
          <p className={`${styles.sub_text}`}>
            {
              CreateYourNameconstant[localLang]
                .Create_upto_5_personalised_profiles_to_share_the_fun_with_those_who_live_with_you
            }
          </p>
          <form onSubmit={addProfileName}>
            {emojiList?.length > 0 && (
              <div className={`${styles.edit_body}`}>
                <div className={`${styles.profile_icon_left}`}>
                  <img
                    className={`${styles.profile_icon}`}
                    src={
                      !!profileData?.imageUrl
                        ? getAbsolutePath(profileData?.imageUrl)
                        : ImageConfig?.defaultProfilePic
                    }
                    onError={({ currentTarget }) => {
                      currentTarget.onerror = null; // prevents looping
                      currentTarget.src = ImageConfig?.defaultProfilePic;
                    }}
                    alt={userDetails?.name}
                  ></img>
                </div>
                <div 
                  className={`${styles.change_profile}`}
                  onClick={emojiupdate}
                >
                  <img
                    className={`${styles.edit_icon}`}
                    src={`${ImageConfig.profile.editProfile}`}
                    alt="edit profile"
                  />
                  Change Avatar
                </div>
              </div>
            )}
            <TextField
              fullWidth
              id="name"
              label="Your Profile Name"
              name="name"
              margin="normal"
              autoFocus
              variant="outlined"
              sx={fromStyle}
              inputRef={nameRef}
              onBlur={validateName}
              inputProps={{ maxLength: 12 }}
              value={inputValue}
              // onFocus={() => setNameV({ valid: true, error: "" })}
              defaultValue={""}
              key="name"
              onInput={(e) => {
                const userName = e.target.value;
                const regex = /^[A-Za-z ]*$/;
                if (regex.test(userName)) {
                  // e.target.value = userName;
                  setInputValue(userName);
                }
              }}
            />
            <div className={` ${styles.valid_error} `}>{nameV.error}</div>
            <div className={`${styles.footer_actions}`}
              style={
                emojiList?.length > 0
                  ? { marginTop: "20px" }
                  : { marginTop: "120px" }
              }
            >
              <button
                type="submit"
                className={`${styles.btn}`}
                disabled={nameV && nameV.valid === false}
              >
                {CreateYourNameconstant[localLang].Continue}
              </button>
            </div>
          </form>
        </div>
      </div>
      {popupData.isActive && popupData.type == "emoji" && (
        <ChooseProfile
          userProfileInfo={userDetails?.profileParentalDetails}
          popupData={popupData}
        ></ChooseProfile>
      )}
    </>
  );
};

export default CreateYourName;
