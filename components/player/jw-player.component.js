import useGetApiMutate from "@/hooks/useGetApidata";
import usePostApiMutate from "@/hooks/usePostApidata";
import { getAbsolutePath } from "@/services/user.service";
import {
  decryptData,
  encryptData,
  getPlansDetails,
  getVideoPlaybackQuality,
  jsonToQueryParams,
} from "@/services/utility.service";
import { useEffect, useRef, useState } from "react";
import { actions, useStore } from "@/store/store";
import { deleteItem, getItem, setItem } from "@/services/local-storage.service";
import styles from "@/components/player/player.module.scss";
import { useRouter } from "next/router";
import { appConfig } from "@/config/app.config";
import { getBoxId } from "@/services/data-manager.service";
import { getRandonNumber } from "@/services/utility.service";
import Link from "next/link";
import { isMobile, isTablet } from "react-device-detect";
import { Forgotpassword, Jwplayerconstant } from "@/.i18n/locale";
// import usePostApiMutate from "@/hooks/usePostApidata";
import dynamic from "next/dynamic";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import { common } from "@mui/material/colors";
import { ImageConfig } from "@/config/ImageConfig";
import PageLoader from "../loader/page-loder.component";
import useBeforeUnload from "@/hooks/useBeforeUnload";
import ForwardIcon from "@/components/player/forwardicon";
import { postRecoData } from "@/services/myReco.service";

const PopupModal = dynamic(() => import("../popups/generic/popup-modal"));
const Razorpay = dynamic(
  () => import("@/components/packages/razorpay/Razorpay.component"),
  { ssr: false }
);
import Image from "next/image";
import { sendBranchEvent, sendEvent } from "@/services/analytics.service";
import VerifyOtpPopup from "../verify-otp-popup/verify-otp-popup.component";
import { createPortal } from "react-dom";
import {
  loadPlayerAnalytics,
  sendPlayerAnalytics,
  setPlayerAnalyticsMetaData,
} from "@/services/player-analytics.service";
import ChromeCastButton from "./custom-chromecast-button.component";
import { crossGatewayHandling } from "@/services/utility.service";
const PinProfile = dynamic(
  () =>
    import("../popups/profile/pin-profile-popup/pin-profile-popup.component")
);

const ButtonWrapper = (props) => {
  const { button, btnHandler } = props;
  const btnClick = () => {
    btnHandler(button);
  };
  if (button.elementType == "button" && button.elementSubtype != "signup") {
    return (
      <>
        <button
          onClick={() => btnClick()}
          className={`primary ${styles[button.data]} ${button.data}`}
        >
          {" "}
          {button.data} {props.children}
        </button>
      </>
    );
  }
};

