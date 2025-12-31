import React, { useEffect, useState } from "react";
import styles from "@/components/footers/news9_footer/news9-footer.module.scss";
import Link from "next/link";
import { FooterOneconstant } from "@/.i18n/locale";
import { FooterDefaultConstant } from "@/.i18n/locale";
import { useStore } from "@/store/store";
import { useRouter } from "next/router";
import { ImageConfig } from "@/config/ImageConfig";
import useGetApiMutate from "@/hooks/useGetApidata";
import { jsonToQueryParams } from "@/services/utility.service";
import footerData from "@/config/footerData";
import { isMobile, isTablet } from "react-device-detect";
const News9Footer = React.memo((props) => {
  const router = useRouter();
  const [duplicatemenus, setDuplicateMenus] = useState([]);
  const [selectedMenu, setSelectedMenu] = useState("");
  const [footerMovieSectionsData, setFooterMovieSectionsData] = useState("");
  const {
    state: { SystemConfig, userDetails, localLang },
  } = useStore();

  const {
    mutate: mutateGetData,
    data: apiResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetApiMutate();

  useEffect(() => {
    let lang = props.contentLanguage === "TAM" ? "TAM" : "TEL";
    getFooterData(lang);
  }, [props.contentLanguage]);

  const getFooterData = (lang) => {
    let contentLang = lang === "TAM" ? "footer-tamil" : "footer-telugu";
    let params = { path: contentLang, count: 40 };
    let url =
      process.env.initJson["api"] +
      "/service/api/v1/page/content?" +
      jsonToQueryParams(params);
    try {
      mutateGetData(url);
    } catch (e) {}
  };

  useEffect(() => {
    if (!!SystemConfig) {
      getMenus(props);
    }
  }, [SystemConfig]);

  useEffect(() => {
    if (!!apiResponse?.data) {
      setFooterMovieSectionsData(apiResponse?.data?.response?.data);
    }
  }, [apiResponse]);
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
        <div className={` ${styles.footer_inner}`}>
          <div className={`${styles.footer_information}`}>
            {/* {
              footerData && footerData.length > 0 && footerData.map((each) => {
                if (each?.section?.sectionInfo?.name === "Genres") {
                  return <div className={`${styles.footer_container}`}>
                    <p className={`${styles.footer_container_title}`}>
                      {each?.section?.sectionInfo?.name}
                    </p>
                    {
                      each?.section?.sectionData?.data.slice(0, 10).map((each) => {
                        return <Link href={each?.target?.path} > {each?.hover?.elements[0]?.value} </Link>
                      })
                    }
                  </div>

                }
                else {
                  return <div className={`${styles.footer_container}`}>
                    <p className={`${styles.footer_container_title}`}>
                      {each.section?.sectionInfo?.name}
                    </p>

                    {
                      each?.section?.sectionData?.data.slice(0, 10).map((each) => {
                        return <Link href={each?.target?.path} > {each?.target?.pageAttributes?.contentName} </Link>
                      })
                    }
                  </div>
                }
              })
            } */}
            {isMobile ? (
              <>
                {footerMovieSectionsData &&
                  footerMovieSectionsData?.length > 0 &&
                  footerMovieSectionsData.map((each) => {
                    const { sectionInfo, sectionData } = each?.section;
                    const isGenres = sectionInfo?.name === "Genres";
                    return (
                      <div
                        className={styles.footer_container}
                        key={sectionInfo?.name}
                      >
                        <p className={styles.footer_container_title}>
                          {sectionInfo?.name}
                        </p>
                        {sectionData?.data.slice(0, 10).map((item) => (
                          <Link
                            key={item?.target?.path}
                            href={item?.target?.path}
                          >
                            {isGenres
                              ? item?.hover?.elements[0]?.value
                              : item?.display?.title}
                          </Link>
                        ))}
                      </div>
                    );
                  })}
                {/* <div className={`${styles.footer_container}`}>
            <p className={`${styles.footer_container_title}`}>
              {footerData&& footerData[0]?.section?.sectionInfo?.name}
            </p>
    
            {      
              footerData&& footerData[0]?.section?.sectionData?.data.slice(0,10).map((each)=>{
                return <Link  href={each?.target?.path} > {each?.target?.pageAttributes?.contentName} </Link>
              })
            } */}
                {/* <Link  href="" > Chunduru Police Station </Link>
            <Link  href="" > Tantra </Link>
            <Link  href="" > Sundaram Master </Link>
            <Link  href="" > Bhoothaddam Bhaskar Narayana </Link>
            <Link href=""> Ambajipeta Marriage Band </Link> */}
                {/* </div> */}
                {/* <div className={`${styles.footer_container}`}>
            <p className={`${styles.footer_container_title}`}>
            {footerData&& footerData[1]?.section?.sectionInfo?.name}
            </p>
            {      
              footerData&& footerData[1]?.section?.sectionData?.data.slice(0,10).map((each)=>{
                return <Link  href={each?.target?.path} > {each?.target?.pageAttributes?.contentName} </Link>
              })
            } */}
                {/* <Link  href="" >  My Dear Donga </Link>
            <Link  href="" > Mix Up  </Link>
            <Link  href="" >  Bhamakalapam 2  </Link>
            <Link  href="" >  Polimera 2  </Link>
            <Link href=""> Keedaa Cola </Link> */}
                {/* </div>
          <div className={`${styles.footer_container}`}>
            <p className={`${styles.footer_container_title}`}>
            {footerData&& footerData[2]?.section?.sectionInfo?.name}
            </p>
            {      
              footerData&& footerData[2]?.section?.sectionData?.data.slice(0,10).map((each)=>{
                return <Link  href="" > {each?.hover?.elements[0]?.value} </Link>
              })
            } */}
                {/* <Link  href="" >  Telugu Drama Movies  </Link>
            <Link  href="" >  Telugu Comedy Movies  </Link>
            <Link  href="" >  Telugu Action Movies </Link>
            <Link  href="" >  Telugu Romance Movies  </Link> */}
                {/* </div> */}

                <div className={`${styles.footer_container}`}>
                  <p className={`${styles.footer_container_title}`}>
                    Learn More
                  </p>
                  <Link href=""> View Plans </Link>
                  <Link href="/support/about-us">
                    {FooterOneconstant[localLang].About_Us}
                  </Link>
                  <Link href="/support/faq">
                    {FooterOneconstant[localLang].FAQ}
                  </Link>
                  <Link href="/support/terms">
                    {FooterOneconstant[localLang].Terms_Conditions}
                  </Link>
                  <Link
                    href="https://www.tv9.com/complaint-redressal-news9plus.html"
                    target="_blank"
                  >
                    Grievance Redressal
                  </Link>
                  {/* <Link href=""> Blog </Link> */}
                </div>
              </>
            ) : (
              <div className={styles.footer_section}>
                {footerMovieSectionsData &&
                  footerMovieSectionsData?.length > 0 &&
                  footerMovieSectionsData.map((each) => {
                    const { sectionInfo, sectionData } = each?.section;
                    const isGenres = sectionInfo?.name === "Genres";
                    return (
                      <div
                        className={styles.footer_container}
                        key={sectionInfo?.name}
                      >
                        <p className={styles.footer_container_title}>
                          {sectionInfo?.name}
                        </p>
                        {sectionData?.data.slice(0, 10).map((item) => {
                          let newPath = item?.target?.path;
                          if (newPath[0] != "/") {
                            newPath = `/${newPath}`;
                          }
                          return (
                            <Link key={item?.target?.path} href={newPath}>
                              {isGenres
                                ? item?.hover?.elements[0]?.value
                                : item?.display?.title}
                            </Link>
                          );
                        })}
                      </div>
                    );
                  })}
                {/* <div className={`${styles.footer_container}`}>
            <p className={`${styles.footer_container_title}`}>
              {footerData&& footerData[0]?.section?.sectionInfo?.name}
            </p>
    
            {      
              footerData&& footerData[0]?.section?.sectionData?.data.slice(0,10).map((each)=>{
                return <Link  href={each?.target?.path} > {each?.target?.pageAttributes?.contentName} </Link>
              })
            } */}
                {/* <Link  href="" > Chunduru Police Station </Link>
            <Link  href="" > Tantra </Link>
            <Link  href="" > Sundaram Master </Link>
            <Link  href="" > Bhoothaddam Bhaskar Narayana </Link>
            <Link href=""> Ambajipeta Marriage Band </Link> */}
                {/* </div> */}
                {/* <div className={`${styles.footer_container}`}>
            <p className={`${styles.footer_container_title}`}>
            {footerData&& footerData[1]?.section?.sectionInfo?.name}
            </p>
            {      
              footerData&& footerData[1]?.section?.sectionData?.data.slice(0,10).map((each)=>{
                return <Link  href={each?.target?.path} > {each?.target?.pageAttributes?.contentName} </Link>
              })
            } */}
                {/* <Link  href="" >  My Dear Donga </Link>
            <Link  href="" > Mix Up  </Link>
            <Link  href="" >  Bhamakalapam 2  </Link>
            <Link  href="" >  Polimera 2  </Link>
            <Link href=""> Keedaa Cola </Link> */}
                {/* </div>
          <div className={`${styles.footer_container}`}>
            <p className={`${styles.footer_container_title}`}>
            {footerData&& footerData[2]?.section?.sectionInfo?.name}
            </p>
            {      
              footerData&& footerData[2]?.section?.sectionData?.data.slice(0,10).map((each)=>{
                return <Link  href="" > {each?.hover?.elements[0]?.value} </Link>
              })
            } */}
                {/* <Link  href="" >  Telugu Drama Movies  </Link>
            <Link  href="" >  Telugu Comedy Movies  </Link>
            <Link  href="" >  Telugu Action Movies </Link>
            <Link  href="" >  Telugu Romance Movies  </Link> */}
                {/* </div> */}

                <div className={`${styles.footer_container}`}>
                  <p className={`${styles.footer_container_title}`}>
                    Learn More
                  </p>
                  <Link href="/buy/packages-list"> View Plans </Link>
                  <Link href="/support/about-us">
                    {FooterOneconstant[localLang].About_Us}
                  </Link>
                  <Link href="/support/faq">
                    {FooterOneconstant[localLang].FAQ}
                  </Link>
                  <Link href="/support/terms">
                    {FooterOneconstant[localLang].Terms_Conditions}
                  </Link>
                  <Link
                    href="https://www.tv9.com/complaint-redressal-news9plus.html"
                    target="_blank"
                  >
                    {" "}
                    Grievance Redressal{" "}
                  </Link>
                  {/* <Link href=""> Blog </Link> */}
                  {/* <Link href="/redeem"> Redeem Voucher</Link> */}
                </div>
              </div>
            )}
            <div className={`${styles.footer_contact}`}>
              <Link
                href={router.asPath === "/" ? "" : "/"}
                onClick={(e) => {
                  if (router.asPath === "/") {
                    e.preventDefault();
                  }
                }}
                aria-label="app logo"
              >
                <img className="app-logo" src={ImageConfig?.logo} alt="logo" />
              </Link>

              <div>
                <div className={`${styles.footer_contact_title}`}>
                  <span>
                    {`${FooterDefaultConstant?.[localLang]?.[footerData?.socialLinks?.title]} :`}
                  </span>
                </div>
                {footerData?.socialLinks?.list?.length > 0 && (
                  <div className={`${styles.social_media_network}`}>
                    <ul>
                      {footerData.socialLinks.list?.map((socialItem, index) => (
                        <li key={index}>
                          <Link
                            href={socialItem.targetPath}
                            target={socialItem.targetType}
                            aria-label={socialItem.altText}
                          >
                            <img
                              src={socialItem.image}
                              alt={socialItem.altText}
                            />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              <div className={` ${styles.footer_contact_title}`}>
                <span>MOBILE APPS</span>
              </div>
              <div className={`${styles.social_network}`}>
                {footerData?.devicesLinks?.length > 0 &&
                  footerData?.devicesLinks
                    ?.filter(
                      (section) => section.title === "Download aha mobile app"
                    )
                    ?.map((section, index) => (
                      <div className={styles.sub_apps} key={index}>
                        <ul>
                          {section.list?.map((device, index) => (
                            <li key={index}>
                              {device.targetPath ? (
                                <Link
                                  target={device.targetType}
                                  href={device.targetPath}
                                  // {device.targetPath}
                                  aria-label={device.altText}
                                >
                                  <img
                                    src={device.image}
                                    alt={device.altText}
                                  />
                                </Link>
                              ) : (
                                <a aria-label={device.altText}>
                                  <img
                                    src={device.image}
                                    alt={device.altText}
                                    style={{ cursor: "pointer" }}
                                  />
                                </a>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
              </div>
              <div className={` ${styles.footer_contact_title}`}>
                <span>Contact us:</span>{" "}
                <Link href="mailto:support@chaupal.com" aria-label="mail">
                  support@chaupal.com
                </Link>
              </div>
            </div>
            {/* <div className={styles.footer_section}>
              {footerMovieSectionsData &&
                footerMovieSectionsData?.length > 0 &&
                footerMovieSectionsData.map((each) => {
                  const { sectionInfo, sectionData } = each?.section;
                  const isGenres = sectionInfo?.name === "Genres";
                  return (
                    <div
                      className={styles.footer_container}
                      key={sectionInfo?.name}
                    >
                      <p className={styles.footer_container_title}>
                        {sectionInfo?.name}
                      </p>
                      {sectionData?.data.slice(0, 10).map((item) => (
                        <Link
                          key={item?.target?.path}
                          href={item?.target?.path}
                        >
                          {isGenres
                            ? item?.hover?.elements[0]?.value
                            : item?.display?.title}
                        </Link>
                      ))}
                    </div>
                  );
                })} */}
            {/* <div className={`${styles.footer_container}`}>
              <p className={`${styles.footer_container_title}`}>
                {footerData&& footerData[0]?.section?.sectionInfo?.name}
              </p>
      
              {      
                footerData&& footerData[0]?.section?.sectionData?.data.slice(0,10).map((each)=>{
                  return <Link  href={each?.target?.path} > {each?.target?.pageAttributes?.contentName} </Link>
                })
              } */}
            {/* <Link  href="" > Chunduru Police Station </Link>
              <Link  href="" > Tantra </Link>
              <Link  href="" > Sundaram Master </Link>
              <Link  href="" > Bhoothaddam Bhaskar Narayana </Link>
              <Link href=""> Ambajipeta Marriage Band </Link> */}
            {/* </div> */}
            {/* <div className={`${styles.footer_container}`}>
              <p className={`${styles.footer_container_title}`}>
              {footerData&& footerData[1]?.section?.sectionInfo?.name}
              </p>
              {      
                footerData&& footerData[1]?.section?.sectionData?.data.slice(0,10).map((each)=>{
                  return <Link  href={each?.target?.path} > {each?.target?.pageAttributes?.contentName} </Link>
                })
              } */}
            {/* <Link  href="" >  My Dear Donga </Link>
              <Link  href="" > Mix Up  </Link>
              <Link  href="" >  Bhamakalapam 2  </Link>
              <Link  href="" >  Polimera 2  </Link>
              <Link href=""> Keedaa Cola </Link> */}
            {/* </div>
            <div className={`${styles.footer_container}`}>
              <p className={`${styles.footer_container_title}`}>
              {footerData&& footerData[2]?.section?.sectionInfo?.name}
              </p>
              {      
                footerData&& footerData[2]?.section?.sectionData?.data.slice(0,10).map((each)=>{
                  return <Link  href="" > {each?.hover?.elements[0]?.value} </Link>
                })
              } */}
            {/* <Link  href="" >  Telugu Drama Movies  </Link>
              <Link  href="" >  Telugu Comedy Movies  </Link>
              <Link  href="" >  Telugu Action Movies </Link>
              <Link  href="" >  Telugu Romance Movies  </Link> */}
            {/* </div> */}

            {/* <div className={`${styles.footer_container}`}>
                <p className={`${styles.footer_container_title}`}>Learn More</p>
                <Link href=""> View Plans </Link>
                <Link href="/support/about-us">
                  {FooterOneconstant[localLang].About_Us}
                </Link>
                <Link href="/support/faq">
                  {FooterOneconstant[localLang].FAQ}
                </Link>
                <Link href="/support/terms">
                  {FooterOneconstant[localLang].Terms_Conditions}
                </Link>
                <Link href=""> Grievance Redressal </Link>
                <Link href=""> Blog </Link>
              </div>
            </div> */}
          </div>
          <div className={`${styles.footer_bottom}`}>
            <span className={`${styles.copy_right}`}>
              &copy; Copyright 2025. All rights reserved.
            </span>
            <div className={`${styles.object} ${styles.tv}`}>
              {footerData?.devicesLinks?.length > 0 &&
                footerData?.devicesLinks
                  ?.filter((section) => section.title === "TV_app")
                  ?.map((section, index) => (
                    <div className={styles.sub_apps} key={index}>
                      <ul>
                        <li className={`${styles.available_text}`}>
                        TV APPS | {" "}
                        </li>
                        {section.list?.map((device, index) => (
                          <li key={index}>
                            {device.targetPath ? (
                              <Link
                                target={device.targetType}
                                href={device.targetPath}
                                // {device.targetPath}
                                aria-label={device.altText}
                              >
                                <img src={device.image} alt={device.altText} />
                              </Link>
                            ) : (
                              <a aria-label={device.altText}>
                                <img
                                  src={device.image}
                                  alt={device.altText}
                                  style={{ cursor: "pointer" }}
                                />
                              </a>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default News9Footer;
