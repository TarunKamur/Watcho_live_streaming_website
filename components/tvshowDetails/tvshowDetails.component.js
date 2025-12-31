import React, { Fragment, useEffect, useRef, useState } from "react";
import { actions, useStore } from "@/store/store";
import Scrollbar from "react-scrollbars-custom";
import styles from "@/components/tvshowDetails/tvshowDetails.module.scss";
import { getAbsolutePath } from "@/services/user.service";
import { useRouter } from "next/router";
import useGetApiMutate from "@/hooks/useGetApidata";
import { appConfig } from "@/config/app.config";
import { TvshowDetailsconstant, signupconstant } from "@/.i18n/locale";
import {
  getPagePath,
  getResolution,
  decryptData,
  encryptData,
} from "@/services/utility.service";
import dynamic from "next/dynamic";
import Image from "next/image";
import usePostApiMutate from "@/hooks/usePostApidata";
import { ImageConfig } from "@/config/ImageConfig";
import { sendBranchEvent, sendEvent } from "@/services/analytics.service";
import { useWindowSize } from "@/hooks/useWindowSize";
import ShakaBannerVideo from "../bannersV2/ShakaBannerVideo.component";
import PageLoader from "../loader/page-loder.component";
import InnerHtmlRenderer from "../innerHtmlRenderer/InnerHtmlRenderer";
import TvShowDetailsPageActions from "./tvshowDetailsActions.component";
import { getItem, setItem } from "@/services/local-storage.service";
import { postRecoData } from "@/services/myReco.service";
import { crossGatewayHandling } from "@/services/utility.service";

const PopupModal = dynamic(
  () => import("@/components/popups/generic/popup-modal")
);
const SharePopup = dynamic(() => import("../popups/share/share-popup"));
const Razorpay = dynamic(
  () => import("@/components/packages/razorpay/Razorpay.component"),
  { ssr: false }
);

