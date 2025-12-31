import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import styles from "@/components/page-not-found/page-not-found.module.scss";
import { getItem } from "@/services/local-storage.service";
import { useStore, actions } from "@/store/store";
import { getPagePath, jsonToQueryParams } from "@/services/utility.service";
import { appConfig } from "@/config/app.config";
import { PageNotFoundconstant, signinconstant } from "@/.i18n/locale";
import useGetApiMutate from "@/hooks/useGetApidata";
import Sections from "../sections/sections.component";
import Link from "next/link";
import { ImageConfig } from "@/config/ImageConfig";
import { sendEvent } from "@/services/analytics.service";

const PageNotFound = ({ detailsInfo }) => {
  const {
    state: { SystemConfig, navigateFrom, localLang },
    dispatch,
  } = useStore();
  const [displayDefaultRail, setDisplayDefaultRail] = useState(false);
  const [defaultRailData, setDefaultRailData] = useState([]);
  const {
    mutate: mutateGetData,
    data: apiResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetApiMutate();
  const isUtUser = getItem("isUtuser");
  const isloggedin = getItem("isloggedin");
  const router = useRouter();
  const pagePath = getPagePath(router?.asPath);
  const goToHomePage = () => {
    router.push("/");
  };

  useEffect(() => {
    if (
      !!detailsInfo.code &&
      detailsInfo.code !== "-2022" &&
      detailsInfo.code !== "-16" &&
      appConfig?.pageNotFoundPage?.show404Data
    ) {
      getPageData();
    }
  }, [detailsInfo]);

  const onBack = () => {
    if (isUtUser) {
      window.location.href = SystemConfig.configs.siteURL;
    } else {
      if (!!navigateFrom) {
        dispatch({ type: actions.navigateFrom, payload: null });
        router.push(navigateFrom);
      } else {
        router.push("/");
      }
    }
  };

  const getPageData = async () => {
    let params = {
      path: "404",
    };
    let url =
      process.env.initJson["api"] +
      "/service/api/v1/page/content?" +
      jsonToQueryParams(params);
    try {
      mutateGetData(url);
    } catch (e) {}
  };

  useEffect(() => {
    if (apiResponse?.data?.status) {
      setDefaultRailData(apiResponse?.data?.response?.data);
      let defaultSections = apiResponse?.data?.response?.data;
      let dd = defaultSections.filter(
        (item) =>
          !!item?.section?.sectionInfo?.params?.showIn404 &&
          !!(item?.section?.sectionInfo?.params?.showIn404 == "true")
      );
      apiResponse.data.response.data = dd;
      dispatch({ type: actions.PageData, payload: apiResponse?.data.response });
      setDisplayDefaultRail(true);
      sendEvent("404_event", {});
    }
  }, [apiResponse]);

  const containerClass = displayDefaultRail ? "displayRails" : "";

  return (
    <>
      {pagePath === "favorites" && (
        <span className={` ${styles.mobileBack}`} onClick={onBack}>
          <img
            alt="back"
            className={` ${styles.back}`}
            src={`${ImageConfig.pageNotFound.back}`}
          />
          {PageNotFoundconstant[localLang].Watchlist}
        </span>
      )}
      {detailsInfo.code === "-2022" && (
        <div className={`${styles.error_page}  ${containerClass}`}>
          <div className={`${styles.container_fluid} ${styles.no_favourites}`}>
            <img
              alt="watchlist"
              src={`${ImageConfig.pageNotFound.noFavourites}`}
            />
            <h2>
              {
                PageNotFoundconstant[localLang]
                  .No_Watchlist_added_yet
              }
            </h2>
            <span>
              {PageNotFoundconstant[localLang].Add_to_watchlist}</span>
            {isloggedin ? (
              <div className={`${styles.btn_wrap}`}>
                <button
                  onClick={goToHomePage}
                  className={`${styles.btn} ${styles.btn_primary} ${styles.btn_lg}`}
                >
                  {PageNotFoundconstant[localLang].Start_adding}
                </button>
              </div>
            ) : (
              <div className={`${styles.btn_wrap}`}>
                <button
                  onClick={() => router.push("/signin")}
                  className={`${styles.btn} ${styles.btn_primary} ${styles.btn_lg}`}
                >
                  {signinconstant[localLang]?.Sign_In}
                </button>
              </div>
            )}
            {/* <h3>{PageNotFoundconstant[localLang].Your_Watchlist_Content_will_be_listed_here}</h3> */}
          </div>
        </div>
      )}

      {detailsInfo.code === "-16" && (
        <div className={`${styles.error_page}  ${containerClass}`}>
          <div className={`${styles.container_fluid}`}>
            <p>{detailsInfo.message ? detailsInfo.message : "Outof Region"}</p>
          </div>
        </div>
      )}

      {detailsInfo.code === "-2040" && (
        <div className={`${styles.error_page}  ${containerClass}`}>
          <div className={`${styles.container_fluid}`}>
            <h2>{PageNotFoundconstant[localLang].Page_not_found}</h2>
            <div className={`${styles_error_image}`}>
              <img
                alt="watchlist"
                src={`${ImageConfig.pageNotFound.errorImage}`}
              />
            </div>
            <p>
              {
                PageNotFoundconstant[localLang]
                  .Content_not_available_in_your_Country
              }
            </p>
          </div>
        </div>
      )}

      {detailsInfo.code === "-113" && (
        <div className={`${styles.error_page}  ${containerClass}`}>
          <div className={`${styles.container_fluid}`}>
            <p>{detailsInfo.message}.</p>
            <div className={`${styles.btn_wrap}`}>
              <button
                onClick={goToHomePage}
                className={`${styles.btn} ${styles.btn_primary} ${styles.btn_lg}`}
              >
                {PageNotFoundconstant[localLang].Back_to_Home}
              </button>
            </div>
          </div>
        </div>
      )}

      {detailsInfo.code === "-1" && (
        <div className={`${styles.error_page}  ${containerClass}`}>
          <div className={`${styles.container_fluid} ${styles.coming_soon}`}>
            <h3> {PageNotFoundconstant[localLang].Coming_Soon}</h3>
            <h5>{PageNotFoundconstant[localLang].Stay_Tuned}</h5>
            <div className={`${styles.btn_wrap}`}>
              <button
                onClick={goToHomePage}
                className={`${styles.btn} ${styles.btn_primary} ${styles.btn_lg}`}
              >
                {PageNotFoundconstant[localLang].Back_to_Home}
              </button>
            </div>
          </div>
        </div>
      )}

      {detailsInfo.code !== "-16" &&
        detailsInfo.code !== "-1" &&
        detailsInfo.code !== "-113" &&
        detailsInfo.code !== "-2022" &&
        detailsInfo.code !== "-2023" &&
        detailsInfo.code !== "-2040" && (
          <div className={`${styles.error_page}  ${containerClass}`}>
            <div className={`${styles.container_fluid}`}>
              <h2>  {PageNotFoundconstant[localLang].PAGE_NOT_FOUND}</h2>
              <div className={`${styles.error_image}`}>
                <img
                  alt="watchlist"
                  src={`${ImageConfig.pageNotFound.errorImage}`}
                />
              </div>
              <h3>{detailsInfo.message}</h3>
              <br />
              <button
                onClick={goToHomePage}
                className={`${styles.btn} primary ${styles.btn_lg} ${styles.btn_primary} ${styles.is_load}`}
              >
                <span className={`${styles.main_title} primary`}>
                  {PageNotFoundconstant[localLang].Back_to_Home}
                </span>
              </button>
            </div>
          </div>
        )}

      {/* my purchase page fall back  */}
      {detailsInfo.code == "-2023" && (
        <div>
          <span className={` ${styles.mobileBack}`} onClick={onBack}>
            <img
              alt="back"
              className={` ${styles.back}`}
              src={`${ImageConfig.packages.back}`}
            />
            {PageNotFoundconstant[localLang].My_Purchases}
          </span>
          <div className={`${styles.error_page} ${styles.purchasePage}`}>
            <div
              className={`${styles.container_fluid} ${styles.no_favourites}`}
            >
              {isloggedin ? (
                <>
                  <h1 className={styles.noPurchases}>
                    {PageNotFoundconstant[localLang]?.OPPS_NO_PURCHASES_YET}
                  </h1>
                  <img
                    alt="no-purchases"
                    className={styles.noPurchseImage}
                    src={`${ImageConfig.pageNotFound.emptyCart}`}
                  />
                  <p className={styles.noPurchasesCap}>
                    {
                      PageNotFoundconstant[localLang]
                        ?.Looks_like_you_dont_have_any_Purchases_yet
                    }{" "}
                    {
                      PageNotFoundconstant[localLang]
                        ?.Your_Purchases_Content_will_be_listed_here
                    }
                  </p>
                  <button
                    className={`${styles.btn} ${styles.btn_primary} ${styles.btn_lg}`}
                    onClick={() => router.back()}
                  >
                    {PageNotFoundconstant[localLang]?.Back}
                  </button>
                </>
              ) : (
                <>
                  <h1 className={styles.noPurchases}>
                    {PageNotFoundconstant[localLang]?.Sign_In_Required}
                  </h1>
                  <img
                    alt="no-purchases"
                    className={styles.noPurchseImage}
                    src={`${ImageConfig.pageNotFound.emptyCart}`}
                  />
                  <p className={styles.noPurchasesCap}>
                    {
                      PageNotFoundconstant[localLang]
                        ?.Please_Login_To_View_Your_Purchases
                    }
                  </p>
                  <div className={styles.preLoginBtnDiv}>
                    <button
                      className={`${styles.btn} ${styles.btn_primary} ${styles.btn_lg}`}
                      onClick={() => router.push("/signin")}
                    >
                      {signinconstant[localLang]?.Sign_In}
                    </button>
                    <button
                      className={`${styles.btn} ${styles.btn_lg} ${styles.nobg}`}
                      onClick={() => router.back()}
                    >
                      {PageNotFoundconstant[localLang]?.Back}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {!!displayDefaultRail && (
        <>
          <div className={` ${styles.more_cont}`}>
            <h2>No Worries! Discover from the following categories</h2>
            <div className={` ${styles.more_cont_inner}`}>
              {defaultRailData.length > 0 &&
                defaultRailData.map((data, i) => (
                  <>
                    {data?.section?.sectionInfo?.params?.showIn404 !=
                      "true" && (
                      <ul key={i}>
                        <li>
                          <Link
                            href={"section/" + data?.section?.sectionInfo?.code}
                          >
                            {data?.section?.sectionInfo?.name}
                          </Link>
                        </li>
                      </ul>
                    )}
                  </>
                ))}
            </div>
          </div>
          <Sections></Sections>
        </>
      )}
    </>
  );
};

export default PageNotFound;
