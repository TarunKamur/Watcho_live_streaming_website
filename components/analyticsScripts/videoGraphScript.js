import { appConfig } from "@/config/app.config";
import Script from "next/script";

const isV2AnalyticsSupport = appConfig?.supportedVideoAnalytics?.isV2AnalyticsSupport; // player analytics
const isVideoGraphAnalyticsSupport = appConfig?.supportedVideoAnalytics?.isVideoGraphAnalyticsSupport; // videograogh analytics

const VideoGraphSDK = () => {
    // loads both SDk's
  if (isV2AnalyticsSupport && isVideoGraphAnalyticsSupport ) {
    return (
      <>
        <Script src="/videoAnalyticsPlugin.js" />
        <Script
          async
          type="text/javascript"
          src="https://yuppstatic.akamaized.net/yupptv/yupptv_new/Web/minified/Scripts/js/Videoanalytics_sdk.js"
        />
      </>
    );
  } else if (isV2AnalyticsSupport) // loads player sdk
   return <Script src="/videoAnalyticsPlugin.js" />;
   // loads videograph sdk
   else if (isVideoGraphAnalyticsSupport ) {
    return (
      <>
        <Script
          async
          type="text/javascript"
          src="https://yuppstatic.akamaized.net/yupptv/yupptv_new/Web/minified/Scripts/js/Videoanalytics_sdk.js"
        />
      </>
    );
  } else null
};

export default VideoGraphSDK;