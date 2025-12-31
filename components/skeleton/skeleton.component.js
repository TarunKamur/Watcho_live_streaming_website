import React, { useEffect, useState } from "react";
import styles from "@/components/skeleton/skeleton.module.scss";
import PageLoader from "../loader/page-loder.component";

// Pagepath :string
// custom : Boolean
// type : []
const Skeleton = ({ pagePath, custom, type }) => {
  const [checKpageType, setpageType] = useState("content");
  const contentpagepath = ["home", "live-tv"];
  const listpagepath = ["movies", "section"];
  const detailspagepath = ["movie", "tvshow"];
  const playerpagepath = ["vod/play", "tvshow/play", "play", "movie/play"];
  const tvguidepagepath = ["tv-guide", "tvguide"];
  const cardS = [0, 1, 2, 3, 4, 5];
  const videaplayercards = [0, 1, 2, 3, 4, 5];
  const sectionRows = [1];

  // tvguide data
  const sectionlis = [0, 1, 2, 3, 4, 5, 6];
  const tvcard = [0, 1, 2, 3, 4];
  useEffect(() => {
    if (!!pagePath) {
      if (pagePath === "") {
        setpageType("content");
      } else if (contentpagepath.some((path) => pagePath.includes(path))) {
        setpageType("content");
      } else if (listpagepath.some((path) => pagePath.includes(path))) {
        setpageType("list");
      } else if (playerpagepath.some((path) => pagePath.includes(path))) {
        setpageType("player");
      } else if (detailspagepath.some((path) => pagePath.includes(path))) {
        setpageType("details");
      } else if (tvguidepagepath.some((path) => pagePath.includes(path))) {
        setpageType("tvguide");
      } else {
        setpageType("content");
      }
    }
  }, [pagePath]);

  const Banners = () => {
    return (
      <div>
        <div className={`${styles.banners_main}`}>
          <div className={`${styles.section} ${styles.banners}`}>
            <div className={`${styles.card}`}>
              <div className={`${styles.card_inner}`}>
                <div className={`${styles.banner_Details}`}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };
  const Sections = () => {
    return (
      <div>
        <div className={`${styles.section_main}`}>
          {sectionRows.map((row, i) => {
            return (
              <div className={`${styles.section}`} key={i}>
                <h1></h1>
                {cardS.map((card, j) => {
                  return (
                    <div className={`${styles.card}`} key={j}>
                      <div className={`${styles.card_inner}`}></div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const Tvshow = () => {
    return (
      <div>
        <div className={`${styles.tvshow_details}`}>
          <div className={`${styles.section} ${styles.banners}`}>
            <div className={`${styles.card}`}>
              <div className={`${styles.card_inner}`}>
                <div className={`${styles.banner_Details}`}>
                  <h1></h1>
                  <h6></h6>
                  <p></p>
                  <h1></h1>
                  <div className={`${styles.buttons}`}>
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const List = () => {
    return (
      <div>
        <div className={`${styles.section_main}`}>
          {sectionRows.map((row, i) => {
            return (
              <div className={`${styles.section}`} key={i}>
                {cardS.map((card, j) => {
                  return (
                    <div className={`${styles.card}`} key={j}>
                      <div className={`${styles.card_inner}`}></div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const Playerleft = () => {
    return (
      <div>
        <div className={`${styles.player_left}`}>
          <div className={`${styles.player}`}></div>
          <div className={`${styles.player_info}`}>
            {/* <div className={`${styles.player_thumb}`}></div> */}
            <div className={`${styles.player_right_info}`}>
              <PageLoader isBackgroundBlur />
              {/* <h1></h1>
                <h6></h6>
                <p></p> */}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const PlayerRight = () => {
    return (
      <div>
        <div className={`${styles.player_right}`}>
          <div className={`${styles.suggestions}`}>
            <div className={`${styles.section}`}>
              <div className={`${styles.card_data}`}>
                <div className={`${styles.tabs}`}>
                  <span className={`${styles.tab}`}></span>
                  <span className={`${styles.tab}`}></span>
                  <span className={`${styles.tab}`}></span>
                </div>
                {videaplayercards.map((card, index) => (
                  <div className={`${styles.card}`} key={index}>
                    <div className={`${styles.card_inner}`}></div>
                    <div className={`${styles.card_info}`}>
                      <h1></h1>
                      <h6></h6>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const Tvguide = () => {
    return (
      <div style={{ width: "100%" }}>
        <div className={`${styles.skeleton_tvguide}`}>
          {sectionlis.map((d, i) => {
            return (
              <div className={`${styles.tvguide}`} key={i}>
                <div className={`${styles.channel_img}`}></div>
                <div className={`${styles.channels}`}>
                  {tvcard.map((data, j) => {
                    return (
                      <div className={`${styles.channel_names}`} key={j}></div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };
  if (custom == true) {
    return (
      <>
        {type.map((ele, i) => {
          if (ele === "section") {
            return (
              <div key={i} className={`${styles.list}`}>
                <Sections />
              </div>
            );
          } else if (ele === "list") {
            return (
              <div key={ele}>
                <List />
              </div>
            );
          }
        })}
      </>
    );
  }

  return (
    <div>
      {checKpageType === "content" && (
        <>
          <Banners />
          <Sections />
        </>
      )}
      {checKpageType === "list" && (
        <div className={`${styles.list}`}>
          <Sections />
          <Sections />
        </div>
      )}
      {checKpageType === "details" && (
        <>
          <Tvshow />
          <Sections />
        </>
      )}
      {checKpageType === "player" && (
        <div className={`${styles.skeleton_player}`}>
          <Playerleft />
          {/* <PlayerRight/>   */}
        </div>
      )}
      {checKpageType === "tvguide" && (
        <div>
          <Tvguide />
        </div>
      )}
    </div>
  );
};

export default Skeleton;