const TvshowDetails = () => {
  const {
    state: { PageData, userDetails, SystemFeature, localLang },
    dispatch,
  } = useStore();
  // console.log(PageData, "pageData----");
  const [detailsObj, setDetailsobj] = useState({});
  const [popupData, setPopUpData] = useState({});
  const [isloggedin, setIsLoggedIn] = useState(null);
  const [trailerStreamUrl, setTrailerStreamUrl] = useState("");
  const [isPaymentPending, setPaymentPending] = useState(false);
  const creditsOrder = getItem("systemConfigs")?.data?.configs?.castCrewOrder
    ? JSON.parse(getItem("systemConfigs")?.data?.configs?.castCrewOrder)
    : [];
  const [creditsObj, setCreditsObj] = useState({});
  const { mutate: addFavourites, data: favouriteData } = useGetApiMutate();
  const { mutate: Likecontent, data: likedcontentdata } = useGetApiMutate();
  const router = useRouter();

  const [isRazorpay, setIsRazorPay] = useState({ enabled: false, data: {} });
  const { mutate: deeplinkingdata, data: deepResponse } = useGetApiMutate();
  const { mutate: mutateGetStreamData, data: streamDataResponse } =
    useGetApiMutate();

  const { mutate: mutateFetchPaymentData, data: fetchPaymentDataResponse } =
    useGetApiMutate();
  const { mutate: mutateRazorPayment, data: razorPaymentResponse } =
    usePostApiMutate();
  const [activePackage, setActivePackage] = useState({});
  const [bgImageDetails, setBgImageDetails] = useState({});
  const [lastActionCode, setLastActionCode] = useState(null);
  const [contentPath, setContentPath] = useState("");
  const windowSize = useWindowSize();
  const contentViewedFired = useRef(false);
  
  setItem("playertitle", detailsObj?.title);
  useEffect(() => {
    let obj = {};
    PageData?.data?.map((each) => {
      if (
        each?.contentCode.includes("movie_actors") ||
        each?.contentCode.includes("content_actors")
      ) {
        each?.["section"]?.["sectionData"]?.data.map((innerEach) => {
          if (!obj[innerEach?.display["subtitle1"]]) {
            obj[innerEach?.display["subtitle1"]] = [];
          }
          obj[innerEach?.display["subtitle1"]]?.push(
            innerEach?.display["title"]
          );
        });
      }
    });
    setCreditsObj(obj);
  }, [PageData]);

  useEffect(() => {
    if (SystemFeature?.encryptApisList?.fields?.payment === "true") {
      let responseData = razorPaymentResponse?.data?.data;
      if (responseData) {
        try {
          responseData = JSON.parse(decryptData(responseData));
          if (responseData.status) {
            setIsRazorPay({ enabled: true, data: responseData.response });
          } else {
            dispatch({
              type: actions.NotificationBar,
              payload: { message: responseData.error?.message },
            });
          }
        } catch (e) {
          console.log(e);
        }
      }
    } else {
      let responseData = razorPaymentResponse?.data;
      if (responseData) {
        if (responseData.status) {
          setIsRazorPay({ enabled: true, data: responseData.response });
        } else {
          dispatch({
            type: actions.NotificationBar,
            payload: { message: responseData.error?.message },
          });
        }
      }
    }
  }, [razorPaymentResponse]);

  const paymentCancelled = () => {
    setIsRazorPay({ enabled: false, data: {} });
  };

  useEffect(() => {
    if (fetchPaymentDataResponse?.data?.status) {
      let packagesInfo = {};
      const { data } = fetchPaymentDataResponse;
         data.response.forEach((item) => {
        if(item.supportedGateway[0].code=="razorpay" || item.supportedGateway[0].code=="stripe"){
         setActivePackage(item);
      packagesInfo.userSelectedPack =
        item?.packageInfo?.packages?.[0];
      packagesInfo.masterPack = item?.packageInfo?.master;
      packagesInfo.suppGateWays = item?.supportedGateway;
        }
        
      });
      if(packagesInfo?.userSelectedPack){
        setItem("packagesInfo", packagesInfo?.userSelectedPack);
      }
      // setActivePackage(data?.response?.[0]);
      // packagesInfo.userSelectedPack =
      //   data.response?.[0]?.packageInfo?.packages?.[0];
      // packagesInfo.masterPack = data.response?.[0]?.packageInfo?.master;
      // packagesInfo.suppGateWays = data.response?.[0]?.supportedGateway;
      // SVOD Type 1
      // TVOD Type 2
      packagesInfo.package_type = 2;
      if (packagesInfo.suppGateWays?.[0].code == "razorpay") {
        proceedToPayRazor(packagesInfo);
      } else if (packagesInfo?.suppGateWays?.[0]?.code == "stripe") {
        handleOrderSummaryRedirection(fetchPaymentDataResponse);
      }
    }
  }, [fetchPaymentDataResponse]);


  const handleOrderSummaryRedirection = (fetchPaymentDataResponse) => {
      let packageapiResponseDuplicate = {};
      const packages = fetchPaymentDataResponse?.data?.response;
      packages.forEach((pkg, planIndex) => {
        if (pkg?.packageInfo?.packages?.length > 0) {
          pkg?.packageInfo?.packages?.forEach((package_data, pkgIndex) => {
            if (pkg?.supportedGateway?.[0]?.code === 'stripe') {
              packageapiResponseDuplicate = {
                ...fetchPaymentDataResponse?.data?.response,
                packageInfo:
                  fetchPaymentDataResponse?.data?.response?.[
                    planIndex
                  ]?.packageInfo,
                supportedGateway: pkg.supportedGateway,
                activ_pkg_indx: pkgIndex,
                plan_index: planIndex,
                planId: package_data.id
              };
            }
          });
        }
      });
      if (Object.keys(packageapiResponseDuplicate)?.length > 0) {
        const packageUtilPayload =  {
          activ_pkg_indx: packageapiResponseDuplicate.activ_pkg_indx,
          active_plan_index: packageapiResponseDuplicate.plan_index,
          activePackage: packageapiResponseDuplicate,
          activePackageId: packageapiResponseDuplicate.planId
        }
        setItem("packageUtil", JSON.stringify(packageUtilPayload)); 
        dispatch({
          type: actions.packageUtil,
          payload:packageUtilPayload
        });
        const pathname = `/buy/order-summary/${packageapiResponseDuplicate.planId}`;
        router.push(pathname);
      }
  }
  const proceedToPayRazor = (packagesInfo) => {
    const data = {
      gateway: "razorpay",
      packages: packagesInfo.userSelectedPack.id.toString(),
    };
    if (SystemFeature?.encryptApisList?.fields?.payment == "true") {
      const encryptObj = {
        data: encryptData(JSON.stringify(data)),
        metadata: encryptData(JSON.stringify({ request: "order/checkout" })),
      };
      postPaymentData(
        `${process.env.initJson.api}/service/api/v1/send`,
        encryptObj
      );
    } else {
      postPaymentData(
        `${process.env.initJson.api}/payment/api/v1/order/checkout`,
        data
      );
    }
  };

  const postPaymentData = (url, apiData) => {
    mutateRazorPayment({ url, apiData });
  };

  useEffect(() => {
    if (!!deepResponse?.data) {
      if (!!deepResponse?.data?.status) {
        let dL = getDeeplinkInfo(deepResponse?.data.response);
        let handle = window.open(dL);
        postRecoData({ onWatchTimer: 1, contentPath });
        // if (!handle) {
        //   window.location.href = dL;
        // }
      } else if (
        deepResponse?.data?.error &&
        deepResponse?.data?.error?.code === 401
      ) {
      } else {
        console.warn(deepResponse?.data?.error);
      }
    } else {
    }
    // to handle mobile screen
    window.addEventListener("resize", handleResize);

    // removing event once component is unmounted
    return () => window.removeEventListener("resize", handleResize);
  }, [deepResponse]);

  useEffect(() => {
    detailObject();
  }, [PageData]);

  useEffect(() => {
    if (Object.keys(detailsObj).length > 0 && !contentViewedFired.current) {
      sendEvent("Content_Viewed",{
        ctEventDataParam: {
          content_type: PageData?.info?.attributes?.mediaContentType,
          content_title: detailsObj?.title,
          content_id: PageData?.info?.attributes?.id,
          content_genre: PageData?.info?.attributes?.genre || "NA",
          category_name: getItem("contentSectionName"),
          content_language: PageData?.info?.attributes?.language || "NA"
        },
      })
      contentViewedFired.current = true;
    }
  }, [detailsObj]);
  // console.log(PageData, "Pagedata");
  // console.log(
  //   PageData?.data[1]["section"]["sectionData"]["data"][1]["display"]["title"],
  //   "producer"
  // );
  useEffect(() => {
    if (!!userDetails) {
      setIsLoggedIn(true);
    } else {
      setIsLoggedIn(false);
    }
  }, [userDetails]);

  const isValidStreamURL = (urlString) => {
    try {
      const url = new URL(urlString);
      return url.protocol === "https:" && !!url.hostname;
    } catch (err) {
      return false;
    }
  };

  useEffect(() => {
    if (
      streamDataResponse?.data?.response?.streams?.[0]?.url &&
      isValidStreamURL(streamDataResponse?.data?.response?.streams?.[0]?.url)
    ) {
      setTimeout(() => {
        setTrailerStreamUrl(
          streamDataResponse?.data?.response?.streams[0]?.url
        );
        handleResize();
      }, 3000);
    }
  }, [streamDataResponse]);

  const analyticsData = (buttonLabel = "NA") => {
    let cardObj = {
      button_label: buttonLabel,
      content_name: detailsObj.title,
      content_type: PageData?.info?.attributes?.mediaContentType || "NA",
      content_genre:
        PageData?.info?.attributes?.genre?.replace(/[•]/g, ",") || "NA",
      content_partner_name: PageData?.info?.attributes?.networkName || "NA",
      tab: getItem("tab") || "Home",
      rail_name: "NA",
    };
    // if (PageData?.info?.attributes?.tvShowName) {
    //   cardObj.series_name = PageData?.info?.attributes?.tvShowName;
    // }
    // if (PageData?.info?.attributes?.seasonSeqNo) {
    //   cardObj.season_number = PageData?.info?.attributes?.seasonSeqNo;
    // }
    // if (PageData?.info?.attributes?.episodeSeqNo) {
    //   cardObj.episode_number = PageData?.info?.attributes?.episodeSeqNo;
    // }
    // if (event?.eventName == "share") {
    //   card["shareSource"] = "Content Page";
    //   card["contentId"] = PageData?.info?.attributes?.contentID;
    //   card["watchedTime"] = "NA";
    //   card["railTrackName"] = getItem("section")?.name || "NA";
    // }
    return cardObj;
  };

  const detailObject = () => {
    let details = {};
    let bgImage = PageData.data.map((data) => {
      if (data.paneType === "content") {
        // let bg = data.content.backgroundImage;
        details.title = data.content.title;
        //  details.BgImage = getImagePath(bg);
      }
    });
    let subtitle = PageData?.data.map((Content) => {
      Content.content?.dataRows.map((dataRow) => {
        dataRow.elements.map((element) => {
          if (element.elementSubtype == "partnerIcon") {
            details.partnerIcon = getImagePath(element.data);
          }
          if (element.elementSubtype === "subtitle") {
            details.subtitle = element.data;
          }
          if (element.elementSubtype === "pgrating") {
            details.pgrating = element.data;
          }
          if (element.elementSubtype === "premium") {
            details.premium = element.data;
          }
          if (element.elementSubtype === "advisory") {
            details.advisory = element.data;
          }

          if (element.elementSubtype === "bgImage" && element.data) {
            details.BgImage = getImagePath(element.data);
          }

          if (element.elementSubtype === "streamQuality") {
            details.streamQuality = element.data;
          }
          if (element.elementSubtype === "audioQuality") {
            details.audioQuality = element.data;
          }
          if (element.elementSubtype === "imdb") {
            details.imdb = element.data;
          }
          if (element.elementSubtype === "resume") {
            element.seekedValue = getSeekValue(
              PageData.info.attributes.watchedPosition
            );
          }
        });
      });
    });
    let Buttons = PageData?.data.map((Content) => {
      Content.content?.dataRows.map((dataRow) => {
        if (dataRow.rowDataType === "button") {
          details.buttons = dataRow;
        }
      });
    });
    let Description = PageData?.data.map((Content) => {
      Content.content?.dataRows.map((dataRow) => {
        dataRow.elements.map((element) => {
          if (element.elementType === "description") {
            details.description = element.data;
          } else if (element.elementType == "text") {
            if (element.elementSubtype == "rentalinfo") {
              details.rentalinfo = element.data;
            } else if (element.elementSubtype == "expiryInfo") {
              details.expiryInfo = element.data.split("@");
            } else if (element.elementSubtype == "coming_soon") {
              details.coming_soon = element.data;
            }
          } else if (element.elementType == "image" && element.data) {
            if (element.elementSubtype == "titleImage") {
              details.titleimage = element.data;
            }
          }
        });
        if (!details.BgImage && Content.content.backgroundImage) {
          details.BgImage = getImagePath(Content.content.backgroundImage);
        }
      });
    });
    // castcrew
    let castcrew = PageData.data.filter(
      (ele) =>
        ele.paneType == "section" && ele.section.sectionInfo.dataType == "actor"
    );
    if (!!castcrew?.length) {
      let cw = castcrew[0].section.sectionData.data.map(
        (ele) => ele.display.title
      );
      if (!!cw.length) details.castcrew = cw.join();
    }
    // fav
    details.showFavouriteButton = PageData.pageButtons?.showFavouriteButton;
    details.isFavourite = PageData.pageButtons?.isFavourite;
    details.showLikeButton = PageData.pageButtons?.userLike?.showLikeButton;
    details.isLiked = PageData.pageButtons?.userLike?.isLiked;
    details.reactionType = PageData?.pageButtons?.userLike?.reactionType;
    fetchMovieTrailer(details);
    setDetailsobj(details);
  };
  const getSeekValue = (value) => {
    try {
      if (value != "0" && value != "1") {
        var intval = parseFloat(value) * 100;
        var fval = intval.toString().substring(0, 2);
        return parseInt(fval);
      } else if (value != "1") {
        return 100;
      } else {
        return 0;
      }
    } catch (e) {}
  };

  const fetchMovieTrailer = (details) => {
    try {
      const trailerElement = details?.buttons?.elements.find(
        (el) => el.elementSubtype === "trailer"
      );
      if (trailerElement?.target) {
        const { api } = process.env.initJson;
        const url = `${api}/service/api/v1/page/stream?path=${trailerElement?.target}&stream_type=trailer`;

        mutateGetStreamData(url);
      }
    } catch (error) {
      console.error("Error fetching movie trailer:", error);
    }
  };

  function getImagePath(path) {
    try {
      return !!path ? getAbsolutePath(path) : "";
    } catch (e) {}
  }

  const navigateToSignIn = () => {
    sendEvent("click_event", analyticsData("Sign_in"));
    dispatch({ type: actions.navigateFrom, payload: router.asPath });
    handleClose();
    router.push("/signin");
    sendEvent("Onboarding_Started", { ctEventDataParam: {
      content_id:PageData?.info?.attributes?.id|| "NA",
      content_title:detailsObj?.title|| "NA",
      content_genre: PageData?.info?.attributes?.genre ||"NA",
    } });
  };

  const navigateToSignUp = () => {
    dispatch({ type: actions.navigateFrom, payload: router.asPath });
    handleClose();
    router.push("/signup");
  };

  const handleClose = () => {
    setPopUpData({});
  };

  const branchData = () => {
    let obj = {
      trayName: getItem("section") || "NA ",
      trayType: "courosel",
      collectionName: getItem("section") || "NA ",
      containerName: getItem("section") || " ",
      contentDuration: PageData?.info?.attributes?.contentDuration,
      contentType: PageData?.target?.pageAttributes?.mediaContentType,
      contentTitle: detailsObj.title,
      contentGenre: PageData?.target?.pageAttributes?.genre,
      directorName: "NA",
      isFree: PageData?.info?.attributes?.payType === "F" ? true : false,
      isFreePreview: PageData?.streamStatus?.previewStreamStatusc || "NA",
      tabName: getItem("tab") || "Home",
      watchedTime: "NA",
    };
    if (PageData?.target?.pageAttributes?.tvShowName) {
      obj["series_name"] = cardData?.target?.pageAttributes?.tvShowName;
    }
    if (PageData?.target?.pageAttributes?.seasonSeqNo) {
      obj["season_number"] = cardData?.target?.pageAttributes?.seasonSeqNo;
    }
    if (PageData?.target?.pageAttributes?.episodeSeqNo) {
      obj["episode_number"] = cardData?.target?.pageAttributes?.episodeSeqNo;
    }
    return obj;
  };
  // console.log(detailsObj, "detailsObj---");
  const popupDataSet = () => {
    let pop = {
      type: "signin",
      isActive: true,
      title1: TvshowDetailsconstant[localLang]?.Save_Your_Favourites,
      title2:
        TvshowDetailsconstant[localLang]?.To_access_this_feature_please_sign_in,
      yesButton1: TvshowDetailsconstant[localLang]?.Cancel,
      yesButtonType: "secondary",
      yesButtonTarget1: handleClose,
      noButton1: TvshowDetailsconstant[localLang]?.Sign_In,
      noButtontarget1: navigateToSignIn,
      noButtonType: "primary",
      close: true,
      closeTarget: handleClose,
    };
    setPopUpData(pop);
  };

  const navigateTo = (data, e) => {
    e.preventDefault();
    let analyticsObj = analyticsData();
    let type = data.elementSubtype;
    setContentPath(data.target);
    if (type === "Share") {
      let pop = {
        type: "share",
        isActive: true,
        targetpath: getPagePath(router.asPath),
        img: `${ImageConfig.logo}`,
        closeTarget: handleClose,
        analyticsObj,
      };
      setPopUpData(pop);
      sendEvent("click_event", analyticsData("Share"));
      sendEvent("Content_Shared",
        {  ctEventDataParam: {
          content_id:PageData?.info?.attributes?.contentID || PageData?.info?.attributes?.id || "NA",
          content_title:detailsObj?.title,
          content_type:PageData?.info?.attributes?.contentType,
          category_name: getItem("contentSectionName"),
          content_genre:PageData?.info?.attributes?.genre,
          content_language: PageData?.info?.attributes?.language || "NA",
          episode_number: PageData?.info?.attributes?.episodeSeqNo,
          episode_title: detailsObj?.title,
          season_number: PageData?.info?.attributes?.seasonSeqNo,
          medium:"social",
        }
        }
      )
      // sendBranchEvent("Share", branchData());
    } else if (type == "watchnow") {
      // sendEvent("play_button_clicked", analyticsObj);
      sendEvent("click_event", analyticsData("Watch_now"));
      if (data?.properties?.isDeeplinking === "true") {
        let url =
          process.env.initJson.api +
          `/service/api/v1/page/deeplink?path=${data.target}`;
        deeplinkingdata(url);
      } else {
        router.push(data.target);
      }
    } else if (type === "subscribe") {
      sendEvent("click_event", analyticsData("Subscribe"));
      if (data?.properties?.showPopUp === "true") {
        let pop = {
          type: "payment",
          isActive: data?.properties?.showPopUp === "true",
          topImg: data?.properties?.showPopUp === "true",
          topImgValue:
            "http://mobond.yuppcdn.net/cf1/static/slt/images/payment-failure.svg",
          title1: data?.properties?.title,
          title2: data?.properties?.subtitle,
          yesButtonTarget1: handleClose,
          yesButton1: "Cancel",
          yesButtonType: "primary",
          close: true,
          closeTarget: handleClose,
        };
        setPopUpData(pop);
      } else {
        if( userDetails?.packages?.length > 0){
          const iscrossGateway = crossGatewayHandling(userDetails?.packages);
          if(iscrossGateway){
            const pop = {
              isActive: true,
              type: "upgradePlan",
              title1: iscrossGateway,
              yesButton1: "OK",
              yesButtonType: "primary",
              yesButtonTarget1: handleClose,
              close: true,
              closeTarget: handleClose,
            };
            setPopUpData(pop);
          }else{
           dispatch({ type: actions.navigateFrom, payload: router.asPath });
           router.push("/buy/packages-list");
          }
        }else{
          dispatch({ type: actions.navigateFrom, payload: router.asPath });
            router.push("/buy/packages-list");
        }
        
      }
    } else if (type == "resume") {
      sendEvent("click_event", analyticsData("Resume"));
      if (data?.properties?.isDeeplinking === "true") {
        let url =
          process.env.initJson.api +
          `/service/api/v1/page/deeplink?path=${data.target}`;
        deeplinkingdata(url);
      } else {
        router.push(data.target);
      }
    } else if (type == "startover") {
      sendEvent("click_event", analyticsData("Start_over"));
      if (data?.properties?.isDeeplinking === "true") {
        let url =
          process.env.initJson.api +
          `/service/api/v1/page/deeplink?path=${data.target}`;
        deeplinkingdata(url);
      } else {
        dispatch({ type: actions.playerUtils, payload: { startover: true } });
        router.push(data.target);
      }
    } else if (type == "rent" || type == "buy") {
      dispatch({ type: actions.navigateFrom, payload: router.asPath });
      if (isloggedin === false) {
        const pop = {
          type: "signin",
          isActive: true,
          title1:
            TvshowDetailsconstant[localLang]
              ?.To_access_this_feature_please_sign_in,
          // title2: TvshowDetailsconstant[localLang]?.Sign_in_or_Join,
          yesButton1: 'Close',
          yesButtonType: "primary",
          yesButtonTarget1: handleClose,
          noButton1: signupconstant[localLang]?.Sign_In,
          noButtontarget1: navigateToSignIn,
          noButtonType: "secondary",
          close: true,
          closeTarget: handleClose,
        };
        setPopUpData(pop);
      } else if (
        appConfig?.packageSettings?.paymentGateway?.typeOfPayment == "internal"
      ) {
        const path = router.asPath.replace("/", "");
        const packageType = data?.properties?.packageType ? data?.properties?.packageType : 2 ;
        const params = new URLSearchParams({
          path,
          package_type: packageType,
          skip_package_content: true,
        }).toString();
        const url = `${process.env.initJson.api}${process.env.packageURL}packages/info/for/content?${params}`;
        mutateFetchPaymentData(url);
      } else {
        dispatch({ type: actions.navigateFrom, payload: router.asPath });
        router.push({
          pathname: `/buy/packages-list`,
          query: {
            _rent: router.asPath.slice(1),
          },
        });
      }
    } else {
      if (type == "trailer") {
        sendEvent("click_event", analyticsData("Trailer"));
      } else if (type == "signin") {
        sendEvent("click_event", analyticsData("Sign_in"));
      }
      router.push(data.target);
    }
  };

  const shareDataSet = () => {
    let pop = {
      type: "share",
      isActive: true,
      targetpath: getPagePath(router.asPath),
      img: `${appConfig?.appLogo}`,
      closeTarget: handleClose,
      analyticsObj: { ...analyticsData() },
    };
    sendEvent("Content_Shared",
        {  ctEventDataParam: {
          content_id:PageData?.info?.attributes?.contentID || PageData?.info?.attributes?.id || "NA",
          content_title:detailsObj?.title,
          content_type:PageData?.info?.attributes?.contentType,
          category_name: getItem("contentSectionName"),
          content_genre:PageData?.info?.attributes?.genre,
          content_language: PageData?.info?.attributes?.language || "NA",
          episode_number:PageData?.info?.attributes?.episodeSeqNo,
          episode_title:PageData?.info?.attributes?.tvShowName,
          season_number: PageData?.info?.attributes?.seasonSeqNo,
          medium:"social",
        }
        }
      )
    setPopUpData(pop);
  };
  const getDeeplinkInfo = (data) => {
    if (data == undefined || data == "") {
      return undefined;
    }
    try {
      data = JSON.parse(data);
    } catch (e) {
      // return undefined;
    }
    if (!!data?.url && data.url.length != 0) {
      return data.url;
    }
    if (!!data?.contentCode) {
      let deepLink = data.contentCode.includes("//")
        ? data.contentCode.split("//")[1]
        : data.contentCode;
      return `https://${deepLink}`;
    }
    return undefined;
  };

  useEffect(() => {
    if (favouriteData?.data?.status) {
      // dispatch({
      //   type: actions.NotificationBar,
      //   payload: { message: favouriteData?.data?.response?.message },
      // });
      const action = detailsObj.isFavourite ? 2 : 1;
      detailsObj.isFavourite = action === 1;
      setDetailsobj({ ...detailsObj });
      detailsObj.isFavourite == 1
        ? sendEvent("click_event", analyticsData("Watchlist_added"))
        : sendEvent("click_event", analyticsData("Watchlist_removed"));
       detailsObj.isFavourite == 1
       ? sendEvent("Added_to_Watchlist",{ 
         ctEventDataParam: {
         content_id:PageData?.info?.attributes?.id,
         content_title:detailsObj?.title,
         content_type:PageData?.info?.attributes?.contentType,
         category_name: getItem("contentSectionName"),
         content_genre:PageData?.info?.attributes?.genre,
         content_language: PageData?.info?.attributes?.language || "NA"
         }
      })
       :sendEvent("Removed_from_Watchlist",{ 
        ctEventDataParam: {
        content_id:PageData?.info?.attributes?.id,
        content_title:detailsObj?.title,
        content_type:PageData?.info?.attributes?.contentType,
        category_name: getItem("contentSectionName"),
        content_genre:PageData?.info?.attributes?.genre,
        content_language: PageData?.info?.attributes?.language || "NA"
        }
      }) ;
    }
  }, [favouriteData]);
  useEffect(() => {
    if (likedcontentdata?.data?.status) {
      // dispatch({
      //   type: actions.NotificationBar,
      //   payload: { message: likedcontentdata?.data?.response?.message },
      // });
      const action = parseInt(lastActionCode, 10);
      const liked = action === 1 ? true : false;
      setDetailsobj((prev) => ({
        ...prev,
        isLiked: liked,
        reactionType: action,
        message: likedcontentdata?.data?.response?.message,
      }));

      let eventName = "";
      if(action === 1){
        eventName = "Content_Liked"
      }else if(action === -1){
        eventName = "Content_Disliked"
      }
      if(eventName){
        sendEvent(eventName,{ ctEventDataParam: {
          content_id:PageData?.info?.attributes?.id,
          content_title:detailsObj?.title,
          content_type:PageData?.info?.attributes?.contentType,
          category_name: getItem("contentSectionName"),
          content_genre:PageData?.info?.attributes?.genre,
          content_language: PageData?.info?.attributes?.language || "NA",
          }
        });
      }
    
    }
  }, [likedcontentdata]);
  const addToFavourite = () => {
    if (!!isloggedin) {
      try {
        const action = detailsObj.isFavourite ? 2 : 1;
        const apiUrl =
          process.env.initJson.api +
          `/service/api/auth/user/favourite/item?path=${router.asPath.slice(1)}&action=${action}`;
        addFavourites(apiUrl);
      } catch (error) {
        console.error("Error:", error);
      }
    } else {
      popupDataSet();
    }
  };

  const likedcontent = (action, buttonLabel = "") => {
    if (!!isloggedin) {
      try {
        setLastActionCode(action);
        const apiUrl =
          process.env.initJson.api +
          `/service/api/auth/user/like?path=${router.asPath.slice(1)}&action=${action}`;
        Likecontent(apiUrl);
        if(buttonLabel){
          sendEvent("click_event", analyticsData(buttonLabel));
        }
      } catch (error) {
        console.error("Error:", error);
      }
    } else {
      popupDataSet();
    }
  };
  const loaderProp = ({ src }) => {
    return src;
  };

  const shakaPlayerProps = () => {
    return {
      item: {
        imageUrl: detailsObj?.BgImage,
        customClass: "tvShowTrailerimage",
      },
      streamPath: {
        streamUrl: trailerStreamUrl,
        imageUrl: detailsObj?.BgImage,
        isbannerVideo: true,
      },
    };
  };
  const streamEnded = () => {
    setTrailerStreamUrl("");
  };

  const handleResize = () => {
    let resolution = getResolution();
    if (resolution.width < 991) streamEnded();
  };

  // console.log(detailsObj, "detailsobj");
  return (
    <>
      {isPaymentPending && <PageLoader />}
      <div className={`${styles.tvshow_details_page}`}>
        {isRazorpay.enabled && (
          <Razorpay
            razorpayData={isRazorpay.data}
            activePackage={activePackage}
            paymentCancelled={paymentCancelled}
          />
        )}
        <div className={`${styles.gradient_mask}`} />
        <div className={`${styles.gradient_mask2}`} />
        {!trailerStreamUrl && (
          <Image
            fill
            className={`${styles.image}`}
            loader={loaderProp}
            src={detailsObj.BgImage}
            alt="bg"
          />
        )}
        {trailerStreamUrl && (
          <ShakaBannerVideo {...shakaPlayerProps()} streamEnd={streamEnded} />
        )}
        {detailsObj?.titleimage && (
          <Image
            fill
            loader={loaderProp}
            className={`${styles.partnerIcon}`}
            src={getImagePath(detailsObj.titleimage)}
            alt="detail_titleimage"
          />
        )}
        <div className={`${styles.mobile_info_top}`}>
          <div className={`${styles.gradient_mask}`} />
          <div className={`${styles.gradient_mask2}`} />
          <button
            className={`${styles.detailsBack}`}
            onClick={() => router.back()}
          >
            <img
              src={`${ImageConfig.tvShowDetails.mobileBackArrow}`}
              alt="back"
            />
          </button>
          <img
            className={`${styles.img_responsive} ${styles.abs_image} `}
            src={detailsObj.BgImage}
          />
        </div>

        <div className={`container-fluid ${styles.details}`}>
          <div className={` ${styles.details_left}`}>
            {detailsObj.titleimage ? (
              <Image
                fill
                loader={loaderProp}
                className={`${styles.partnerIcon_mobile}`}
                src={getImagePath(detailsObj.titleimage)}
                alt="image"
              />
            ) : (
              // <h1 className={`${styles.title}`}>{detailsObj.title}</h1>
              <h1 className={`${styles.main_title}`}>{detailsObj.title}</h1>
            )}
            <div className={` ${styles.details_header}`}>
              {windowSize.width > 767 && (
                <div className={`${styles.subtitle}`}>
                  {detailsObj.pgrating && (
                    <span>
                      <span className={`${styles.pgrating}`}>
                        {detailsObj.pgrating}
                      </span>
                      {/* &nbsp; | &nbsp; */}
                    </span>
                  )}
                  {detailsObj.premium && (
                    <span>
                      <span className={`${styles.pgrating}`}>
                        {/* <img src="https://d5sqt4swzv7w9.cloudfront.net/images/bottom-menu-Shorts-active.svg" /> */}
                        {detailsObj.premium}
                      </span>
                      {/* &nbsp; | &nbsp; */}
                    </span>
                  )}
                  {detailsObj.streamQuality && (
                    <span>
                      <span className={`${styles.pgrating}`}>
                        {/* <img src={`${ImageConfig.tvShowDetails.premiumOrange}`} /> */}
                        {detailsObj.streamQuality}
                      </span>
                      {/* &nbsp; | &nbsp; */}
                    </span>
                  )}
                  {detailsObj.audioQuality && (
                    <span>
                      <span className={`${styles.pgrating}`}>
                        {/* <img src={`${ImageConfig.tvShowDetails.premiumOrange}`} /> */}
                        <img src={`${ImageConfig.tvShowDetails.Dolby}`} />
                        {detailsObj.audioQuality}
                      </span>
                      {/* &nbsp; | &nbsp; */}
                    </span>
                  )}

                  {/* {detailsObj.subtitle && <span>{detailsObj.subtitle}</span>} */}
                  {detailsObj.subtitle && (
                    <span>{detailsObj.subtitle.replace(/\|/g, " • ")}</span>
                  )}
                  {/* {detailsObj.streamQuality &&(<span>&nbsp; | &nbsp;{detailsObj.streamQuality}</span>)}
                {detailsObj.audioQuality &&(<span>&nbsp; | &nbsp;{detailsObj.audioQuality}</span>)} */}
                  {detailsObj.imdb && (
                    <span>
                      &nbsp; | &nbsp;
                      <span className={`${styles.imdb}`}>
                        <img
                          src={`${ImageConfig.tvShowDetails.imdb}`}
                          alt="IMDB"
                        />
                        {detailsObj.imdb}
                      </span>
                    </span>
                  )}
                  {detailsObj.advisory && (
                    <div className={`${styles.descDiv}`}>
                      {detailsObj.advisory}
                    </div>
                  )}
                </div>
              )}
              {windowSize.width <= 767 && (
                <div className={`${styles.subtitle}`}>
                  {/* {detailsObj.subtitle && <span>{detailsObj.subtitle}</span>} */}
                  {detailsObj.subtitle && (
                    <span>{detailsObj.subtitle.replace(/\|/g, " • ")}</span>
                  )}
                  {/* {detailsObj.streamQuality &&(<span>&nbsp; | &nbsp;{detailsObj.streamQuality}</span>)}
                   {detailsObj.audioQuality &&(<span>&nbsp; | &nbsp;{detailsObj.audioQuality}</span>)} */}
                  {detailsObj.imdb && (
                    <span>
                      &nbsp; | &nbsp;
                      <span className={`${styles.imdb}`}>
                        <img
                          src={`${ImageConfig.tvShowDetails.imdb}`}
                          alt="IMDB"
                        />
                        {detailsObj.imdb}
                      </span>
                    </span>
                  )}
                  {/* {detailsObj.advisory && (
                    <div className={`${styles.descDiv}`}>
                      {detailsObj.advisory}
                    </div>
                  )} */}
                </div>
              )}
              {/* Mobile actions */}
              {windowSize.width <= 767 && (
                <TvShowDetailsPageActions
                  detailsObj={detailsObj}
                  navigateTo={navigateTo}
                  addToFavourite={addToFavourite}
                  likedcontent={likedcontent}
                  shareDataSet={shareDataSet}
                  navigateToSignIn={navigateToSignIn}
                />
              )}
              {/* Mobile actions */}
              {windowSize.width <= 767 && (
                <div className={`${styles.subtitle1}`}>
                  {detailsObj.pgrating && (
                    <span>
                      <span className={`${styles.pgrating}`}>
                        {detailsObj.pgrating}
                      </span>
                      {/* &nbsp; | &nbsp; */}
                    </span>
                  )}
                  {detailsObj.premium && (
                    <span>
                      <span className={`${styles.pgrating}`}>
                        {/* <img src="https://d5sqt4swzv7w9.cloudfront.net/images/bottom-menu-Shorts-active.svg" /> */}
                        {detailsObj.premium}
                      </span>
                      {/* &nbsp; | &nbsp; */}
                    </span>
                  )}
                  {detailsObj.streamQuality && (
                    <span>
                      <span className={`${styles.pgrating}`}>
                        {/* <img src={`${ImageConfig.tvShowDetails.premiumOrange}`} /> */}
                        {detailsObj.streamQuality}
                      </span>
                      {/* &nbsp; | &nbsp; */}
                    </span>
                  )}
                  {detailsObj.audioQuality && (
                    <span>
                      <span className={`${styles.pgrating}`}>
                        {/* <img src={`${ImageConfig.tvShowDetails.premiumOrange}`} /> */}
                        <img src={`${ImageConfig.tvShowDetails.Dolby}`} />
                        {detailsObj.audioQuality}
                      </span>
                    </span>
                  )}
                </div>
              )}
              {windowSize.width <= 767 && detailsObj?.coming_soon && (
                <p className={styles.coming_soon_section_mobile}>
                  <img src={`${ImageConfig.tvShowDetails.comingSoon}`} />
                  {detailsObj.coming_soon}
                </p>
              )}
              {detailsObj.description && (
                <div className={`${styles.descDiv}`}>
                  {/* <Scrollbar> remove this in mobile */}
                  {/* commeneted to preserve the existing functionality */}
                  {/* <p
                  className={`${styles.description}`}
                  onClick={toggleDescription}
                >
                  {showFullDescription
                    ? detailsObj.description
                    : detailsObj.description.length > 200
                      ? detailsObj.description.slice(0, 200) + "... "
                      : detailsObj.description}
                  {detailsObj.description.length > 200 && (
                    <span className={`${styles.readMore}`}>
                      {showFullDescription ? " Show Less" : " Read More"}
                    </span>
                  )}
                </p> */}
                  {/* </Scrollbar> */}
                  <InnerHtmlRenderer
                    data={detailsObj?.description}
                    isDataTruncate={true}
                    customClass={styles.description}
                    styles={styles}
                  />
                </div>
              )}
              {/* <div className={`${styles.cast_details}`}>
                 <h6><span>Cast:</span> Naga Chaitanya, Thamanna, Naresh</h6>
                 <h6><span>Director:</span> Sukumar</h6>
                 <h6><span>Writers:</span>Sukumar</h6>
             </div> */}

              {/* Desktop actions */}
              {windowSize.width > 767 && (
                <TvShowDetailsPageActions
                  detailsObj={detailsObj}
                  navigateTo={navigateTo}
                  addToFavourite={addToFavourite}
                  likedcontent={likedcontent}
                  navigateToSignIn={navigateToSignIn}
                />
              )}

              {detailsObj.castcrew && windowSize.width > 767 && (
                <div className={`${styles.castDiv}`}>
                  {/* <Scrollbar> */}
                  {/*  remove this in mobile */}
                  <p className={`${styles.casting}`}>
                    {/* <span className={`${styles.castTitle}`}>
                        {TvshowDetailsconstant[localLang].Cast_Crew + " :"}
                        <b> Credits </b>
                      </span> */}
                    {/* {detailsObj.castcrew} */}

                    {/* {creditsObj?.Featuring && (
                        <p>Featuring: {creditsObj?.Featuring} </p>
                      )}
                      {creditsObj?.Producer && (
                        <p>Producer: {creditsObj?.Producer}</p>
                      )}
                      {creditsObj?.Crew && <p>Crew: {creditsObj?.Crew} </p>}
                      {creditsObj?.Studios && (
                        <p>Studio: {creditsObj?.Studios}</p>
                      )} */}
                    {creditsOrder?.map((each) => {
                      if (
                        creditsObj?.[each?.title] &&
                        creditsObj?.[each?.title]?.length > 0
                      ) {
                        let sliceLength = each?.title === "actor" ? 6 : 4;
                        return (
                          <p
                            key={each?.title}
                            className={`${styles.castingInfo}`}
                          >
                            <span>{each?.title}:    </span>
                            {creditsObj[each.title]
                              ?.slice(0, sliceLength)
                              ?.map((eachCredits, index) => {
                                return (
                                  <Fragment key={index}>
                                    {eachCredits}
                                    {index !==
                                      creditsObj[each.title]?.length - 1 &&
                                      ", "}
                                  </Fragment>
                                );
                              })}
                          </p>
                        );
                      }
                    })}
                  </p>
                  {/* </Scrollbar> */}
                </div>
              )}
            </div>
            {/* <div className={`${styles.mobile_share_controls}`}>
          {detailsObj.showFavouriteButton && (
              <button
                key="fav-button"
                className={` ${styles.buttons} ${styles.fav} br2`}
                onClick={() => addToFavourite()}
              >
                {detailsObj.isFavourite ? (
                  <>
                    <img
                      className={`${styles.active_fav_icon}`}
                      src={`${ImageConfig.tvShowDetails.favoriteActive}`}
                    />
                    <span className={`${styles.fav_text}`}>{TvshowDetailsconstant[localLang].Favourited}</span>
                  </>
                ) : (
                  <>
                    <img
                      className={`${styles.fav_icon}`}
                      src={`${ImageConfig.tvShowDetails.favorite}`}
                    />
                    <span className={`${styles.fav_text}`}>{TvshowDetailsconstant[localLang].Favourite}</span>
                  </>
                )}
              </button>
            )}
            {
              PageData.shareInfo.isSharingAllowed && (
                <button className={`${styles.buttons} ${styles.share} br2`}
                  onClick={() => shareDataSet()}
                ><img src={`${ImageConfig.tvShowDetails.share}`} alt="share"/><span className={`${styles.fancy_tool_tip}`}>{TvshowDetailsconstant[localLang].Share}</span></button>
              )
            }
                </div> */}

            {/* Desktop actions */}

            {!!detailsObj.rentalinfo && (
              <p className={`${styles.rent_info}`}>
                <img
                  src={`${appConfig.staticImagesPath}pack-info-icon.svg`}
                  alt="Rentel Info"
                />
                {detailsObj.rentalinfo}
              </p>
            )}
          </div>
        </div>
        {popupData.isActive &&
          popupData.type != "favourite" &&
          popupData.type != "share"  && <PopupModal popupData={popupData} />}
        {popupData.isActive && popupData.type === "share" && (
          <SharePopup popupData={popupData} />
        )}
      </div>
    </>
  );
};

export default TvshowDetails;
