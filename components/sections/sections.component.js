import { actions, useStore } from "@/store/store";
import { useCallback, useEffect, useRef, useState } from "react";

import styles from "@/components/sections/sections.module.scss";
import Curosal from "./curosal.component";
import Link from "next/link";
import useWindowScroll from "@/hooks/useWindowScroll";
import useGetApiMutate from "@/hooks/useGetApidata";
import { useRouter } from "next/router";
import {
  getPagePath,
  getSelectedMenu,
  jsonToQueryParams,
} from "@/services/utility.service";
import Skeleton from "../skeleton/skeleton.component";
import { getItem } from "@/services/local-storage.service";

import { NoOfCardsToRender } from "@/services/cards.service";
import CardpreviewContextProvider from "./previewContext";
import { Sectionsconstant } from "@/.i18n/locale";
import { appConfig } from "@/config/app.config";
import { ImageConfig } from "@/config/ImageConfig";
import { sendEvent } from "@/services/analytics.service";
import SectionsContextProvider from "./sectionsContext";
const Sections = (props) => {
  const {
    state: { PageData, SystemConfig, navigateFrom, localLang },
    dispatch,
  } = useStore();
  const {
    mutate: mutateGetpaginationData,
    data: apiPaginationResponse,
    isLoading: isPaginationLoading,
    isPaginationError,
    Paginationerror,
    Paginationrefetch,
  } = useGetApiMutate();
  const router = useRouter();
  const [sectionData, setSectionData] = useState([]);
  const [paginationData, setpaginationData] = useState([]);
  const [sectionCode, setSectionCode] = useState([]);
  const [marginTop, setMarginTop] = useState("");
  const [isBannersAvailable, setIsBannersAvailable] = useState(false);
  const [allowSlideNext, setAllowSlideNext] = useState([]);
  const [hasDynamicName, sethasDynamicName] = useState([]);
  const paginationRef = useRef({
    started: false,
  });
  const isUtUser = getItem("isUtuser");
  useEffect(() => {
    if (Object.keys(PageData).length) {
      let DynamicName = [];
      PageData.data.map((secData) => {
        if (secData?.section?.sectionInfo?.params?.hasDynamicName == "true") {
          DynamicName = [...DynamicName, secData?.contentCode];
        }
      });
      sethasDynamicName(DynamicName);
      prepareSections(PageData.data);
    }
    router?.asPath === "/favorites" &&
      window.innerWidth < 767 &&
      setMarginTop(50);
  }, [PageData]);

  const windowWidth = window.innerWidth;

  useEffect(() => {
    if (apiPaginationResponse && apiPaginationResponse?.data?.response) {
      for (let i = 0; i < apiPaginationResponse?.data?.response.length; i++) {
        if (apiPaginationResponse?.data?.response[i].paneType === "section") {
          if (PageData.data) {
            PageData.data = PageData?.data?.map((section) => {
              if (
                section.contentCode ===
                apiPaginationResponse?.data?.response[i].contentCode
              )
                return apiPaginationResponse?.data?.response[i];
              else return section;
            });
          }
        } else {
        paginationData[i].section.sectionData =
          apiPaginationResponse?.data?.response[i];
        }
      }
      prepareSections(PageData?.data);

      setTimeout(() => {
        paginationRef.current.started = false;
      }, 200);
    }
  }, [apiPaginationResponse]);

  const prepareSections = (data) => {
    if (PageData?.info?.pageType === "player") {
      let sectionD =
        PageData.info.attributes.showOnPlayer == undefined ||
        PageData.info.attributes.showOnPlayer.length == 0
          ? []
          : PageData.info.attributes.showOnPlayer.split();
      let sData = data.filter((ele) => {
        ele = checkAllView(ele);
        return (
          ele.paneType === "section" &&
          ((ele.section.sectionData.data.length &&
            sectionD.includes(ele.section.sectionInfo.code)) ||
            (!!ele.section.sectionData.params &&
              ele.section.sectionData.params.showOnPlayer == "true"))
        );
      });
      setSectionData([...sData]);
      setpaginationData([]);
    } else if (
      PageData?.info?.pageType === "details" &&
      PageData?.tabsInfo?.showTabs === true
    ) {
      let sectionData;
      PageData?.data?.map((eachS) => {
        if (eachS.contentCode === "grouplist_recommendations") {
          sectionData = eachS;
        }
      });
      // console.log(sectionData, "sectionData----")
      setSectionData([sectionData]);
    } else {
      let sData = data?.filter((ele) => {
        ele = checkAllView(ele);
      if(ele?.section?.sectionData?.data?.[0]?.cardType != "banner_poster") {
        if(router?.asPath.includes("search"))
        {
          return (
            ele.paneType === "section" &&
            ele?.section?.sectionData?.data?.length &&
            ele?.section?.sectionInfo?.dataType == "artist"
          );
        }
        else
        {
          return (
            ele.paneType === "section" &&
            ele?.section?.sectionData?.data?.length &&
            ele?.section?.sectionInfo?.dataType != "actor"
          );
        }
       
      }
      else
      { 
        setIsBannersAvailable(true);
      }
      });
      let pData = data?.filter((ele) => {
        return (
          ele.paneType === "section" &&
          ele?.section?.sectionData?.data?.length == 0 &&
          ele?.section?.sectionData?.hasMoreData
        );
      });
      let sectCodes = [];
      data?.map((ele, i) => {
        if (
          ele?.section?.sectionData?.hasMoreData &&
          ele?.section?.sectionData?.lastIndex < 0 &&
          ele.paneType === "section"
        ) {
          !!ele?.section?.sectionData?.section &&
            sectCodes.push(ele?.section?.sectionData?.section);
        }
      });
      setSectionCode([...sectCodes]);
      setSectionData([...sData]);
      setpaginationData([...pData]);
    }
  };

  const checkAllView = (ele) => {
    let cardPerResolution = {
      ...NoOfCardsToRender(ele?.section?.sectionData?.data && ele?.section?.sectionData?.data[0]?.cardType),
    };
    let resolution = Object.keys(cardPerResolution)
      .sort((a, b) => b - a)
      ?.find((item) => item <= windowWidth);
    let cardCount = NoOfCardsToRender(ele?.section?.sectionData?.data &&
      ele?.section?.sectionData?.data[0]?.cardType
    )[resolution]?.slidesPerView;
    if (
      ele?.section?.sectionData?.data?.length > cardCount &&
      ele?.section.sectionControls.showViewAll
    ) {
      // working on this need to make dynamic
      ele.section.sectionControls.showView = true;
    }

    return ele;
  };
  const pagination = useCallback(() => {
    let filteredArray = hasDynamicName.filter((value) =>
      sectionCode.slice(0, 4).includes(value)
    );
    let hasName = filteredArray?.length > 0 ? true : false;
    if (sectionCode.length > 0) {
      let path = getPagePath(router.asPath);
      let params = {
        path: path == "/" || path == "" || !path ? "home" : path,
        count: 24,
        code: sectionCode.slice(0, 4).toString(),
        hasDynamicExpression: hasName,
        offset: -1,
      };
      let url =
        process.env.initJson["api"] +
        "/service/api/v1/section/data?" +
        jsonToQueryParams(params);
      try {
        mutateGetpaginationData(url);
      } catch (e) {}
    }
  }, [mutateGetpaginationData, router.asPath, sectionCode , hasDynamicName]);

  useEffect(() => {
    const scrollHandler = () => {
      const scrolledBottompx =
        document.documentElement.scrollHeight -
        window.innerHeight -
        window.scrollY;
      const scrolledToppx = window.scrollY;

      // const threshold =
      //   document.getElementById("appFooter").scrollHeight - 60 ||
      //   (window.innerWidth < 767 ? 800 : 500);

      if (
        scrolledBottompx !== null &&
        scrolledBottompx < window.innerHeight &&
        scrolledToppx > 150
      ) {
        if (paginationRef.current.started === false) {
          paginationRef.current.started = true;
          pagination();
        }
      }
    };

    document.addEventListener("scroll", scrollHandler);
    return () => {
      document.removeEventListener("scroll", scrollHandler);
    };
  }, [pagination]);

  if (sectionData && sectionData.length == 0) {
    return <></>;
  }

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

  // removing section from dom if data is empty
  const removeSection = (sectionCode) => {
    // updating in store to overcome pagination issues
    const updatedData = {
      ...PageData,
      data: PageData.data.filter((value) => value?.contentCode !== sectionCode),
    };
    dispatch({ type: actions.PageData, payload: updatedData });
  };

  return (
    <CardpreviewContextProvider>
      <SectionsContextProvider>
        {router.asPath === "/favorites" && (
          <span className={` ${styles.mobileBack}`} onClick={onBack}>
            <img
              alt="back"
              className={` ${styles.back}`}
              src={`${ImageConfig.sections.back}`}
            />
            {Sectionsconstant[localLang]?.Watchlist}
          </span>
        )}
        <div
          // className={`${styles.sectionsHome} ${PageData?.banners?.length > 0 || PageData?.info?.code === "search" ? `${styles.banners}` : `${styles.no_banners}`} ${(PageData?.info?.pageType == "details" || PageData?.info?.pageType == "player") && `${styles.tvshow_details}`}`}
          // style={{ marginTop: marginTop }}
          className={`${styles.sectionsHome} ${isBannersAvailable || PageData?.info?.code === "search" ? `${styles.banners}` : `${styles.no_banners}`} ${(PageData?.info?.pageType == "details" || PageData?.info?.pageType == "player") && `${styles.tvshow_details}`}`}
          style={{ marginTop: marginTop }}
        >
          {sectionData?.map((sEle, i) => (
            <div
              className={`${styles.section_wrap}`}
              key={sEle.section.sectionInfo.code}
            >
              {
                <div className={`${styles.section_top}`}>
                  <div className={`${styles.section_title_container}`}>
                    <div className={`${styles.section_title_data}`}>
                      {!!sEle?.section?.sectionControls?.showView ? (
                        <Link
                          href={sEle.section.sectionControls.viewAllTargetPath}
                          className={`${styles.section_viewall}`}
                          onClick={() => {
                            const pPath = router.asPath;
                            const previous_page_path = localStorage.getItem(
                              "Page View"
                            )
                              ? JSON.parse(localStorage.getItem("Page View"))
                                  ?.currentPage
                              : "NA";
                            sendEvent("rail_banner_clicked", {
                              rail_name: sEle.section.sectionInfo.name,
                              content_name: sEle?.section?.sectionData?.data?.[0]?.display?.title || "NA",
                              content_type: sEle?.section?.sectionData?.data?.[0]?.target?.pageAttributes?.mediaContentType || "NA",
                              content_genre: sEle?.section?.sectionData?.data?.[0]?.target?.pageAttributes?.genre?.replace(/[•]/g, ',') || "NA",
                              content_partner_name: sEle?.section?.sectionData?.data?.[0]?.target?.pageAttributes?.networkName || "NA",
                              tab: getItem("tab") || "Home",
                              action: 'View_all'
                              // header_button: getSelectedMenu(router.asPath),
                              // currentScreen: getPagePath(pPath) || "NA",
                              // previousScreen: previous_page_path,
                            });
                          }}
                        >
                        
                        <h2 className={`${styles.section_title}`}>
                          {sEle.section.sectionInfo.name}
                           <span className={`${styles.viewAll_arrow}`}></span>
                        </h2>
                        <div className={`${styles.overlay}`}>
                          <span className={`${styles.viewAll_arrow}`}></span>
                          <span className={`${styles.viewAll}`}>
                            {Sectionsconstant[localLang]?.View_All}
                          </span>
                          </div>
                        </Link>
                      ) : (<div className={`${styles.section_title_df}`}><h2 className={`${styles.section_title} ${props.fromTvShowDetails && sEle.section.sectionInfo.name.toLowerCase()=="you may also like" && styles.youMayAlsoLike}`}>
                        {sEle.section.sectionInfo.name}
                      </h2> </div>) }
                    </div>
                  </div>
                  {/* sEle?.section?.sectionControls?.showViewAll */}
                  {/* </Link> */}
                </div>
              }
              <Curosal
                curosalData={sEle.section}
                PageData={PageData}
                rowIndex={i}
                removeSection={removeSection}
              >
                {" "}
              </Curosal>
            </div>
          ))}
        </div>

        {isPaginationLoading && (
          <div>
            <Skeleton custom={true} type={["section"]} />
          </div>
        )}
      </SectionsContextProvider>
    </CardpreviewContextProvider>
  );
};

export default Sections;
