import React, { useEffect, useState } from "react";
import styles from "@/components/footers/chaupal_footer/chaupal-footer.module.scss";
import Link from "next/link";
import { FooterOneconstant } from "@/.i18n/locale";
import { useStore } from "@/store/store";
import { useRouter } from "next/router";
import { appConfig } from "@/config/app.config";
import { ImageConfig } from "@/config/ImageConfig";

const ChaupalFooter = (props) => {
  const [duplicatemenus, setDuplicateMenus] = useState([]);
  const [selectedMenu, setSelectedMenu] = useState("");
  const router = useRouter();
  const {
    state: { SystemConfig, userDetails, localLang },
  } = useStore();
  useEffect(() => {
    if (!!SystemConfig) {
      getMenus(props);
    }
  }, [SystemConfig]);
  const getMenus = (props) => {
    let dMenus = SystemConfig.menus;
    if (dMenus.length > 0) {
      dMenus[0].targetPath = "/";
      if (!!dMenus[0].subMenus && dMenus[0].subMenus.length > 0) {
        dMenus[0].subMenus[0].targetPath = "/";
      }
      setDuplicateMenus(dMenus);
    }
    let selected = selectedMenus(props.path);
    setSelectedMenu(selected);
  };

  const selectedMenus = (url) => {
    let Urlsplit = url.split("?")[0].split("/");
    return Urlsplit;
  };
  return (
    <div className={`${styles.app_footer}`} id="appFooter">
      <div className={`${styles.footer}`}>
        <div className={`${styles.container}`}>
          <div className={` ${styles.footer_inner}`}>
            <div className={`${styles.footer_top}`}>
              <div className={`${styles.footer_logo}`}>
                <img src={appConfig?.appLogo} alt="logo" />
              </div>
              <p>{FooterOneconstant[localLang].Description}</p>
            </div>
            <div className={`${styles.footer_middle}`}>
              <div className={`${styles.sub}`}>
                {/* <div className={`${styles.object} ${styles.list}`}>
                  <span className={`${styles.text} `}>
                    {FooterOneconstant[localLang].Menu}
                  </span>
                  <ul>
                    {duplicatemenus.map((obj) => {
                      return (
                        <li key={obj.code}>
                          <Link
                            target={
                              obj.params.targetPath == "internalbrowser"
                                ? "_blank"
                                : "_self"
                            }
                            href={
                              obj.subMenus.length > 0
                                ? ""
                                : obj.code == "home"
                                  ? router.asPath == obj.targetPath
                                    ? ""
                                    : obj.targetPath
                                  : router.asPath === "/" + obj.targetPath
                                    ? ""
                                    : `/${obj.targetPath}`
                            }
                            prefetch={false}
                            className={`${
                              obj.targetPath == selectedMenu ||
                              (obj.targetPath == "/" && selectedMenu == "")
                                ? styles.active
                                : ""
                            }`}
                            onClick={(e) => {
                              if (
                                router.asPath === obj.targetPath ||
                                router.asPath === "/" + obj.targetPath ||
                                obj.subMenus.length > 0
                              ) {
                                e.preventDefault();
                              }
                            }}
                          >
                            {obj.displayText}
                          </Link>
                          <div className={`${styles.tag_class}`}>
                            {!!userDetails &&
                              !!obj.params.login_and_pack_marker &&
                              !!obj.params.login_and_no_pack_marker && (
                                <span
                                  className={`${styles.tag} ${!!userDetails.packages && userDetails.packages.length > 0 ? `${styles.bp}` : ""}`}
                                >
                                  {!!userDetails.packages &&
                                  userDetails.packages.length > 0
                                    ? obj.params.login_and_pack_marker
                                    : obj.params.login_and_no_pack_marker}
                                </span>
                              )}
                            {!userDetails && !!obj.params.non_login_marker && (
                              <span className={`${styles.tag}`}>
                                {obj.params.non_login_marker}
                              </span>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div> */}
                <div className={`${styles.object} ${styles.tv}`}>
                  <span className={`${styles.text}`}>
                    {FooterOneconstant[localLang].TV_app}
                  </span>
                  <ul>
                    <li>
                      <Link
                        href="https://play.google.com/store/apps/details?id=video.laminar.tv.chaupal.android"
                        target="_blank"
                        prefetch={false}
                        aria-label="android tv"
                      >
                        <img
                          src={`${ImageConfig.footer.androidTv}`}
                          alt="androidTv"
                        />
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="https://apps.apple.com/us/app/chaupal-movies-web-series/id1580581377"
                        target="_blank"
                        prefetch={false}
                        aria-label="apple tv"
                      >
                        <img
                          src={`${ImageConfig.footer.appleTv}`}
                          alt="appleTv"
                        />
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="https://www.amazon.com/gp/product/B09C2CP51N"
                        target="_blank"
                        prefetch={false}
                        aria-label="fire tv"
                      >
                        <img
                          src={`${ImageConfig.footer.fireTv}`}
                          alt="fireTv"
                        />
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="https://in.lgappstv.com/main/tvapp/detail?appId=1101478"
                        target="_blank"
                        prefetch={false}
                        aria-label="lg tv"
                      >
                        <img src={`${ImageConfig.footer.lgtv}`} alt="lgTv" />
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="https://www.samsung.com/us/tvs/smart-tv/samsung-tv-plus-and-smart-hub/"
                        target="_blank"
                        prefetch={false}
                        aria-label="samsung tv"
                      >
                        <img
                          src={`${ImageConfig.footer.samsungtv}`}
                          alt="samsungTv"
                        />
                      </Link>
                    </li>
                    {/* <li>
                      <Link href="/" prefetch={false} aria-label="roku tv">
                        <img src={`${ImageConfig.footer.rokuTv}`} alt="" />
                      </Link>
                    </li> */}
                  </ul>
                </div>
              </div>
              <div className={`${styles.sub}`}>
                <div className={`${styles.object}  ${styles.mobile}`}>
                  <span className={`${styles.text}`}>
                    {FooterOneconstant[localLang].Mobile_app}
                  </span>
                  <ul>
                    <li>
                      <Link
                        href="https://apps.apple.com/us/app/chaupal-movies-web-series/id1580581377"
                        target="_blank"
                        prefetch={false}
                        aria-label="ios device"
                      >
                        <img
                          src={`${ImageConfig.footer.androidDevice}`}
                          alt="playstore"
                        />
                      </Link>
                    </li>
                    <li>
                      <Link
                        // href="https://apps.apple.com/app/id=6596777382"
                        href="https://play.google.com/store/apps/details?id=tv.chaupal.android"
                        target="_blank"
                        prefetch={false}
                        aria-label="android device"
                      >
                        <img
                          src={`${ImageConfig.footer.iosDevice}`}
                          alt="applestore"
                        />
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
              <div className={`${styles.sub} ${styles.sub_social}`}>
                <div
                  className={`${styles.object}  ${styles.mobile} ${styles.social}`}
                >
                  <span className={`${styles.text}`}>
                    {FooterOneconstant[localLang].Connect_with_us}
                  </span>
                  <ul>
                    <li>
                      <Link
                        href="https://x.com/ChaupalApp"
                        target="_blank"
                        aria-label="twitter"
                        prefetch={false}
                      >
                        <img
                          src={`${ImageConfig.socialIcons.twitter}`}
                          alt=""
                        />
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="https://www.linkedin.com/company/chaupal-ott"
                        target="_blank"
                        aria-label="linkedin"
                        prefetch={false}
                      >
                        <img
                          src={`${ImageConfig.socialIcons.linkedin}`}
                          alt=""
                        />
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="https://www.facebook.com/ChaupalOTT/"
                        target="_blank"
                        aria-label="facebook"
                        prefetch={false}
                      >
                        <img
                          src={`${ImageConfig.socialIcons.facebook}`}
                          alt=""
                        />
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="https://www.instagram.com/chaupal_app/"
                        target="_blank"
                        aria-label="instagram"
                        prefetch={false}
                      >
                        <img
                          src={`${ImageConfig.socialIcons.instagram}`}
                          alt=""
                        />
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <div className={`${styles.footer_bottom}`}>
              <ul className={styles.footer_bottom_data}>
                <li>
                  <Link
                    href="https://about.chaupal.tv/privacy.html"
                    target="_blank"
                    prefetch={false}
                  >
                    {FooterOneconstant[localLang].Privacy_policy}
                  </Link>
                </li>
                <li>
                  <Link
                    href="https://about.chaupal.tv/terms.html"
                    target="_blank"
                    prefetch={false}
                  >
                    {FooterOneconstant[localLang].Terms_Conditions}
                  </Link>
                </li>
                <li>
                  <Link
                    href="https://about.chaupal.tv/cookie/"
                    target="_blank"
                    prefetch={false}
                  >
                    {FooterOneconstant[localLang].Cookies}
                  </Link>
                </li>
                {/* <li>
                  <Link href="/support/about-us" prefetch={false}>
                    {FooterOneconstant[localLang].About_Us}
                  </Link>
                </li> */}
                {/* <li>
                  <Link href="/support/cookie-policy" prefetch={false}>
                    {FooterOneconstant[localLang].FAQ}
                  </Link>
                </li> */}
                <li>
                  <Link
                    href="https://help.chaupal.tv/portal/en/kb"
                    target="_blank"
                    prefetch={false}
                  >
                    {FooterOneconstant[localLang].Help_Center}
                  </Link>
                </li>
                <li>
                  <Link
                    href="https://about.chaupal.tv/grievance/"
                    target="_blank"
                    prefetch={false}
                  >
                    {FooterOneconstant[localLang].Grievance}
                  </Link>
                </li>
                <li>
                  <a prefetch={false}>
                    {FooterOneconstant[localLang]._2025_Chaupal}
                  </a>
                </li>
              </ul>
              <div className={`${styles.object}  ${styles.social}`}>
                <span className={`${styles.text}`}>
                  {FooterOneconstant[localLang].Connect_with_us}
                </span>
                <ul>
                  <li>
                    <Link
                      href="https://x.com/ChaupalApp"
                      target="_blank"
                      aria-label="twitter"
                      prefetch={false}
                    >
                      <img src={`${ImageConfig.socialIcons.twitter}`} alt="" />
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="https://www.linkedin.com/company/chaupal-ott"
                      target="_blank"
                      aria-label="linkedin"
                      prefetch={false}
                    >
                      <img src={`${ImageConfig.socialIcons.linkedin}`} alt="" />
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="https://www.instagram.com/chaupal_app/"
                      target="_blank"
                      aria-label="instagram"
                      prefetch={false}
                    >
                      <img
                        src={`${ImageConfig.socialIcons.instagram}`}
                        alt=""
                      />
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="https://www.facebook.com/ChaupalOTT/"
                      target="_blank"
                      aria-label="facebook"
                      prefetch={false}
                    >
                      <img src={`${ImageConfig.socialIcons.facebook}`} alt="" />
                    </Link>
                  </li>
                </ul>
              </div>
              {/* <span className={`${styles.copy_right}`}>
                © 2024 Chaupal
              </span> */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChaupalFooter;
