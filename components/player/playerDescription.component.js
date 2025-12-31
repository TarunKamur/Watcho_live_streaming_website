import styles from "@/components/player/player.module.scss";
import { actions, useStore } from "@/store/store";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import useGetApiMutate from "@/hooks/useGetApidata";
import { PlayerDescriptionconstant } from "@/.i18n/locale";
import { appConfig } from "@/config/app.config";
import { getPagePath } from "@/services/utility.service";
import dynamic from "next/dynamic";
import { ImageConfig } from "@/config/ImageConfig";
import { sendEvent } from "@/services/analytics.service";
const PopupModal = dynamic(() => import("../popups/generic/popup-modal"));
const SharePopup = dynamic(() => import("../popups/share/share-popup"));
import { getAbsolutePath } from "@/services/user.service";
import InnerHtmlRenderer from "../innerHtmlRenderer/InnerHtmlRenderer";
import { getItem } from "@/services/local-storage.service";

const PlayerDescription = ({ playerMetaData }) => {
  const {
    state: { PageData, userDetails, localLang },
    dispatch,
  } = useStore();
  const creditsOrder = getItem("systemConfigs")?.data?.configs?.castCrewOrder ? JSON.parse(
    getItem("systemConfigs")?.data?.configs?.castCrewOrder
  ) : [];
  const [popupData, setPopUpData] = useState({});
  const [detailsObj, setDetailsobj] = useState({});
  const { mutate: addFavourites, data: favouriteData } = useGetApiMutate();
  const [isloggedin, setIsLoggedIn] = useState(null);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [showTvGuidebtn, setShowTvGuidebtn] = useState(false);
  const [creditsObj, setCreditsObj] = useState({});
  const router = useRouter();
  const [setData, setSetData] = useState("");
  let details = {};

  useEffect(() => {
    let setData = {};

    playerMetaData?.content?.dataRows?.map((md) => {
      if (md.rowDataType === "content") {
        md.elements.map((res) => {
          if (res?.elementSubtype === "title") {
            setData["title"] = res?.data;
          }
          if (res?.elementType === "description") {
            setData["description"] = res?.data;
          }
          if (res?.elementSubtype === "premium") {
            setData["premium"] = res?.data;
          }
          if (res?.elementSubtype === "subtitle") {
            let data = res?.data;
            data = data?.split("|");
            setData["subtitle"] = data;
          }
          if (res?.elementSubtype === "pgrating") {
            setData["pgrating"] = res?.data;
          }
          if (res?.elementSubtype === "imdb") {
            setData["imdb"] = res?.data;
          }
          if (res?.elementSubtype === "cast" && res?.elementType == "text") {
            setData["castcrew"] = res?.data;
          }
          if (res?.elementType === "image") {
            setData["channel_img"] = getImagePath(res?.data);
          }
          if (
            res?.elementType == "tvguide" &&
            (res?.elementSubtype == "tvguide" || res?.elementSubtype == "")
          ) {
            setShowTvGuidebtn(true);
          }
        });
      }
    });

    if (!setData["castcrew"]) {
      let castcrew = PageData.data.filter(
        (ele) =>
          ele.paneType == "section" &&
          ele.section.sectionInfo.dataType == "actor"
      );
      if (!!castcrew?.length) {
        let cw = castcrew[0].section.sectionData.data.map(
          (ele) => ele.display.title
        );
        if (!!cw.length) details.castcrew = cw.join();
      } else {
      }
    }
    setSetData(setData);
  }, [playerMetaData]);

  useEffect(() => {
    let obj = {};
    PageData?.data?.map((each) => {
      if (each?.contentCode.includes("content_actors")) {
        each?.["section"]?.["sectionData"]?.data.map((innerEach) => {
          obj[innerEach?.display["subtitle1"]] = innerEach?.display["title"];
        });
      }
    });
    setCreditsObj(obj);
    // console.log(obj, "obj---- in playerDesc");
  }, [PageData]);

  useEffect(() => {
    if (!!userDetails) {
      setIsLoggedIn(true);
    } else {
      setIsLoggedIn(false);
    }
  }, [userDetails]);
  const handleClose = () => {
    setPopUpData({});
  };
  const navigateToSignIn = () => {
    dispatch({ type: actions.navigateFrom, payload: router.asPath });
    handleClose();
    router.push("/signin");
  };
  const shareDataSet = () => {
    let pop = {
      type: "share",
      isActive: true,
      targetpath: getPagePath(router.asPath),
      img: `${appConfig?.appLogo}`,
      closeTarget: handleClose,
      analyticsObj: { ...analyticsData() },
    };
    setPopUpData(pop);
  };
  const popupDataSet = () => {
    let pop = {
      type: "signin",
      isActive: true,
      title1:
        PlayerDescriptionconstant[localLang]
          ?.To_access_this_feature_please_sign_in,
      yesButton1: PlayerDescriptionconstant[localLang]?.Sign_In,
      yesButtonType: "primary",
      yesButtonTarget1: navigateToSignIn,
      noButton1: PlayerDescriptionconstant[localLang]?.Cancel,
      noButtontarget1: handleClose,
      noButtonType: "secondary",
      close: true,
      closeTarget: handleClose,
    };
    setPopUpData(pop);
  };

  useEffect(() => {
    const isFavourite = PageData.pageButtons.isFavourite;
    setDetailsobj({ ...detailsObj, isFavourite });
  }, [PageData]);

  useEffect(() => {
    if (favouriteData?.data?.status) {
      const action = detailsObj.isFavourite ? 2 : 1;
      detailsObj.isFavourite = action === 1;
      setDetailsobj({ ...detailsObj });
      dispatch({
        type: actions.NotificationBar,
        payload: { message: favouriteData?.data?.response?.message },
      });
      sendEvent("favorite", analyticsData());
    }
  }, [favouriteData]);
  const addToFavourite = () => {
    if (!!isloggedin) {
      try {
        const action = detailsObj.isFavourite ? 2 : 1;
        const apiUrl =
          process.env.initJson["api"] +
          `/service/api/auth/user/favourite/item?path=${router.asPath.slice(1)}&action=${action}`;
        addFavourites(apiUrl);
      } catch (error) {
        console.error("Error:", error);
      }
    } else {
      popupDataSet();
    }
  };

  const toggleDescription = () => {
    setShowFullDescription(!showFullDescription);
  };

  const analyticsData = () => {
    //console.log(PageData, "pageData----")
    let cardObj = {
      asset_title: setData?.title,
      content_title: setData?.title,
      content_type: PageData?.info?.pageAttributes?.mediaContentType || "-1",
      genre: PageData?.info?.pageAttributes?.genre || "-1",
      content_partner: PageData?.info?.pageAttributes?.networkName || "-1",
      isFree: true,
      contentDuration: "",
      featuring:
        PageData?.data?.[0]?.content?.dataRows?.[3]?.["elements"]?.[0][
          "data"
        ] || "NA",
    };
    if (PageData?.info?.pageAttributes?.tvShowName) {
      cardObj["series_name"] = PageData?.info?.pageAttributes?.tvShowName;
    }
    if (PageData?.info?.pageAttributes?.seasonSeqNo) {
      cardObj["season_number"] = PageData?.info?.pageAttributes?.seasonSeqNo;
    }
    if (PageData?.info?.pageAttributes?.episodeSeqNo) {
      cardObj["episode_number"] = PageData?.info?.pageAttributes?.episodeSeqNo;
    }
    return cardObj;
  };

  const navigateToTvGuide = () => {
    router.push("/tvguide");
  };

  const getImagePath = (path) => {
    try {
      return !!path ? getAbsolutePath(path) : "";
    } catch (e) {}
  };
  // console.log(PageData,"pageData---")
  return (
    <div className={`${styles.player_data}`}>
      <div className={`${styles.channel_desc}`}>
        {setData && (
          <div className={` ${styles.headerTitle}`}>
            {setData?.channel_img && (
              <>
                <img
                  className={` ${styles.channel_logo}`}
                  src={setData?.channel_img}
                />
              </>
            )}
            {/* {console.log(setData)} */}
            <div className={`${styles.player_desc_left}`}>
              <h1 className={`${styles.title}`}>{setData?.title}</h1>
              <span>
                {/* {setData?.pgrating && (
                  <p className={`${styles.pgrating}`}>{setData?.pgrating}</p>
                )} */}
                {setData?.premium && (
                  <span className={styles.span1}>
                    <p className={`${styles.pgrating}`}>
                      <img src="https://d5sqt4swzv7w9.cloudfront.net/images/bottom-menu-Shorts-active.svg" />
                      {setData?.premium}
                    </p>
                    <span className={styles.pipe}>|&nbsp;</span>
                  </span>
                )}

                <p className={`${styles.subtitle}`}>
                  {setData?.subtitle?.join(" | ")}
                </p>

                {setData?.imdb && (
                  <p className={`${styles.imdb}`}>
                    <img
                      _ngcontent-and-c58=""
                      alt="imdb"
                      src="https://d2ivesio5kogrp.cloudfront.net/static/watcho/images/imdb.png"
                      loading="lazy"
                      decoding="async"
                    />
                    {setData?.imdb}
                  </p>
                )}
              </span>
            </div>
          </div>
        )}

        <div className={`${styles.player_desc_right}`}>
          <div
            className={`${PageData.pageButtons.showFavouriteButton && PageData.shareInfo.isSharingAllowed ? `${styles.divider}` : ""}`}
          >
            <div className={`${styles.fav}`}>
              {PageData.pageButtons.showFavouriteButton &&
                PageData?.info?.attributes?.mediaContentType != "Live TV" && (
                  <span
                    key="fav-button"
                    className={` ${styles.button} `}
                    onClick={() => addToFavourite()}
                  >
                    {detailsObj.isFavourite ? (
                      <>
                        <img
                          className={`${styles.fav_active_icon}`}
                          src={`${ImageConfig.playerDescription.favoriteActive} `}
                          alt="fav-active"
                        />{" "}
                        <span className={`${styles.mob_bookmark_text}`}>
                          {PlayerDescriptionconstant[localLang].Favourited}
                        </span>{" "}
                      </>
                    ) : (
                      <>
                        <img
                          src={`${ImageConfig.playerDescription.favorite}`}
                          alt="favourite"
                        />{" "}
                        <span className={`${styles.mob_bookmark_text}`}>
                          {PlayerDescriptionconstant[localLang].Favourite}
                        </span>
                      </>
                    )}
                  </span>
                )}
            </div>
            {PageData.shareInfo.isSharingAllowed &&
              PageData.pageButtons.showFavouriteButton &&
              PageData?.info?.attributes?.mediaContentType != "Live TV" && (
                <span className={styles.pipe1}>|</span>
              )}
            {PageData.shareInfo.isSharingAllowed && (
              <div className={`${styles.share}`}>
                <span
                  className={`${styles.button}`}
                  onClick={() => shareDataSet()}
                >
                  <img src={`${ImageConfig.playerDescription.share}`} />
                  <span className={`${styles.fancy_tool_tip}`}>
                    {PlayerDescriptionconstant[localLang].Share}
                  </span>
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
      {setData.description && (
        <div className={`${styles.channel_desc_new}`}>
          {/* <p className={`${styles.description}`} onClick={toggleDescription}>
            {showFullDescription
              ? setData.description
              : setData.description?.length > 200
                ? setData.description.slice(0, 200) + "... "
                : setData.description}
            {setData.description?.length > 200 && (
              <span className={`${styles.readMore}`}>
                {showFullDescription ? " Show Less" : " Read More"}
              </span>
            )}
          </p> */}
          <InnerHtmlRenderer
            data={setData.description}
            isDataTruncate={true}
            customClass={styles.description}
            styles={styles}
          />
        </div>
      )}
      {(showTvGuidebtn || !!setData.castcrew) && (
        <>
          <div className={`${styles.castDetails}`}>
            {showTvGuidebtn && (
              <button onClick={navigateToTvGuide}>
                {PlayerDescriptionconstant[localLang].explore_tv_guide}
              </button>
            )}
            {
              <p className={styles.credits}>
                <b>Credits</b>
              </p>
            }
            {/* {creditsObj?.Featuring && (
              <p>
                <span>Featuring:</span>
                {creditsObj?.Featuring}{" "}
              </p>
            )} */}
            {/* {creditsObj?.Producer && (
              <p>
                <span>Producer: </span>
                {creditsObj?.Producer/Director}
              </p>
            )}
            {creditsObj?.Crew && (
              <p>
                <span>Crew: </span>
                {creditsObj?.Crew}{" "}
              </p>
            )}
            {creditsObj?.Studio && (
              <p>
                <span>Studio: </span>
                {creditsObj?.Studios}
              </p>
            )} */}
            {creditsOrder?.map((each) => {
              if (creditsObj[each.title]) {
                return (
                  <p>
                    <span>{each?.title}:</span>
                    {creditsObj[each.title]}
                  </p>
                );
              }
            })}

            {<p></p>}
            {/* {!!setData.castcrew && (
              <p>
                <span>{PlayerDescriptionconstant[localLang].Cast} :</span>
                {setData?.castcrew}
              </p>
            )} */}
          </div>
        </>
      )}

      {popupData.isActive && popupData.type != "favourite" && (
        <PopupModal popupData={popupData}></PopupModal>
      )}
      {popupData.isActive && popupData.type === "share" && (
        <SharePopup popupData={popupData}></SharePopup>
      )}
    </div>
  );
};

export default PlayerDescription;
