import { useEffect, useState } from "react";
import { actions, useStore } from "@/store/store";
import { useRouter } from "next/router";
import {
  getPagePath,
  getQueryParams,
  jsonToQueryParams,
} from "@/services/utility.service";
import { unAuthorisedHandler } from "@/services/data-manager.service";
import useGetApiMutate from "@/hooks/useGetApidata";

// import Banners from "@/components/bannersV2/SlickBanners.component";
import Banners from "@/components/bannersV2/CenterBanner.component";
import Sections from "@/components/sections/sections.component";
import Grid from "@/components/grid/grid.component";
import Player from "@/components/player/player.component";
import TvshowDetails from "@/components/tvshowDetails/tvshowDetails.component";
import Tvshowtabs from "@/components/tvshowtabs/tvshowtabs.component";
import styles from "./dynamic.module.scss";
import Skeleton from "../skeleton/skeleton.component";
import { deleteItem, getItem, getItemEnc, setItem } from "@/services/local-storage.service";
import NetworkDetails from "../network-details/networkDetails.component";
import PageNotFound from "../page-not-found/page-not-found.component";
import Promotional_popup from "@/components/promotional-popup/promotional-popup.component";
import { appConfig } from "@/config/app.config";
import { DHeaderconstant } from "@/.i18n/locale";
import { sendEvent, setUserSession } from "@/services/analytics.service";

import { BannerImageConstant } from "@/.i18n/locale";
import dynamic from "next/dynamic";
import Artist from "../artist/artist.component";
const PopupModal = dynamic(
  () => import("@/components/popups/generic/popup-modal")
);

