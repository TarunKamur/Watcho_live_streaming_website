import styles from "@/components/mobileDownloadApp/mbDwnldHeader.module.scss";
import { getItem, setItem, setCookie } from "@/services/local-storage.service";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MobileHeder } from "@/.i18n/locale";
import { useStore } from "@/store/store";
import { ImageConfig } from "@/config/ImageConfig";
import { getUserPlatform } from "@/services/utility.service";

const MobileDownloadHeader = ({ pagePath }) => {
  const [isOpen, setIsOpen] = useState("");
  const {
    state: { localLang },
  } = useStore();

  useEffect(() => {
    const hasmobileAppDownloadPopup = getItem("app-dwnld-hdr");
    const expirationDate = new Date(hasmobileAppDownloadPopup?.expires);
    const currentDate = new Date();

    if (!!hasmobileAppDownloadPopup && expirationDate > currentDate) {
      setIsOpen(false);
    } else {
      setIsOpen(true);
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const mobileAppDownloadPopup = () => {
    const d = new Date();
    d.setTime(d.getTime() + 3 * 24 * 60 * 60 * 1000);
    // var expires = "expires=" + d.toUTCString();
    setItem("app-dwnld-hdr", { checkStatus: true, expires: d.toUTCString() });
    setCookie("app-dwnld-hdr", { checkStatus: true, expires: d.toUTCString() });

    setIsOpen(false);
  };
  if (pagePath?.path?.includes("buy/order-summary/")) return null;
  if (
    [
      "buy/packages-list",
      "settings",
      "myaccount",
      "search",
      "favorites",
      "shorts",
      "settings/edit-profile",
    ].includes(pagePath?.path)
  )
    return null;

  const installAppRedirection = (e) => {
    e.preventDefault();
    const platform = getUserPlatform();
    let navigateTo =
      "https://play.google.com/store/apps/details?id=tv.chaupal.android";
    if (platform && platform === "ios") {
      navigateTo =
        "https://apps.apple.com/us/app/chaupal-movies-web-series/id1580581377";
    }
    window.open(navigateTo, "_blank");
  };

  return (
    <div className={`${styles.app_header}`}>
      <div className={`${styles.app_inner}`}>
        <div className={`${styles.app_left}`}>
          <h3>
            {/* {MobileHeder[localLang]?.Download} {process.env.title} */}
            {MobileHeder[localLang]?.Get_the_app}
          </h3>
          {/* <p>{MobileHeder[localLang]?.Download_our_Mobile_App_on_your_phone}</p> */}
          <div className={`${styles.store_icon}`}>
            {/* <Link href="" aria-label="app store download">
              <img src={`${ImageConfig.footer.iosDevice}`} />
            </Link>
            <Link href="" aria-label="playstore download">
              <img src={`${ImageConfig.footer.androidDevice}`} />
            </Link> */}
            <Link
              href="/apps.html"
              target="_blank"
              onClick={(e) => installAppRedirection(e)}
            >
              <button className={`${styles.btn} primary`} type="button">
                {/* {MobileHeder[localLang]?.Download_our_Mobile_App} */}
                {MobileHeder[localLang]?.install_app}
              </button>
            </Link>
            <span
              className={`${styles.close_icon}`}
              onClick={mobileAppDownloadPopup}
            >
              <img src={ImageConfig.mbDwnldHeader.closeIcon} />
            </span>
          </div>
        </div>
        {/* <img
          className={`${styles.mobile}`}
          src="https://d3pzsvccentnu6.cloudfront.net/images/logo.png"
          alt="mobile app"
        /> */}
      </div>
    </div>
  );
};

export default MobileDownloadHeader;