const JWPlayer = ({ streamPath, setVideoBgImage}) => {
  const {
    state: {
      PageData,
      userDetails,
      navigateFrom,
      SystemFeature,
      playerUtils,
      SystemConfig,
      localLang,
    },
    dispatch,
  } = useStore();
  const selectedProfile = userDetails?.profileParentalDetails?.filter((ele) => {
    return ele?.profileId == userDetails?.profileId;
  });
  const { mutate: mutateGetStreamData, data: streamDataResponse } =
    useGetApiMutate();
  const { mutate: mutateStreamApi, data: EncSteamApiRes } = usePostApiMutate();
  const [playerPage, setPlayerPage] = useState({});
  const playerRef = useRef(null);
  const playerInstanceRef = useRef(null); //  Needed to store JW Player instance
const playerId = "player_div"; // ( actual player DOM ID)
  const [locationInfo, setLocationInfo] = useState(
    getItem("LocationData") || {}
  );
  const router = useRouter();
  // const [strmData,setStrmData] = useState()
  const plugin = useRef(null);
  const videoAnalyticsPlugin = useRef(null);
  const videoGraphAnalyticsPlugin = useRef(null);
  const playerState = useRef({});
  const [showBackgroundImage, setBackgroundImage] = useState(true);
  const [errorButtons, setErrorButtons] = useState([]);
  const errorRef = useRef(null);
  const [streamErrorOne, setStreamErrorOne] = useState(false);
  const [streamError, setStreamError] = useState(false);
  const pollInterval = useRef(null);
  const { mutate: mutateGetPoll, data: pollKeyResponse } = usePostApiMutate();
  const { mutate: mutateEndPoll, data: EndpollKeyResponse } =
    usePostApiMutate();
  const [sessionClosed, setSessionClosed] = useState({ status: false });
  const initialplay = useRef(true);
  const isStartOver = useRef(false);
  const streamDataRef = useRef(null);
  const [otpData, setOtpData] = useState();
  const [Watchedvideo, setWatchedvideo] = useState(false);
  const [muteEnabled, setMuteEnabled] = useState(false);
  const [popupData, setPopUpData] = useState({});
  const [isParentalPopup, setParentalPopup] = useState({});
  const Playerstream = useRef(false);
  const playerRtry = useRef(3);
  let pCount = useRef(0);
  let stramData = [];
  const selectedBitrate = useRef(null);
  const streamVideoQualities = useRef(null);
  const bitrateApplied = useRef(false);
  const toggleInitialPlay = useRef(true);

  // jio ads
  const [allowedJioAdsState, setAllowJioAds] = useState(false);
  const [cuePointsState, setCuePoints] = useState([]);
  const [adSpotsState, setAdSpots] = useState([]);
  const [selectedAdspot, setSelectedAdspot] = useState("");

  // player buttons
  const [displayLastChannel, setDisplayLastChannel] = useState(false);
  const [displayStartOver, setDisplayStartOver] = useState(false);
  const [displayLive, setDisplayLive] = useState(false);
  const [displaySkipIntro, setDisplaySkipIntro] = useState(false);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const [isPreviewAvalibale, setIsPreviewAvalibale] = useState(false);
  const [displayNextEpisode, setDisplayNextEpisode] = useState({});
  const [displayBack, setDisplayBack] = useState(false);
  const [displayBackError, setDisplayBackError] = useState(false);
  const [forwardIcon, setForwardIcon] = useState(false);
  const { mutate: mutateNextVideoInfo, data: nextVideoResponse } =
    useGetApiMutate();
  const [pgRating, setPgRating] = useState({});
  const [showPGRating, setShowPGRating] = useState(false);
  const rating = useRef(true);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [displayUpNextTooltip, setDisplayUpNextTooltip] = useState(false);
  const [isVideoComplete, setIsVideoComplete] = useState(false);
  const [LastChannel, setLastChannel] = useState(false);
  let previewTimer;
  let position = 0;
  const [timeLeft, setTimeLeft] = useState(0);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const isWidevine = useRef(false);
  const [showChromeCastButton, setShowChromeCastButton] = useState(false);
  const [currentPosition, setCurrentPosition] = useState(0);
  const isCastingRef = useRef(false);
  const videoStartedFired = useRef(false);
  let contentLanguageData = SystemConfig?.configs?.contentLanguageData;
  if (typeof contentLanguageData === "string") {
    try {
      contentLanguageData = JSON.parse(contentLanguageData);
    } catch (e) {
      console.error("Failed to parse contentLanguageData:", e);
    }
  }

  const configLangItems = contentLanguageData?.items || [];
  const extraLangItems = [
    { title: "Hindi", code: "HIN", langImage: "", actorImage: "" },
    { title: "English", code: "ENG", langImage: "", actorImage: "" },
    { title: "Malayalam", code: "MAL", langImage: "", actorImage: "" },
  ];
  const langItems = [...configLangItems, ...extraLangItems];
  const streamData =
    PageData?.data[0]?.content?.dataRows[1]?.elements[0]?.data || "";
  const matchedLanguage = langItems?.find((item) =>
    streamData.toLowerCase().includes(item?.title?.toLowerCase())
  );

  // Payment
  const [isRazorpay, setIsRazorPay] = useState({ enabled: false, data: {} });
  const [activePackage, setActivePackage] = useState({});
  const [isPaymentPending, setPaymentPending] = useState(false);
  const { mutate: mutateFetchPaymentData, data: fetchPaymentDataResponse } =
    useGetApiMutate();
  const { mutate: mutateRazorPayment, data: razorPaymentResponse } =
    usePostApiMutate();
  const [isVideoPlaying, setVideoPlaying] = useState(false);
  const onWatchTimerIntervalRef = useRef(null);
  const onWatchTimerRef = useRef(0);
  const playerScreenRef = useRef('mini');
  // let playertitle = getItem("playertitle");
  const device_features = ["4k_dolby", "dolby", "HD", "SD", "adaptivedvr"];
  const [playerTitle, setPlayerTitle] = useState("");
  useBeforeUnload(() => {
    sessionStorage.clear();
  });
  const [playerSource, setPlayerSource] = useState("carousel");
  if (getItem("playerSource")) {
    setPlayerSource(getItem("playerSource"));
    deleteItem("playerSource");
  }

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullScreen(document.fullscreenElement !== null);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    if (typeof window.cast !== "undefined") {
      const session = cast.framework.CastContext.getInstance().getCurrentSession();
      if (session) session.endSession(true);
    }
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  useEffect(() => {
    const handleBack = () => {
      try {
        const position = window?.jwplayer()?.getPosition();
        const duration = window?.jwplayer()?.getDuration();
        const percentWatched = duration > 0 ? (position / duration) * 100 : 0;
        sendEvent("Video_Watched",{
          ctEventDataParam: {
          content_id:PageData?.info?.attributes?.id || "",
          content_title: PageData?.info?.attributes?.tvShowName || playerTitle || PageData?.data?.[0]?.content?.title || "",
          content_type:  PageData?.info?.attributes?.contentType || "",
          category_name:getItem("contentSectionName") || "",
          content_genre:streamDataRef.current?.pageAttributes?.genre?.replace(/[•]/g, ",")  ||"",
          content_language: PageData?.info?.attributes?.language || "NA",
          content_duration:window?.jwplayer()?.getDuration() || "",
          episode_number:PageData?.info?.attributes?.episodeSeqNo || "",
          episode_title:playerTitle || PageData?.data?.[0]?.content?.title || "",
          video_duration:window?.jwplayer()?.getDuration() || "",
          season_number:PageData?.info?.attributes?.seasonSeqNo || "",
          connection_type:"wifi",
          'streamed_upto_25%': percentWatched >= 25 ? "Yes" : "No",
          'streamed_upto_50%':percentWatched >= 50 ? "Yes" :"No",
          'streamed_upto_75%': percentWatched >= 75 ? "Yes" : "No",
          'streamed_upto_%': Math.floor(percentWatched),
          seconds_watched:Math.floor(position),
          percentage_watched:Math.floor(percentWatched),
          // percentage_streamed:Math.floor(percentWatched),
          }
        })
      } catch (error) {}
    };

    window.addEventListener("popstate", handleBack);
    return () => {
      window.removeEventListener("popstate", handleBack);
    };
  }, []); 

  useEffect(() => {
    if (isVideoPlaying) {
      onWatchTimerIntervalRef.current = setInterval(() => {
        onWatchTimerRef.current = onWatchTimerRef.current + 1;
      }, 1000);
    }
    return () => {
      if (isVideoPlaying) {
        postRecoData({
          onWatchTimer: onWatchTimerRef.current,
          path: router.asPath,
        });
        clearInterval(onWatchTimerIntervalRef.current);
        onWatchTimerIntervalRef.current = null;
        onWatchTimerRef.current = 0;
      }
    };
  }, [isVideoPlaying]);
  useEffect(() => {
    if (SystemFeature?.encryptApisList?.fields?.payment === "true") {
      let responseData = razorPaymentResponse?.data?.data;
      if (responseData) {
        try {
          responseData = JSON.parse(decryptData(responseData));
          if (responseData.status) {
            setIsRazorPay({ enabled: true, data: responseData.response });
          } else {
            dispatch({
              type: actions.NotificationBar,
              payload: { message: responseData.error?.message },
            });
          }
        } catch (e) {}
      }
    } else {
      let responseData = razorPaymentResponse?.data;
      if (responseData) {
        if (responseData.status) {
          setIsRazorPay({ enabled: true, data: responseData.response });
        } else {
          dispatch({
            type: actions.NotificationBar,
            payload: { message: responseData.error?.message },
          });
        }
      }
    }
  }, [razorPaymentResponse]);

  const paymentCancelled = () => {
    setIsRazorPay({ enabled: false, data: {} });
  };

  useEffect(() => {
    if (fetchPaymentDataResponse?.data?.status) {
      let packagesInfo = {};
      const { data } = fetchPaymentDataResponse;
      setActivePackage(data.response[0]);
      packagesInfo.userSelectedPack =
        data.response?.[0]?.packageInfo?.packages[0];
      packagesInfo.masterPack = data.response?.[0]?.packageInfo?.master;
      packagesInfo.suppGateWays = data.response?.[0]?.supportedGateway;
      // SVOD Type 1
      // TVOD Type 2
      packagesInfo.package_type = 2;
      if (packagesInfo.suppGateWays[0].code == "razorpay") {
        proceedToPayRazor(packagesInfo);
      } else if (packagesInfo.suppGateWays[0].code == "stripe") {
        const pathname = `/buy/order-summary/${data.response[0].packageInfo?.packages[0]?.id}`;
        router.push(
          {
            pathname,
            query: {
              path: router.asPath.replace("/", ""),
              package_type: "2",
              gateway: packagesInfo.suppGateWays[0].code,
            },
          },
          pathname
        );
      }
    }
  }, [fetchPaymentDataResponse]);
  const proceedToPayRazor = (packagesInfo) => {
    const data = {
      gateway: "razorpay",
      packages: packagesInfo.userSelectedPack.id.toString(),
    };
    if (SystemFeature?.encryptApisList?.fields?.payment == "true") {
      const encryptObj = {
        data: encryptData(JSON.stringify(data)),
        metadata: encryptData(JSON.stringify({ request: "order/checkout" })),
      };
      postPaymentData(
        `${process.env.initJson.api}/service/api/v1/send`,
        encryptObj
      );
    } else {
      postPaymentData(
        `${process.env.initJson.api}/payment/api/v1/order/checkout`,
        data
      );
    }
  };

  useEffect(() => {
    addForwardIcons();

    // Cleanup function
    return () => {
      const frwd = document.getElementById("frwdIcon");
      if (frwd) {
        frwd.style.display = "none";
        frwd.style.pointerEvents = "none";
      }
    };
  }, [forwardIcon]);

  const postPaymentData = (url, apiData) => {
    mutateRazorPayment({ url, apiData });
  };

  const userloggged = getItem("isloggedin");
  const showLastChannel =
    (getItem("last_channel_info") != router.asPath &&
      getItem("last_channel_info")) ||
    "";

  useEffect(() => {
    const playerScrit = process.env.playerScript;
    if (typeof window.jwplayer === "undefined") {
      const script = document.createElement("script");
      script.src = playerScrit?.playerSrc;
      script.type = "text/javascript";
      script.onload = () => {
        window.jwplayer.key = playerScrit?.playerKey;
      };
      document.body.appendChild(script);
    }
    return () => {
      try {
        if (window?.jwplayer()?.getFullscreen()) {
          window.jwplayer()?.setFullscreen(false);
        }
      } catch (error) {}
    };
  }, []);

  useEffect(() => {
    if (!!playerUtils) {
      if (playerUtils.startover) {
        isStartOver.current = playerUtils.startover;
        dispatch({ type: actions.playerUtils, payload: {} });
      }
    }
  }, [playerUtils]);

  useEffect(() => {
    if (!!SystemConfig?.configs?.videoQualitySettings) {
      streamVideoQualities.current = JSON.parse(
        SystemConfig.configs.videoQualitySettings
      );
      if (!!streamVideoQualities.current) {
        getSelectedBitrate(streamVideoQualities.current);
      }
    }
  }, [SystemConfig]);

  useEffect(() => {
    if (appConfig?.adsSupport?.jioAds) {
      setAllowJioAds(true);
    }
    if (errorRef.current?.style?.height) {
      errorRef.current.style.height =
        errorRef.current.clientWidth * 0.5625 + "px";
    }
    return () => {
      try {
        streamDataRef.current.pageAttributes?.isLive === "true"
          ? setItem("last_channel_info", router.asPath)
          : deleteItem("last_channel_info");
        // if (!!plugin.current) {
        //     (plugin.current?.handlePlayEndedByUser())
        // }
        sendPlayerAnalytics("handlePlayEndedByUserEvent", null, isCastingRef);
        if (!!videoAnalyticsPlugin.current) {
          playerInstanceRef.current?.stop();
          playerInstanceRef.current?.remove();
        }
        if (
          !!streamDataRef.current &&
          !!streamDataRef.current?.response?.sessionInfo
        ) {
          endActiveStream(
            streamDataRef.current.response.sessionInfo.streamPollKey
          );
        }
        if (pollInterval?.current) {
          clearInterval(pollInterval.current);
        }
      } catch (e) {}
      if (window?.jwplayer) {
        try {
          window?.jwplayer(playerRef.current).stop();
          window?.jwplayer(playerRef.current).remove();
          allowedJioAdsState && distroyJioVideo();
        } catch (error) {
          console.log(error);
        }
      }
    };
  }, []);

  useEffect(() => {
    if (!!errorRef.current) {
      errorRef.current.style.height =
        errorRef.current.clientWidth * 0.5625 + "px";
    }
  }, [streamError]);

  useEffect(() => {
    let hasButtons = false;
    PageData?.data?.map((data) => {
      if (data?.paneType === "content") {
        data?.content?.dataRows.map((data_rows) => {
          if (data_rows?.rowDataType === "button") {
            hasButtons = true;
            setErrorButtons(data_rows.elements);
          }
        });
        if (!playerTitle && data?.content?.title) {
          setPlayerTitle(data?.content?.title);
        }
      }
    });

    if (!!PageData)
      if (
        PageData?.streamStatus?.hasAccess ||
        (PageData?.streamStatus?.trailerStreamStatus &&
          PageData?.info.attributes.playerType == "trailer") ||
        (PageData?.streamStatus?.previewStreamStatus &&
          PageData?.info.attributes.playerType == "preview")
      ) {
        setBackgroundImage(false);
        setPlayerPage(PageData);
        PageData?.streamStatus?.previewStreamStatus &&
          PageData?.info.attributes.playerType == "preview" &&
          setIsPreviewAvalibale(true);
        getStream();
        setStreamError("");
        setStreamErrorOne("");
        setLocationInfo(getItem("LocationData"));
        PageData?.info?.attributes?.showNextButton == "true" &&
          getNextEpisodePre();
      } else {
        setBackgroundImage(true);
        setStreamError(PageData?.streamStatus?.message);
        if (PageData?.streamStatus?.errorCode == -15 && !hasButtons) {
          const buttonData = [
            {
              elementSubtype: "verify_email",
              data: "Verify Email",
              id: 64,
              target: "verify_email",
              elementType: "button",
            },
          ];
          setErrorButtons(buttonData);
        }
      }

    PageData?.data?.map((data) => {
      if (data?.paneType === "content") {
        data?.content?.dataRows.map((data_rows) => {
          if (data_rows?.rowDataType === "button") {
            setErrorButtons(data_rows.elements);

            !!data_rows.elements.length &&
              data_rows.elements.forEach((ele) => {
                if (
                  ele?.elementSubtype == "signup" ||
                  ele?.elementSubtype == "signin"
                ) {
                  setStreamErrorOne(
                    PageData?.info?.attributes?.ContentAccessErrorMessage
                  );
                  setStreamError(
                    PageData?.info?.attributes?.SignAndSignupErrorMessage ||
                      PageData?.streamStatus?.message
                  );
                } else if (ele.elementSubtype == "subscribe") {
                  setStreamErrorOne(
                    PageData?.info?.attributes?.ContentAccessErrorMessage
                  );
                  setStreamError(
                    PageData?.info?.attributes?.SubscribeErrorMessage ||
                      PageData?.streamStatus?.message
                  );
                } else if (ele.elementSubtype == "rent") {
                  setStreamErrorOne(
                    PageData?.info?.attributes?.ContentAccessErrorMessage
                  );
                  setStreamError(
                    PageData?.info?.attributes?.RentErrorMessage ||
                      PageData?.streamStatus?.message
                  );
                }
              });
          }
        });
      }
    });
  }, [PageData]);

  useEffect(() => {
    if (allowedJioAdsState) {
      jioConfig();
    }
  }, [allowedJioAdsState]);

  useEffect(() => {
    !!locationInfo && !!locationInfo?.data?.analyticsInfo && initAnalytics();
  }, [locationInfo]);

  const getNextEpisodePre = () => {
    setDisplayNextEpisode({ ...displayNextEpisode, displayStatus: false });
    let params = {
      path: streamPath,
      count: "1",
    };
    let apiPath =
      !!streamDataRef.current &&
      !!streamDataRef.current?.analyticsInfo &&
      streamDataRef.current?.analyticsInfo?.dataType == "epg" &&
      streamDataRef.current?.analyticsInfo?.contentType == "vod"
        ? "/service/api/v1/next/epgs?"
        : "/service/api/v1/next/videos?";

    let url = process.env.initJson["api"] + apiPath + jsonToQueryParams(params);
    try {
      mutateNextVideoInfo(url);
    } catch (e) {}
  };
  useEffect(() => {
    if (sessionClosed) {
      showLastChannel && setLastChannel(false);
      displayNextEpisode && setDisplayNextEpisode(false);
      // forwardIcon && setForwardIcon(false);
      displayStartOver && setDisplayStartOver(false);
      removePlayerIcons();
    }
  }, [sessionClosed]);
  const initAnalytics = (strmData = {}) => {
    if (!!locationInfo && locationInfo?.data?.analyticsInfo) {
      let loadObj = {
        analytics_id: process.env.analyticsId,
        authKey: locationInfo?.data?.analyticsInfo.authKey,
        trueIp: locationInfo?.data?.ipInfo.trueIP,
        clientId: locationInfo?.data?.ipInfo.trueIP,
      };

      // let playerData = {
      //     playerName: 'jwplayer',
      //     playerVersion: 'jw_8_14',
      // }
      // let clientData = {
      //     appVersion: '',
      //     connectionType: '',
      //     clientIP: locationInfo?.data?.ipInfo.trueIP,
      //     NWProvider: '',
      // }
      // plugin.current = (window?.VideoAnalyticsPlugin?.load(loadObj))
      // plugin.current?.setPlayerMetaData(playerData);
      // plugin.current?.setClientMetaData(clientData);
      // console.log(appConfig?.supportedVideoAnalytics);
      if (appConfig?.supportedVideoAnalytics?.isV2AnalyticsSupport)
        videoAnalyticsPlugin.current = loadPlayerAnalytics(
          loadObj,
          null,
          false
        );
      if (appConfig?.supportedVideoAnalytics?.isVideoGraphAnalyticsSupport)
        videoGraphAnalyticsPlugin.current = loadPlayerAnalytics(
          locationInfo?.data,
          strmData,
          true
        );
    }
  };
  useEffect(() => {
    if (sessionClosed) {
      showLastChannel && setLastChannel(false);
      displayNextEpisode && setDisplayNextEpisode(false);
      // forwardIcon && setForwardIcon(false);
      let forwardIconButton = document.getElementById("frwdIcon");
      if (forwardIconButton) {
        forwardIconButton.style.display = "none";
      }
      displayStartOver && setDisplayStartOver(false);
      removePlayerIcons();
    }
  }, [sessionClosed]);
  const initVideoAnalytics = (strmData) => {
    let contentMetaData = {
      CDNetwork: !!strmData ? strmData?.streams?.[0]?.streamType : "",
      navigationFrom: navigateFrom ? navigateFrom : PageData.info.path,
      metaId: !!strmData ? strmData.analyticsInfo.dataKey : "", //  set content identifier.
      metaMap: "", // currently we are sending empty value.
      a1:
        !!strmData && !!strmData.analyticsInfo.customData
          ? strmData.analyticsInfo.customData
          : "",
      a2: "",
      syp: "news9 Plus",
    };
    let userMetaData = {
      userId: !!userDetails ? userDetails.userId : "",
      profileId: !!userDetails?.profileId ? userDetails?.profileId : "",
      boxId: getBoxId(),
      deviceType: "web",
      deviceClient: !!plugin && plugin.current?.getBrowserName(),
      deviceOS: !!plugin && plugin.current?.getPlatForm(),
      deviceId: "5",
      isSubscribed: !userDetails
        ? "0"
        : !!PageData && !!PageData?.streamStatus?.hasAccess
          ? "1"
          : "0",
    };
    let videoMetaData = {
      autoplay: true,
      productName: process.env.initJson["tenantCode"], // new requirement send tenant code
      streamURL: !!strmData ? strmData?.streams?.[0]?.url.split("?")[0] : "",
      contentType: !!strmData ? strmData.analyticsInfo.contentType : "",
    };

    // setting meta data.
    if (!!plugin.current) {
      plugin.current?.setContentMetaData(contentMetaData);
      plugin.current?.setUserMetaData(userMetaData);
      plugin.current?.setVideoMetaData(videoMetaData);
    }
  };

  const nextVideoCheck = () => {
    const localRemainingSeconds = Math.round(
      window.jwplayer().getDuration() - window.jwplayer().getPosition()
    );
    const nextVideosList = nextVideoResponse?.data?.response?.data;
    if (nextVideosList?.length) {
      setRemainingSeconds(localRemainingSeconds);
      const creditsStartTime = PageData?.info?.attributes?.creditsStartTime
        ? parseInt(PageData?.info?.attributes?.creditsStartTime)
        : null;
      const nextVideoDisplaySeconds = SystemConfig?.configs
        ?.nextVideoDisplaySeconds
        ? parseInt(SystemConfig?.configs?.nextVideoDisplaySeconds)
        : null;

      //next episode button
      if (
        window.jwplayer().getPosition() > 10 &&
        PageData?.info?.attributes?.showNextButton == "true" &&
        !isPreviewAvalibale
      ) {
        setIsPreviewAvalibale(false);
        setDisplayNextEpisode((prevValue) => ({
          ...prevValue,
          displayStatus: true,
        }));
      } else {
        setDisplayNextEpisode((prevValue) => ({
          ...prevValue,
          displayStatus: false,
        }));
      }

      //next episode autoplay button (or) credit button hat render autoplay button
      if (
        ((creditsStartTime &&
          creditsStartTime < window.jwplayer().getPosition()) ||
          (!creditsStartTime &&
            nextVideoDisplaySeconds &&
            nextVideoDisplaySeconds >= localRemainingSeconds)) &&
        !isPreviewAvalibale
      ) {
        sendEvent("autoplay", analyticsData({ eventName: "autoplay" }));
        setDisplayUpNextTooltip(true);
        setIsPreviewAvalibale(false);
        setDisplayNextEpisode((prevValue) => ({
          ...prevValue,
          displayStatus: false,
        }));
      } else {
        setDisplayUpNextTooltip(false);
      }
      // else {
      //     setDisplayUpNextTooltip(false);
      //     setDisplayNextEpisode((prevValue) => ({ ...prevValue, displayStatus: false }));
      // }
    }
  };

  useEffect(() => {
    if (!!nextVideoResponse?.data) {
      setDisplayNextEpisode({
        ...displayNextEpisode,
        nextVideoTargetPath:
          nextVideoResponse?.data?.response?.data[0]?.target?.path,
        displayStatus: false,
      });
    } else {
      setDisplayNextEpisode({ ...displayNextEpisode, displayStatus: false });
    }
  }, [nextVideoResponse]);

  useEffect(() => {
    if (sessionClosed) {
      showLastChannel && setLastChannel(false);
      removePlayerIcons();
    }
  }, [sessionClosed]);
  useEffect(() => {
    initAnalytics(streamDataResponse?.data?.response);
    if (!!streamDataResponse?.data?.status) {
      setBackgroundImage(false);
      //  setStrmData({...strmData,...streamDataResponse.data})
      streamDataRef.current = streamDataResponse?.data?.response;
      initStreamData(streamDataResponse.data);
    } else if (streamDataResponse?.data?.status != undefined) {
      setStreamError(streamDataResponse?.data?.error?.message);
      setBackgroundImage(true);
      if (
        streamDataResponse?.data?.error?.code == -820 ||
        streamDataResponse?.data?.error?.code == -821 ||
        streamDataResponse?.data?.error?.code == -823
      ) {
        setParentalPopup({
          isActive: true,
          code: streamDataResponse?.data?.error?.code,
          errorMessage: streamDataResponse?.data?.error?.message,
          userProfiles: selectedProfile?.[0],
          closeTarget: () => router.back(),
        });
      }
    }
  }, [streamDataResponse]);

  useEffect(() => {
    if (pollKeyResponse) {
      if (!pollKeyResponse.data.status) {
        let data = {
          status: true,
          title: pollKeyResponse?.data?.error?.message,
          description: pollKeyResponse?.data?.error?.details?.description,
          code: pollKeyResponse?.data?.error?.code,
        };
        setSessionClosed(data);
        try {
          window.jwplayer().stop();
          clearInterval(pollInterval.current);
        } catch (e) {}
      }
    }
  }, [pollKeyResponse]);

  const closePlayer = () => {
    router.push("/");
  };
  useEffect(() => {
    if (!!EncSteamApiRes?.data) {
      let decrypteData = JSON.parse(decryptData(EncSteamApiRes?.data?.data));
      if (decrypteData.status) {
        // setStrmData(decrypteData);
        setStreamError("");
        setStreamErrorOne("");
        setBackgroundImage(false);
        streamDataRef.current = decrypteData?.response;
        initStreamData(decrypteData);
      } else {
        setStreamError(decrypteData?.error?.message);
        setBackgroundImage(true);
        if (
          decrypteData?.error?.code == -820 ||
          decrypteData?.error?.code == -821 ||
          decrypteData?.error?.code == -823
        ) {
          setParentalPopup({
            isActive: true,
            code: decrypteData?.error?.code,
            errorMessage: decrypteData?.error?.message,
            closeTarget: () => router.back(),
            userProfile: selectedProfile?.[0],
          });
        }
      }
    }
  }, [EncSteamApiRes]);

  // Auto play next video on completion of current video
  useEffect(() => {
    if (isVideoComplete && displayUpNextTooltip) {
      nextEpisode();
    }
  }, [isVideoComplete, displayUpNextTooltip]);

  useState(() => {
    if (selectedAdspot != "") {
      window.jwplayer().pause();
    }
  }, [selectedAdspot, adSpotsState, cuePointsState]);


  const branchData = () => {
    let setData = PageData?.data?.reduce((acc, data) => {
      if (data?.paneType === "content") {
        data.content.dataRows?.forEach((md) => {
          if (md.rowDataType === "content") {
            md.elements.forEach((res) => {
              switch (res?.elementSubtype) {
                case "title":
                  acc.title = res.data;
                  break;
                case "pgrating":
                  acc.pgrating = res.data;
                  break;
                default:
                  break;
              }
            });
          }
        });
      }
      return acc;
    }, {});
    let obj = {
      contentType: PageData?.info?.attributes?.contentType,
      contentId: PageData?.info?.attributes?.contentID,
      contentTitle: setData?.title,
      content_genre:
        streamDataRef.current?.pageAttributes?.genre ||
        setData?.pgrating ||
        "-1",
    };
    if (streamDataRef.current?.pageAttributes?.tvShowName) {
      obj["series_name"] = streamDataRef.current?.pageAttributes?.tvShowName;
    }
    if (streamDataRef.current?.pageAttributes?.seasonSeqNo) {
      obj["season_number"] = streamDataRef.current?.pageAttributes?.seasonSeqNo;
    }
    if (streamDataRef.current?.pageAttributes?.episodeSeqNo) {
      obj["episode_number"] =
        streamDataRef.current?.pageAttributes?.episodeSeqNo;
    }

    return obj;
  };
  function getPlayerType(playerScreenRef) {
    if (document.pictureInPictureElement) {
      return 'pip';
    }
    if (playerScreenRef == 'full') {
      return 'full';
    }
    return 'mini';
  }
  
  const analyticsData = (action = "play", videoEnds = {}) => {
    // to get title and genere
    // console.log(PageData, "PageData-----")
    let setData = PageData?.data?.reduce((acc, data) => {
      if (data?.paneType === "content") {
        data.content.dataRows?.forEach((md) => {
          if (md.rowDataType === "content") {
            md.elements.forEach((res) => {
              switch (res?.elementSubtype) {
                case "title":
                  acc.title = res.data;
                  break;
                case "pgrating":
                  acc.pgrating = res.data;
                  break;
                default:
                  break;
              }
            });
          }
        });
      }
      return acc;
    }, {});
    const position = window?.jwplayer()?.getPosition();
    const duration = window?.jwplayer()?.getDuration();

    const remainingVideoTime = duration - position;
    const watchedTime = duration - remainingVideoTime;
    const percentage = (position / duration) * 100;
    const playerPercentage = Math.round(percentage);
    const sectionName = getItem("contentSectionName");
    let playerObj = {
      content_name: setData?.title || "NA",
      content_genre:
        streamDataRef.current?.pageAttributes?.genre?.replace(/[•]/g, ",") ||
        setData?.pgrating ||
        "NA",
      content_partner_name:
        streamDataRef.current?.pageAttributes?.networkName || "-1",
      // studioName: streamDataRef.current?.pageAttributes?.networkName || "NA",
      // video_play_duration: `${playerPercentage}%` || "NA",
      content_type: PageData?.info?.attributes?.contentType || "NA",
      // contentId: PageData?.info?.attributes?.contentID || "NA",
      // RailtrackName: getItem("sectionInfo")?.name || "NA",
      tab: getItem("tab") || "Home",
      // contentTitle: setData?.title,
      // CCenabled: window.jwplayer().getCaptionsList() > 1 ? "true" : "false",
      // playbackspeed: window?.jwPlayer?.getPlaybackRate || "NA",
      // bufferTime: window?.jwPlayer?.getBuffer() || "NA",
      // WatchtedTime: watchedTime || 0,
      // producer: "",
      // isCasting: "true",
      // isFree:
      //   streamDataRef.current?.analyticsInfo?.packageType == "free"
      //     ? true
      //     : false,
      // seekStart: window?.jwplayer()?.getPosition() || 0,
    };
    if (Object.keys(videoEnds).length > 0) {
      if (videoEnds?.completed) {
        playerObj["% completed"] = videoEnds?.completed;
      }
      if (videoEnds?.duration_viewed) {
        playerObj["duration_viewed"] = videoEnds?.duration_viewed;
      }
      if (videoEnds?.duration) {
        playerObj["content_duration"] = videoEnds?.duration;
      }
      // playerObj["audio_language"] = window?.jwplayer()?.getAudioTracks()?.map(track => track.name.substring(0,3)).join(',') || "NA";
      playerObj["audio_language"] = matchedLanguage?.title || "NA";
      playerObj["carousel_name"] = sectionName ? sectionName : "NA";
      playerObj["device_type"] =
        window.innerWidth > 1024 ? "Desktop" : "Mobile";
      playerObj["source"] = playerSource;
    
      
      if( playerTitle && router.asPath.includes("/tvshow")){
       playerObj["tv show name"] = playerTitle;
      }
      // playerObj["content_language"] = window?.jwplayer()?.getAudioTracks()?.map(track => track.name.substring(0,3)).join(',') || "NA";
      playerObj["content_language"] = PageData?.info?.attributes?.language || "NA";
    } else {
      playerObj["action"] = action;
      playerObj["player_type"] = getPlayerType(playerScreenRef.current);
    }
    // CTdata["seekStart"]=window?.jwplayer()?.getPosition() || 0
    //       CTdata["seekEnd"]=data?.offset || "NA"

    // if (streamDataRef.current?.pageAttributes?.tvShowName) {
    //   playerObj["series_name"] =
    //     streamDataRef.current?.pageAttributes?.tvShowName;
    // }
    // if (streamDataRef.current?.pageAttributes?.seasonSeqNo) {
    //   playerObj["season_number"] =
    //     streamDataRef.current?.pageAttributes?.seasonSeqNo;
    // }
    // if (streamDataRef.current?.pageAttributes?.episodeSeqNo) {
    //   playerObj["episode_number"] =
    //     streamDataRef.current?.pageAttributes?.episodeSeqNo;
    // }
    return playerObj;
  };

  const setJioAdState = (isAllow) => {
    setAllowJioAds(isAllow);
  };

  const adjustResizedLayout = () => {
    try {
      const player = window.jwplayer();
      const currentTime = player.getPosition?.();
      const playerState = player.getState?.();
      if (playerState === "paused") {
        player.play(true);
        const timeDelay = window.innerWidth >= 768 ? 100 : 500;
        setTimeout(() => player.pause(true), timeDelay);
      } else if (playerState === "playing" && typeof currentTime === "number") {
        player.seek(currentTime); // Re-seek to same timestamp
      }
    } catch (e) {}
  };
   





  const startPlay = (stream) => {
    //hide loader
    let jwerror = document.querySelector(".jw-error-msg");
    if (!!jwerror) {
      jwerror.style.display = "flex";
    }
    let titlediv = document.createElement("div");
    titlediv.className = `${styles.player_title} fullscreentitlediv`;
    titlediv.id = `fullscreentitlediv`;
    titlediv.onclick = playerBackButton;
    titlediv.innerHTML = `<img
    className=${styles.detail_back}
    src="https://d3pzsvccentnu6.cloudfront.net/images/back_arrow_player_page.svg"
    alt="back_btn"
    style="width:35px;height:35px;background: transparent url('img/ic_arrow_back.png') 0% 0% no-repeat padding-box;"
    /><h2 style="font: var(--unnamed-font-style-normal) normal var(--unnamed-font-weight-bold) 42px/63px var(--unnamed-font-family-roboto);font-weight:bold;font-size:24px;">${playerTitle}</h2>`;
    const { adSpots: jioAdSpots, cuepoints } = checkJioAds();
    initialplay.current = true;
    toggleInitialPlay.current = true;
    const newStream =
      stream[0]?.sources?.filter((each) => !!each?.drm?.widevine) || [];
    stream[0]?.sources?.map((each) => {
      if (!each?.drm?.widevine) {
        newStream.push(each);
      }
    });
    console.log(newStream);
    // console.log(stream[0]?.sources);
    stream[0].sources = newStream;
    let playerSetUP = {
      playlist: stream,
      advertising: getAdDada(),
      primary: "html5",
      width: "100%",
      autostart: true,
      preload: "auto",
      pipIcon: "disabled",
      aspectratio: "16:9",
      floating: false,
      playbackRates: [0.5, 0.75, 1, 1.5, 2],
      intl: {
        en: {
          notLive: "Go Live",
        },
      },
      captions: {
        fontSize: 10,
        backgroundOpacity: 0,
      },
      logo: {
        hide: "false",
        position: "bottom-right",
      },
      // cast: {
      //     appid: isWidevine.current ? process.env.CROMECAST_APPID : "",
      // },
      
      events: {
        ready: (data) => {
          if (window.jwplayer()) {
            if (document.getElementById("player_div")) {
              document.getElementById("player_div").appendChild(titlediv);
            }
            try {
              const player = window?.jwplayer?.();
              const container = player.getContainer();
              if (!container) return;
              container.addEventListener('click', (e) => {
                let buttonClicked = "";
                if (e.target?.classList?.contains('jw-settings-close')) {
                  buttonClicked = "Video Quality Popup Cancelled"
                }else if(e.target?.classList?.contains('jw-icon-settings')) {
                  buttonClicked = "settings"
                }
                if(buttonClicked){
                  sendEvent("player_actions",{ ...analyticsData(buttonClicked),
                    ctEventDataParam: {
                      content_type: PageData?.info?.attributes?.contentType || "NA",
                      action: buttonClicked,
                      player_type: getPlayerType(playerScreenRef.current),
                      content_partner_name:streamDataRef.current?.pageAttributes?.networkName || "Chaupal",
                      content_title: PageData?.info?.attributes?.tvShowName || playerTitle || PageData?.data?.[0]?.content?.title || "",
                      content_genre:streamDataRef.current?.pageAttributes?.genre?.replace(/[•]/g, ",")  ||"NA",
                      tab:getItem("tab") || "Home",
                      category_name:getItem("contentSectionName"),
                    }}
                  );
                }
              });
            } catch (error) {
            }
            
          } else {
            if (document.getElementById("fullscreentitlediv")) {
              document.getElementById("fullscreentitlediv").remove();
            }
          }
          setVideoBgImage();

          if (pCount.current == 0) {
            // (!!plugin.current) && (plugin.current?.thumbnailVideoClick());
            // (!!plugin.current) && (plugin.current?.handlePlayerLoad());
            sendPlayerAnalytics("thumbnailVideoClick", null, isCastingRef);
            sendPlayerAnalytics("handlePlayerLoad", null, isCastingRef);
          }
          let spinner = document.querySelector(".videospinner");
          if (!spinner) {
            document.querySelector(".jw-preview").innerHTML +=
              "<div class='videospinner' style='display: none'><span class='loader'></span></div>";
          } else {
            spinner.style.display = "none";
          }

          if (streamDataRef.current.pageAttributes?.isLive === "true") {
            setForwardIcon(false);
            // showLastChannel != "" && setLastChannel(true);
          } else if (
            streamDataRef.current?.analyticsInfo?.contentType === "live"
          ) {
            setForwardIcon(false);
          } else {
            setForwardIcon(true);
          }
          if (allowedJioAdsState) {
            setTimeout(() => {
              const jioAdsDiv = document.getElementById("player-wrap-jio");
              $("#player_div").append(jioAdsDiv);
              if (
                jioAdSpots?.[0]?.length &&
                (isStartOver.current ||
                  streamDataRef.current.streamStatus.seekPositionInMillis <=
                    600000)
              ) {
                managePreRole(cuepoints);
              } else {
                setJioAdState(false);
              }
              if (jioAdSpots?.[1]?.length) {
                addCuePoints(cuepoints);
              }
            }, 500);
          }
          try {
            if (!window.cast || !window.cast.framework) {
              const script = document.createElement("script");
              script.src = "https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1";
              script.async = true;
              script.onload = () => console.log("Cast framework loaded manually");
              document.body.appendChild(script);
            }
            setShowChromeCastButton(true);
          } catch (error) {
          }
        },
        play: (data) => {
          window.getTotalVideoLength = () => {
            let duration = window?.jwplayer(playerRef.current)?.getDuration();

            duration =
              duration < 0 || typeof duration == "undefined" || duration == null
                ? "-1"
                : duration * 1000;
            return duration;
          };
          setVideoPlaying(true);
          // sendEvent("play_button_clicked", analyticsData());
          if (toggleInitialPlay.current) {
            sendEvent("player_actions",{ ...analyticsData("play"),
               ctEventDataParam: {
                content_type: PageData?.info?.attributes?.contentType || "NA",
                action: "play",
                player_type: getPlayerType(playerScreenRef.current),
                content_partner_name:streamDataRef.current?.pageAttributes?.networkName || "Chaupal",
                content_title: PageData?.info?.attributes?.tvShowName || playerTitle || PageData?.data?.[0]?.content?.title || "",
                content_genre:streamDataRef.current?.pageAttributes?.genre?.replace(/[•]/g, ",")  ||"NA",
                tab:getItem("tab") || "Home",
                category_name:getItem("contentSectionName"),
              }}
            );
            toggleInitialPlay.current = false;
          }
          sendPlayerAnalytics("play", null, isCastingRef);
           if (!videoStartedFired.current) {
           videoStartedFired.current = true;
            sendEvent("Video_Started", {
              audio_language: PageData?.info?.attributes?.language || "NA",
              carousel_name : getItem("contentSectionName") || "",
              content_genre : streamDataRef.current?.pageAttributes?.genre?.replace(/[•]/g, ",")  ||"",
              content_language : PageData?.info?.attributes?.language || "NA",
              content_name : playerTitle || PageData?.data?.[0]?.content?.title || "",
              content_partner_name : PageData?.info?.attributes?.networkName || "Chaupal",
              content_type: PageData?.info?.attributes?.contentType || "",
              device_type : getItem("clientId") && getItem("clientId") == "61" ? "Mobile" : "Desktop",
              source : getItem("contentSectionName") == "banner" ? "home_banner" : "carousel",
              tab : getItem("tab") || "Home",
              tv_show_name :  PageData?.info?.attributes?.tvShowName || "",
              ctEventDataParam: {
              content_id: PageData?.info?.attributes?.id || "",
              content_title: PageData?.info?.attributes?.tvShowName || playerTitle || PageData?.data?.[0]?.content?.title || "",
              content_type: PageData?.info?.attributes?.contentType || "",
              category_name:getItem("contentSectionName") || "",
              content_genre:streamDataRef.current?.pageAttributes?.genre?.replace(/[•]/g, ",")  ||"",
              content_language: PageData?.info?.attributes?.language || "NA",
              content_duration:window?.jwplayer()?.getDuration() || "",
              episode_number:PageData?.info?.attributes?.episodeSeqNo || "",
              episode_title:playerTitle|| "",
              video_duration:window?.jwplayer()?.getDuration() || "",
              season_number:PageData?.info?.attributes?.seasonSeqNo || "",
              connection_type:"wifi",  
              },
            });
          }
          // sendEvent("Play Started", analyticsData());
          // sendBranchEvent("Play Started", branchData());
          if (
            !bitrateApplied.current &&
            streamVideoQualities?.current?.length > 0 &&
            !!userDetails
          ) {
            setTimeout(() => {
              adjustVideoQuality();
            }, 5000);
          }

          Playerstream.current = true;
          if (!!pgRating.pgRatingTitle || !!pgRating.pgRatingSubtitle) {
            addPgRating();
          }
          if (streamDataRef.current.pageAttributes?.isLive === "true") {
            showLastChannel != "" && setLastChannel(true);
          }
          try {
            addForwardIcons();
          } catch (e) {}
          if (streamDataRef?.current?.streamStatus?.previewStreamStatus) {
            setIsPreviewAvalibale(true);
            showPreview(true);
            $(".jw-slider-time").hide();
            $(".jw-display-controls .jw-display-icon-rewind").css(
              "visibility",
              "hidden"
            );
            $(".jw-controlbar .jw-icon-rewind").hide();
            $(".jw-icon-cast").css("visibility", "hidden");
            $("#frwdIcon").css("visibility", "hidden");
            setIsPreviewPlaying(true);
            document.querySelectorAll(".jwplayer").forEach((elem) => {
              elem.addEventListener(
                "keydown",
                (e) => e.stopImmediatePropagation(),
                true
              );
            });
          }
          const playerControlls =
            document.getElementsByClassName("jw-controlbar")[0];
          const playerControllTop = document.getElementsByClassName(
            "jw-button-container"
          )[0];
          const strBt = document.getElementById("playerButtons");

          // Appending next video element before last child of player
          const playerDiv = document.getElementById("player_div");
          const nextVideoTooltip = document.getElementById("nextVideoTooltip");
          // console.log(
          //   nextVideoTooltip,
          //   isPreviewAvalibale,
          //   playerDiv.lastChild
          // );
          if (nextVideoTooltip && !!isPreviewAvalibale) {
            playerDiv?.insertBefore(nextVideoTooltip, playerDiv.lastChild);
          }

          !!strBt &&
            playerControlls?.insertBefore(strBt, playerControlls.firstChild);

          setDisplayBack(true);
          playerControllTop?.insertBefore(
            document.createElement("div"),
            playerControllTop.firstChild
          );

          playEvent();
          if (!playerState.current?.isVideoPlaying) {
            //(!!plugin.current) && (plugin.current?.handlePlayStarted());
            sendPlayerAnalytics("playEvent", data, isCastingRef);
            playerState.current.isVideoPlaying = true;
          }
          if (!!playerState.current?.isVideoBuffering) {
            //(!!plugin.current) && (plugin.current?.handleBufferEnd());
            sendPlayerAnalytics("bufferEvent", data, isCastingRef);
            playerState.current.isVideoBuffering = false;
          }
          if (!!playerState.current?.isVideoPaused) {
            //(!!plugin.current) && (plugin.current?.handleResume());
            sendPlayerAnalytics("resumeEvent", data, isCastingRef);
            playerState.current.isVideoPaused = false;
          }

          // console.log(123, SystemConfig?.configs?.waterMarkInfoOnPlayer);
          let supportedContentTypes = SystemConfig?.configs
            ?.waterMarkInfoOnPlayer
            ? JSON.parse(SystemConfig?.configs?.waterMarkInfoOnPlayer)
                .supportedContentTypes
            : "";
          // console.log(supportedContentTypes, "6567890");
          let watermark_contenttype =
            streamDataRef?.current?.pageAttributes?.contentType;
          // console.log(watermark_contenttype, "watermark");
          // if (supportedContentTypes.includes(watermark_contenttype)) {
          addWaterMark();
          // console.log("hi");
          // }
          sendCastCommand("PLAY");
        },
        fullscreen: (data) => {
          try {
            const playerScreen = data?.fullscreen ? 'full' : 'mini';
            playerScreenRef.current = data?.fullscreen ? 'full' : 'mini';    

            sendEvent("player_actions",{ ...analyticsData("resize"),
               ctEventDataParam: {
                content_type: PageData?.info?.attributes?.contentType || "NA",
                action: "resize",
                player_type: document.pictureInPictureElement ? "pip" : playerScreen,
                content_partner_name:streamDataRef.current?.pageAttributes?.networkName || "Chaupal",
                content_title: PageData?.info?.attributes?.tvShowName || playerTitle || PageData?.data?.[0]?.content?.title || "",
                content_genre:streamDataRef.current?.pageAttributes?.genre?.replace(/[•]/g, ",")  ||"NA",
                tab:getItem("tab") || "Home",
                category_name:getItem("contentSectionName"),
              }}
            );
            // addForwardIcons();
            // addNextVideo();
          } catch (e) {}
        },
        resize: (data) => {
          if (window.jwplayer().getFullscreen()) {
            let fricon = document.getElementById("frwdIcon");
            !!fricon && fricon.classList.add("fullScreen_t");
          } else {
            let fricon = document.getElementById("frwdIcon");
            !!fricon && fricon.classList.remove("fullScreen_t");
          }
          try {
            // addForwardIcons();
            adjustResizedLayout();
          } catch (e) {}
        },
        visualQuality: (data) => {
          sendPlayerAnalytics("bitRateEvent", data, isCastingRef);
        },
        pause: (data) => {
          if (!playerState.current?.isVideoPaused) {
            //(!!plugin.current) && (plugin.current?.handlePause());
            // sendEvent("Pause", analyticsData({ eventName: "video_stopped" }));
            sendEvent("player_actions",{ ...analyticsData("pause"),
               ctEventDataParam: {
                content_type: PageData?.info?.attributes?.contentType || "NA",
                action: "pause",
                player_type: getPlayerType(playerScreenRef.current),
                content_partner_name:streamDataRef.current?.pageAttributes?.networkName || "Chaupal",
                content_title:  PageData?.info?.attributes?.tvShowName || playerTitle || PageData?.data?.[0]?.content?.title || "",
                content_genre:streamDataRef.current?.pageAttributes?.genre?.replace(/[•]/g, ",")  ||"NA",
                tab:getItem("tab") || "Home",
                category_name:getItem("contentSectionName"),
              }}
            );
             const position = window?.jwplayer()?.getPosition();
             const duration = window?.jwplayer()?.getDuration();
             const percentWatched = duration > 0 ? (position / duration) * 100 : 0;
            sendEvent("Video_Watched",{
              ctEventDataParam: {
              content_id:PageData?.info?.attributes?.id || "NA",
              content_title: PageData?.info?.attributes?.tvShowName || playerTitle || PageData?.data?.[0]?.content?.title || "",
              content_type:  PageData?.info?.attributes?.contentType || "NA",
              category_name:getItem("contentSectionName") || "NA",
              content_genre:streamDataRef.current?.pageAttributes?.genre?.replace(/[•]/g, ",")  ||"NA",
              content_language: PageData?.info?.attributes?.language || "NA",
              content_duration:window?.jwplayer()?.getDuration() || "NA",
              episode_number:PageData?.info?.attributes?.episodeSeqNo || "NA",
              episode_title:playerTitle|| "NA",
              video_duration:window?.jwplayer()?.getDuration() || "NA",
              season_number:PageData?.info?.attributes?.seasonSeqNo || "NA",
              connection_type:"wifi",
              'streamed_upto_25%': percentWatched >= 25 ? "Yes" : "No",
              'streamed_upto_50%':percentWatched >= 50 ? "Yes" :"No",
              'streamed_upto_75%': percentWatched >= 75 ? "Yes" : "No",
              'streamed_upto_%': Math.floor(percentWatched),
              seconds_watched:Math.floor(position),
              percentage_watched:Math.floor(percentWatched),
              // percentage_streamed:Math.floor(percentWatched),
              }
            })
            sendPlayerAnalytics("pauseEvent", data, isCastingRef);
            playerState.current.isVideoPaused = true;
            toggleInitialPlay.current = true;
          }
          if (!!isPreviewAvalibale) {
            showPreview(false);
          }
          sendCastCommand("PAUSE");
        },
        buffer: (data) => {
          //(!!plugin.current) && (plugin.current?.handleBufferStart())
          sendPlayerAnalytics("bufferEvent", data, isCastingRef);
          playerState.current.isVideoBuffering = true;
          if (!!isPreviewAvalibale) {
            showPreview(false);
          }
          if (streamDataRef.current.pageAttributes?.isLive === "true") {
            showLastChannel != "" && setLastChannel(false);
          }
        },
        playbackRateChanged: (data) => {
          sendPlayerAnalytics("bufferEvent", data, isCastingRef);
        },
        seek: (data) => {
          //(!!plugin.current) && (plugin.current?.handleSeek({ STPosition: Math.floor((data.position) * 1000), ETPosition: Math.floor((data.offset) * 1000) }));
          sendPlayerAnalytics("seek", data, isCastingRef);
          const CTdata = analyticsData();
          CTdata["seekStart"] = Math.floor(data.position);
          CTdata["seekEnd"] = Math.floor(data.offset);
          // sendEvent("seek", CTdata);
          if (
            data.position - data.offset >= 9 &&
            data.position - data.offset <= 11
          ) {
            sendEvent("player_actions",{ ...analyticsData("rewind"),
               ctEventDataParam: {
                content_type: PageData?.info?.attributes?.contentType || "NA",
                action: "rewind",
                player_type: getPlayerType(playerScreenRef.current),
                content_partner_name:streamDataRef.current?.pageAttributes?.networkName || "Chaupal",
                content_title: PageData?.info?.attributes?.tvShowName || playerTitle || PageData?.data?.[0]?.content?.title || "",
                content_genre:streamDataRef.current?.pageAttributes?.genre?.replace(/[•]/g, ",")  ||"NA",
                tab:getItem("tab") || "Home",
                category_name:getItem("contentSectionName"),
              }}
            );
          }
          sendCastCommand("SEEK", data.offset);
        },
        seeked: (data) => {},
        complete: (data) => {
          pCount.current = 0;
          toggleInitialPlay.current = true;
          //(!!plugin.current) && (plugin.current?.handlePlayCompleted());
          sendPlayerAnalytics("completeEvent", data, isCastingRef);
          // sendEvent("Play Ended", analyticsData());
          // sendBranchEvent("Play Ended", branchData());
          let durationJw = window.jwplayer().getDuration();
          if (durationJw === -1 || durationJw === Infinity) {
            durationJw = 0; // Handle incorrect values
          }

          sendEvent(
            "video_stream",
            analyticsData("ended", {
              completed: "100%",
              duration: Math.floor(durationJw),
              duration_viewed: Math.floor(durationJw),
            })
          );
          setIsVideoComplete(true);
          allowedJioAdsState && resetAdSpot();

          const isPreviewPlaying =
            streamDataRef?.current?.streamStatus?.previewStreamStatus;
          if (isPreviewPlaying) {
            try {
              if (window?.jwplayer()?.getFullscreen()) {
                window.jwplayer()?.setFullscreen(false);
              }
            } catch (e) {
              console.log(e);
            }
          }
          sendCastCommand("STOP");
        },
        error: (data) => {
          //(!!plugin.current) && (plugin.current?.handleError({ errorMsg: (!!data && !!data.message) ? data.message : "network error" }));
          sendEvent("Playback_Error",{ctEventDataParam: {
            playback_error_code: data?.code || "",
            playback_error_description: data?.message || "",
            content_id:PageData?.info?.attributes?.id || "NA",
            content_title: PageData?.info?.attributes?.tvShowName || playerTitle || PageData?.data?.[0]?.content?.title || "",
            content_type: PageData?.info?.attributes?.contentType || "NA",
            category_name:getItem("contentSectionName") || "NA",
            content_genre:streamDataRef.current?.pageAttributes?.genre?.replace(/[•]/g, ",")  ||"NA",
            content_language: PageData?.info?.attributes?.language || "NA",
            video_duration:window?.jwplayer()?.getDuration() || "NA",
            episode_number:PageData?.info?.attributes?.episodeSeqNo || "NA",
            episode_title: playerTitle || PageData?.data?.[0]?.content?.title || "",
            season_number:streamDataRef.current?.pageAttributes?.seasonSeqNo ||  "NA",
            connection_type:"wifi",
          }})
          sendPlayerAnalytics("errorEvent", data, isCastingRef);
          if (!!Playerstream.current) {
            pCount.current = 0;
          }
          ++pCount.current;
          if (
            pCount.current <= playerRtry.current &&
            !!PageData?.info?.attributes?.isLive &&
            PageData?.info?.attributes?.isLive == "true"
          ) {
            document.querySelector(".videospinner").style.display = "flex";
            document.querySelector(".jw-error-msg").style.display = "none";
            Playerstream.current = false;
            setTimeout(() => {
              console.log("errorcase startPlay")
              startPlay(stramData);
            }, 5000);
          } else {
            pCount.current = 0;
            const playerControllTop = document.getElementsByClassName(
              "jw-controls-backdrop"
            )[0];
            const backBtn = document.getElementById("playerButtons");
            if (!!backBtn) {
              playerControllTop?.insertBefore(
                backBtn,
                playerControllTop.firstChild
              );
              if (isMobile) {
                setDisplayBackError(true);
                setDisplayBack(true);
                playerControllTop?.insertBefore(
                  playerControllTop,
                  playerControllTop.firstChild
                );
              }
            }
            !!streamDataRef.current &&
              !!streamDataRef.current?.response?.sessionInfo &&
              endActiveStream(
                streamDataRef.current.response.sessionInfo.streamPollKey
              );
            //(!!plugin.current) && (plugin.current?.thumbnailVideoClick());
            sendPlayerAnalytics("thumbnailVideoClick", null, isCastingRef);
            //(!!plugin.current) && (plugin.current?.handlePlayerLoad());
            sendPlayerAnalytics("handlePlayerLoad", null, isCastingRef);
          }
        },
        setupError: (data) => {
          setVideoBgImage();
          !!streamDataRef.current &&
            !!streamDataRef.current?.response?.sessionInfo &&
            endActiveStream(
              streamDataRef.current.response.sessionInfo.streamPollKey
            );
        },
        cast: (data) => {
          sendEvent("cast", { currentScreen: "player" });
          // if (data?.active) {
          //   const rewindIcons = document.querySelectorAll(
          //     ".jw-display-icon-container .jw-icon-rewind"
          //   );
          //   window.innerWidth > 480 &&
          //     rewindIcons &&
          //     rewindIcons.forEach((icon) => {
          //       icon.style.display = "none";
          //     });
          //   let forwardIconButton = document.getElementById("frwdIcon");
          //   if (forwardIconButton && window.innerWidth >= 480) {
          //     // Desktop only
          //     forwardIconButton.style.display = "none";
          //     if (
          //       window.jwplayer().getState() === "playing" ||
          //       window.jwplayer().getState() === "paused"
          //     ) {
          //       forwardIconButton.style.display = "block";
          //     }
          //   }
          // }
        },
        levelsChanged: (data) => {
          let quality = "Video Quality Auto"
          const currentQuality = data.currentQuality;
          const qualityResolution = currentQuality && data?.levels?.[currentQuality] ? data?.levels?.[currentQuality]?.height : null;
          if(qualityResolution >= 1080){
            quality = "Video Quality Ultra"
          }else if(qualityResolution >=720){
            quality = "Video Quality High"
          }else if(qualityResolution >=540){
            quality = "Video Quality Standard"
          }else if(qualityResolution >=360){
            quality = "Video Quality Basic"
          }else if(qualityResolution >=288){
            quality = "Video Quality Low"
          }else if(qualityResolution == 216){
            quality = "Video Quality Minimum"
          }
          sendEvent("player_actions",{ ...analyticsData(quality),
              ctEventDataParam: {
              content_type: PageData?.info?.attributes?.contentType || "NA",
              action: quality,
              player_type: getPlayerType(playerScreenRef.current),
              content_partner_name:streamDataRef.current?.pageAttributes?.networkName || "Chaupal",
              content_title:  PageData?.info?.attributes?.tvShowName || playerTitle || PageData?.data?.[0]?.content?.title || "",
              content_genre:streamDataRef.current?.pageAttributes?.genre?.replace(/[•]/g, ",")  ||"NA",
              tab:getItem("tab") || "Home",
              category_name:getItem("contentSectionName"),
            }}
          );
        },
        time: (data) => {
          const isPreviewPlaying =
            streamDataRef?.current?.streamStatus?.previewStreamStatus &&
            PageData?.info?.attributes?.playerType === "preview";
          if (
            data.position > 0 &&
            data.position > 60 &&
            window.jwplayer().getDuration() != "Infinity" &&
            !isPreviewPlaying
          ) {
            setDisplayStartOver(true);
            // if(!isPreviewAvalibale){
            //     setDisplayStartOver(false);
            // }
          } else if (data.position < 0 && data.position < -50) {
            setDisplayLive(true);
          } else {
            setDisplayStartOver(false);
            setDisplayLive(false);
          }
          let streamData = streamDataRef.current;
          if (
            streamData.pageAttributes.introStartTime <=
              Math.round(data.currentTime) &&
            Math.round(data.currentTime) <
              streamData.pageAttributes.introEndTime
          ) {
            setDisplaySkipIntro(true);
          } else if (
            Math.round(data.currentTime) >
            streamData.pageAttributes.introEndTime
          ) {
            setDisplaySkipIntro(false);
          } else {
            setDisplaySkipIntro(false);
          }
          nextVideoCheck();
          if (
            Math.round(data.currentTime) > 0 &&
            Math.round(data.currentTime) <= 4
          ) {
            setShowPGRating(true);
            const titleDivExists =
              document.getElementById("fullscreentitlediv");
            if (titleDivExists) {
              titleDivExists.remove();
            }
          } else {
            setShowPGRating(false);
            const existingTitleDiv =
              document.getElementById("fullscreentitlediv");
            if (!existingTitleDiv) {
              document.getElementById("player_div")?.appendChild(titlediv);
            }
          }
          if (allowedJioAdsState && jioAdSpots?.[1]?.length) {
            manageMidRole(cuepoints);
          }

          if (isPreviewPlaying) {
            $(".jw-slider-time").hide();
            $(".jw-display-controls .jw-display-icon-rewind").css(
              "visibility",
              "hidden"
            );
            $(".jw-controlbar .jw-icon-rewind").hide();
            $(".fastBtn").hide();
          }
          setCurrentPosition(Math.round(data.currentTime));
        },
        firstFrame: () => {
          sendPlayerAnalytics();
          if (
            appConfig.settings?.ccToggleType &&
            appConfig.settings?.ccToggleType !== "none"
          ) {
            const isCCGloballyEnabled = getItem("closedCaption");
            if (isCCGloballyEnabled) setCaptions();
            else window.jwplayer().setCurrentCaptions(0);
          }
        },
        beforePlay: () => {},
        mute: (data) => {
          if (data?.mute) {
            sendEvent("player_actions",{ ...analyticsData("mute"),
               ctEventDataParam: {
                content_type: PageData?.info?.attributes?.contentType || "NA",
                action: "mute",
                player_type: getPlayerType(playerScreenRef.current),
                content_partner_name:streamDataRef.current?.pageAttributes?.networkName || "Chaupal",
                content_title:  PageData?.info?.attributes?.tvShowName || playerTitle || PageData?.data?.[0]?.content?.title || "",
                content_genre:streamDataRef.current?.pageAttributes?.genre?.replace(/[•]/g, ",")  ||"NA",
                tab:getItem("tab") || "Home",
                category_name:getItem("contentSectionName"),
              }}
            );
          } else {
            sendEvent("player_actions",{ ...analyticsData("unmute"),
               ctEventDataParam: {
                content_type: PageData?.info?.attributes?.contentType || "NA",
                action: "unmute",
                player_type: getPlayerType(playerScreenRef.current),
                content_partner_name:streamDataRef.current?.pageAttributes?.networkName || "Chaupal",
                content_title: PageData?.info?.attributes?.tvShowName || playerTitle || PageData?.data?.[0]?.content?.title || "",
                content_genre:streamDataRef.current?.pageAttributes?.genre?.replace(/[•]/g, ",")  ||"NA",
                tab:getItem("tab") || "Home",
                category_name:getItem("contentSectionName"),
              }}
            );
          }
        },
        volume: (data) => {},
        adStarted: (data) => {
          adEvents("adStarted", data.adposition);
          showLastChannel != "" && setLastChannel(false);
        },
        adSkipped: (data) => {
          adEvents("adSkipped", data.adposition);
          showLastChannel != "" && setLastChannel(true);
        },
        adPlay: (data) => {
          adEvents("adStarted", data.adposition);
        },
        adComplete: (data) => {
          adEvents("adComplete", data.adposition);
          showLastChannel != "" && setLastChannel(true);
        },
        autostartNotAllowed: (data) => {
          if (!muteEnabled) {
            setMuteEnabled(true);
            const player = window?.jwplayer();
            if (!player) return;
            player.setMute(true);
            player.play(true);
          }
        },
        captionsList: (data) => {},
        captionsChanged: (data) => {
          if (data?.track >= 1) {
            sendEvent("player_actions",{ ...analyticsData("ccenabled"),
               ctEventDataParam: {
                content_type: PageData?.info?.attributes?.contentType || "NA",
                action: "ccenabled",
                player_type: getPlayerType(playerScreenRef.current),
                content_partner_name:streamDataRef.current?.pageAttributes?.networkName || "Chaupal",
                content_title:  PageData?.info?.attributes?.tvShowName || playerTitle || PageData?.data?.[0]?.content?.title || "",
                content_genre:streamDataRef.current?.pageAttributes?.genre?.replace(/[•]/g, ",")  ||"NA",
                tab:getItem("tab") || "Home",
                category_name:getItem("contentSectionName"),
              }}
            );
          } else {
            sendEvent("player_actions",{ ...analyticsData("ccdisabled"),
               ctEventDataParam: {
                content_type: PageData?.info?.attributes?.contentType || "NA",
                action: "ccdisabled",
                player_type: getPlayerType(playerScreenRef.current),
                content_partner_name:streamDataRef.current?.pageAttributes?.networkName || "Chaupal",
                content_title: PageData?.info?.attributes?.tvShowName || playerTitle || PageData?.data?.[0]?.content?.title || "",
                content_genre:streamDataRef.current?.pageAttributes?.genre?.replace(/[•]/g, ",")  ||"NA",
                tab:getItem("tab") || "Home",
                category_name:getItem("contentSectionName"),
              }}
            );
          }
        },
      },
    };
   
    if (window.jwplayer) {
      setTimeout(() => {
        try {
          window.playerSetup = window
            ?.jwplayer(playerRef.current)
            ?.setup(playerSetUP);
          playerInstanceRef.current = window?.jwplayer(playerRef.current);
        } catch (error) {
          // router.reload();
        }
      }, 200);
    }
  };
  const getSelectedBitrate = (streamVideoQualities) => {
    let bitRate = getItem("selectedBitRate");
    streamVideoQualities.map((quality, index) => {
      if (bitRate == quality.displayTitle) {
        selectedBitrate.current = quality.maxBitRate;
      }
    });
  };

  const adjustVideoQuality = () => {
    let streamBandwidths =
      !!window.jwplayer() &&
      typeof !!window.jwplayer().getQualityLevels == "function" &&
      window.jwplayer()?.getQualityLevels();
    let bitrateStatus = false;
    bitrateApplied.current = true;
    if (!!selectedBitrate.current) {
      for (let i = 0; i < streamBandwidths.length; i++) {
        if (streamBandwidths[i].bitrate / 1000 <= selectedBitrate.current) {
          window.jwplayer().setCurrentQuality(i);
          bitrateStatus = true;
          break;
        }
      }
      if (bitrateStatus == false) {
        window.jwplayer().setCurrentQuality(streamBandwidths.length - 1);
      }
    } else {
      typeof !!window.jwplayer()?.setCurrentQuality == "function" &&
        window.jwplayer()?.setCurrentQuality(0);
    }
  };

  const addPgRating = () => {
    try {
      let inside_player_data = document.getElementById("inside_player_data");
      let player_div = document.getElementById("player_div");
      player_div.append(inside_player_data);
    } catch (e) {
      console.log(e);
    }
  };

  const addWaterMark = () => {
    const mainElement = document.getElementById("player_div");
    let watermark_html = document.getElementById("watermark");
    mainElement.append(watermark_html);
    // console.log(mainElement, "23456789");
  };

  // const addNextVideo = () => {
  //   const mainElement = document.getElementById("player_div");
  //   let nextVideoContainer = document.getElementById("nextVideoTooltip");
  //   mainElement.append(nextVideoContainer);
  // };
  const addNextVideo = () => {
    const mainElement = document.getElementById("player_div");
    const nextVideoContainer = document.getElementById("nextVideoTooltip");

    if (!mainElement) {
      console.error("Player div '#player_div' not found.");
      return;
    }
    if (!nextVideoContainer) {
      console.warn(
        "Next video tooltip '#nextVideoTooltip' not found. It may not be rendered yet."
      );
      return;
    }

    // Check if already appended to avoid unnecessary DOM operations
    if (nextVideoContainer.parentElement !== mainElement) {
      mainElement.append(nextVideoContainer);
    }
  };

  const addForwardIcons = () => {
    const mainElement = document.querySelector(".jw-button-container");
    if (!mainElement) {
      console.error("Element with class '.jw-button-container' not found.");
      return;
    }

    const frwd = document.getElementById("frwdIcon");
    if (!frwd) {
      console.error("Forward icon '#frwdIcon' not found.");
      return;
    }

    // Adjust visibility and pointer events
    frwd.style.display = "block";
    frwd.style.pointerEvents = "all";

    const nextIconDisplay = document.querySelector(".jw-display-icon-next");
    const nextIconControlBar = document.querySelector(
      ".jw-controlbar .jw-icon-next"
    );

    if (nextIconDisplay) {
      nextIconDisplay.style.visibility = "visible";
    }
    if (nextIconControlBar) {
      nextIconControlBar.style.display = "none";
    }

    // Determine insertion point based on screen size
    if (window.innerWidth < 420) {
      const mobileTarget = document.querySelector(
        ".jw-display-icon-next .jw-icon-next"
      );
      if (mobileTarget && mobileTarget.parentNode) {
        mobileTarget.parentNode.insertBefore(frwd, mobileTarget.nextSibling);
      } else {
        console.warn(
          "Mobile target '.jw-display-icon-next .jw-icon-next' not found or has no parent."
        );
      }
    } else {
      const desktopTarget = document.querySelector(
        ".jw-controlbar .jw-icon-next"
      );
      if (desktopTarget && desktopTarget.parentNode) {
        desktopTarget.parentNode.insertBefore(frwd, desktopTarget.nextSibling);
      } else {
        console.warn(
          "Desktop target '.jw-controlbar .jw-icon-next' not found or has no parent."
        );
      }
    }
  };

  // const addForwardIcons = () => {
  //   const mainElement = document.querySelector(".jw-button-container");
  //   if (!mainElement) {
  //     console.error("Element with class '.jw-button-container' not found.");
  //     return; // Exit the function if the element does not exist
  //   }

  //   const childElementWithIdAcc = mainElement.querySelector("#frwdIcon");
  //   const nextIconDisplay = document.querySelector(".jw-display-icon-next");
  //   const nextIconControlBar = document.querySelector(".jw-icon-next");

  //   if (nextIconDisplay) {
  //     nextIconDisplay.style.visibility = "visible";
  //   }
  //   if (nextIconControlBar) {
  //     nextIconControlBar.style.display = "none";
  //   }

  //   const frwd = document.getElementById("frwdIcon");
  //   if (frwd) {
  //     frwd.style.display = "block";
  //     frwd.style.pointerEvents = "all";

  //     if (window && window.innerWidth < 420) {
  //       $(".jw-display-icon-next .jw-icon-next").after(frwd);
  //     } else {
  //       $(".jw-controlbar .jw-icon-next").after(frwd);
  //     }
  //   }
  // };
  // const addForwardIcons = () => {
  //   const mainElement = document.querySelector(".jw-button-container");
  //   const frwd = document.getElementById("frwdIcon");

  //   // Ensure the forward icon and button container exist
  //   if (forwardIcon && mainElement && frwd) {
  //     frwd.style.display = "block";
  //     frwd.style.pointerEvents = "all";

  //     // Dynamically position the icon based on screen size
  //     if (window.innerWidth < 420) {
  //       // const nextButton = mainElement.querySelector(".jw-display-icon-next");
  //       // if (nextButton) {
  //       //   nextButton.after(frwd); // Append after the next button for mobile
  //       // }
  //       frwd.style.display = "none";
  //       frwd.style.pointerEvents = "none";
  //     } else {
  //       const controlBarNext = document.querySelector(
  //         ".jw-controlbar .jw-icon-next"
  //       );
  //       if (controlBarNext) {
  //         controlBarNext.after(frwd); // Append after the next button for desktop
  //       }
  //     }
  //   }
  // };
  const concurrenceStreamRequest = () => {
    let stream_Data = streamDataRef.current;
    if (stream_Data?.sessionInfo.streamPollKey == undefined) return;
    let apiData = new FormData();
    apiData.append("poll_key", stream_Data?.sessionInfo?.streamPollKey);
    let url = process.env.initJson["api"] + "/service/api/v1/stream/poll";
    try {
      mutateGetPoll({ url, apiData });
    } catch (e) {
      console.log(e);
    }
  };

  const endActiveStream = (pollKey) => {
    var apiData = new FormData();
    apiData.append("poll_key", pollKey);
    let url =
      process.env.initJson["api"] + "/service/api/v1/stream/session/end";
    try {
      mutateEndPoll({ url, apiData });
    } catch (e) {}
  };
  useEffect(() => {
    if (Watchedvideo == true && playerPage.info.attributes.isLive != "true") {
      let sentEvents = new Set();
       let oneMinuteEventSent = false;
      const handleVideoPercentage = () => {
        const player = window?.jwplayer?.();
        const position = window?.jwplayer()?.getPosition();
        const duration = window?.jwplayer()?.getDuration();
        if (position >= 60 && !oneMinuteEventSent) {
          console.log(PageData,"PageData");
          
        sendEvent("Video_Played_1_Min", {  
          ctEventDataParam: {
          content_id:PageData?.info?.attributes?.id || "NA",
          content_title: PageData?.info?.attributes?.tvShowName || playerTitle || PageData?.data?.[0]?.content?.title || "",
          content_type:  PageData?.info?.attributes?.contentType || "NA",
          category_name:  getItem("contentSectionName") || "NA",
          content_genre:  streamDataRef.current?.pageAttributes?.genre?.replace(/[•]/g, ",")  ||"NA",
          content_language: PageData?.info?.attributes?.language || "NA",
          content_duration: window?.jwplayer()?.getDuration() || "NA",
          episode_number:  PageData?.info?.attributes?.episodeSeqNo || "NA",
          episode_title: playerTitle|| "NA",
          video_duration:window?.jwplayer()?.getDuration() || "NA",
          season_number: streamDataRef.current?.pageAttributes?.seasonSeqNo ||  "NA",
          connection_type:  "wifi",
          }
        });
        oneMinuteEventSent = true;
      }

        if (duration > 0) {
          const percentage = (position / duration) * 100;
          const roundedPercentage = Math.round(percentage);
          // Check if the percentage is 25, 50, 75, or 100
          if (
            [25, 50, 75, 100].includes(roundedPercentage) &&
            !sentEvents.has(roundedPercentage)
          ) {
            [25, 50, 75, 100].map((each) => {
              if (each == roundedPercentage) {
                sendEvent("watched", analyticsData({ eventName: "watched" }));
                sentEvents.add(roundedPercentage);
              }
            });
          }
        }
      };

      const intervalId = setInterval(handleVideoPercentage, 50);

      return () => {
        clearInterval(intervalId);
      };
    }
  }, [Watchedvideo]);
  const playEvent = () => {
    setWatchedvideo(true);
    let stream_Data = streamDataRef.current;
    if (!!stream_Data?.sessionInfo) {
      pollInterval.current = setInterval(() => {
        try {
          concurrenceStreamRequest();
        } catch (e) {
          console.log(e);
        }
      }, stream_Data?.sessionInfo?.pollIntervalInMillis);
    }
    if (initialplay.current == true && isStartOver.current == false) {
      initialplay.current = false;
      resumePlayBack();
    } else {
      initialplay.current = false;
    }
    if (isStartOver.current == true) {
      isStartOver.current = false;
    }
  };

  const resumePlayBack = () => {
    let stream_Data = streamDataRef.current;
    if (stream_Data.streamStatus.seekPositionInMillis > 0) {
      window
        .jwplayer()
        .seek(stream_Data.streamStatus.seekPositionInMillis / 1000);
    }
  };

  const adEvents = (type, adType) => {
    let aa;
    if (adType == "pre") aa = "preRoll";
    else if (adType == "post") aa = "postRoll";
    else aa = "midRoll";
    switch (type) {
      case "adStarted": {
        //(!!plugin) && plugin.current?.handleAdStarted({'adType' : aa});
        sendPlayerAnalytics("adStartEvent", aa, isCastingRef);
        break;
      }
      case "adComplete": {
        //(!!plugin) && plugin.current?.handleAdCompleted({'adType' : aa});
        sendPlayerAnalytics("adCompleteEvent", aa, isCastingRef);
        break;
      }
      case "adSkipped": {
        //(!!plugin) && plugin.current?.handleAdSkipped({'adType' : aa});
        sendPlayerAnalytics("adSkipEvent", aa, isCastingRef);
        break;
      }
      case "adPlay": {
        break;
      }
    }
  };

  const filterDeviceSupportedFeatures = (max_device_supported) => {
    const index = device_features.indexOf(max_device_supported);
    return index !== -1 ? device_features.slice(index).join(",") : "";
  };

  const getStream = (hasPin) => {
    !!streamDataRef?.current &&
      !!streamDataRef?.current?.response?.sessionInfo &&
      endActiveStream(streamDataRef.current.response.sessionInfo.streamPollKey);
    let url = process.env.initJson["api"];
    const max_device_supported_feature = getVideoPlaybackQuality();
    const listOfDeviceSupportedFeatures = filterDeviceSupportedFeatures(
      max_device_supported_feature
    );
    let params = {
      path:
        PageData?.streamStatus.streamType == "preview"
          ? `${streamPath}&stream_type=preview`
          : streamPath,
      device_supported_features: listOfDeviceSupportedFeatures,
    };
    hasPin && (params.pin = hasPin);
    if (SystemFeature?.encryptApisList?.fields?.stream == "true") {
      PageData?.info?.attributes?.playerType == "trailer" &&
        (params["stream_type"] = "trailer");
      let apiData = {
        data: encryptData(JSON.stringify(params)),
        metadata: encryptData(JSON.stringify({ request: "page/stream" })),
      };

      url += "/service/api/v1/send";
      try {
        mutateStreamApi({ url, apiData });
      } catch (e) {}
    } else {
      (PageData?.info?.attributes?.playerType == "trailer" &&
        (params["stream_type"] = "trailer")) ||
        (PageData?.info?.attributes?.playerType == "preview" &&
          (params["stream_type"] = "preview"));
      // params["device_supported_features"] = "HD"
      url += "/service/api/v1/page/stream?" + jsonToQueryParams(params);
      try {
        mutateGetStreamData(url);
      } catch (e) {}
    }
  };
  const startOver = () => {
    try {
      window.jwplayer().seek(0);
    } catch (e) {
      console.log(e);
    }
  };

  const goToLastChannel = () => {
    router.push(showLastChannel);
  };

  const stopPlayer = () => {
    setTimeLeft(0);
    if (!isPreviewAvalibale) {
      return;
    }
    clearInterval(previewTimer);
    window?.jwplayer(playerRef.current).stop();
  };
  useEffect(() => {
    let streamData = streamDataRef.current;
    if (streamData) {

      let totalDuration =
        streamData?.streamStatus?.totalDurationInMillis / 1000;
      let streamPreviewTime = parseInt(
        streamData.streams[0].params.duration < totalDuration
          ? streamData.streams[0].params.duration
          : totalDuration
      );
      setTimeLeft(streamPreviewTime);
    }
  }, [streamDataResponse]);
  const secondsToMinutesAndSeconds = (seconds) =>
    `${Math.floor(seconds / 60)}:${seconds % 60 < 10 ? "0" : ""}${seconds % 60}`;

  /**
   * If preview is playing in full screen mode and preview ends,
   * We exit full screen so that error messages can display properly
   */
  const exitFullScreen = () => {
    try {
      if (window?.jwplayer()?.getFullscreen()) {
        window.jwplayer()?.setFullscreen(false);
      }
    } catch (e) {
      console.log(e);
    }
  };

  // Hiding un necessary controls of jwplayer once preview ends
  const removePlayerIcons = () => {
    // $(".jw-display-icon-container.jw-display-icon-display.jw-reset").css(
    //   "visibility",
    //   "hidden"
    // );
    document.querySelectorAll(
      ".jw-display-icon-container.jw-display-icon-display.jw-reset"
    ) &&
      document
        .querySelectorAll(
          ".jw-display-icon-container.jw-display-icon-display.jw-reset"
        )
        .forEach((el) => (el.style.visibility = "hidden"));
  };

  const showPreview = (pauseplay) => {
    if (!!pauseplay) {
      previewTimer = setInterval(() => {
        setTimeLeft((t) => {
          if (Math.floor(t) <= 0) {
            stopPlayer();
            setIsPreviewPlaying(false);
            setIsPreviewAvalibale(false);
            exitFullScreen();
            removePlayerIcons();
          }
          return t - 1;
        });
      }, 1000);
    } else {
      clearInterval(previewTimer);
    }
  };

  const nextEpisode = () => {
    try {
      sendEvent("player_actions",{ ...analyticsData("next episode"),
        ctEventDataParam: {
          content_type: PageData?.info?.attributes?.contentType || "NA",
          action: "next episode",
          player_type: getPlayerType(playerScreenRef.current),
          content_partner_name:streamDataRef.current?.pageAttributes?.networkName || "Chaupal",
          content_title:  PageData?.info?.attributes?.tvShowName || playerTitle || PageData?.data?.[0]?.content?.title || "",
          content_genre:streamDataRef.current?.pageAttributes?.genre?.replace(/[•]/g, ",")  ||"NA",
          tab:getItem("tab") || "Home",
          category_name:getItem("contentSectionName"),
        }}
      );
    } catch (error) {
    }
    pCount.current = 0;
    if (displayNextEpisode["nextVideoTargetPath"]) {
     
        if(displayNextEpisode["nextVideoTargetPath"] === "buy/packages-list" && userDetails?.packages?.length > 0){
          const iscrossGateway = crossGatewayHandling(userDetails?.packages);
          if(iscrossGateway){
            const pop = {
              isActive: true,
              type: "upgradePlan",
              title1: iscrossGateway,
              yesButton1: "OK",
              yesButtonType: "primary",
              yesButtonTarget1: handleClose,
              close: true,
              closeTarget: handleClose,
            };
            setPopUpData(pop);
          }
          else{
         router.push(displayNextEpisode["nextVideoTargetPath"]);
        }
        }
        else{
         router.push(displayNextEpisode["nextVideoTargetPath"]);
        }
    }
   

  };
  const playerBackButton = () => {
    try {
      let playerJw = window?.jwplayer();
      let totalDuration = playerJw?.getDuration();
      let currentTime = playerJw?.getPosition(); // Get current playtime
      if (totalDuration === -1 || totalDuration === Infinity) {
        totalDuration = 0; // Handle live streams or invalid values
      }
      if (totalDuration > 0) {
        let percentageCompleted = (currentTime / totalDuration) * 100;
        sendEvent(
          "video_stream",
          analyticsData("ended", {
            // completed: `${percentageCompleted.toFixed(2)}%`, // Actual percentage
            completed: `${Math.floor(percentageCompleted)}%`, // Actual percentage
            duration: Math.floor(totalDuration),
            duration_viewed: Math.floor(currentTime), // Time user actually watched
          })
        );
      }
    } catch (e) {}
    // let playerbackpath=  getItem("playertargetpath");
    // if(playerbackpath){
    //   router.push(playerbackpath)
    // }
    // else{
    //   router.back()
    // }
    router.back();
  };
  const golive = () => {
    window.jwplayer().seek(-15);
    setDisplayLive(false);
  };
  const processCaptions = (captions) => {
    var captionslist = [];
    if (!!captions && !!captions.ccList) {
      for (var i = 0; i < captions.ccList.length; i++) {
        let obj = {
          file: getAbsolutePath(captions.ccList[i].filePath),
          label: captions.ccList[i].language,
          kind: "captions",
        };
        captionslist.push(obj);
      }
      return captionslist;
    } else {
      return [];
    }
  };

  const getAdDada = () => {
    let karray = [];
    let advertising = {};
    for (let eachAd of playerPage?.adUrlResponse?.adUrlTypes) {
      if (eachAd.url != undefined) {
        eachAd.url = eachAd.url.replace("{{WIDTH}}", "__player-width__");
        eachAd.url = eachAd.url.replace("{{HEIGHT}}", "__player-height__");
        eachAd.url = eachAd.url.replace(
          "{{ENCODED_URL}}",
          encodeURI(window.location.href)
        );
        if (!!playerPage.info?.attributes?.contentId)
          eachAd.url = eachAd.url.replace(
            "{{CONTENT_ID}}",
            playerPage.info.attributes.contentId
          );
        if (!!playerPage.title)
          eachAd.url = eachAd.url.replace(
            "{{CONTENT_TITLE}}",
            encodeURI(playerPage.title)
          );
        if (!!locationInfo?.data?.ipInfo?.trueIP)
          eachAd.url = eachAd.url.replace(
            "{{IP}}",
            locationInfo.data?.ipInfo.trueIP
          );
        if (!!locationInfo?.data?.ipInfo?.latitude)
          eachAd.url = eachAd.url.replace(
            "{{LAT}}",
            locationInfo.data?.ipInfo.latitude
          );
        if (!!locationInfo?.data?.ipInfo?.longitude)
          eachAd.url = eachAd.url.replace(
            "{{LON}}",
            locationInfo.data?.ipInfo.longitude
          );
        eachAd.url = eachAd.url.replace("{{USER_AGENT}}", "__device-ua__");
        eachAd.url = eachAd.url.replace("{{DNT}}", "");
        eachAd.url = eachAd.url.replace("{{US_PRIVACY}}", 0);
      }

      if (
        (eachAd.urlType == "preRollUrl" || eachAd.urlType == "preUrl") &&
        eachAd.url != undefined
      ) {
        karray.push({
          tag: eachAd.url
            .replace(
              "{{CACHEBUSTER}}",
              new Date().getTime() + getRandonNumber()
            )
            .replace(
              "{{CORRELATOR}}",
              new Date().getTime() + getRandonNumber()
            ),
          offset: "pre",
        });
      } else if (
        (eachAd.urlType == "postRollUrl" || eachAd.urlType == "postUrl") &&
        eachAd.url != undefined &&
        playerPage.info.attributes.isLive != "true"
      ) {
        karray.push({
          tag: eachAd.url
            .replace(
              "{{CACHEBUSTER}}",
              new Date().getTime() + getRandonNumber()
            )
            .replace(
              "{{CORRELATOR}}",
              new Date().getTime() + getRandonNumber()
            ),
          offset: "post",
        });
      } else if (
        (eachAd.urlType == "midRollUrl" || eachAd.urlType == "midUrl") &&
        playerPage.info?.attributes?.isLive != "true"
      ) {
        if (!!eachAd.position?.adplaypositions?.length) {
          let slots = eachAd.position?.adplaypositions.split(",");
          slots.forEach((element) => {
            element = Math.round(parseInt(element.trim()));
            karray.push({
              tag: eachAd.url
                .replace(
                  "{{CACHEBUSTER}}",
                  new Date().getTime() + getRandonNumber()
                )
                .replace(
                  "{{CORRELATOR}}",
                  new Date().getTime() + getRandonNumber()
                ),
              offset: element,
            });
          });
        } else if (
          !!eachAd.position &&
          (!!eachAd.position.interval || !!eachAd.position.offset)
        ) {
          if (!!eachAd.position.offset) {
            karray.push({
              tag: eachAd.url
                .replace(
                  "{{CACHEBUSTER}}",
                  new Date().getTime() + getRandonNumber()
                )
                .replace(
                  "{{CORRELATOR}}",
                  new Date().getTime() + getRandonNumber()
                ),
              offset: parseInt(eachAd.position.offset),
            });
          } else {
            eachAd.position.offset = 0;
          }
          if (!!eachAd.position.interval) {
            let offset = parseInt(eachAd.position.offset);
            if (
              !!playerPage.streamStatus &&
              !!playerPage.streamStatus.totalDurationInMillis
            ) {
              let totalDuratation = Math.round(
                Math.abs(playerPage.streamStatus.totalDurationInMillis / 1000)
              );
              offset += parseInt(eachAd.position.interval);
              eachAd.position.maxCount = eachAd.position.maxCount || 10; // setting 10 count default
              while (
                totalDuratation >= offset &&
                karray.length < eachAd.position.maxCount
              ) {
                karray.push({
                  tag: eachAd.url
                    .replace(
                      "{{CACHEBUSTER}}",
                      new Date().getTime() + getRandonNumber()
                    )
                    .replace(
                      "{{CORRELATOR}}",
                      new Date().getTime() + getRandonNumber()
                    ),
                  offset: offset,
                });
                offset += parseInt(eachAd.position.interval);
              }
            }
          }
        }
      }
    }
    let adp = playerPage.adUrlResponse.adUrlTypes.filter(
      (ele) =>
        ele.urlType == "postUrl" ||
        ele.urlType == "postRollUrl" ||
        ele.urlType == "midRollUrl" ||
        ele.urlType == "midUrl" ||
        ele.urlType == "preUrl" ||
        ele.urlType == "preRollUrl"
    );
    advertising["client"] =
      !!adp && !!adp[0] && !!adp[0].attributes && !!adp[0].attributes["adTag"]
        ? adp[0].attributes["adTag"]
        : "googima";
    advertising["preloadAds"] = true;
    advertising["schedule"] = karray;
    if (!!streamDataRef?.current.streams[0].params?.daiAssetKey)
      advertising["client"] = "dai";
    return advertising;
  };

  const macroReplace = (url) => {
    if (url != undefined) {
      url = url
        .replace("{{cb}}", new Date().getTime())
        .replace("{{ua}}", window.navigator.userAgent)
        .replace("{{did}}", getBoxId())
        .replace("{{ENCODED_URL}}", encodeURI(window.location.href))
        .replace("{{USER_AGENT}}", window.navigator.userAgent)
        .replace("{{CACHEBUSTER}}", new Date().getTime() + getRandonNumber())
        .replace("{{CORRELATOR}}", new Date().getTime() + getRandonNumber());
      if (!!locationInfo?.data?.ipInfo?.trueIP)
        url = url.replace("{{IP}}", locationInfo.data?.ipInfo.trueIP);
      if (!!locationInfo?.data?.ipInfo?.latitude)
        url = url.replace("{{LAT}}", locationInfo.data?.ipInfo.latitude);
      if (!!locationInfo?.data?.ipInfo?.longitude)
        url = url.replace("{{LON}}", locationInfo.data?.ipInfo.longitude);
      if (!!playerPage.info?.attributes?.contentId)
        url = url.replace(
          "{{CONTENT_ID}}",
          playerPage.info.attributes.contentId
        );
      if (!!playerPage.title)
        url = url.replace("{{CONTENT_TITLE}}", encodeURI(playerPage.title));
    }
    return url;
  };

  function sortStreamsByTagPriority(streamData) {
    return streamData.slice().sort((a, b) => {
      const tagA = a?.params?.quality || "";
      const tagB = b?.params?.quality || "";
      const indexA = device_features.indexOf(tagA);
      const indexB = device_features.indexOf(tagB);
      // Fallback to the end if the tag is not in device_features
      const priorityA = indexA === -1 ? device_features.length : indexA;
      const priorityB = indexB === -1 ? device_features.length : indexB;

      return priorityA - priorityB;
    });
  }

  const initStreamData = (streamData) => {
    //  let streamData = streamDataRef.current
    if (!streamData) return;
    let drmStreamData = [];
    isParentalPopup?.isActive && setParentalPopup({});
    if (
      streamData?.response?.pageAttributes.pgRatingTitle ||
      streamData?.response?.pageAttributes.pgRatingSubtitle
    ) {
      setPgRating({
        pgRatingTitle: streamData?.response?.pageAttributes.pgRatingTitle,
        pgRatingSubtitle: streamData?.response?.pageAttributes.pgRatingSubtitle,
      });
    }

    if (!!streamData?.response?.streams?.length) {
      //initVideoAnalytics(streamData?.response);
      setPlayerAnalyticsMetaData(
        locationInfo?.data,
        streamData?.response,
        PageData,
        navigateFrom,
        userDetails
      );
      const sortedStreams = sortStreamsByTagPriority(
        streamData?.response?.streams
      );
      const availableStreams =
        sortedStreams && sortedStreams?.length > 0
          ? sortedStreams
          : streamData?.response?.streams;
      for (let strData of availableStreams) {
        if (
          strData.streamType == "fairplay" &&
          strData.attributes.partnerCode == "manorama_max"
        ) {
          strData.keys.licenseKey = strData.keys.licenseKey.replace(
            "http:",
            "https:"
          );
          drmStreamData.push({
            file: macroReplace(strData.url),
            drm: {
              fairplay: {
                certificateUrl: !!strData.keys?.certificate
                  ? strData.keys?.certificate
                  : "/assets/fairplay.cer",
                processSpcUrl: strData.keys.licenseKey,

                licenseRequestHeaders: [
                  {
                    name: "Content-type",
                    value: "application/x-www-form-urlencoded",
                  },
                  // { "name": "pallycon-customdata-v2", "value": strData.keys?.certificate}
                ],

                extractContentId: function (initData) {
                  let contentId = initData;
                  cid = contentId;

                  //   return contentId
                  if (contentId.indexOf("skd://") > -1)
                    return initData.substring(initData.indexOf("skd://") + 6);

                  throw "Invalid Content ID format. The format of the Content ID must be the following: skd://xxx where xxx is the Key ID in hex format.";
                },
                licenseResponseType: "text",

                licenseRequestMessage: function (keyMessage, session) {
                  var data =
                    "spc=" +
                    Utility.base64EncodeUint8Array(keyMessage) +
                    "&assetId=" +
                    cid.split("//")[1];
                  return data;
                },
                extractKey: function (response) {
                  return Utility.base64DecodeUint8Array(response);
                },
              },
            },
          });
        } else if (
          strData.streamType == "fairplay" &&
          strData.attributes.partnerCode != "manorama_max"
        ) {
          strData.keys.licenseKey = strData.keys.licenseKey.replace(
            "http:",
            "https:"
          );
          drmStreamData.push({
            file: macroReplace(strData.url),
            drm: {
              fairplay: {
                certificateUrl: !!strData.keys?.certificate
                  ? strData.keys?.certificate
                  : "/assets/fairplay.cer",
                processSpcUrl: strData.keys.licenseKey,
                licenseRequestHeaders: [
                  {
                    name: "Content-type",
                    value: "application/octet-stream",
                  },
                ],
              },
            },
            label : strData?.params?.quality,
          });
        } else if (strData.streamType == "widevine") {
          strData.keys.licenseKey = strData.keys.licenseKey.replace(
            "http:",
            "https:"
          );
          // const fullLicenseUrl = strData.keys.licenseKey;
          // const encodedUrl = encodeURIComponent(fullLicenseUrl);
          // strData.keys.licenseKey = 'https://chaupal-testweb.revlet.net' + `/api/proxy-license?url=${encodedUrl}`;
          isWidevine.current = true;
          drmStreamData.push({
            file: macroReplace(strData.url),
            drm: {
              widevine: {
                url: strData.keys.licenseKey,
              },
            },
          });
        } else if (strData.streamType == "playready") {
          strData.keys.licenseKey = strData.keys.licenseKey.replace(
            "http:",
            "https:"
          );
          drmStreamData.push({
            file: macroReplace(strData.url),
            drm: {
              playready: {
                url: strData.keys.licenseKey,
              },
            },
          });
        } else if (
          strData.keys.licenseKey.length == 0 &&
          strData.url.includes(".mpd")
        ) {
          drmStreamData.push({
            file: macroReplace(strData.url),
          });
        } else {
          isWidevine.current = false;
          let source = {
            file: macroReplace(strData.url),
            default: false,
            label: "0",
            preload: "metadata",
            sParams: strData.params,
            subType: strData.streamType,
            onXhrOpen: function (xhr, url) {
              xhr.setRequestHeader("sessionid", strData.params?.sessionid);
              xhr.setRequestHeader("token", strData.params?.token);
            },
          };
          if (!!!strData.params?.sessionid && !!!strData.params?.token)
            delete source.onXhrOpen;
          source["type"] = "hls";
          playerPage.info.attributes.networkName === "etvwin" &&
            playerPage.info.attributes.isLive === "true" &&
            (source["withCredentials"] = true);

          drmStreamData.push(source);
        }
      }
    }
    let hlsStreams = drmStreamData.filter((ele) => {
      return ele.type == "hls";
    });
    if (hlsStreams.length > 0) {
      drmStreamData = drmStreamData.filter((ele) => {
        return ele.type != "hls";
      });
      let regular = hlsStreams.filter((ele) => {
        return ele.subType != "akamai";
      });
      let safariS = hlsStreams.filter((ele) => {
        return ele.subType == "akamai";
      });

      // if (this.browserAgent.browser == 'safari' || this.deviceService.isMobile() || this.deviceService.isTablet()) {
      if (safariS.length == 0) {
        if (regular[0].onXhrOpen != undefined) {
          delete regular[0].onXhrOpen;
          regular[0].file =
            regular[0].file +
            "?sessionid=" +
            regular[0].sParams.sessionid +
            "&token=" +
            regular[0].sParams?.token;
          delete regular[0].sParams;
        }
        drmStreamData.push(regular[0]);
      } else {
        drmStreamData.push(safariS[0]);
      }
      // }
      //  else if (!!regular[0]) {
      //     drmStreamData.push(regular[0])
      // }
      // else {
      //     drmStreamData.push(hlsStreams[0]);
      // }
    }
    let playSource = [
      {
        sources: drmStreamData,
        //  image : getAbsolutePath(PageData?.sectionInfo?.shareInfo?.imageUrl),
        tracks: [
          // Add subtitle track if available
          ...(streamData?.response?.streams[0]?.closeCaptions
            ? processCaptions(streamData.response.streams[0].closeCaptions)
            : []),
          // Add thumbnail track if available
          ...(streamData?.response?.streams[0]?.thumbnailSeekPreview
            ? [
                {
                  file: streamData.response.streams[0].thumbnailSeekPreview,
                  kind: "thumbnails",
                },
              ]
            : []),
        ],
      },
    ];

    // DAI asset key

    if (!!streamData?.response.streams[0].params.daiAssetKey) {
      let DAIsetting = {
        assetKey: streamData?.response.streams[0].params.daiAssetKey,
      };
      playSource[0].daiSetting = DAIsetting;
    }
    stramData = playSource;
    // console.log("initiate startplay----")
    startPlay(playSource);
  };
  const forwardClick = () => {
    let crPosition = window?.jwplayer().getPosition();
    window?.jwplayer().seek(crPosition + 10);
    sendEvent("player_actions",{ ...analyticsData("forward"),
       ctEventDataParam: {
        content_type: PageData?.info?.attributes?.contentType || "NA",
        action: "forward",
        player_type: getPlayerType(playerScreenRef.current),
        content_partner_name:streamDataRef.current?.pageAttributes?.networkName || "Chaupal",
        content_title:  PageData?.info?.attributes?.tvShowName || playerTitle || PageData?.data?.[0]?.content?.title || "",
        content_genre:streamDataRef.current?.pageAttributes?.genre?.replace(/[•]/g, ",")  ||"NA",
        tab:getItem("tab") || "Home",
        category_name:getItem("contentSectionName"),
      }}
  );
  };
  const skipIntro = () => {
    let streamData = streamDataRef.current;
    window?.jwplayer().seek(parseInt(streamData?.pageAttributes?.introEndTime));
    setDisplaySkipIntro(false);
  };

  const btnHandler = (button, target) => {
    dispatch({ type: actions.navigateFrom, payload: router.asPath });
    if (button?.properties?.showPopUp) {
      let pop = {
        isActive: button?.properties?.showPopUp,
        topImg: button?.properties?.showPopUp,
        topImgValue:
          "http://mobond.yuppcdn.net/cf1/static/slt/images/payment-failure.svg",
        title1: button?.properties?.title,
        title2: button?.properties?.subtitle,
        yesButtonTarget1: handleClose,
        yesButton1: "Cancel",
        yesButtonType: "primary",
        close: true,
        closeTarget: handleClose,
      };
      setPopUpData(pop);
    } else if (button.target === "subscribe") {
      // if(userloggged){
      router.push("/buy/packages-list");
      // }else{
      //     router.push('/signin')
      // }
    } else if (button.target === "verify_email") {
      if (userloggged) {
        let fd = {
          from: "player",
          verification: "email",
          context: "verify_email",
          data: {
            title1: `${Forgotpassword[localLang].Otp_sent_to_your_email} ${userDetails.email.slice(0, 5)}******${userDetails.email.substring(8)}`,
            mobile: userDetails.phoneNumber,
            email: userDetails.email,
          },
        };
        setOtpData(fd);
      } else {
        router.push("/signin");
      }
    } else if (button.target === "rent") {
      if (
        appConfig?.packageSettings?.paymentGateway?.typeOfPayment == "internal"
      ) {
        const path = router.asPath.replace("/", "");
        const params = new URLSearchParams({
          path,
          package_type: 2,
          skip_package_content: true,
        }).toString();
        const url = `${process.env.initJson.api}${process.env.packageURL}packages/info/for/content?${params}`;
        mutateFetchPaymentData(url);
      } else {
        dispatch({ type: actions.navigateFrom, payload: router.asPath });
        router.push({
          pathname: `/buy/packages-list`,
          query: {
            _rent: router.asPath.slice(1),
          },
        });
      }
    } else if (button.target === "rent") {
      const path = router.asPath.replace("/", "");
      const params = new URLSearchParams({
        path,
        package_type: 2,
        skip_package_content: true,
      }).toString();
      const url = `${process.env.initJson.api}${process.env.packageURL}packages/info/for/content?${params}`;
      mutateFetchPaymentData(url);
    } else if (button.target === "verify_email") {
      if (userloggged) {
        let fd = {
          from: "player",
          verification: "email",
          context: "verify_email",
          data: {
            title1: `${Forgotpassword[localLang].Otp_sent_to_your_email} ${userDetails.email.slice(0, 5)}******${userDetails.email.substring(8)}`,
            mobile: userDetails.phoneNumber,
            email: userDetails.email,
          },
        };
        setOtpData(fd);
      } else {
        router.push("/signin");
      }
    } else router.push("/" + button?.target);
  };
  const handleClose = () => {
    setPopUpData({});
  };

  const getImagePath = (path) => {
    try {
      return !!path ? getAbsolutePath(path) : "";
    } catch (e) {}
  };

  //Jio config
  const jioConfig = () => {
    const isInternalNaviagtion =
      sessionStorage.getItem("isInternalNaviagtion") || false;
    JioAds.setConfiguration({
      logLevel: "debug",
      initialUnMute: isInternalNaviagtion,
    });
    initJioAds();
  };

  // check jio ads are available from response
  const checkJioAds = () => {
    let adSpots = [];
    let cuepoints = [];
    if (!allowedJioAdsState) {
      return { adSpots, cuepoints };
    }
    const { adUrlResponse: adInfo } = PageData;

    if (!adInfo || !adInfo?.adUrlTypes || adInfo?.adUrlTypes?.length === 0) {
      setAllowJioAds(false);
      return [];
    }

    adInfo.adUrlTypes.forEach((urlType) => {
      if (urlType.attributes?.adTag === "jio" && urlType.urlType === "preUrl") {
        setAllowJioAds(true);
        adSpots[0] = urlType.url;
      } else if (
        urlType.attributes?.adTag === "jio" &&
        urlType.urlType === "midUrl"
      ) {
        setAllowJioAds(true);
        adSpots[1] = urlType.url;
        cuepoints = manageCuePoints(urlType.position);
      }
    });

    setAdSpots(adSpots);
    return { adSpots, cuepoints };
  };

  // adding cuepoints in between video player
  const manageCuePoints = (pos) => {
    const sectionInfo = PageData;
    const cuePoints = [];

    if (!sectionInfo?.streamStatus?.totalDurationInMillis) {
      return cuePoints;
    }

    const totalDuration = Math.round(
      Math.abs(sectionInfo.streamStatus.totalDurationInMillis / 1000)
    );
    let offset = pos.offset ? parseInt(pos.offset) : 0;

    if (pos.interval) {
      while (totalDuration >= offset) {
        cuePoints.push({
          begin: offset,
          cueType: "custom",
          text: "",
        });
        offset += parseInt(pos.interval);
      }
    }
    setCuePoints(cuePoints);
    return cuePoints;
  };

  // pre roll ads intialization
  const managePreRole = (cuepoints) => {
    const sectionInfo = PageData;
    window.jwplayer().pause();
    window.jwplayer().setControls(false);
    $(".jw-wrapper").hide();
    setSelectedAdspot("pre");
    setAllowJioAds(true);
    let isTrailer =
      sectionInfo.info.attributes &&
      sectionInfo.info.attributes.playerType == "trailer"
        ? true
        : false;
    if (
      sectionInfo.streamStatus.seekPositionInMillis > 0 &&
      !isTrailer &&
      cuepoints.length > 1
    ) {
      cuepoints.forEach((element) => {
        if (
          element.begin <
            sectionInfo.streamStatus.seekPositionInMillis / 1000 &&
          !element.istrigger
        ) {
          element.istrigger = true;
          if (allowedJioAdsState) {
            playMidRoleAds();
          }
        } else if (
          element.begin <
          sectionInfo.streamStatus.seekPositionInMillis / 1000
        ) {
          element.istrigger = true;
        }
      });
    }
  };

  // adding cuepoints to jwplayer
  const addCuePoints = (cuePoints) => {
    cuePoints.length > 0 &&
      window.jwplayer() &&
      window?.jwplayer()?.addCues(cuePoints);
  };

  // midrole ads
  const manageMidRole = (cuePoints) => {
    cuePoints?.forEach((element) => {
      if (
        element.begin < window?.jwplayer().getPosition() &&
        !element.istrigger
      ) {
        element.istrigger = true;
        if (allowedJioAdsState) {
          playMidRoleAds();
        }
      } else if (element.begin < window.jwplayer().getPosition()) {
        element.istrigger = true;
      }
    });
  };

  // resuming video
  const resumeVideoPlay = () => {
    setSelectedAdspot("");
    setAllowJioAds(false);
    $(".jw-wrapper").show();
    window.jwplayer(playerRef.current).play();
    window.jwplayer(playerRef.current).setControls(true);

    // below is work around for very inital time player is getting paused after ad is played
    setTimeout(() => {
      window.jwplayer(playerRef.current).play();
    }, 1000);
  };

  // playing midrole ads
  const playMidRoleAds = () => {
    setAllowJioAds(true);
    window.jwplayer(playerRef.current).pause();
    window.jwplayer(playerRef.current).setControls(false);
    $(".jw-wrapper").hide();
    setSelectedAdspot("mid");
  };

  // jio ads event listners
  const initJioAds = () => {
    JioAds.onAdRender = function (placementId) {
      console.log("ad render");
      // _this.JioVideoElement = document.getElementsByClassName('jads-media-player-video')[0];
      // _this.videoObjectSettings();
      window.jwplayer() && window.jwplayer(playerRef.current).pause();
    };
    JioAds.onMediaURLReady = function () {
      console.log("ad preparing 2");
    };
    JioAds.onAdPrepared = function (placementId, options) {
      console.log("ad preparing 3");
    };
    JioAds.onAdMediaStart = function (placementId, options) {
      // _this.adEvents('adStarted', placementId == 'ins-unique-1' ? 'pre' : 'mid');
      console.log("CB: onAdMediaStart", placementId, options);
    };
    JioAds.onAdChange = function (placementId, options) {
      console.log("CB: onAdChange", placementId, options);
    };
    JioAds.onAdMediaEnd = function (placementId, reward, options) {
      console.log("CB: onAdMediaEnd", placementId, options);
      // _this.adEvents('adComplete', placementId == 'ins-unique-1' ? 'pre' : 'mid');
      resumeVideoPlay();
    };
    JioAds.onAdSkipped = function (placementId, reward, options) {
      console.log("CB: ad skiped", placementId, options);
      // _this.adEvents('adSkipped', placementId == 'ins-unique-1' ? 'pre' : 'mid');
      resumeVideoPlay();
    };
    JioAds.onAdClosed = function () {
      resumeVideoPlay();
    };
    JioAds.onAdFailedToLoad = function (placementId, options) {
      resumeVideoPlay();
    };
    JioAds.onMediaURLFailedToLoad = function (streamURL, options) {
      resumeVideoPlay();
    };
  };
  const distroyJioVideo = () => {
    try {
      JioAds.closeAd("ins-unique-1");
      JioAds.closeAd("ins-unique-2");
    } catch (e) {
      console.log(e);
    }
  };
  const resetAdSpot = () => {
    let cuePoints = cuePointsState;
    cuePoints.forEach((element) => {
      element.istrigger = false;
    });
    setCuePoints(cuePoints);
  };

  const setCaptions = () => {
    if (
      appConfig.settings?.ccToggleType &&
      appConfig.settings?.ccToggleType !== "none"
    ) {
      let tracks = window.jwplayer().getCaptionsList();
      const desiredSubtitleIndex = tracks.findIndex(
        (caption) => caption.language?.toLowerCase() === "en"
      );
      // setting default as english
      if (desiredSubtitleIndex !== -1) {
        window.jwplayer().setCurrentCaptions(desiredSubtitleIndex);
      } else {
        window.jwplayer().setCurrentCaptions(1);
      }
    }
  };

  const containerClass = showPGRating ? "show" : "";
  let supportedContentTypes = SystemConfig?.configs?.waterMarkInfoOnPlayer
    ? JSON.parse(SystemConfig?.configs?.waterMarkInfoOnPlayer)
        .supportedContentTypes
    : "";
  let watermark_image = SystemConfig?.configs?.waterMarkInfoOnPlayer
    ? JSON.parse(SystemConfig?.configs?.waterMarkInfoOnPlayer).defaultImagePath
    : "";
  let watermark_contenttype =
    streamDataRef?.current?.pageAttributes?.contentType;
  // console.log(watermark_contenttype, "12345678");
  // console.log(supportedContentTypes,"34567890")


  const sendCastCommand = (type, value) => {
    const session = cast.framework.CastContext.getInstance().getCurrentSession();
    if (!session) return;
    const media = session.getMediaSession();
    if (!media) return;

    switch (type) {
      case "PLAY":
        media.play(null,
          () => console.log("▶️ Playing on TV"),
          (err) => console.error("Play failed", err)
        );
        break;
      case "PAUSE":
        media.pause(null,
          () => console.log("⏸ Paused on TV"),
          (err) => console.error("Pause failed", err)
        );
        break;
      case "SEEK":
        // if(value === 0) {
        //   break
        // }
        const request = new chrome.cast.media.SeekRequest();
        request.currentTime = value;
        media.seek(request,
          () => console.log("⏩ Seek success", value),
          (err) => console.error("Seek failed", err)
        );
        break;
      case "STOP":
        media.stop(null,
          () => console.log("⏹ Stopped on TV"),
          (err) => console.error("Stop failed", err)
        );
        setTimeout(() => {
          if (session) session.endSession(true);
        }, 5000); // End session after stopping media
    }
  };

  const chromeCastCustomData = () => {
    return {
      userId: userDetails?.userId,
      contentType: streamDataRef?.current?.pageAttributes?.contentType || PageData?.info?.attributes?.contentType || '',
      tenantCode: process.env.initJson["tenantCode"],
      profile_id: userDetails?.profileId,
      pollKey: streamDataRef?.current?.sessionInfo?.streamPollKey,
      metaMap: "",
      metaDataId: streamDataRef?.current?.analyticsInfo?.dataKey || "",
      navigationFrom: navigateFrom,
      source: "web-jwplayer",
      sessionStartTime: Date.now(),
      analytics_id: streamDataRef?.current?.analyticsInfo?.id || "",
      partnerName: streamDataRef?.current?.analyticsInfo?.customData
        ? JSON.parse(streamDataRef?.current?.analyticsInfo?.customData).networkName
        : "-1",
      partnerId: streamDataRef?.current?.analyticsInfo?.customData
        ? JSON.parse(streamDataRef?.current?.analyticsInfo?.customData).networkId
        : "-1",
      session_id: '',
      boxId: getItem('boxId'), 
      client_id: getItem('clientId') || '5',
      device_id: getItem('clientId') || '5',
      appversion: process.env.VERSION || '2.0.10',
      vendorId: process.env.title,
      countryName: locationInfo?.data?.ipInfo.country || "",
      state: locationInfo?.data?.ipInfo.region || "",
      city: locationInfo?.data?.ipInfo.city || "",
      subCategory: streamDataRef?.current?.analyticsInfo?.customData
        ? JSON.parse(streamDataRef?.current?.analyticsInfo?.customData)?.subCategory
        : "",
      vodNumber: streamDataRef?.current?.pageAttributes.isLive == "true" ? "-1" : "1",
      seasonNumber: streamDataRef?.current?.analyticsInfo?.customData
        ? JSON.parse(streamDataRef?.current?.analyticsInfo?.customData)?.seasonNumber
        : "",
      episodeNumber: streamDataRef?.current?.analyticsInfo?.customData
        ? JSON.parse(streamDataRef?.current?.analyticsInfo?.customData)?.episodeNumber
        : "",
      isPromotional: "0",
      totalDuration: streamDataRef?.current?.streamStatus?.totalDurationInMillis || "",
      autoplay: true,
      a1: streamDataRef?.current?.analyticsInfo?.customData
        ? streamDataRef?.current?.analyticsInfo?.customData
        : "-1",
      a2: streamDataRef?.current?.analyticsInfo?.dataKey
        ? streamDataRef?.current?.analyticsInfo?.dataKey
        : "-1",
      genre: streamDataRef?.current?.pageAttributes?.genre || "",
      lang: streamDataRef?.current?.pageAttributes?.language || "",
      dataKey: streamDataRef?.current?.analyticsInfo?.dataKey || "",
      dataType: streamDataRef?.current?.analyticsInfo?.dataType || "",
      epgEndTime: PageData?.streamStatus?.totalDurationInMillis || "-1",
      epgStartTime: currentPosition || 0,
      metadata: {
        epgEndTime: PageData?.streamStatus?.totalDurationInMillis || "-1",
        epgStartTime: currentPosition || 0, 
      },
      programId: streamDataRef?.current?.pageAttributes?.contentID || streamDataRef?.current?.pageAttributes?.id|| "-1",
      programName: playerTitle || '',
      contentId: PageData?.info?.attributes?.contentID || PageData?.info?.attributes?.id || "-1",
      channelName: streamDataRef?.current?.analyticsInfo?.customData
        ? JSON.parse(streamDataRef?.current?.analyticsInfo?.customData)?.networkName
        : "-1",
      tenantCode: streamDataRef?.current?.analyticsInfo?.customData
        ? JSON.parse(streamDataRef?.current?.analyticsInfo?.customData)?.networkName
        : "-1",
      autoPlay: false,
      locationinfo: {
        countryName: locationInfo?.data?.ipInfo.country || "",
        state: locationInfo?.data?.ipInfo.region || "",
        city: locationInfo?.data?.ipInfo.city || "",
        true_ip: locationInfo?.data?.ipInfo.trueIP || ""
      },
      deviceOS: window.navigator.platform || '-1',
    };
  }

  return (
    <>
      {isPaymentPending && <PageLoader />}
      {displayBackError && (
        <button
          className={`${displayBackError ? `${styles.errBack}` : ""}`}
          onClick={() => router.back()}
        >
          <img src={`${ImageConfig.jwPlayer.helpBackArrow}`} alt="back" />
        </button>
      )}
      {!showBackgroundImage && (
        <div className={`${styles.player}`}>
          <div ref={playerRef} id="player_div">
            {" "}
          </div>
          <div
            className={`plyr_fullscreen ${styles.player_buttons}`}
            id="playerButtons"
          >
            {/* Enable the below code for the start over button  */}
            {/* {displayStartOver && (`
              <button
                className={`${styles.start_over}`}
                onClick={() => startOver()}
              >
                {Jwplayerconstant[localLang].Start_Over}
              </button>
            )} */}

            {LastChannel && (
              <button
                className={`${styles.start_over}`}
                onClick={() => goToLastChannel()}
              >
                {Jwplayerconstant[localLang].Last_Channel}
              </button>
            )}

            {displayLive && (
              <button
                className={`${styles.start_over}`}
                onClick={() => golive()}
              >
                {Jwplayerconstant[localLang].Go_Live}
              </button>
            )}

            {displaySkipIntro && (
              <button
                className={`${styles.start_over}`}
                onClick={() => skipIntro()}
              >
                {Jwplayerconstant[localLang].Skip_intro}
              </button>
            )}

            {displayNextEpisode &&
              displayNextEpisode?.displayStatus &&
              !isPreviewAvalibale && (
                <button
                  className={`${styles.next_episode}`}
                  onClick={() => nextEpisode()}
                >
                  {PageData?.info?.attributes?.nextButtonTitle}
                </button>
              )}
            <div id="nextVideoTooltip">
              {displayUpNextTooltip && (
                <Link
                  href={
                    nextVideoResponse?.data?.response?.data[0]?.target?.path ||
                    "/"
                  }
                >
                  <div
                    className={`${styles.nextVideoContainer} nextVideoContainer`}
                  >
                    <div className={styles.nxtLeft}>
                      <img
                        alt="video"
                        src={getImagePath(
                          nextVideoResponse?.data?.response?.data[0]?.display
                            ?.imageUrl
                        )}
                        onError={({ currentTarget }) => {
                          currentTarget.onerror = null; // prevents looping
                          currentTarget.srcset = `${ImageConfig.defaultbanner}`;
                        }}
                      />
                      <div className={styles.playButton}>
                        <span className={styles.playButtonText}>
                          <div className={styles.loading}>
                            <div className={styles.innerShadow}>
                              <PlayArrowRoundedIcon
                                fontSize="large"
                                sx={{ color: common.white }}
                              />
                            </div>
                          </div>
                        </span>
                      </div>
                    </div>
                    <div className={styles.nxtRight}>
                      <span>
                        {Jwplayerconstant[localLang]?.Up_Next_In ||
                          "Up next in"}{" "}
                        {remainingSeconds}{" "}
                        {Jwplayerconstant[localLang]?.Sec || "sec"}
                      </span>
                      <h4>
                        {
                          nextVideoResponse?.data?.response?.data[0]?.display
                            ?.title
                        }
                      </h4>
                    </div>
                  </div>
                </Link>
              )}
            </div>
          </div>
          {supportedContentTypes.includes(watermark_contenttype) && (
            <div id="watermark">
              {/* {supportedContentTypes.includes(watermark_contenttype) && ( */}
              {/* uncomment below code to show watermark */}
              {/* <div
                className={
                  isFullScreen ? styles.fullScreenWaterMark : styles.watermark
                }
              >
                <img
                  src={watermark_image}
                  alt="Network Logo"
                  className={styles.network_logo}
                />
              </div> */}
              {/* // )} */}
            </div>
          )}
          {!!showPGRating &&
            pgRating &&
            (!!pgRating.pgRatingTitle || !!pgRating.pgRatingSubtitle) && (
              <div id="inside_player_data">
                <div className={` Rating  ${containerClass}`}>
                  <div className="rectanglePG"></div>
                  <div className="pgRatingTitle">{pgRating.pgRatingTitle}</div>
                  <div className="pgRatingSub">{pgRating.pgRatingSubtitle}</div>
                </div>
              </div>
            )}
          {/* {supportedContentTypes.includes(watermark_contenttype) && (
            <div className={styles.watermark}>
              <img
                src={watermark_image}
                alt="Network Logo"
                className={styles.network_logo}
              />
            </div>
          )} */}
          {isPreviewPlaying &&
            createPortal(
              <div id="preview_data" className={`${styles.preview_timer}`}>
                {`Preview ends in : ${secondsToMinutesAndSeconds(timeLeft)}`}
              </div>,
              document.getElementById("player_div")
            )}
          {showChromeCastButton && ( 
            <ChromeCastButton streamDataRef = {streamDataRef} chromeCastCustomData = {chromeCastCustomData} isCastingRef = {isCastingRef} currentPosition = {currentPosition} playerInstanceRef = {playerInstanceRef}/>
         )}

          {streamDataRef?.current?.streamStatus?.previewStreamStatus &&
            timeLeft <= 0 &&
            !isPreviewPlaying && (
              <div className={`${styles.errorSec}`}>
                <div>{streamDataRef.current?.streamStatus?.message}</div>
                <div>
                  {!!(errorButtons.length > 0) &&
                    errorButtons
                      .filter((button) => button.elementSubtype !== "preview")
                      .map((button) => (
                        <ButtonWrapper
                          key={button.id}
                          button={button}
                          btnHandler={btnHandler}
                        ></ButtonWrapper>
                      ))}
                </div>
              </div>
            )}
          {/* Up next tooltip */}
          {/* <div id="nextVideoTooltip">
            {displayUpNextTooltip && (
              <Link
                href={
                  nextVideoResponse?.data?.response?.data[0]?.target?.path ||
                  "/"
                }
              >
                <div
                  className={`${styles.nextVideoContainer} nextVideoContainer`}
                >
                  <div className={styles.nxtLeft}>
                    <img
                      alt="video"
                      src={getImagePath(
                        nextVideoResponse?.data?.response?.data[0]?.display
                          ?.imageUrl
                      )}
                    />
                    <div className={styles.playButton}>
                      <span className={styles.playButtonText}>
                        <div className={styles.loading}>
                          <div className={styles.innerShadow}>
                            <PlayArrowRoundedIcon
                              fontSize="large"
                              sx={{ color: common.white }}
                            />
                          </div>
                        </div>
                      </span>
                    </div>
                  </div>
                  <div className={styles.nxtRight}>
                    <span>
                      {Jwplayerconstant[localLang]?.Up_Next_In || "Up next in"}{" "}
                      {remainingSeconds}{" "}
                      {Jwplayerconstant[localLang]?.Sec || "sec"}
                    </span>
                    <h4>
                      {
                        nextVideoResponse?.data?.response?.data[0]?.display
                          ?.title
                      }
                    </h4>
                  </div>
                </div>
              </Link>
            )}
          </div> */}

          {!showBackgroundImage && !!sessionClosed && sessionClosed?.status && (
            <div className={`${styles.sessionClosed}`}>
              <div className={`${styles.sessionClosedText}`}>
                <div>
                  <h5> {sessionClosed.title} </h5>
                  <p>{sessionClosed.description}</p>
                </div>
                {sessionClosed?.code == "-4001" ? (
                  <div onClick={() => router.push("/settings")}>
                    <button>
                      {Jwplayerconstant[localLang].View_Active_Screens ||
                        "View Active Screens"}
                    </button>
                  </div>
                ) : (
                  <div onClick={() => closePlayer()}>
                    <button>{Jwplayerconstant[localLang].Close_player}</button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
      <div id="player-wrap-jio">
        {allowedJioAdsState && adSpotsState.length > 0 && (
          <>
            <div
              class={styles.adsStreamContainer}
              id="my-instream-video-container"
              style={{ zIndex: allowedJioAdsState ? "" : "-1" }}
            ></div>

            {allowedJioAdsState && selectedAdspot == "pre" && (
              <ins
                id="ins-unique-1"
                data-adspot-key={adSpotsState[0]}
                data-source="www.reeldrama.com"
                data-container-id="my-instream-video-container"
              ></ins>
            )}
            {allowedJioAdsState && selectedAdspot == "mid" && (
              <ins
                id="ins-unique-2"
                data-adspot-key={adSpotsState[1]}
                data-source="www.reeldrama.com"
                data-container-id="my-instream-video-container"
              ></ins>
            )}
          </>
        )}
      </div>

      {showBackgroundImage && (
        <div className={`${styles.errorSec}`} ref={errorRef}>
          <button
            className={`${styles.playerBack}`}
            onClick={() => router.back()}
          >
            <img src={`${ImageConfig.jwPlayer.helpBackArrow}`} alt="back" />
          </button>
          <div> {streamErrorOne} </div>
          <div> {streamError} </div>
          <div>
            {!!(errorButtons.length > 0) &&
              errorButtons
                .filter((button) => button.elementSubtype !== "preview")
                .map((button) => (
                  <ButtonWrapper
                    key={button.id}
                    button={button}
                    btnHandler={btnHandler}
                  ></ButtonWrapper>
                ))}
          </div>
        </div>
      )}

      {/* <ForwardIcon
        forwardIcon={forwardIcon}
        forwardClick={forwardClick}
        isPreviewPlaying={isPreviewPlaying}
      /> */}
      <>
        {!!forwardIcon ? (
          <div
            className={`${styles.forwardIcon}`}
            onClick={() => forwardClick()}
            id="frwdIcon"
          >
            <span
              className={
                isPreviewPlaying
                  ? `${styles.frd_icon_hide}`
                  : `${styles.frd_icon}`
              }
            >
              <img
                src={`${ImageConfig.jwPlayer.forwardIcon}`}
                className={isFullScreen ? styles.fullScreen : styles.default}
              />
              <span className={`${styles.tooltip} tooltip`}>
                Forward 10 Seconds
              </span>
            </span>
          </div>
        ) : null}
      </>

      {popupData?.isActive && <PopupModal popupData={popupData}></PopupModal>}
      {isRazorpay.enabled && (
        <Razorpay
          razorpayData={isRazorpay.data}
          activePackage={activePackage}
          paymentCancelled={paymentCancelled}
        />
      )}
      {isParentalPopup?.isActive && (
        <PinProfile
          isParentalPopup
          popupData={isParentalPopup}
          validatePincodeCallBack={getStream}
        ></PinProfile>
      )}
      {!!otpData && (
        <VerifyOtpPopup
          isOpen={true}
          otpData={otpData}
          returnBack={() => setOtpData()}
        />
      )}
    </>
  );
};

export default JWPlayer;