const Dynamic = (props) => {
  const {
    state: { SystemFeature, SystemConfig, PageRefresh, userDetails, localLang },
    dispatch,
  } = useStore();
  const [pagePath, setPagePath] = useState({});
  const [apiData, setApiData] = useState({});
  const [gridData, setGridData] = useState({});
  const [errorData, setErrorData] = useState(null);
  const [sectionData, setSectionData] = useState({});
  const [bannersList, setBannersList] = useState({});
  const [isloggedin, setIsLoggedIn] = useState(false);
  const [popupData, setPopUpData] = useState({});
  const [favBannersList, setFavBannersList] = useState({});

  const [favouriteDetailsObject, setFavouriteDetailsObject] = useState({});
  const {
    mutate: mutateGetData,
    data: apiResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetApiMutate();
  const {
    mutate: mutateGetFavData,
    data: apiFavResponse,
    isLoading: isFavLoading,
  } = useGetApiMutate();
  const { mutate: addFavourites, data: favouriteData } = useGetApiMutate();

  const [showPromoPopup, setShowPromoPopup] = useState(false);
  const router = useRouter();
  let currentPagePath = router.asPath.replace("/", "");
  useEffect(() => {
    let pPath = router.asPath;
    setPagePath({
      path: getPagePath(pPath),
      query: getQueryParams(pPath),
    });
    getPageData(getPagePath(pPath));
    openSocialPopup();
    // ((!!SystemFeature && !!SystemFeature.userprofiles && (SystemFeature.userprofiles.fields.is_userprofiles_supported == 'true')) && !!userDetails) && validateProfileExpiry()
    if(getItemEnc("lastPaymentResponse")){
      deleteItem("lastPaymentResponse");
    }
  }, [router.asPath, SystemConfig, SystemFeature]);

  useEffect(() => {
    if (PageRefresh == true) {
      getPageData(getPagePath(router.asPath));
      dispatch({ type: actions.PageRefresh, payload: false });
    }
  }, [PageRefresh]);

  useEffect(() => {
    if (!!apiResponse?.data) {
      dispatch({ type: actions.packageUtil, payload: null });
      if (!!apiResponse?.data?.status) {
        if (
          apiResponse?.data?.response?.errorResponse?.code === 404 ||
          apiResponse?.data?.response?.errorResponse?.code === -4 ||
          apiResponse?.data?.response?.errorResponse?.code === -113
        ) {
          setApiData({});
          dispatch({ type: actions.PageData, payload: {} });
          if (apiResponse?.data?.response?.errorResponse) {
            if (currentPagePath == SystemConfig.configs.favouritesTargetPath) {
              setErrorData({ message: "", code: "-2022" });
            } else if (apiResponse?.data?.response?.data.length === 0) {
              setErrorData({ message: "", code: "-1" });
            } else if (
              currentPagePath == SystemConfig?.configs?.myPurchasesTargetPathWeb
            ) {
              setErrorData({ message: "", code: "-2023" });
            } else {
              setErrorData({
                message: apiResponse?.data?.response?.errorResponse.message,
                code: "" + apiResponse?.data?.response?.errorResponse.code,
              });
            }
          }
        } else {
          setApiData({ ...apiResponse?.data?.response });
          dispatch({
            type: actions.PageData,
            payload: apiResponse?.data?.response,
          });
          if (apiResponse?.data?.response?.info?.pageType == "list") {
            let sData = apiResponse?.data?.response?.data.filter((ele) => {
              return (
                ele.paneType === "section" &&
                ele.section.sectionData.data.length
              );
            });
            setGridData(sData[0]);
          }
          if (apiResponse?.data?.response?.tabsInfo?.showTabs == true) {
            let Section = apiResponse?.data?.response?.data.filter((ele) => {
              return ele.paneType === "section" && ele.contentCode;
            });
            setSectionData(Section[0]);
          }
          if (apiResponse?.data?.response?.data.length === 0) {
            setErrorData({ message: "", code: "-1" });
          }
        }
      } else {
        setApiData({});
        dispatch({ type: actions.PageData, payload: {} });
        if (
          apiResponse?.data?.error &&
          apiResponse?.data?.error?.code === 401
        ) {
          unAuthorisedHandler();
        } else {
          setErrorData({
            message: apiResponse?.data?.error?.message,
            code: "" + apiResponse?.data?.error?.code,
          });
        }
      }
    }
  }, [apiResponse]);

  useEffect(() => {
    if (apiFavResponse?.data) {
      dispatch({ type: actions.packageUtil, payload: null });
      if (apiFavResponse?.data?.status) {
        if (
          apiFavResponse?.data?.response?.errorResponse?.code === 404 ||
          apiFavResponse?.data?.response?.errorResponse?.code === -4 ||
          apiFavResponse?.data?.response?.[0]?.data.length == 0
        ) {
          setApiData({});
          dispatch({ type: actions.PageData, payload: {} });
          setErrorData({ message: "", code: "-2022" });
        } else {
          const apiFavData = {
            data: [
              {
                paneType: "section",
                section: {
                  sectionData: apiFavResponse?.data?.response[0],
                  sectionInfo: {
                    name: DHeaderconstant[localLang]?.My_Watchlist,
                  },
                },
              },
            ],
            info: { pageType: "list" },
          };
          setApiData(apiFavData);
          dispatch({ type: actions.PageData, payload: apiFavData });
          if (apiFavData?.info?.pageType == "list") {
            setGridData(apiFavData?.data[0]);
          }
        }
      } else {
        setApiData({});
        dispatch({ type: actions.PageData, payload: {} });
        if (
          apiFavResponse?.data?.error &&
          apiFavResponse?.data?.error?.code === 401
        ) {
          unAuthorisedHandler();
        } else {
          setErrorData({
            message: apiFavResponse?.data?.error?.message,
            code: "" + apiFavResponse?.data?.error?.code,
          });
        }
      }
    }
  }, [apiFavResponse]);

  useEffect(() => {
    if (isError == true) {
      setApiData({});
      dispatch({ type: actions.PageData, payload: {} });
      setErrorData({
        message: "Something went wrong, Please check the network connection",
        code: "5000",
      });
    }
  }, [isError]);

  const getPageData = async (path) => {
    if (!SystemConfig || path.includes("[...")) {
      return;
    }
    setApiData({});
    setErrorData(null);
    if (
      appConfig?.isOldFavourite &&
      SystemConfig?.configs?.favouritesTargetPath == path
    ) {
      mutateGetFavData(
        `${process.env.initJson["api"]}/service/api/auth/user/favourites/list`
      );
      return;
    }
    let params = {
      path: path == "/" || path == "" || !path ? "home" : path,
      count: 24,
    };
    let url =
      process.env.initJson["api"] +
      "/service/api/v1/page/content?" +
      jsonToQueryParams(params);
    try {
      mutateGetData(url);
    } catch (e) {}
  };

  const validateProfileExpiry = () => {
    let t = getItem("profile-expiry-time");
    if (!t || t < new Date().getTime()) {
      router.push("/profiles/select-user-profile");
    }
  };

  const openSocialPopup = () => {
    if (!!SystemConfig?.configs?.interstitialStaticPopup) {
      let isExpired = getItem("socialpop");
      isExpired = parseInt(isExpired, 10);
      let currentTime = Math.floor(Date.now() / 1000);
      let routePath = router.asPath;
      routePath = getPagePath(routePath);
      if (
        (routePath == "" || routePath == "home") &&
        (!getItem("socialpop") || isExpired < currentTime)
      ) {
        setShowPromoPopup(true);
      }
    }
  };
  const togglePromotionalModal = () => {
    setShowPromoPopup(false);
  };

  useEffect(() => {
    setBannersList({});
    if (apiData?.data) {
      const bannerList = apiData.data.find(
        (ele) => 
          (ele?.section?.sectionData?.data?.[0]?.cardType === "banner_poster") &&
          ele.section.sectionData.data.length
      );
      setBannersList(bannerList || {});
    }
  }, [apiData, router.asPath]);

  useEffect(() => {
    const favDetails = bannersList?.section?.sectionData?.data?.reduce((acc, item, index) => {
      const isFavourite = item?.hover?.elements?.some((element) => element.key === "isFavourite" && element.value === "true");
      const targetPath = item?.hover?.elements?.find((element) => element.key === "favouriteTargetPath")?.value || "";
      acc[index] = { isFavourite, favouriteTargetPath: targetPath };
      return acc;
    }, {});
    setFavouriteDetailsObject(favDetails || {});
  }, [bannersList]);

  useEffect(() => {
    setFavBannersList({});
    if (Object.keys(favouriteDetailsObject).length > 0) {
      const updatedBannersList = bannersList?.section?.sectionData?.data?.map((item, index) => ({
        ...item,
        isFavourite: favouriteDetailsObject[index]?.isFavourite,
        favouriteTargetPath: favouriteDetailsObject[index]?.favouriteTargetPath,
      }));
      setFavBannersList(updatedBannersList);
    }
  }, [favouriteDetailsObject, bannersList]);

  useEffect(() => {
    if (!!userDetails) {
      if(!getItem("ProfileDetails")){
      setUserSession(userDetails);
      setItem("ProfileDetails", true);
    }
      setIsLoggedIn(true);
    } else {
      setIsLoggedIn(false);
    }
  }, [userDetails]);

      
  
  const addToFavourite = (e, item, index) => {
    e.preventDefault();
    if (!!isloggedin) {
      try {
        let action = 2;
        let targetPath = "";
        action = item?.isFavourite == true ? 2 : 1;
        targetPath = item?.favouriteTargetPath;

        let Watchlist_text = item?.isFavourite == true ? "Watchlist_removed" : "Watchlist_added";
        item?.isFavourite == true
               ? sendEvent("Removed_from_Watchlist",{ 
                  ctEventDataParam: {
                  content_id:item?.target?.pageAttributes?.id||"NA",
                  content_title:item?.display?.title||"NA", 
                  content_type:item?.target?.pageAttributes?.contentType||"NA",
                  category_name: item?.cardType||"NA",
                  content_genre:item?.target?.pageAttributes?.genre?.replace(/[•]/g, ',')||"NA",
                  content_language: item?.target?.pageAttributes?.language || "NA",
                  }
                })
              :sendEvent("Added_to_Watchlist",{ 
                ctEventDataParam: {
                  content_id:item?.target?.pageAttributes?.id ||"NA",
                content_title:item?.display?.title||"NA", 
                content_type:item?.target?.pageAttributes?.contentType||"NA",
                category_name:item?.cardType||"NA",
                content_genre:item?.target?.pageAttributes?.genre?.replace(/[•]/g, ',')||"NA",
                content_language: item?.target?.pageAttributes?.language || "NA",
                }
            }) ;

        sendEvent("click_event", {
          button_label : Watchlist_text,
          content_name: item?.display?.title,      
          content_type: item?.target?.pageAttributes?.contentType,
          content_partner_name: item?.target?.pageAttributes?.networkName,
          content_genre: item?.target?.pageAttributes?.genre?.replace(/[•]/g, ','),
          tab: getItem("tab") || "Home",
          rail_name: "top_banner",
        });
        const apiUrl =
          process.env.initJson.api +
          `/service/api/auth/user/favourite/item?path=${targetPath}&action=${action}`;
        addFavourites(apiUrl);

        if (action === 1) {
          setFavouriteDetailsObject({
            ...favouriteDetailsObject,
            [index]: {
              isFavourite: true,
              favouriteTargetPath: targetPath,
            },
          });
        } else {
          setFavouriteDetailsObject({
            ...favouriteDetailsObject,
            [index]: {
              isFavourite: false,
              favouriteTargetPath: targetPath,
            },
          });
        }

      

      } catch (error) {
        console.error("Error:", error);
      }
    } else {
      popupDataSet();
    }
  }
  
  useEffect(() => {
    if (favouriteData?.data?.status) {
      // dispatch({
      //   type: actions.NotificationBar,
      //   payload: { message: favouriteData?.data?.response?.message },
      // });
      // favouriteDetailsObject.isFavourite == 1
      //   ? sendEvent("add_bookmark", analyticsData())
      //   : sendEvent("remove_bookmark", analyticsData());
    }
    if (favouriteData?.data?.error) {
      // dispatch({
      //   type: actions.NotificationBar,
      //   payload: { message: favouriteData?.data?.error?.message },
      // });
    }
  }, [favouriteData]);
  
  const popupDataSet = () => {
    let pop = {
      type: "signin",
      isActive: true,
      title1: BannerImageConstant[localLang]?.Save_Your_Favourites,
      title2:
        BannerImageConstant[localLang]?.To_access_this_feature_please_sign_in,
      yesButton1: BannerImageConstant[localLang]?.Cancel,
      yesButtonType: "secondary",
      yesButtonTarget1: handleClose,
      noButton1: BannerImageConstant[localLang]?.Sign_In,
      noButtontarget1: navigateToSignIn,
      noButtonType: "primary",
      close: true,
      closeTarget: handleClose,
    };
    setPopUpData(pop);
  };
  
    
  const navigateToSignIn = () => {
    dispatch({ type: actions.navigateFrom, payload: router.asPath });
    handleClose();
    router.push("/signin");
  };
  
  const handleClose = () => {
    setPopUpData({});
  };

  if (isLoading || isFavLoading) {
    return (
      <div>
        <Skeleton pagePath={pagePath.path}></Skeleton>
      </div>
    );
  }

  if (!!errorData) {
    return <PageNotFound detailsInfo={errorData}></PageNotFound>;
  }

  return (
    <div className={`${styles.dynamicMain}`}>
      {apiData?.info?.pageType === "content" && (
        <div>
          {/* <Banners bannerslist={apiData?.banners}></Banners> */}
          <Banners bannerslist={favBannersList} addToFavourite={addToFavourite}></Banners>
          <div
            className={
              !favBannersList || Object?.keys(favBannersList)?.length == 0 ? `${styles.no_banners}` : ""
            }          >
            <Sections></Sections>
          </div>
        </div>
      )}

      {apiData?.info?.pageType === "list" && (
        <div>
          <Banners bannerslist={favBannersList} addToFavourite={addToFavourite}></Banners>
          <div className={`${styles.listGrid}`}>
            <Grid gridData={gridData}></Grid>
          </div>
        </div>
      )}
      {apiData?.info?.pageType === "player" && (
        <div>
          <Banners bannerslist={favBannersList} addToFavourite={addToFavourite}></Banners>
          <Player></Player>
          {/* <div className={`${styles.playerBottomSections}`}>
            <Sections></Sections>
          </div> */}
        </div>
      )}
      {apiData?.info?.pageType === "details" && (
        <div>
          <Banners bannerslist={favBannersList} addToFavourite={addToFavourite}></Banners>
          {
            apiData?.info?.code == "artist-detail" ? (
              <Artist />
            ) : (
              apiData?.info?.attributes?.contentType == "network" ? (
                <NetworkDetails />
              ) : (
                <TvshowDetails />
              )
            )
          }
          {
            apiData?.tabsInfo?.showTabs == true ? (
              <Tvshowtabs></Tvshowtabs>
            ) : (
              <Sections fromTvShowDetails={true}></Sections>
            )
            // <Sections></Sections>
          }
        </div>
      )}
      {showPromoPopup && (
        <Promotional_popup
          onClose={() => togglePromotionalModal()}
        ></Promotional_popup>
      )}
       {popupData.isActive && popupData.type == "signin" && (
        <PopupModal popupData={popupData} />
      )}
    </div>
  );
};

export default Dynamic;
