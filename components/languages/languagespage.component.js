import React, { useState, useEffect } from "react";
import { ImageConfig } from "@/config/ImageConfig";
import styles from "@/components/languages/languagespage.module.scss";
import { actions, useStore } from "@/store/store";
import usePostApiMutate from "@/hooks/usePostApidata";
import {
  getItem,
  setItem,
  setItemEnc,
  deleteItem,
} from "@/services/local-storage.service";
import { Languageconstant } from "@/.i18n/locale";
import { appConfig } from "@/config/app.config";
import { sendEvent } from "@/services/analytics.service";
import { useRouter } from "next/router";
import { systemConfigs, getNewConfigdata } from "@/services/user.service";
export default function Languages() {
  const {
    state: { SystemConfig, userDetails, SystemFeature, navigateFrom },
    dispatch,
  } = useStore();
  let systemConfigValue = SystemConfig ? SystemConfig : systemConfigs;

  const [Currentprofile, setCurrentprofile] = useState();
  const [allLang, setallLang] = useState([]);
  const [selectedLang, setSelectedLang] = useState([]);
  const { mutate: mutatePostData, data: apiResponse } = usePostApiMutate();
  const [profilesList, setProfileList] = useState([]);
  const isLanguageSelectedOnPageLoad = getItem("isLanguageSelectedOnPageLoad");

  useEffect(() => {
    if (!!userDetails) {
      setProfileList(userDetails.profileParentalDetails);
      if (userDetails.profileId) {
        let currentProfile = userDetails?.profileParentalDetails.filter(
          (ele) => ele.profileId === userDetails.profileId
        );
        setCurrentprofile(currentProfile);
        let lPartners = currentProfile[0].langs?.split(",").slice(0, 1);
        let data = JSON.parse(
          systemConfigValue.configs.contentLanguageData
        ).items?.map((ele) => {
          return { isSelected: lPartners?.includes(ele.code), ...ele };
        });
        setallLang(data);
        let isSelectedlang = data.filter((ele) => ele.isSelected == true);
        if (!!isSelectedlang && isSelectedlang.length > 0) {
          setSelectedLang(isSelectedlang);
        } else {
          defaultLang();
        }
      } else {
        defaultLang();
      }
    } else {
      defaultLang();
    }
  }, [SystemConfig, systemConfigValue, userDetails]);

  const defaultLang = () => {
    let localLang = getItem("ContentLanguages");
    if (!!localLang) {
      let lPartners = localLang?.split(",").slice(0, 1);
      let data = JSON.parse(
        systemConfigValue?.configs?.contentLanguageData
      ).items?.map((ele, i) => {
        return { isSelected: lPartners.includes(ele.code), ...ele };
      });
      setallLang(data);
      setSelectedLang(data.filter((ele) => ele.isSelected == true));
    } else {
      let data = "";
      data =
        systemConfigValue?.configs?.contentLanguageData &&
        JSON.parse(systemConfigValue?.configs?.contentLanguageData).items?.map(
          (ele, i, arr) => {
            if (i === arr.length - 1) {
              return { isSelected: true, ...ele };
            } else {
              return { isSelected: false, ...ele };
            }
          }
        );
      setallLang(data);
      setSelectedLang(data);
    }
  };

  const router = useRouter();

  useEffect(() => {
    if (!!apiResponse?.data.status) {
      let langs = selectedLang
        .map((ele) => ele.code)
        ?.slice(-1)
        .join();
      setItem("ContentLanguages", langs);
      if (
        !!userDetails &&
        !!SystemFeature &&
        !!SystemFeature.userprofiles &&
        SystemFeature.userprofiles.fields.is_userprofiles_supported == "true"
      ) {
        let dd = profilesList.map((profile) => {
          if (profile.profileId == Currentprofile[0].profileId) {
            profile.langs = langs;
          }
          return profile;
        });
        userDetails.profileParentalDetails = dd;
        dispatch({ type: actions.userDetails, payload: { ...userDetails } });
        setItemEnc("uDetails", userDetails);
      }
      if (window.innerWidth > 768) {
        deleteItem("systemConfigs");
        getNewConfigdata();
      }
      dispatch({ type: actions.PageRefresh, payload: true });
      if (navigateFrom && navigateFrom !== "/languages/languages-list") {
        dispatch({ type: actions.navigateFrom, payload: router.asPath });
        router.push(navigateFrom);
      } else {
        router.push("/");
      }
    }
  }, [apiResponse]);

  const handleToggle = (e, id) => {
    allLang.forEach((ele) => {
      if (ele.code === id) {
        ele.isSelected = !ele.isSelected;
      } else {
        ele.isSelected = false;
      }
    });

    setallLang([...allLang]);
    createSelectedLang();
  };

  const createSelectedLang = () => {
    let sPartners = allLang.filter((ele) => ele.isSelected == true);
    setSelectedLang(sPartners);
  };

  const applyPreference = () => {
    if (
      isLanguageSelectedOnPageLoad === undefined ||
      isLanguageSelectedOnPageLoad === null ||
      isLanguageSelectedOnPageLoad.length === 0
    ) {
      setItem("isLanguageSelectedOnPageLoad", true);
    }
    // if (!!additionalData && (additionalData.from == 'updateprofile' || additionalData.from == 'createprofile' || additionalData.from == 'settings')) {
    //   callback(selectedLang.map((ele) => ele.code).join())
    // }
    // if (!!userDetails && !!SystemFeature && !!SystemFeature.userprofiles && SystemFeature.userprofiles.fields.is_userprofiles_supported == "true") {
    //   let url = process.env.initJson["api"] + '/service/api/auth/update/user/profile'
    //   let postData = {
    //     "profileId": userDetails.profileId,
    //     "profileName": Currentprofile[0].name,
    //     "langs": selectedLang.map((ele) => ele.code).join(','),
    //     "image": Currentprofile[0].imageUrl,
    //     "isProfileLockActive": Currentprofile[0].isProfileLockActive,
    //     "isChildren": Currentprofile[0].isChildren
    //   }
    //   sendEvent("profile_language",
    //     {
    //       "profile_language": selectedLang.map((ele) => ele.code).join(','),
    //       "profile_children": Currentprofile[0].isChildren,
    //       "profile_name": Currentprofile[0].name,
    //     }
    //   )
    //   mutatePostData({ url, apiData: postData })
    // } else {
    //   const payload = {
    //     selected_lang_codes: selectedLang?.map((ele) => ele.code).join(),
    //   };
    //   if(payload?.selected_lang_codes){
    //     let url =
    //       process.env.initJson["api"] +
    //       "/service/api/auth/update/session/preference";
    //     try {
    //       mutatePostData({ url, apiData: payload });
    //     } catch (e) { }
    //   }
    // }
    if (
      !!userDetails &&
      SystemFeature?.userLanguagePreference?.fields?.considerFromProfiles ==
        "true"
    ) {
      let payload = {
        profileId: userDetails.profileId,
        profileName: Currentprofile[0].name,
        langs: selectedLang
          ?.map((ele) => ele.code)
          ?.slice(-1)
          .join(),
        image: Currentprofile[0].imageUrl,
        isProfileLockActive: Currentprofile[0].isProfileLockActive,
        isChildren: Currentprofile[0].isChildren,
      };
      if (payload?.langs) {
        const previous_selection =  getItem("ContentLanguages")
              ? getItem("ContentLanguages").toLowerCase()
              : "all"
        setTimeout(() => {
          sendEvent("preffered_language", {
            previous_selection: previous_selection,
            current_selection: payload?.langs ?  payload?.langs?.toLowerCase() : "all",
            ctEventDataParam: {
              language_selected: payload?.langs?.toLowerCase() == "bho" ? "bhoj" : payload?.langs ? payload?.langs?.toLowerCase() : "all",
            }
          });
        }, 2000);
        
        if(navigateFrom && navigateFrom == "/buy/packages-list"){
          sendEvent("Onboarding_Completion",{ctEventDataParam : {language_selected: payload?.langs?.toLowerCase() == "bho" ? "bhoj" : payload?.langs?.toLowerCase(),status:"completed"}})
        }
        payload?.langs === "all" ? (payload.langs = null) : payload.langs;
        let url =
          process.env.initJson["api"] + "/service/api/auth/update/user/profile";
        try {
          mutatePostData({ url, apiData: payload });
        } catch (e) {}
      }
    } else {
      let payload = {
        selected_lang_codes: selectedLang
          ?.map((ele) => ele.code)
          ?.slice(-1)
          ?.join(),
      };
      if (payload?.selected_lang_codes) {
        const previous_selection =  getItem("ContentLanguages")
              ? getItem("ContentLanguages").toLowerCase()
              : "all"
        setTimeout(() => {
          sendEvent("preffered_language", {
            previous_selection: previous_selection,
            current_selection: payload?.selected_lang_codes ? payload?.selected_lang_codes?.toLowerCase() : "all",
            ctEventDataParam: {
              language_selected: payload?.selected_lang_codes?.toLowerCase() == "bho" ? "bhoj" : payload?.selected_lang_codes ? payload?.selected_lang_codes?.toLowerCase() : "all",
            }
          });
        },2000)
        if(navigateFrom && navigateFrom == "/buy/packages-list"){
          sendEvent("Onboarding_Completion",{ ctEventDataParam : {language_selected: payload?.selected_lang_codes?.toLowerCase() == "bho" ? "bhoj" : payload?.selected_lang_codes?.toLowerCase(),status:"completed"}})
        }
        payload?.selected_lang_codes === "all"
          ? (payload.selected_lang_codes = "")
          : payload.selected_lang_codes;
        let url =
          process.env.initJson["api"] +
          "/service/api/auth/update/session/preference";
        try {
          mutatePostData({ url, apiData: payload });
        } catch (e) {}
      }
    }
  };

  const handleNavigation = (path = "/") => {
    if(navigateFrom && navigateFrom == "/buy/packages-list"){
      sendEvent("Onboarding_Completion",{ctEventDataParam : {language_selected: "",status:"skipped"}})
    }
    router.push(path);
  };
  const languagePage = SystemConfig?.configs?.languagePage
    ? JSON.parse(SystemConfig?.configs?.languagePage)
    : [];
  const backgroundImageUrl = languagePage?.backgroundImageUrl;
  const imageUrl = languagePage?.imageUrl;
  return (
    <>
      <div className={`${styles.languages}`}>
        <div className={`${styles.images_container}`}>
          <img
            src={`${ImageConfig.tvShowDetails.mobileBackArrow}`}
            // src="https://d3pzsvccentnu6.cloudfront.net/images/mobile-back-arrow.svg"
            className={`${styles.leftarrow}`}
            alt="Back Icon"
            onClick={() => router.back()}
          />
          <img src={`${backgroundImageUrl}`} className={`${styles.bgimage}`} />
          <div className={`${styles.scrollable_images}`}>
            <img src={`${imageUrl}`} className={`${styles.image}`} />
            <img src={`${imageUrl}`} className={`${styles.image}`} />
          </div>
        </div>
        <div className={`${styles.banner_section}`}>
          <div className={`${styles.banner_heading}`}>
            {/* <img
                            src={`${ImageConfig.mobileHeader.leftArrow}`}
                            className={`${styles.leftarrow}`}
                             alt="Back Icon"
                        /> */}
            <div className={`${styles.heading_section}`}>
              <img
                onClick={() => handleNavigation("/")}
                src={`${ImageConfig.logo}`}
              />
              <div className={`${styles.sub_heading}`}>
                <h5>Personalize your Experience</h5>
                <p>This will help us to suggest you relevant content</p>
              </div>
            </div>
          </div>
        </div>
        <div
          className={`${styles.skip_section}`}
          onClick={() => handleNavigation("/")}
        >
          <p>SKIP</p>
        </div>
        <div className={`${styles.languages_selection}`}>
          <div className={`${styles.language_title}`}>
            Select Content Language:
          </div>
          {allLang?.map((lang) => (
            <div
              key={lang.code}
              className={`${styles.language_option} ${lang.isSelected ? styles.selected : ""}`}
              onClick={(e) => handleToggle(e, lang.code)}
            >
              <div className={`${styles.radio_container}`}>
                <input
                  type="radio"
                  name="content_language"
                  checked={lang.isSelected}
                  className={styles.radio_input}
                />
                <span>{lang.title}</span>
              </div>
              {lang.langImage && <img src={lang.langImage} />}

              {/* <div className={`${styles.app_languages}`}>
                            <div className={`${styles.header}`}>Select app language:</div>
                            <div className={`${styles.app_language}`}>
                                <div className={`${styles.applanguage_option}`}>
                                    <input type="radio" name="app_language" checked />
                                    <span>English</span>
                                </div>
                                <div className={`${styles.applanguage_option}`}>
                                    <input type="radio" name="app_language" />
                                    <span>ਪੰਜਾਬੀ</span>
                                </div>
                            </div>
                        </div> */}
            </div>
          ))}

          {/* <div className={`${styles.language_option} ${selectedLanguage === 'Haryanvi' ? styles.selected : ''}`}
                        onClick={() => handleLanguageChange('Haryanvi')}
                    >
                        <div className={`${styles.radio_container}`}>
                            <input
                                type="radio"
                                name="content_language"
                                checked={selectedLanguage === 'Haryanvi'}
                                onChange={() => handleLanguageChange('Haryanvi')}
                                className={styles.radio_input}
                            />
                            <span>Haryanvi</span>
                            
                        </div>
                    </div>

                    <div className={`${styles.language_option} ${selectedLanguage === 'Bhojpuri' ? styles.selected : ''}`}
                        onClick={() => handleLanguageChange('Bhojpuri')}
                    >
                        <div className={`${styles.radio_container}`}>
                            <input
                                type="radio"
                                name="content_language"
                                checked={selectedLanguage === 'Bhojpuri'}
                                onChange={() => handleLanguageChange('Bhojpuri')}
                                className={styles.radio_input}
                            />
                            <span>Bhojpuri</span>
                        </div>
                    </div>

                    <div className={`${styles.language_option} ${selectedLanguage === 'All' ? styles.selected : ''}`}
                        onClick={() => handleLanguageChange('All')}
                    >
                        <div className={`${styles.radio_container}`}>
                            <input
                                type="radio"
                                name="content_language"
                                checked={selectedLanguage === 'All'}
                                onChange={() => handleLanguageChange('All')}
                                className={styles.radio_input}
                            />
                            <span>All</span>
                        </div>

                    </div> */}

          <button
            className={`${styles.save_button}`}
            onClick={applyPreference}
            disabled={selectedLang?.length == 0}
          >
            Save & Proceed
          </button>
        </div>
      </div>
    </>
  );
}
