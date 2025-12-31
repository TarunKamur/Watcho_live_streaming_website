import React, { Fragment } from "react";
import { ImageConfig } from "@/config/ImageConfig";
import Link from "next/link";
import { appConfig } from "@/config/app.config";
import { TvshowDetailsconstant } from "@/.i18n/locale";
import { useStore } from "@/store/store";
import { useWindowSize } from "@/hooks/useWindowSize";
import styles from "./tvshowDetails.module.scss";


function TvShowDetailsPageActions({
  detailsObj,
  addToFavourite,
  navigateTo,
  navigateToSignIn,
  shareDataSet,
  likedcontent
}) {
  const {
    state: { PageData, localLang, userDetails },
  } = useStore();


  const buttons =
    detailsObj?.buttons?.elements?.length > 0
      ? detailsObj?.buttons?.elements
      : [];

      const resumeButtonInfo = detailsObj?.buttons?.elements?.filter(button => button.elementSubtype === 'resume');
      let showSubscribeButton = true;
      if(resumeButtonInfo?.length > 0) {
        showSubscribeButton = false
      }
  const windowSize = useWindowSize();
  return (
    <>
      <Fragment key="mobileActions">
        <div className={`${styles.resume_now_mobile}`}>
          {buttons?.elements?.map(
            (button) =>
              button.elementSubtype == "resume" && (
                <button
                  type="button"
                  className={`btn ${styles.buttons} ${styles.resume_now}  ${styles.seekBarResume} primary br2`}
                  onClick={(e) => navigateTo(button, e)}
                >
                  {/* <img
                    src={`${ImageConfig?.tvShowDetails?.resumeIcon}`}
                    alt="resume"
                  /> */}
                  {button.data}
                  <span className={`${styles.seek_bar} `}>
                    <span
                      className={`${styles.seek_position} `}
                      style={{ width: `${button.seekedValue}%` }}
                    />
                  </span>
                </button>
              )
          )}
        </div>

        <div className={`${styles.actions} ${styles.mobile}`}>
          {/* Buttons start */}
          {buttons?.map((button) => (
            <React.Fragment key={button?.id}>
              {(button.elementSubtype == "trailer" ||
                (button.elementSubtype == "signin" &&
                  button.data.toLowerCase() == "trailer")) && (
                <button
                  type="button"
                  className={` ${styles.buttons} ${styles.trailer}  br2`}
                  onClick={(e) => navigateTo(button, e)}
                >
                  {/* <img
                    className={`${styles.trailer_image}`}
                    src={`${ImageConfig.tvShowDetails.trailerIcon}`}
                    alt="trailer"
                  /> */}
                  {button.data}
                </button>
              )}
              {button.elementSubtype == "signin" &&
                button.data.toLowerCase() != "trailer" && (
                  <button
                    type="button"
                    onClick={navigateToSignIn}
                    className={` ${styles.buttons} ${styles.signin} primary br2`}
                  >
                    {button.data}
                  </button>
                )}
              {button.elementSubtype == "signup" && (
                <Link href="/signup">
                  <button
                    type="button"
                    className={`btn ${styles.buttons} ${styles.signup} primary br2`}
                  >
                    {button.data}
                  </button>
                </Link>
              )}
              {button.elementSubtype == "watchnow" && (
                <button
                  type="button"
                  className={`btn ${styles.buttons} ${styles.watchnow} primary br2`}
                  onClick={(e) => navigateTo(button, e)}
                >
                  {button.data}
                </button>
              )}
              {button.elementSubtype == "watchlive" && (
                <button
                  type="button"
                  className={`btn ${styles.buttons} ${styles.watchnow} primary br2`}
                  onClick={(e) => navigateTo(button, e)}
                >
                  {button.data}
                </button>
              )}
              {button.elementSubtype == "startover" && (
                <button
                  type="button"
                  className={`${styles.buttons} ${styles.startover} primary br2`}
                  onClick={(e) => navigateTo(button, e)}
                >
                  {button.data}
                </button>
              )}
              {button.elementSubtype == "resume" && (
                <button
                  type="button"
                  className={`btn ${styles.buttons} ${styles.resume} ${styles.seekBarResume} primary br2`}
                  onClick={(e) => navigateTo(button, e)}
                >
                  {/* <img
                    src={`${ImageConfig.tvShowDetails.resumeIcon}`}
                    alt="resume"
                  /> */}
                  {button.data}
                  <span className={`${styles.seek_bar} `}>
                    <span
                      className={`${styles.seek_position} `}
                      style={{ width: `${button.seekedValue}%` }}
                    />
                  </span>
                </button>
              )}
              {button.elementSubtype == "watch_latest_episode" && (
                <Link href="/">
                  <button
                    type="button"
                    className={`btn ${styles.buttons} ${styles.watch_latest_episode} primary br2`}
                    onClick={(e) => navigateTo(button, e)}
                  >
                    {/* <img
                      alt="button"
                      src={ImageConfig.tvShowDetails.resumeIcon}
                    /> */}
                    {/* &nbsp;  */}
                    {button.data}
                  </button>
                </Link>
              )}
              {button.elementSubtype == "rent" && (
                // <Link   href='/'>
                <button
                  type="button"
                  className={`btn ${styles.buttons} ${styles.rent} primary br2`}
                  onClick={(e) => navigateTo(button, e)}
                >
                  {button.data}
                </button>
                // </Link>
              )}
              {button.elementSubtype == "buy" && (
                <button
                  type="button"
                  className={`btn ${styles.buttons} ${styles.rent} primary br2`}
                  onClick={(e) => navigateTo(button, e)}
                >
                  {button.data}
                </button>
              )}
              {!!userDetails && showSubscribeButton && button.elementSubtype == "subscribe" && (
                <Link href="/">
                  <button
                    type="button"
                    className={`btn ${styles.buttons} ${styles.subscribe} primary br2`}
                    onClick={(e) => navigateTo(button, e)}
                  >
                    {button.data != "Start Free Trial" && (<img className={styles.crownicon} 
                      src={ImageConfig.tvShowDetails.crownicon} alt="crown_icon" />)}
                    {button.data}
                  </button>
                </Link>
              )}
            </React.Fragment>
          ))}
          {/* Buttons end */}
        </div>

        {windowSize.width < 767 && (
              <>
              {detailsObj?.expiryInfo && (
                          <p className={styles.expiry_info}>
                             <img src={`${appConfig.staticImagesPath}pack-info-icon.svg`} alt="Rentel Info" />
                            {detailsObj.expiryInfo[0]}
                            <span className={`${styles.time_stamp}`}>
                              {detailsObj.expiryInfo[1]}
                            </span>
                          </p>
                        )}
              </>
        )}  


        {!!detailsObj.rentalinfo && (
              <p className={`${styles.rent_info} ${styles.rent_info_mobile}`}>
                <img
                  src={`${appConfig.staticImagesPath}pack-info-icon.svg`}
                  alt="Rentel Info"
                />
                {detailsObj.rentalinfo}
              </p>
            )}            

        <div className={`${styles.mobile_share_controls}`}>
          {detailsObj?.showFavouriteButton && (
            <button
              key="fav-button"
              type="button"
              className={`mobile_button ${styles.buttons} ${styles.fav} br2`}
              onClick={addToFavourite}
            >
              {detailsObj?.isFavourite ? (
                <>
                  <img
                    alt="fav"
                    className={styles.active_fav_icon}
                    src={ImageConfig?.tvShowDetails?.watchlistSelected}
                  />
                  <span className={`btn_text ${styles.fav_text} ${styles.fav_text_active}`}>
                    {TvshowDetailsconstant?.[localLang]?.Mobile.Favourited}
                  </span>
                </>
              ) : (
                <>
                  <img
                    alt="fav"
                    className={styles.fav_icon}
                    src={ImageConfig.tvShowDetails.favorite}
                  />
                  <span className={`btn_text ${styles.fav_text}`}>
                    {TvshowDetailsconstant?.[localLang]?.Mobile?.Favourite}
                  </span>
                </>
              )}
            </button>
          )}
            
    
             {detailsObj?.showLikeButton  && (
        <div className={styles.likeContainer}>
       
      <button
        type="button"
        className={`${styles.buttons} ${styles.like_and_dislike} br2 ${
          detailsObj.reactionType == "1"  ? styles.active : ""
        } ${styles.likeBtn}`}
        onClick={() => likedcontent(detailsObj.reactionType === 1 ? "0" : "1", detailsObj.reactionType === 1 ?  "I_like_it_removed" : "I_like_it_added")}
        >
       {detailsObj.reactionType == "1" ? (
               
               <img
                 src={`${ImageConfig.tvShowDetails.liked}`}
                 className={styles.share_icon}
                 alt="share"
               />
             
               ):(
 
             <img
             src={`${ImageConfig.tvShowDetails.Notabletolike}`}
             className={styles.share_icon}
             alt="share"
           />
             )}
        <span className={`btn_text ${styles.fav_text}`}>I like it</span>
      </button>

    
     
        <button
        type="button"
        className={`${styles.buttons} ${styles.like_and_dislike} br2 ${
          detailsObj.reactionType == "-1"  ? styles.active : ""
        } ${styles.disLikeBtn}`}
        onClick={() => likedcontent(detailsObj.reactionType == -1 ? "0" : "-1", detailsObj.reactionType == -1 ? "Not_for_me_removed" : "Not_for_me_added")}
        >
      
      {detailsObj.reactionType == "-1" ? (
               
               <img
                 src={`${ImageConfig.tvShowDetails.disliked}`}
                 className={styles.share_icon}
                 alt="share"
               /> 
 
             
               ):(
             
             <img
             src={`${ImageConfig.tvShowDetails.notabletodislike}`}
             className={styles.share_icon}
             alt="share"
           />
 
             )}
        <span className={`btn_text ${styles.fav_text}`}>Not for me</span>
      </button>
     
    </div>
  )} 
          {PageData?.shareInfo?.isSharingAllowed && (
            <>
              {/* Only displaying seperator if fav button is present on left */}
              {/* {detailsObj?.showFavouriteButton && (
                <span className={styles.line} />
              )} */}
              <button
                type="button"
                className={`mobile_button ${styles.buttons} ${styles.share} br2`}
                onClick={shareDataSet}
              >
                <img src={`${ImageConfig?.tvShowDetails?.share}`} alt="share" />
                <span
                  className={`btn_text ${styles.fav_text} ${styles.fancy_tool_tip}`}
                >
                  {TvshowDetailsconstant?.[localLang]?.Share}
                </span>
              </button>
            </>
          )}
          
        </div>
      </Fragment>

      <Fragment key="desktopActions">
        <div className={`${styles.actions}`}>
          {/* Buttons start */}
          {buttons?.map((button) => (
            <React.Fragment key={button?.id}>
              {(button.elementSubtype == "trailer" ||
                (button.elementSubtype == "signin" &&
                  button.data.toLowerCase() == "trailer")) && (
                <button
                  type="button"
                  className={` ${styles.buttons} ${styles.trailer}  br2`}
                  onClick={(e) => navigateTo(button, e)}
                >
                  {/* <img
                    className={`${styles.trailer_image}`}
                    src={`${ImageConfig.tvShowDetails.trailerIcon}`}
                    alt="trailer"
                  /> */}
                  {button.data}
                </button>
              )}
              {button.elementSubtype == "signin" &&
                button.data.toLowerCase() != "trailer" && (
                  <button
                    type="button"
                    onClick={navigateToSignIn}
                    className={` ${styles.buttons} ${styles.signin} primary br2`}
                  >
                    {button.data}
                  </button>
                )}
              {button.elementSubtype == "signup" && (
                <Link href="/signup">
                  <button
                    type="button"
                    className={`btn ${styles.buttons} ${styles.signup} primary br2`}
                  >
                    {button.data}
                  </button>
                </Link>
              )}
              {button.elementSubtype == "watchnow" && (
                <button
                  type="button"
                  className={`btn ${styles.buttons} ${styles.watchnow} primary-btn br2`}
                  onClick={(e) => navigateTo(button, e)}
                >
                  
                  {button.data}

                  &nbsp;<img
                      alt="button"
                      src={ImageConfig.tvShowDetails.watchnow}
                    />
                </button>
              )}
              {/* {button.elementSubtype == "watchnow" && (
                <button
                  type="button"
                  className={`btn ${styles.buttons} ${styles.watchnow} ${styles.watchlist} br2`}
                  onClick={(e) => navigateTo(button, e)}
                >
                 <img className={styles.active_fav_icon} src="https://d3tlqkphzi6emv.cloudfront.net/images/watchlist-white.svg" />Watchlist
                </button>
              )}
              {button.elementSubtype == "watchnow" && (
                <button
                  type="button"
                  className={`btn ${styles.buttons} ${styles.watchnow} ${styles.watchlist} br2`}
                  onClick={(e) => navigateTo(button, e)}
                >
                <img className={styles.active_fav_icon} src="https://d3tlqkphzi6emv.cloudfront.net/images/watchlist-white.svg" /> Play Trailer
                </button>
              )} */}
              {button.elementSubtype == "watchlive" && (
                <button
                  type="button"
                  className={`btn ${styles.buttons} ${styles.watchnow} primary br2`}
                  onClick={(e) => navigateTo(button, e)}
                >
                 
                  {button.data}

                  &nbsp;<img
                      alt="button"
                      src={ImageConfig.tvShowDetails.watchnow}
                    />
                </button>
              )}
              {button.elementSubtype == "startover" && (
                <button
                  type="button"
                  className={`${styles.buttons} ${styles.startover} primary br2`}
                  onClick={(e) => navigateTo(button, e)}
                >
                  
                  {button.data}

                  &nbsp;<img
                      alt="button"
                      src={ImageConfig.tvShowDetails.watchnow}
                    />
                </button>
              )}
              {button.elementSubtype == "resume" && (
                <button
                  type="button"
                  className={`btn ${styles.buttons} ${styles.resume} ${styles.seekBarResume} primary br2`}
                  onClick={(e) => navigateTo(button, e)}
                >
                  {/* <img
                    src={`${ImageConfig.tvShowDetails.resumeIcon}`}
                    alt="resume"
                  /> */}
                 
                  {button.data}
                   &nbsp;<img
                      alt="button"
                      src={ImageConfig.tvShowDetails.watchnow}
                    />
                  <span className={`${styles.seek_bar} `}>
                    <span
                      className={`${styles.seek_position} `}
                      style={{ width: `${button.seekedValue}%` }}
                    />
                  </span>
                </button>
              )}
              {button.elementSubtype == "watch_latest_episode" && (
                <Link href="/">
                  <button
                    type="button"
                    className={`btn ${styles.buttons} ${styles.watch_latest_episode} primary br2`}
                    onClick={(e) => navigateTo(button, e)}
                  >
                    {/* <img
                      alt="button"
                      src={ImageConfig.tvShowDetails.resumeIcon}
                    />
                    &nbsp; */}
                   
                    {button.data}
                     &nbsp;<img alt="button" src={ImageConfig.tvShowDetails.watchnow} />
                  </button>
                </Link>
              )}
              {button.elementSubtype == "rent" && (
                // <Link   href='/'>
                <button
                  type="button"
                  className={`btn ${styles.buttons} ${styles.rent} primary br2`}
                  onClick={(e) => navigateTo(button, e)}
                >
                  {button.data}
                </button>
                // </Link>
              )}
              {button.elementSubtype == "buy" && (
                <button
                  type="button"
                  className={`btn ${styles.buttons} ${styles.rent} primary br2`}
                  onClick={(e) => navigateTo(button, e)}
                >
                  {button.data}
                </button>
              )}
              {!!userDetails && showSubscribeButton && button.elementSubtype == "subscribe" && (
                <Link href="/">
                  <button
                    type="button"
                    className={`btn ${styles.buttons} ${styles.subscribe} primary br2`}
                    onClick={(e) => navigateTo(button, e)}
                  >{button.data != "Start Free Trial" && (<img className={styles.crownicon} 
                      src={ImageConfig.tvShowDetails.crownicon} alt="crown_icon" />)}
                    {button.data} 
                  </button>
                </Link>
              )}
            </React.Fragment>
          ))}
          {/* Buttons end */}

          {/* Fav button start */}
          {detailsObj?.showFavouriteButton &&
            appConfig?.detailsPage?.favType == 1 && (
              <button
                type="button"
                key="fav-button"
                className={` ${styles.buttons} ${styles.fav1} br2`}
                onClick={addToFavourite}
              >
                {detailsObj.isFavourite ? (
                  <>
                    <img
                      className={styles.active_fav_icon}
                      src={ImageConfig.tvShowDetails.favoriteActive}
                      alt="favourite"
                    />
                    <span className={`${styles.fav_text}`}>
                      {TvshowDetailsconstant[localLang].watchlistSelected}
                    </span>
                    {/* <span className={`${styles.fancy_tool_tip}`}>
                      {
                        TvshowDetailsconstant[localLang].Fancy_tool_tip
                          .Favourited
                      }
                    </span> */}
                  </>
                ) : (
                  <>
                    <img
                      className={`${styles.fav_icon}`}
                      src={`${ImageConfig.tvShowDetails.watchlistWhite}`}
                      alt="favourite"
                    />
                    <span className={`${styles.fav_text}`}>
                      {TvshowDetailsconstant[localLang].Favourite}
                    </span>
                    {/* <span className={`${styles.fancy_tool_tip}`}>
                      {
                        TvshowDetailsconstant[localLang].Fancy_tool_tip
                          .Favourite
                      }
                    </span> */}
                    {" "}
                  </>
                )}
              </button>
            )}

          {detailsObj.showFavouriteButton &&
            appConfig?.detailsPage?.favType == 2 && (
              <button
                type="button"
                className={`${styles.buttons} ${styles.share} br2`}
                onClick={addToFavourite}
              >
                {detailsObj.isFavourite ? (
                  <>
                    <img
                      className={styles.active_fav_icon}
                      src={ImageConfig.tvShowDetails.watchlistSelected}
                      alt="favourite"
                    />
                    <span className={styles.fancy_tool_tip}>
                      {TvshowDetailsconstant?.[localLang].Favourited}
                    </span>
                  </>
                ) : (
                  <>
                    <img
                      className={styles.fav_icon}
                      src={ImageConfig.tvShowDetails.watchlistWhite}
                      alt="favourite"
                    />
                    <span className={styles.fancy_tool_tip}>
                      {TvshowDetailsconstant?.[localLang]?.Favourite}
                    </span>
                  </>
                )}
              </button>
            )}
          {/* Fav button end */}
          {/* Fav button end */}
          {detailsObj?.showLikeButton && (
            <button
              type="button"
              className={`${styles.buttons} ${styles.like_and_dislike} br2`}
              
            >
             <button
               type="button"
               onClick={() => likedcontent(detailsObj.reactionType === 1 ? "0" : "1", detailsObj.reactionType === 1 ?  "I_like_it_removed" : "I_like_it_added")}
               style={{ background: 'none' }}
               className={styles.lyk_dislyk_btn}
             >
                {detailsObj.reactionType == "1" ? (
                  <button  className={styles.btns}>
                    <img
                      src={`${ImageConfig.tvShowDetails.liked}`}
                      className={styles.share_icon}
                      alt="share"
                    />
                    <span className={styles.fancy_tool_tip}>
                    {TvshowDetailsconstant?.[localLang]?.Liked}
                    </span>
                  </button>
                ):(
                  <button  className={styles.btns}  >
                    <img
                      src={`${ImageConfig.tvShowDetails.Notabletolike}`}
                      className={styles.share_icon}
                      alt="share"
                   />
                    <span className={styles.fancy_tool_tip}>
                    {TvshowDetailsconstant?.[localLang]?.Like}
                    </span>
                  </button>
                )}
              </button>
              <button
                 type="button"
                 onClick={() => likedcontent(detailsObj.reactionType == -1 ? "0" : "-1", detailsObj.reactionType == -1 ? "Not_for_me_removed" : "Not_for_me_added")}
                 style={{ background: 'none' }}
                 className={styles.lyk_dislyk_btn}
              >
                {detailsObj.reactionType == "-1" ? (
                  <button className={styles.btns}>
                    <img
                      src={`${ImageConfig.tvShowDetails.disliked}`}
                      className={styles.share_icon}
                      alt="share"
                    />
                    <span className={styles.fancy_tool_tip}>
                     {TvshowDetailsconstant?.[localLang]?.Disliked}
                    </span> 
                  </button>
                ):(
                  <button className={styles.btns}>
                    <img
                    src={`${ImageConfig.tvShowDetails.notabletodislike}`}
                    className={styles.share_icon}
                    alt="share"
                  />
                  <span className={styles.fancy_tool_tip}>
                     {TvshowDetailsconstant?.[localLang]?.Dislike}
                    </span> 
                 </button>
               )}
                 
              </button>
              {/* <span className={styles.fancy_tool_tip}>
                {TvshowDetailsconstant?.[localLang]?.Share}
              </span> */}
            </button>
          )}
          {PageData?.shareInfo?.isSharingAllowed && (
            <button
              type="button"
              className={`${styles.buttons} ${styles.share} br2`}
              onClick={(e) => navigateTo({ elementSubtype: "Share" }, e)}
            >
              <img
                src={`${ImageConfig.tvShowDetails.share}`}
                className={styles.share_icon}
                alt="share"
              />
              <span className={styles.fancy_tool_tip}>
                {TvshowDetailsconstant?.[localLang]?.Share}
              </span>
            </button>
          )}
   
          {detailsObj?.expiryInfo && (
            <p className={styles.expiry_info}>
              <img src={`${appConfig.staticImagesPath}pack-info-icon.svg`} alt="Rentel Info" />
              {detailsObj.expiryInfo[0]}
              <span className={`${styles.time_stamp}`}>
                {detailsObj.expiryInfo[1]}
              </span>
            </p>
          )}
          
          {detailsObj?.coming_soon && (
            <p className={styles.coming_soon_section}>
              <img src={`${ImageConfig.tvShowDetails.comingSoon}`} />
              {detailsObj.coming_soon}
            </p>
          )}
        </div>
      </Fragment>
    </>
  );
}

export default TvShowDetailsPageActions;
