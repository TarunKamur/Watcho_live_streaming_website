import dynamic from "next/dynamic";
import React from "react";
import { FirebaseSDK } from "./firebaseSDK";
import FacebookPixel from "./facebookPixel";
import VideoGraphSDK from "./videoGraphScript";
// const FacebookPixel = dynamic(() => import("./facebookPixel"));
const FlyerSDK = dynamic(() => import("./flyerSDK"));
const GoogleTagManager = dynamic(() => import("./GoogleTagManager"));
const CleverTapScript = dynamic(() => import("./ClevertapScript"));

const AnalyticsScriptsLoader = () => {
  return (
    <>
      <GoogleTagManager />
      <FlyerSDK />
      <CleverTapScript />
      <FirebaseSDK />
      <FacebookPixel />
      <VideoGraphSDK/>
    </>
  );
};

export default AnalyticsScriptsLoader;
