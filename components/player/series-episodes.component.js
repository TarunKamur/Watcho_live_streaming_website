import styles from "@/components/player/player.module.scss";
import { getAbsolutePath, getTemplatesList } from "@/services/user.service";
import { useRouter } from "next/router";
import useGetApiMutate from "@/hooks/useGetApidata";
import { getPagePath } from "@/services/utility.service";
import { getDeeplinkData, jsonToQueryParams } from "@/services/utility.service";
import { use, useEffect, useState } from "react";
import { actions, useStore } from "@/store/store";
import { PlayerSuggestionconstant } from "@/.i18n/locale";
import { ImageConfig } from "@/config/ImageConfig";
import { updateContentPosition } from "@/services/myReco.service";

const SeriesEpisodes = ({ suggestionCardData, cHeight, eleIndex }) => {
  const {
    state: { localLang },
    dispatch,
  } = useStore();
  const router = useRouter();
  const { mutate: mutateDeeplinkAPi, data: deepLinkData } = useGetApiMutate();
  let currentPagePath = getPagePath(router.asPath);
  const [suggestionsCardDetails, setSuggestionsCardDetails] =
    useState(suggestionCardData);
  const [badgeMarker, setBadgeMarker] = useState();

  let suggestionCardDataDescription = "";
  if (suggestionCardData) {
    suggestionCardData?.hover?.elements?.map((element) => {
      if (element.key === "description" && element.value && !suggestionCardDataDescription) {
        suggestionCardDataDescription = element.value;
      }
    });
  }
  useEffect(() => {
    if (currentPagePath === suggestionsCardDetails.target?.path) {
      prepareMarkers(suggestionsCardDetails);
    }
  }, [suggestionsCardDetails]);
  useEffect(() => {
    if (!!deepLinkData?.data?.response) {
      if (deepLinkData.data?.status) {
        let dL = getDeeplinkData(deepLinkData?.data?.response);
        let handle = window.open(dL);
        // if (!handle) {
        //     window.location.href=dL;
        // }
      }
    }
  }, [deepLinkData]);

  const prepareMarkers = (data) => {
    if (data?.display?.markers?.length > 0) {
      data.display.markers.forEach((marker) => {
        switch (marker.markerType) {
          case "badge": {
            data.display.badgeMarker = marker;
            data.display.bgColor = getColorCode(marker.bgColor);
            data.display.textColor = getColorCode(marker.textColor);
            break;
          }

          default:
            break;
        }
      });
    }

    setBadgeMarker(data);
  };

  const getColorCode = (color) => {
    if (!!color) {
      try {
        return "#" + color.substring(2);
      } catch (e) {}
    } else {
      return null;
    }
  };
  const onCardClick = () => {
    if (suggestionsCardDetails.target.pageAttributes?.isDeeplinking == "true") {
      getDeeplinkInfo(suggestionsCardDetails.target.path);
    } else openProgInfoPopUp();
  };

  const openProgInfoPopUp = () => {
    setTimeout(() => {
      if (eleIndex !== undefined && eleIndex !== null) {
        updateContentPosition(eleIndex);
      }
    }, 1000);
    sessionStorage.setItem("isInternalNaviagtion", true);
    if (!!suggestionsCardDetails.template) {
      let tempData = {};
      tempData["target_path"] = suggestionsCardDetails.target.path;
      let templatesList = getTemplatesList();
      if (templatesList.length > 0) {
        templatesList.map((template) => {
          if (suggestionsCardDetails.template === template.code) {
            let assignedTemplate = template;
            tempData["assignedTemplate"] = assignedTemplate;
            setTemplateData(tempData);
            setIsBottomLayoutOpen(true);
          }
        });
      } else {
        dispatch({
          type: actions.NotificationBar,
          payload: { message: "Sorry template not found." },
        });
      }
    } else if (
      suggestionsCardDetails?.target?.pageAttributes?.isDeeplinking == "true"
    ) {
      getDeeplinkInfo(suggestionsCardDetails.target.path);
    } else {
      router.push(suggestionsCardDetails?.target?.path);
    }
  };

  const getDeeplinkInfo = (tPath) => {
    let params = { path: tPath };
    let url =
      process.env.initJson["api"] +
      "/service/api/v1/page/deeplink?" +
      jsonToQueryParams(params);
    try {
      mutateDeeplinkAPi(url);
    } catch (e) {}
  };
  const [isExpanded, setIsExpanded] = useState(false);
  const handleToggle = (e) => {
    e.stopPropagation(), setIsExpanded((prev) => !prev);
  };

  return (
    <div
      className={`${styles.episodes_card_row} ${
        currentPagePath === suggestionsCardDetails.target?.path
          ? `${styles.active}`
          : ""
      }`}
    >
      <div
        className={`${styles.overlay_poster_mobile_grid}`}
        onClick={onCardClick}
      >
        <div className={`${styles.overlay_poster_left}`}>
          <img
            src={getAbsolutePath(suggestionsCardDetails?.display?.imageUrl)}
            alt="video"
            height={cHeight}
            onError={({ currentTarget }) => {
              currentTarget.onerror = null; // prevents looping
              currentTarget.src = `${ImageConfig.defaultdetails}`;
            }}
          />
          {currentPagePath === suggestionsCardDetails.target?.path &&
            !!badgeMarker?.display?.badgeMarker && (
              <span
                className={`${styles.badge_marker}`}
                // style={{
                //   backgroundColor: badgeMarker?.display?.bgColor,
                //   color: badgeMarker?.display?.textColor,
                // }}
              >
                {badgeMarker?.display.badgeMarker.value}
              </span>
            )}
        </div>
        <div className={`${styles.overlay_poster_right}`}>
          <div className={`${styles.card_info}`}>
            {currentPagePath === suggestionsCardDetails.target?.path && (
              <p className={`${styles.live_marker}`}>
                {PlayerSuggestionconstant[localLang].Watching_Now}
              </p>
            )}
            <h2 className={`${styles.title}`}>
              {suggestionsCardDetails?.display.title}
            </h2>
            <span className={`${styles.subTitle}`}>
              {suggestionsCardDetails?.display?.subtitle1}
              <div className={styles.description_block}>
                <p
                  className={`${styles.description} ${isExpanded ? styles.expanded : ""}`}
                >
                  {isExpanded ? (
                    <>
                      {" "}
                      {
                        suggestionCardDataDescription
                      }{" "}
                    </>
                  ) : (
                    <>
                      {suggestionCardDataDescription?.slice(
                        0,
                        510
                      )}
                      {suggestionCardDataDescription
                        ?.length > 510
                        ? "..."
                        : ""}
                    </>
                  )}

                  {suggestionCardDataDescription
                    ?.length > 510 && (
                    <span className={styles.toggle} onClick={handleToggle}>
                      {isExpanded ? " Read Less" : " Read More"}
                    </span>
                  )}
                </p>
              </div>

              {!!badgeMarker?.display?.badgeMarker && (
                <span>
                  &nbsp; | &nbsp;{" "}
                  <span className={`${styles.live_heart}`}></span>
                  {badgeMarker?.display?.badgeMarker.value}
                </span>
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeriesEpisodes;
