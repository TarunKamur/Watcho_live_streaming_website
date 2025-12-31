import React, { useEffect, useState } from "react";
import styles from "@/components/popups/languages-modal/displaylang.module.scss";
import { DisplayLanguageConstant } from "@/.i18n/locale";
import { setNookie } from "@/services/local-storage.service";
import { actions, useStore } from "@/store/store";
import { getNewConfigdata } from "@/services/user.service";
import usePostApiMutate from "@/hooks/usePostApidata";

const DisplayLanguage = ({ onClose }) => {
  const {
    state: { localLang },
    dispatch,
  } = useStore();
  const { mutate: mutatePostData, data: apiResponse } = usePostApiMutate();
  const [selectedLanguage, setSelectedLanguage] = useState(localLang);

  const handleDisplayLanguage = () => {
    const payload = {
      display_lang_code: selectedLanguage.toUpperCase(),
    };
    let url =
      process.env.initJson["api"] +
      "/service/api/auth/update/session/preference";
    try {
      mutatePostData({ url, apiData: payload });
    } catch (e) {}
  };

  useEffect(() => {
    (async ()=>{
      if (!!apiResponse?.data?.status) {
        setNookie("userLanguage", selectedLanguage);
        dispatch({ type: actions.LocalLang, payload: selectedLanguage });
        let _SC = await getNewConfigdata();
        if (!!_SC) dispatch({ type: actions.SystemConfig, payload: _SC });
        onClose();
      }
    })()
  }, [apiResponse]);

  return (
    <>
      <div className={`${styles.select_displaylang}`}>
        <ul className={`${styles.language_row}`}>
          {DisplayLanguageConstant?.[localLang]?.Display_languages?.map(
            (lang, index) => (
              <li key={index} className={`${styles.lang_item}`}>
                <label className={`${styles.language_control}`}>
                  <span className={`${styles.lang_text}`}>{lang.name}</span>
                  {selectedLanguage === lang.code ? (
                    <span className={`${styles.global_text}`}>
                      {DisplayLanguageConstant?.[localLang]?.Selected_lang_text}
                      {lang.name}
                    </span>
                  ) : (
                    <span className={`${styles.global_text}`}>
                      {lang.displayText}
                    </span>
                  )}
                  <input
                    type="radio"
                    name="radio"
                    onClick={() => setSelectedLanguage(lang.code)}
                    checked={selectedLanguage === lang.code}
                  />
                  <div className={`${styles.indicator}`}></div>
                </label>
              </li>
            )
          )}
        </ul>
      </div>
      <div>
        <ul>
          <li>
            <button
              className={`${styles.applybtn} primary`}
              onClick={() => handleDisplayLanguage()}
            >
              {DisplayLanguageConstant?.[localLang].Apply}
            </button>
          </li>
        </ul>
      </div>
    </>
  );
};

export default DisplayLanguage;
