import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const ChromeCastButton = ({
  streamDataRef,
  chromeCastCustomData,
  isCastingRef,
  currentPosition,
  playerInstanceRef
}) => {
  const [container, setContainer] = useState(null);
  const isSeekingRef = useRef(false); 

  useEffect(() => {
    const buttonContainer = document.querySelector(".jw-button-container");
    if (!buttonContainer) return;

    let castContainer = buttonContainer.querySelector(".jw-icon-cast-custom");
    let defaultCastIcon = buttonContainer.querySelector(".jw-icon-cast");
    if (defaultCastIcon) {
      defaultCastIcon.style.display = "none";
    }
    if (!castContainer) {
      castContainer = document.createElement("div");
      castContainer.className =
        "jw-icon jw-icon-inline jw-button-color jw-reset jw-icon-cast-custom";
      buttonContainer.appendChild(castContainer);
    }
    setContainer(castContainer);
  }, []);


  // Disconnect cast session on page unload
  useEffect(() => {
    if (typeof window.cast === "undefined" || !window.cast?.framework) {
      console.warn("⚠️ Cast framework not available");
      return;
    }
    const handleUnload = () => {
      const session =
        cast.framework.CastContext.getInstance().getCurrentSession();
      if (session) session.endSession(true);
    };
    window.addEventListener("beforeunload", handleUnload);
    return () => window.removeEventListener("beforeunload", handleUnload);
  }, []);

  // React to cast session state changes
  useEffect(() => {
    if (typeof window.cast === "undefined" || !window.cast?.framework) {
      console.warn("⚠️ Cast framework not available");
      return;
    }
    const context = cast.framework.CastContext.getInstance();

    const onSessionChange = (event) => {
      const container = document.querySelector("#player_div");
      const videoEl = container?.querySelector("video");

      switch (event.sessionState) {
        case cast.framework.SessionState.SESSION_STARTED:
        case cast.framework.SessionState.SESSION_RESUMED:
          console.log("✅ Cast session started/resumed");
          // setIsCasting(true);
          isCastingRef.current = true;
          break;

        case cast.framework.SessionState.SESSION_ENDED:
          console.log("❌ Cast session ended/disconnected");
          isCastingRef.current = false;

          // Restore JW state
          if (videoEl) {
            videoEl.style.visibility = "visible";
            videoEl.style.background = "none";
          }
          if (playerInstanceRef?.current) {
            playerInstanceRef.current.setMute(false);
            playerInstanceRef.current.play(true);
          }
          break;
      }
    };

    context.addEventListener(
      cast.framework.CastContextEventType.SESSION_STATE_CHANGED,
      onSessionChange
    );

    return () => {
      context.removeEventListener(
        cast.framework.CastContextEventType.SESSION_STATE_CHANGED,
        onSessionChange
      );
    };
  }, [isCastingRef.current, playerInstanceRef]);

  // Toggle JW video element visibility based on casting
  useEffect(() => {
    const container = document.querySelector("#player_div");
    const videoEl = container?.querySelector("video");
    const muteBtn = container?.querySelector(".jw-icon-volume");
    const settingsBtn = container?.querySelector(".jw-icon-settings");
    const jwCaptions = container?.querySelector(".jw-captions");

    if (!videoEl) return;

    if (isCastingRef.current) {
      videoEl.style.visibility = "hidden";
      videoEl.style.background = "black";
      if (muteBtn) {
        muteBtn.style.display = "none"; // invisible but keeps space
        // muteBtn.style.pointerEvents = "none"; // prevent clicks
      }
      if(settingsBtn){
        settingsBtn.style.display = "none"; // invisible but keeps space
        // settingsBtn.style.pointerEvents = "none"; // prevent clicks
      }
      if(jwCaptions){
        jwCaptions.style.display = "none"; // hide captions during casting
      }
      const rewindIcons = document.querySelectorAll(
        ".jw-display-icon-container .jw-icon-rewind"
      );
      window.innerWidth > 480 &&
        rewindIcons &&
        rewindIcons.forEach((icon) => {
          icon.style.display = "none";
        });
      let forwardIconButton = document.getElementById("frwdIcon");
      if (forwardIconButton && window.innerWidth >= 480) {
        // Desktop only
        forwardIconButton.style.display = "none";
        if (
          playerInstanceRef.current.getState() === "playing" ||
          playerInstanceRef.current.getState() === "paused"
        ) {
          forwardIconButton.style.display = "block";
        }
      }
    } else {
      videoEl.style.visibility = "visible";
      videoEl.style.background = "none";
      if (muteBtn) {
        muteBtn.style.display = "flex";
        // muteBtn.style.pointerEvents = "auto"; // allow clicks
      }
      if(settingsBtn){
        settingsBtn.style.display = "flex";
        // settingsBtn.style.pointerEvents = "auto"; // allow clicks
      }
      if(jwCaptions){
        jwCaptions.style.display = "flex"; // show captions
      }
    }
  }, [isCastingRef.current, playerInstanceRef]);

  // Start casting handler
  const startCasting = async () => {
    if (typeof window.cast === "undefined" || !window.cast?.framework) {
      console.warn("⚠️ Cast framework not available");
      return;
    }
    try {
      const context = cast.framework.CastContext.getInstance();

      await context.setOptions({
        receiverApplicationId: process.env.CROMECAST_APPID,
        autoJoinPolicy: chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED
      });

      await context.requestSession();

      const session = context.getCurrentSession();
      if (!session) {
        console.error("❌ No active cast session found");
        return;
      }

      const baseData = streamDataRef.current || {};
      const url = baseData?.streams?.[0]?.url || "";
      let mimeType = "video/mp4";
      if (url.endsWith(".m3u8")) mimeType = "application/x-mpegURL";
      if (url.endsWith(".mpd")) mimeType = "application/dash+xml";

      // filter widevine only
      const filteredStreams = Array.isArray(baseData.streams)
        ? baseData.streams.filter((s) => s.streamType === "widevine")
        : [];

      const customizedData = chromeCastCustomData();
      const customDataPayload = {
        ...baseData,
        ...customizedData,
        streams: filteredStreams,
        licenseUrl: filteredStreams?.[0]?.keys?.licenseKey || "",
        isCCEnabled: true
      };

      const mediaInfo = new chrome.cast.media.MediaInfo(url, mimeType);
      mediaInfo.metadata = new chrome.cast.media.GenericMediaMetadata();
      mediaInfo.customData = customDataPayload;
      mediaInfo.startTime = currentPosition;

      const request = new chrome.cast.media.LoadRequest(mediaInfo);
      request.currentTime = currentPosition;
      session
        .loadMedia(request)
        .then(() => {
          console.log("✅ Casting started");
          // setIsCasting(true);
          isCastingRef.current = true;

          if (playerInstanceRef.current) {
            playerInstanceRef.current.pause(true);
            playerInstanceRef.current.setMute(true);
            // if(playerInstanceRef.current.getState() === "paused"){
            //   playerInstanceRef.current.play(true);
            // }
            // console.log("⏸ Paused local JW");
          }

          setTimeout(() => {
            const media = session.getMediaSession();
            if (media) {
              media.addUpdateListener((isAlive) => {
                if (!isAlive) return;
                const jwTime = playerInstanceRef.current?.getPosition();
                const tvTime = media.getEstimatedTime();
                const drift = Math.abs(tvTime - jwTime);
                if (media.playerState === "PLAYING" && !isSeekingRef.current) {
                    isSeekingRef.current = true;
                    if(drift > 2 && jwTime > 0 && tvTime > 0){
                      playerInstanceRef.current.seek(tvTime);
                    }
                    playerInstanceRef.current.play(true);
                    setTimeout(() => {
                      isSeekingRef.current = false;
                    }, 1500);
                }
              });
            }
          }, 5000);
        })
        .catch((err) => {
          console.error("❌ Casting error", err);
        });
    } catch (err) {
      console.error("Cast init failed", err);
    }
  };

  if (!container) return null;

  return createPortal(
  <>
    <button
      onClick={() => startCasting()}
      className="custom-cast-btn"
      style={{
        cursor: "pointer",
        background: "#000",
        border: "none",
        padding: 0
      }}
    >
      {isCastingRef.current ? (
        <img 
          src="/chromecast/castcc/chromecast_selected_icon.svg"
          alt="Chromecast Icon"
        />
      ) : (
        <img 
          src="/chromecast/castcc/chromecast_default_icon.svg"
          alt="Chromecast Icon"
        />
      )}
    </button>

    {/* Tooltip */}
    <div className="jw-reset-text jw-tooltip jw-tooltip-chromecast" dir="auto">
      <div className="jw-text">
        Chromecast
      </div>
    </div>
  </>,
  container
);

};

export default ChromeCastButton;
