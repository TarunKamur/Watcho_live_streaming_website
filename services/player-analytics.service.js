import { getBoxId } from "./data-manager.service";
import {
  isMobile,
  browserName,
  osName,
  osVersion,
  mobileVendor,
  mobileModel,
} from "react-device-detect";
import { checkUserLogin } from "./user.service";
import { appConfig } from "@/config/app.config";

/*
window.VideoAnalyticsPlugins :::: v3 or videography analytics
VideoAnalyticsPlugin :::: v2 player analytics
*/

const isV2AnalyticsSupport =
  appConfig?.supportedVideoAnalytics?.isV2AnalyticsSupport;
const isVideoGraphAnalyticsSupport =
  appConfig?.supportedVideoAnalytics?.isVideoGraphAnalyticsSupport;
// console.log(isVideoGraphAnalyticsSupport, isV2AnalyticsSupport);
// load player analytics
export const loadPlayerAnalytics = (locationInfo, streamData = null, v2) => {
  // load videograph sdk
  // console.log(isV2AnalyticsSupport && !!window.VideoAnalyticsPlugin);
  if (isVideoGraphAnalyticsSupport && !!window.VideoAnalyticsPlugins && v2) {
    let analyticsObj = {
      HbRate: locationInfo.analyticsInfo?.hbRateInMillis,
      clientId: getBoxId(),
      authKey: locationInfo.analyticsInfo?.authKey,
      trueIp: locationInfo.ipInfo?.trueIP,
      timeStamp: locationInfo.analyticsInfo?.serverTime,
      trueIp: locationInfo.ipInfo?.trueIP,
      subCategory:
        (streamData?.analyticsInfo?.customData &&
          JSON.parse(streamData.analyticsInfo?.customData).subCategory) ||
        "-1",
      grouplistName:
        (streamData?.pageAttributes && streamData.pageAttributes.tvShowName) ||
        "-1",
      environment: process.env.environment,
    };
    window.VideoAnalyticsPlugins.load(analyticsObj);
    return window.VideoAnalyticsPlugins;
  } else if (isV2AnalyticsSupport && !!window.VideoAnalyticsPlugin) {
    // console.log("hello1");
    // load player sdk
    window?.VideoAnalyticsPlugin?.load(locationInfo);
    return window.VideoAnalyticsPlugin;
  }
};

