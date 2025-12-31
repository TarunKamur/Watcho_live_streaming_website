import React, { useState, useEffect, Fragment } from "react";
import styles from "./CenterBanners.module.scss";
import Image from "next/image";
import { appConfig } from "@/config/app.config";
import { getAbsolutePath } from "@/services/user.service";
import { ImageConfig } from "@/config/ImageConfig";
import { sendEvent } from "@/services/analytics.service";
import { useRouter } from "next/navigation";
import { useStore, actions } from "@/store/store";
import { getItem } from "@/services/local-storage.service";
import { TvshowDetailsconstant } from "@/.i18n/locale";
import { crossGatewayHandling } from "@/services/utility.service";
import dynamic from "next/dynamic";
const PopupModal = dynamic(() => import("../popups/generic/popup-modal"));
export const BannerImage = ({ index,item,addToFavourite }) => {

  const { dispatch,  state: { localLang , userDetails}, } = useStore();
  const [popupData, setPopUpData] = useState({});
  const loaderProp = ({ src }) => {
    return src;
  };
  const getImagePath = (path) => {
    try {
      return !!path ? getAbsolutePath(path) : "";
    } catch (e) {}
  };

  const [itemDetails, setItemDetails] = useState({});

  useEffect(() => {
    let itemDetailsObj = {};
    if(item){
      itemDetailsObj.isFavourite = item?.isFavourite;
      item?.hover?.elements?.map((element, index) => {
        if (element.key === 'titleImage' && element.value) {
          itemDetailsObj.titleImage = element.value;
        }
        if (element.key === 'pgRating' && element.value) {
          itemDetailsObj.pgRating = element.value;
        }
        if (element.key === 'subtitle1' && element.value) {
          itemDetailsObj.subtitle1 = element.value;
        } 
        if (element.key === 'bannerButtonText' && element.value) {
          itemDetailsObj.bannerButtonText = element.value;
        }
      });
      itemDetailsObj.genre = item?.target?.pageAttributes?.genre;
      setItemDetails(itemDetailsObj);
    }
  }, [item]);

  const router = useRouter();
  const handleEvent = (event, item, bannerButtonText) => {
    event.preventDefault();
    sendEvent("click_event", {
      button_label : bannerButtonText[0]?.toUpperCase() + bannerButtonText?.substring(1)?.replace(/\s+/g, '_').toLowerCase(),
      content_name: item?.display?.title,      
      content_type: item?.target?.pageAttributes?.contentType,
      content_partner_name: item?.target?.pageAttributes?.networkName,
      content_genre: item?.target?.pageAttributes?.genre?.replace(/[•]/g, ','),
      tab: getItem("tab") || "Home",
      rail_name: "top_banner",
    });
    if(itemDetails?.bannerButtonText === "Sign In"){
    sendEvent("Onboarding_Started", { ctEventDataParam: {
        content_id: item?.target?.pageAttributes?.id,
        content_title:item?.display?.title,
        content_genre: item?.target?.pageAttributes?.genre?.replace(/[•]/g, ',') ||"NA",
    } });
  }

    dispatch({ type: actions.navigateFrom, payload: "/" });
    if(item?.target?.path === "buy/packages-list" && userDetails?.packages?.length > 0){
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
        router.push(item?.target?.path || "/signin")
      }
    }else{
      router.push(item?.target?.path || "/signin")
    }
  };
  const handleClose = () => {
    setPopUpData({});
  };

  return (
    <>
      <div className={`${styles.imgContainer} ${styles[item.customClass]}`}>
        <Image
          fill
          sizes="100vw"
          loader={loaderProp}
          // handling empty images urls
          src={
            item?.display?.imageUrl !== ""
              ? getImagePath(item?.display?.imageUrl)
              : `${appConfig.staticImagesPath}default-banner.png`
          }
          id={`img_bannerImg_${item.id}`}
          className={styles.img_responsive}
          alt={`Banner ${item.id}`}
          onError={({ currentTarget }) => {
            currentTarget.onerror = null; // prevents looping
            currentTarget.srcset = `${appConfig.staticImagesPath}default-banner.png`;
          }}
        />
        <div className="banner_data">
          <div className={styles.banner_about}>
              {itemDetails?.titleImage && ( 
                  <span>
                    <img
                    src={getImagePath(itemDetails?.titleImage)}
                    alt="banner_previewimage"
                    />
                  </span>
                )
              }
              <div className={styles.banner_description}>
              {itemDetails?.pgRating && ( 
                <span className={styles.movie_agelimit}>{itemDetails?.pgRating}</span>
              )}
              {itemDetails?.genre &&
                (() => {
                  const genreArray = itemDetails?.genre?.split(/ • |,/);
                  const filteredArray = window.innerWidth < 768 ? genreArray.slice(0, 2) : genreArray;
                  return filteredArray.map((each, index) => (
                    each && 
                      <Fragment key={index}>
                        &nbsp; &#8226; &nbsp;
                        <span>{each}</span>
                      </Fragment>
                  ))
                })()}            
                {itemDetails?.subtitle1 &&
                (() => {
                  let bulletPoints = itemDetails?.subtitle1
                    ?.replace(/ • /g, " | ")
                    ?.split(" | ");
                  if (
                    itemDetails?.pgRating ===
                    bulletPoints?.[bulletPoints.length - 1]
                  ) {
                    bulletPoints = bulletPoints?.slice(
                      0,
                      bulletPoints.length - 1
                    );
                  }
                  // if(window.innerWidth < 767){
                  //   bulletPoints = bulletPoints?.slice(0, 3);
                  // }
                  // console.log(bulletPoints);
                  bulletPoints = bulletPoints?.slice(0, 3);
                  const year = bulletPoints.filter((each) => {
                    return each == Number(each);
                  });
                  // console.log(year);
                  return (
                    <>
                      {/* {bulletPoints?.map((point, index) => ( */}
                      {year.length > 0 && (
                        <Fragment key={index}>
                          &nbsp; &#8226; &nbsp;
                          <span>{year[0]}</span>
                        </Fragment>
                      )}
                      {/* ))} */}
                    </>
                  );
                })()}
            </div>
            <div className={styles.banner_buttons}>
              {itemDetails?.bannerButtonText && (
                    <button className={styles.watchnow_btntxt} onClick={(e) => handleEvent(e, item, itemDetails?.bannerButtonText)}>
                      { itemDetails?.bannerButtonText === "Subscribe" && 
                      (<img className={styles.crownicon} src={`${ImageConfig.tvShowDetails.crownicon}`} alt="crown_icon" />)}  
                        <span>{itemDetails?.bannerButtonText}</span>
                        &nbsp;{itemDetails?.bannerButtonText === "Watch Now" && (
                          <img src={`${ImageConfig.tvShowDetails.watchnow}`} alt="watchnow" />
                        )}
                    </button>
                  )
                }
                <button className={styles.mybingelist_btn} onClick={(e) => addToFavourite(e, item, index)}>
                  {item?.isFavourite == true ? (
                  <>
                    <img src={`${ImageConfig.tvShowDetails.watchlistSelected}`} alt="favourite" />
                    <span className={styles.fancy_tool_tip}>
                        {TvshowDetailsconstant?.[localLang]?.Favourited}
                      </span>
                  </> 
                  ) : (
                    <>
                    <img src={`${ImageConfig.tvShowDetails.favorite}`} alt="favourite" />
                    <span className={styles.fancy_tool_tip}>
                        {TvshowDetailsconstant?.[localLang]?.Favourite}
                      </span>
                    </>
                    
                  )}

                </button>  
              </div>        
          </div>
        </div>
      </div>
      {popupData.isActive && popupData.type === "upgradePlan" && (
        <PopupModal popupData={popupData} />
      )}
    </>
  );
};
