import React, { useEffect, useState, useRef } from "react";
import styles from "@/components/shorts/shorts.module.scss";
import VideoCard from "@/components/shorts/VideoCard";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { actions, useStore } from "@/store/store";
import { appConfig } from "@/config/app.config";
import { Manipulation, Mousewheel, Keyboard } from "swiper/modules";
import useGetApiMutate from "@/hooks/useGetApidata";
import { jsonToQueryParams } from "@/services/utility.service";
import PageNotFound from "../page-not-found/page-not-found.component";
import useDebounce from "@/hooks/useDebounce";
import { unAuthorisedHandler } from "@/services/data-manager.service";
import dynamic from "next/dynamic";
import { ImageConfig } from "@/config/ImageConfig";
import { bottomLayout, Shortconstant } from "@/.i18n/locale";
const SharePopup = dynamic(() => import("../popups/share/share-popup"));
import { useRouter } from "next/router";
import PopupModal from "../popups/generic/popup-modal";

const Shorts = () => {
  const {
    state: { SystemConfig, localLang, userDetails },
    dispatch,
  } = useStore();
  const swiperRef = useRef(null);
  const [playingData, setPlayingData] = useState([]);
  const pageCount = useRef(10);
  const {
    mutate: mutateShorts,
    data: apiResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetApiMutate();
  const hitApiShorts = useRef(true);
  const [shortsVideoList, setShortsVideoList] = useState([]);
  const [shortlistData, setShortlistData] = useState([]);
  const [isMuted, setIsMuted] = useState(true);
  const [popupData, setPopUpData] = useState({});
  const [PageNotFnd, setPageNotFnd] = useState(false);
  const [swiperChange, setSwiperChange] = useState(0);
  const [stopPlay, setStopPlay] = useState(false);
  const { mutate: addFavourites, data: favouriteData } = useGetApiMutate();
  const [detailsObj, setDetailsobj] = useState({});
  const [isloggedin, setIsLoggedIn] = useState(null);
  const router = useRouter();
  const [currentShortPath, setCurrentShortPath] = useState("");
  const [pathCondition, setPathCondition] = useState(false);

  useEffect(() => {
    const pagePath = router.asPath;
    if (pagePath.slice(1, pagePath.length).split("/").length > 1) {
      const temp = pagePath.slice(1, pagePath.length).split("/");
      const targetShortPath = temp[temp.length - 1];
      // console.log(targetShortPath);
      setPathCondition(true);
      setCurrentShortPath(targetShortPath);
    }
  }, []);
  // console.log(shortlistData, "shortslistData----")

  useEffect(() => {
    // console.log(playingData, "playingData")
    // const isFavourite = playingData?.metadata?.isFavourite?.value;
    // setDetailsobj({ ...detailsObj, isFavourite });
  }, [playingData]);
  // console.log(detailsObj, "detailsobk");
  useEffect(() => {
    document.body.style.overflow = "hidden";
    if (!!SystemConfig) getShortsData();

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [SystemConfig]);

  useEffect(() => {
    if (!!apiResponse?.data) {
      if (!!apiResponse?.data?.status) {
        hitApiShorts.current = true;
        setShortsVideoList(apiResponse?.data?.response);
        dispatch({ type: actions.PageData, payload: null });
        // if (shortlistData.length > 0) {
        //   setShortlistData([
        //     ...shortlistData,
        //     ...apiResponse?.data?.response.data[0]?.section?.sectionData?.data,
        //   ]);
        // } else {
        if (!!pathCondition) {
          const data =
            apiResponse?.data?.response.data[0]?.section?.sectionData?.data;
          const targetShort = data?.filter(
            (each) =>
              each.target.path.split("/")[
                each.target.path.split("/").length - 1
              ] === currentShortPath
          );
          // console.log(targetShort[0]);
          const newData = data.filter(
            (each) => each.target.path != targetShort[0]?.target.path
          );
          const finalData = [targetShort[0], ...newData];
          console.log(finalData);
          setShortlistData(finalData);
          setPathCondition(false);
        } else {
          setShortlistData(
            apiResponse?.data?.response.data[0]?.section?.sectionData?.data
          );
        }

        apiResponse?.data?.response.data[0]?.section?.sectionData?.data
          ?.length === 0 && setPageNotFnd(true);
        // }
      } else {
        hitApiShorts.current = false;
        setPageNotFnd(true);
        if (
          apiResponse?.data?.error &&
          apiResponse?.data?.error?.code === 401
        ) {
          unAuthorisedHandler();
        }
      }
    } else {
    }
  }, [apiResponse]);

  useEffect(() => {
    if (!!userDetails) {
      setIsLoggedIn(true);
    } else {
      setIsLoggedIn(false);
    }
  }, [userDetails]);

  useEffect(() => {
    // console.log(shortlistData,"1")
    //  console.log(swiperChange, "index");
    //  console.log(shortlistData, "shortlistData---" )
    // console.log(shortlistData[swiperChange], "data");
    if (shortlistData.length > 0) {
      setPlayingData(shortlistData[swiperChange]);
    }
  }, [swiperChange]);

  useEffect(() => {
    if (favouriteData?.data?.status) {
      dispatch({
        type: actions.NotificationBar,
        payload: { message: favouriteData?.data?.response?.message },
      });
      const action = detailsObj.isFavourite == "true" ? 2 : 1;
      detailsObj.isFavourite = action == 1 ? "true" : "false";
      setDetailsobj({ ...detailsObj });
      // detailsObj.isFavourite == 1
      //   ? sendEvent("add_bookmark", analyticsData())
      //   : sendEvent("remove_bookmark", analyticsData());
    }
  }, [favouriteData]);

  const shareDataSet = () => {
    let pop = {
      type: "share",
      isActive: true,
      targetpath: playingData?.target?.path,
      img: appConfig.appLogo,
      closeTarget: handleClose,
    };
    setPopUpData(pop);
  };

  const handleClose = () => {
    setPopUpData({});
  };

  const getShortsData = async () => {
    let payload = {
      path: "shorts",
      count: pageCount.current,
    };
    let url =
      process.env.initJson["api"] +
      "/service/api/v1/page/content?" +
      jsonToQueryParams(payload);
    mutateShorts(url);
  };

  const scrollTonext = () => {
    if (swiperRef.current && swiperRef.current.swiper) {
      swiperRef.current.swiper.slideNext();
    }
  };

  const scrollToprev = () => {
    console.log(swiperRef.current, "swiper");
    if (swiperRef.current && swiperRef.current.swiper) {
      swiperRef.current.swiper.slidePrev();
    }
  };

  const checkarrayLng = (video) => {
    if (
      (shortlistData.length - 2 === Number(video?.id) ||
        shortlistData.length - 1 === Number(video?.id)) &&
      hitApiShorts.current
    ) {
      pageCount.current = pageCount.current + 10;
      if (shortsVideoList.data[0]?.section?.sectionData?.hasMoreData)
        getShortsData();
      hitApiShorts.current = false;
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const slideChange = (swiper) => {
    setSwiperChange(swiper.activeIndex);
  };

  const setTranslate = useDebounce(() => {
    setStopPlay(false);
  }, 300);

  const navigateToSignIn = () => {
    dispatch({ type: actions.navigateFrom, payload: router.asPath });
    handleClose();
    router.push("/signin");
  };

  const popupDataSet = () => {
    let pop = {
      type: "signin",
      isActive: true,
      title1: bottomLayout[localLang]?.To_access_this_feature_please_sign_in,
      yesButton1: bottomLayout[localLang]?.Sign_In,
      yesButtonType: "primary",
      yesButtonTarget1: navigateToSignIn,
      noButton1: bottomLayout[localLang]?.Cancel,
      noButtontarget1: handleClose,
      noButtonType: "secondary",
      close: true,
      closeTarget: handleClose,
    };
    setPopUpData(pop);
  };

  function updateFavouriteStatus(playingData, shortlistData) {
    const playingUrl = playingData.metadata.previewUrl.value;

    let updatedList = shortlistData.map((item) => {
      if (item.metadata.previewUrl.value === playingUrl) {
        let favElement = item.hover.elements.find(
          (el) => el.key === "isFavourite"
        );
        let favMeta = item.metadata.isFavourite;

        if (favElement && favMeta) {
          const newValue = favElement.value === "true" ? "false" : "true";
          favElement.value = newValue;
          favMeta.value = newValue;
        }
      }
    });
    setShortlistData(updatedList);
    // console.log(updatedList, "updated---")
  }
  const handlePlaying = (videoObj) => {
    console.log(videoObj, "videoObj---");
    checkarrayLng(videoObj);
    setPlayingData(videoObj);
    const isFavourite = videoObj?.metadata?.isFavourite?.value;
    setDetailsobj({ ...detailsObj, isFavourite });
  };
  // Example usage

  //console.log(shortlistData);

  // const handleBookmark = () => {
  //   if (!!isloggedin) {
  //     try {
  //       let currentPlayingShortData;
  //       if (shortlistData.length > 0) {
  //         currentPlayingShortData = shortlistData[swiperChange];
  //       } else {
  //         currentPlayingShortData = playingData;
  //       }
  //       console.log(currentPlayingShortData, "current---");
  //       let action =
  //         currentPlayingShortData?.metadata?.isFavourite?.value != "true"
  //           ? 1
  //           : 2;
  //       currentPlayingShortData.metadata.isFavourite.value =
  //         currentPlayingShortData.metadata.isFavourite.value == "true"
  //           ? "false"
  //           : "true";

  //       console.log(currentPlayingShortData, "cp");
  //       setPlayingData(currentPlayingShortData);
  //       // const action = detailsObj.isFavourite == "true" ? 2 : 1;
  //       const apiUrl =
  //         process.env.initJson.api +
  //         `/service/api/auth/user/favourite/item?path=${playingData?.target?.path}&action=${action}`;
  //       addFavourites(apiUrl);
  //       updateFavouriteStatus(playingData, shortlistData);
  //       // console.log(playingData, "playingData----")
  //       // const updatedShortsList=
  //       // console.log(shortlistData, "shortListData")
  //       // console.log(updateShortListData, "update----")
  //     } catch (error) {
  //       console.error("Error:", error);
  //     }
  //   } else {
  //     popupDataSet();
  //   }
  // };

  const handleBookmark = () => {
    if (!!isloggedin) {
      try {
        // Find current playing short data
        let updatedList = shortlistData.map((item, index) => {
          if (index === swiperChange) {
            let isFav =
              item.metadata.isFavourite.value === "true" ? "false" : "true";
            return {
              ...item,
              metadata: {
                ...item.metadata,
                isFavourite: {
                  ...item.metadata.isFavourite,
                  value: isFav,
                },
              },
              hover: {
                ...item.hover,
                elements: item.hover.elements.map((el) =>
                  el.key === "isFavourite" ? { ...el, value: isFav } : el
                ),
              },
            };
          }
          return item;
        });

        setShortlistData(updatedList);
        setPlayingData(updatedList[swiperChange]);

        // API call for updating bookmark
        let action =
          updatedList[swiperChange].metadata.isFavourite.value === "true"
            ? 1
            : 2;
        const apiUrl =
          process.env.initJson.api +
          `/service/api/auth/user/favourite/item?path=${playingData?.target?.path}&action=${action}`;
        addFavourites(apiUrl);
      } catch (error) {
        console.error("Error:", error);
      }
    } else {
      popupDataSet();
    }
  };

  return (
    <>
      {shortlistData.length > 0 ? (
        <>
          <div className={`${styles.shortsContainer}`}>
            <div className={`${styles.shortsLayOut}`}>
              <Swiper
                ref={swiperRef}
                cssMode={true}
                speed={2000}
                navigation={{
                  prevEl: ".swiper-button-prev",
                  nextEl: ".swiper-button-next",
                }}
                onSlideChange={slideChange}
                onInit={(swiper) => {
                  setSwiperChange(swiper?.activeIndex);
                }}
                onSetTranslate={() => {
                  if (!stopPlay) setStopPlay(true);
                  setTranslate();
                }}
                centeredSlides={true}
                centeredSlidesBounds={true}
                slidesPerView={1}
                spaceBetween={0}
                pagination={false}
                mousewheel={true}
                keyboard={true}
                direction={"vertical"}
                modules={[Manipulation, Mousewheel, Keyboard]}
                className={`${styles.videoSwiperCont} videoSwiperCont `}
              >
                {shortlistData?.map((video, id) => (
                  <div
                    className={`video_container`}
                    id={`video-${id}`}
                    key={"video_" + id}
                  >
                    <SwiperSlide key={id}>
                      <VideoCard
                        className={`${styles.shortsVideo} video-${id} video-container`}
                        index={id}
                        videoObj={video}
                        scrollTonext={scrollTonext}
                        scrollToprev={scrollToprev}
                        swiperChange={swiperChange}
                        isMuted={isMuted}
                        stopPlay={stopPlay}
                        // playingData={(videoObj) => handlePlaying(videoObj)}
                        playingData={(videoObj) => {
                          checkarrayLng(videoObj);
                          setPlayingData(videoObj);
                        }}
                      />
                    </SwiperSlide>
                  </div>
                ))}
              </Swiper>
              <div
                className={`${styles.shortsNavTools}`}
                key={"video_Controls"}
              >
                <div className={`${styles.shortsControls}`}>
                  <button
                    key="prev"
                    className={`${
                      styles.next
                    } swiper-button-perv ${swiperChange} ${
                      swiperChange == 0 && styles.applyOpc
                    }`}
                    onClick={scrollToprev}
                  ></button>
                  <button
                    key="next"
                    className={`${styles.prev} swiper-button-next   ${
                      swiperChange == shortlistData.length - 1 &&
                      styles.applyOpc
                    }`}
                    onClick={scrollTonext}
                  ></button>
                </div>
                <div className={`${styles.shareControls}`}>
                  <div className={`${styles.video_Topcontent}`}>
                    <button
                      className={`${styles.volume}`}
                      key="muted"
                      onClick={toggleMute}
                    >
                      <img
                        key={isMuted ? "Muted" : "Unmuted"}
                        src={
                          isMuted
                            ? `${ImageConfig.shorts.mute}`
                            : `${ImageConfig.shorts.unmute}`
                        }
                      />
                    </button>
                  </div>
                  <button
                    key="bookmark-btn"
                    className={`${styles.share_btn}`}
                    onClick={handleBookmark}
                  >
                    {!!playingData?.metadata?.isFavourite?.value ? (
                      playingData?.metadata?.isFavourite?.value !== "false" ? (
                        <div className={`${styles.video_share}`}>
                          <img
                            className={styles.fav_icon}
                            src={`${ImageConfig?.tvShowDetails?.favoriteActive}`}
                          />
                        </div>
                      ) : (
                        <img
                          className={`${styles.video_share}`}
                          src={`${ImageConfig.tvShowDetails.favorite}`}
                        />
                      )
                    ) : (
                      <>
                        <img
                          className={`${styles.video_share}`}
                          src={`${ImageConfig.tvShowDetails.favorite}`}
                        />
                      </>
                    )}
                    <span className={`${styles.next1}`}>
                      {/* {Shortconstant[localLang].bookmark} */}
                    </span>
                  </button>
                  <button
                    key="share_btn"
                    className={`${styles.share_btn}`}
                    onClick={shareDataSet}
                  >
                    <img
                      className={`${styles.video_share}`}
                      src={`${ImageConfig.card.share}`}
                    />
                    {/* <span className={`${styles.next1}`}>
                      {Shortconstant[localLang].share}
                    </span> */}
                  </button>
                </div>
              </div>
            </div>
          </div>
          {popupData.isActive && popupData.type === "share" && (
            <SharePopup popupData={popupData}></SharePopup>
          )}
          {popupData.isActive && popupData.type === "signin" && (
            <PopupModal popupData={popupData}></PopupModal>
          )}
        </>
      ) : (
        PageNotFnd && (
          <PageNotFound
            detailsInfo={{
              message: "Content you are looking for is not found",
              code: "5000",
            }}
          />
        )
      )}
    </>
  );
};

export default Shorts;
