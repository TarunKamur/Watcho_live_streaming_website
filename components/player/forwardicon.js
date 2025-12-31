import React, { useRef } from "react";
import ReactDOM from "react-dom";
import styles from "@/components/player/player.module.scss";
import { ImageConfig } from "@/config/ImageConfig";

const ForwardIcon = ({ forwardClick, forwardIcon, isPreviewPlaying }) => {
  const forwardIconRef = useRef(null);

  // Find the target container dynamically
  const container = document.querySelector(".jw-button-container");

  if (!forwardIcon || !container) {
    return null; // Don't render if forwardIcon is false or container is not found
  }

  return ReactDOM.createPortal(
    <div
      id="frwdIcon"
      ref={forwardIconRef}
      className={`${styles.forwardIcon}`}
      onClick={forwardClick}
    >
      <span
        className={
          isPreviewPlaying ? styles.frd_icon_hide : styles.frd_icon
        }
      >
        <img src={`${ImageConfig.jwPlayer.forwardIcon}`} alt="Forward Icon" />
        <span className={`${styles.tooltip} tooltip`}>
          Forward 10 Seconds
        </span>
      </span>
    </div>,
    container // Render ForwardIcon inside JWPlayer's button container
  );
};

export default ForwardIcon;