// set player analytics metadata
export const setPlayerAnalyticsMetaData = (
  locationInfo,
  streamData,
  PageData,
  navigateFrom,
  userDetails
) => {
  // setting videograph sdk metadata
  // console.log(userDetails, PageData);
  if (isVideoGraphAnalyticsSupport && !!window.VideoAnalyticsPlugins) {
    let analyticsMetaData = window.VideoAnalyticsPlugins?.analyticsMetaData(); // getting sdk metadata params from sdk
    let title = PageData?.data?.filter((item) => item.paneType == "content")[0]
      ?.content.title; // content title
    let tvshowInfo = {};
    if (
      PageData.info.attributes.contentType == "tvshowepisode" ||
      PageData.info.attributes.contentType == "web_series_episode"
    ) {
      tvshowInfo.episode = PageData.info.attributes.episodeSeqNo;
      tvshowInfo.season = PageData.info.attributes.seasonSeqNo;
      tvshowInfo.autoplay = true;
      //title=PageData.getInfoSubtitle(pagecontent?.dataRows)
    } else {
      tvshowInfo.episode = "-1";
      tvshowInfo.season = "-1";
      tvshowInfo.autoplay = false;
    }
    if (Object.keys(analyticsMetaData).length > 0) {
      analyticsMetaData.locationData = {
        hbRate: locationInfo.analyticsInfo.hbRateInMillis,
        authKey: locationInfo.analyticsInfo.authKey,
        clientId: getBoxId(),
        vendorId: process.env.title,
        countryName: locationInfo.ipInfo.country,
        state: locationInfo.ipInfo.region,
        city: locationInfo.ipInfo.city,
        trueIp: locationInfo.ipInfo.trueIP,
        environment: process.env.environment,
      };
      analyticsMetaData.playerMetaData = {
        playerName: "jwplayer",
        playerVersion: "jw_8_14",
      };
      analyticsMetaData.clientMetaData = {
        appVersion: process.env.version || "1.0.0",
        connectionType: "",
        clientIP: locationInfo.ipInfo.trueIP,
        NWProvider: "",
        ISProvider: "",
        deviceType: isMobile ? "mobileweb" : "web",
        deviceClient: browserName,
        deviceId: isMobile ? "61" : "5",
        deviceOS: osName,
        deviceOSVersion: osVersion,
        deviceBrand: mobileVendor,
        deviceModel: mobileModel,
        profileID: !!userDetails?.profileId ? userDetails?.profileId : "",
      };
      analyticsMetaData.contentMetaData = {
        channelId:
          (streamData.analyticsInfo?.customData &&
            JSON.parse(streamData.analyticsInfo.customData).channelId) ||
          "-1",
        channelName:
          (streamData.analyticsInfo.customData &&
            JSON.parse(streamData.analyticsInfo.customData).networkName) ||
          "-1",
        programId:
          (streamData.pageAttributes && streamData.pageAttributes.contentID) ||
          "-1",
        programName: title || "-1",
        genre:
          (streamData.pageAttributes && streamData.pageAttributes.genre) ||
          "-1",
        contentType:
          (streamData.pageAttributes &&
            streamData.pageAttributes.contentType) ||
          "-1",
        subCategory:
          (streamData.analyticsInfo.customData &&
            JSON.parse(streamData.analyticsInfo.customData).subCategory) ||
          "-1",

        datCDNetworkaType: streamData.analyticsInfo.dataType || "-1",
        dataType: !!streamData ? streamData.analyticsInfo.dataType : "-1",
        dataKey: streamData.analyticsInfo?.dataKey || "-1",
        metaDataID: streamData.analyticsInfo?.dataKey || "-1",
        CDNetwork: !!streamData ? streamData?.streams?.[0]?.streamType : "-1",
        navigationFrom: navigateFrom ? navigateFrom : PageData.info.path,
        lang:
          (streamData.pageAttributes && streamData.pageAttributes.language) ||
          "-1",
        grouplistName:
          (streamData.pageAttributes && streamData.pageAttributes.tvShowName) ||
          "-1",
        isSubscribed: !userDetails
          ? "0"
          : !!PageData && !!PageData?.streamStatus?.hasAccess
            ? "1"
            : "0",
        epgStartTime: "-1",
        epgEndTime: "-1",
        attribute1:
        (streamData?.analyticsInfo?.customData) ?  JSON.stringify(JSON.parse(streamData?.analyticsInfo?.customData)) : "" ||
          "-1",
        attribute2: "-1",
        attribute3: "-1",
      };
      analyticsMetaData.userMetaData = {
        userId: userDetails?.userId || "-1",
        profileId: !!userDetails?.profileId ? userDetails?.profileId : "",
        boxId: getBoxId() || "-1",
        partnerId:
          (streamData.analyticsInfo.customData &&
            JSON.parse(streamData.analyticsInfo.customData).networkId) ||
          "-1",
        partnerName: streamData.analyticsInfo.customData
          ? JSON.parse(streamData.analyticsInfo.customData).networkName
          : "-1",
      };
      analyticsMetaData.videoMetaData = {
        autoplay: false,
        videoList: "",
        productName: process.env.videoAnalytics?.productname,
        streamURL: !!streamData
          ? streamData?.streams?.[0]?.url.split("?")[0]
          : "",
        seasonNumber: tvshowInfo.season,
        episodeNumber: tvshowInfo.episode,
        isPromotional: "0",
        vodNumber: streamData.pageAttributes.isLive == "true" ? "-1" : "1",
      };
    }
    // console.log(analyticsMetaData);
    window.VideoAnalyticsPlugins.setMetaData(analyticsMetaData);
  } else if (isV2AnalyticsSupport && !!window.VideoAnalyticsPlugin) {
    // setting player analytics sdk metadata
    let playerData = {
      playerName: "jwplayer",
      playerVersion: "jw_8_14",
    };
    let clientData = {
      appVersion: "",
      connectionType: "",
      clientIP: locationInfo?.data?.ipInfo.trueIP,
      NWProvider: "",
      profileID: !!userDetails?.profileId ? userDetails?.profileId : "",
    };
    let customData= streamData.analyticsInfo.customData 
    customData["pollKey"]="001"
    let contentMetaData = {
      CDNetwork: !!streamData ? streamData?.streams?.[0]?.streamType : "",
      navigationFrom: navigateFrom ? navigateFrom : PageData.info.path,
      metaId: !!streamData ? streamData.analyticsInfo.dataKey : "", //  set content identifier.
      metaMap: "", // currently we are sending empty value.
      a1:
        !!streamData && !!streamData.analyticsInfo.customData
          ? customData
          : "",
      a2: "",
      syp: "chaupal",
    };
    let userMetaData = {
      userId: !!userDetails ? userDetails.userId : "",
      profileId: !!userDetails?.profileId ? userDetails?.profileId : "",
      boxId: getBoxId(),
      deviceType: "web",
      deviceClient:
        !!window.VideoAnalyticsPlugin &&
        window?.videoAnalyticsPlugin?.current?.getBrowserName(),
      deviceOS:
        !!window?.VideoAnalyticsPlugin &&
        window?.videoAnalyticsPlugin?.current?.getPlatForm(),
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
      streamURL: !!streamData
        ? streamData?.streams?.[0]?.url.split("?")[0]
        : "",
      contentType: !!streamData ? streamData.analyticsInfo.contentType : "",
    };
    window?.VideoAnalyticsPlugin?.setPlayerMetaData(playerData);
    window?.VideoAnalyticsPlugin?.setClientMetaData(clientData);
    window?.VideoAnalyticsPlugin?.setContentMetaData(contentMetaData);
    window?.VideoAnalyticsPlugin?.setUserMetaData(userMetaData);
    window?.VideoAnalyticsPlugin?.setVideoMetaData(videoMetaData);
  }
};

//send player analytics events
export const sendPlayerAnalytics = (eventType, data = null, isCastingRef = null) => {
  if(isCastingRef?.current === true) {
    isVideoGraphAnalyticsSupport &&
      window?.VideoAnalyticsPlugins?.CompleteHandler(
          data,
          window.playerSetup
        );
    isV2AnalyticsSupport &&
      window?.VideoAnalyticsPlugin?.handlePlayCompleted();

    isVideoGraphAnalyticsSupport &&
      window?.VideoAnalyticsPlugins?.handlePlayEndedByUser();
    isV2AnalyticsSupport &&
      window?.VideoAnalyticsPlugin?.handlePlayEndedByUser();

    // console.log("Analytics ended while casting");
    return;
  }
  switch (eventType) {
    case "initialBitRate":
      isVideoGraphAnalyticsSupport &&
        window?.VideoAnalyticsPlugins?.initialplayerSetBitRate(
          window.playerSetup
        );
      isV2AnalyticsSupport &&
        window?.VideoAnalyticsPlugin?.initialplayerSetBitRate();
      break;
    case "thumbnailVideoClick":
      isVideoGraphAnalyticsSupport &&
        window?.VideoAnalyticsPlugins?.thumbnailVideoClick();
      isV2AnalyticsSupport &&
        window?.VideoAnalyticsPlugin?.thumbnailVideoClick();
      break;
    case "handlePlayerLoad":
      isVideoGraphAnalyticsSupport &&
        window?.VideoAnalyticsPlugins?.handlePlayerLoad();
      isV2AnalyticsSupport && window?.VideoAnalyticsPlugin?.handlePlayerLoad();
      break;
    case "play":
      isVideoGraphAnalyticsSupport &&
        window?.VideoAnalyticsPlugins?.playHandler(data, window.playerSetup);
      //isV2AnalyticsSupport && window?.VideoAnalyticsPlugin?.handlePlayerLoad();
      break;
    case "playEvent":
      isVideoGraphAnalyticsSupport &&
        window?.VideoAnalyticsPlugins?.OnBufferHandler(
          data,
          window.playerSetup
        );
      isV2AnalyticsSupport && window?.VideoAnalyticsPlugin?.handleBufferEnd();
      break;
    case "resumeEvent":
      isVideoGraphAnalyticsSupport &&
        window?.VideoAnalyticsPlugins?.handleResume();
      isV2AnalyticsSupport && window?.VideoAnalyticsPlugin?.handleResume();
      break;
    case "pauseEvent":
      // console.log(window?.VideoAnalyticsPlugin);
      isVideoGraphAnalyticsSupport &&
        window?.VideoAnalyticsPlugins?.pauseHandler(data, window.playerSetup);
      isV2AnalyticsSupport && window?.VideoAnalyticsPlugin?.handlePause();
      break;
    case "bufferEvent":
      isVideoGraphAnalyticsSupport &&
        window?.VideoAnalyticsPlugins?.OnBufferHandler(
          data,
          window.playerSetup
        );
      isV2AnalyticsSupport && window?.VideoAnalyticsPlugin?.handleBufferStart();
      break;
    case "bitRateEvent":
      isVideoGraphAnalyticsSupport &&
        window?.VideoAnalyticsPlugins?.playerSetBitRateHandler(
          data,
          window.playerSetup
        );
      // isV2AnalyticsSupport && window?.VideoAnalyticsPlugin?.playerSetBitRateHandler();
      break;
    case "seek":
      isVideoGraphAnalyticsSupport &&
        window?.VideoAnalyticsPlugins?.onSeekHandler(data);
      isV2AnalyticsSupport &&
        window?.VideoAnalyticsPlugin?.handleSeek({
          STPosition: Math.floor(data.position * 1000),
          ETPosition: Math.floor(data.offset * 1000),
        });
      break;
    case "completeEvent":
      isVideoGraphAnalyticsSupport &&
        window?.VideoAnalyticsPlugins?.CompleteHandler(
          data,
          window.playerSetup
        );
      isV2AnalyticsSupport &&
        window?.VideoAnalyticsPlugin?.handlePlayCompleted();
      break;
    case "errorEvent":
      isVideoGraphAnalyticsSupport &&
        window?.VideoAnalyticsPlugins?.OnErrorHandler(data);
      isV2AnalyticsSupport &&
        window?.VideoAnalyticsPlugin?.handleError({
          errorMsg: !!data && !!data.message ? data.message : "network error",
        });
      break;
    case "bitRateChangeEvent":
      isVideoGraphAnalyticsSupport &&
        window?.VideoAnalyticsPlugins?.handleBitRateChange(
          data,
          window.playerSetup
        );
      isV2AnalyticsSupport &&
        window?.VideoAnalyticsPlugin?.handleBitRateChange();
      break;
    case "adStartEvent":
      // isVideoGraphAnalyticsSupport && window?.VideoAnalyticsPlugins?.handleAdStarted( {'adType' : data} );
      isV2AnalyticsSupport &&
        window?.VideoAnalyticsPlugin?.handleAdStarted({ adType: data });
      break;
    case "adCompleteEvent":
      // isVideoGraphAnalyticsSupport && window?.VideoAnalyticsPlugins?.handleAdCompleted( data, {'adType' : data} );
      isV2AnalyticsSupport &&
        window?.VideoAnalyticsPlugin?.handleAdCompleted({ adType: data });
      break;
    case "adSkipEvent":
      // isVideoGraphAnalyticsSupport && window?.VideoAnalyticsPlugins?.handleAdSkipped( data, {'adType' : data} );
      isV2AnalyticsSupport &&
        window?.VideoAnalyticsPlugin?.handleAdSkipped({ adType: data });
      break;
    case "handlePlayEndedByUserEvent":
      isVideoGraphAnalyticsSupport &&
        window?.VideoAnalyticsPlugins?.handlePlayEndedByUser();
      isV2AnalyticsSupport &&
        window?.VideoAnalyticsPlugin?.handlePlayEndedByUser();
      break;
  }
};
