import { getAbsolutePath } from "@/services/user.service";
import { useEffect, useRef, useState } from "react";
import styles from "./CenterBanners.module.scss";
import Link from "next/link";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";
import "swiper/css/navigation";
import Image from "next/image";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import ShakaBannerVideo from "@/components/bannersV2/ShakaBannerVideo.component";
import { BannerImage } from "./bannerImage";
import { getResolution } from "@/services/utility.service";
import { sendEvent } from "@/services/analytics.service";
import { getItem, setItem } from "@/services/local-storage.service";

const BannerWrappper = (props) => {
  const { item , index} = props;
  // const _isblank = item.isInternal ? "_self" : "_blank";
  const _isblank = item.isInternal ? "_self" : "_self";
  let redirectURL = item?.target?.path;
  if (
    window.innerWidth >= 768 &&
    item?.target?.pageAttributes?.detailPagePath
  ) {
    redirectURL = item?.target?.pageAttributes?.detailPagePath;
  }
  return (
    <Link
      href={redirectURL || "/"}
      target={_isblank}
      onClick={() => {
        setItem("playerSource", "home_banner");
        setItem("contentSectionName", "banner");

        sendEvent("top_banner_clicked", {
          content_name: item?.display?.title,
          content_type: item?.target?.pageAttributes?.contentType,
          content_partner_name: item?.target?.pageAttributes?.networkName,
          content_genre: item?.target?.pageAttributes?.genre?.replace(
            /[•]/g,
            ","
          ),
          tab: getItem("tab") || "Home",
          rail_name: "top_banner",
          ctEventDataParam: {
            tab: getItem("tab") || "Home",
            category_name:"banner",
            category_postion: index || "0"
          }
        });
      }}
    >
      {props.children}
    </Link>
  );
};

const CenterBanner = ({ bannerslist, addToFavourite }) => {
  const [banners, setbanners] = useState([]);
  const [isbannerVideo, setIsbannerVideo] = useState(null);
  const imageElementRef = useRef(null);
  const slickSlider = useRef(null);
  const videoTimeout = useRef(null);
  const [isSingleBanner, setIsSingleBanner] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  // const dotsContainerRef = useRef(null);
  // const DOT_WIDTH = 18; // Approx width + margin of one dot
  // const VISIBLE_DOTS = 5;
  const dotsContainerRef = useRef(null);
  const DOT_WIDTH = 16; // dot + margin
  const VISIBLE_DOTS = 5;

  useEffect(() => {
    const container = dotsContainerRef.current;
    if (!container) return;

    const totalDots = banners.length;

    // The center index of visible window
    const centerOffset = Math.floor(VISIBLE_DOTS / 2);

    // Calculate scroll start index
    let scrollIndex = activeSlide - centerOffset;

    // Clamp to start and end
    scrollIndex = Math.max(0, scrollIndex);
    scrollIndex = Math.min(scrollIndex, totalDots - VISIBLE_DOTS);

    const shift = scrollIndex * DOT_WIDTH;

    container.style.transform = `translateX(-${shift}px)`;
  }, [activeSlide, banners.length]);

  // useEffect(() => {
  //   const container = dotsContainerRef.current;
  //   const totalDots = banners.length;
  //   if (!container || totalDots <= VISIBLE_DOTS) return;

  //   let shiftIndex = activeSlide - Math.floor(VISIBLE_DOTS / 2);

  //   // Clamp the index so it doesn't go out of range
  //   shiftIndex = Math.max(0, Math.min(shiftIndex, totalDots - VISIBLE_DOTS));

  //   const shiftX = shiftIndex * DOT_WIDTH;

  //   container.style.transform = `translateX(-${shiftX}px)`;
  // }, [activeSlide, banners.length]);

  // useEffect(() => {
  //   const container = dotsContainerRef.current;
  //   if (!container) return;

  //   const totalDots = banners.length;
  //   const maxShift = (totalDots - VISIBLE_DOTS) * DOT_WIDTH;

  //   let centerIndex = activeSlide - Math.floor(VISIBLE_DOTS / 2);
  //   centerIndex = Math.max(0, centerIndex);
  //   centerIndex = Math.min(centerIndex, totalDots - VISIBLE_DOTS);

  //   const shiftX = centerIndex * DOT_WIDTH;

  //   container.style.transform = `translateX(-${shiftX}px)`;
  // }, [activeSlide, banners.length]);

  // useEffect(() => {
  //   const dots = document.querySelectorAll("#slickDots li");
  //   const total = dots.length;
  //   const start = Math.max(0, activeSlide - 2);
  //   const end = Math.min(total - 1, activeSlide + 2);

  //   dots.forEach((dot, index) => {
  //     dot.style.display = (index >= start && index <= end) ? "inline-block" : "none";
  //   });
  // }, [activeSlide]);

  useEffect(() => {
    if (bannerslist && Object?.keys(bannerslist).length > 0) {
      const wbanners = bannerslist?.map((ele) => ({
        ...ele,
        videoAvilable: ele?.videoAvilable || false,
      }));
      setbanners(wbanners);
      //setting banner video as muted when mounted
      sessionStorage.setItem("isMutedSessionStored", true);
      if (Object?.keys(bannerslist)?.length === 1) {
        setIsSingleBanner(true);
      }
    }
  }, [bannerslist]);

  const getImagePath = (path) => {
    try {
      return !!path ? getAbsolutePath(path) : "";
    } catch (e) {}
  };

  const handleResize = () => {
    let resolution = getResolution();
    if (resolution.width > 991) streamEnded();
  };

  const cntrlImgdisplay = (setdisplay) => {
    if (imageElementRef.current) {
      imageElementRef.current.style.display = setdisplay;
    }
  };

  const onInitalization = () => {
    setTimeout(() => {
      checkIsVideoAvailable(0);
    }, 100);
  };

  var settings = {
    className: "center",
    centerMode: true,
    infinite: isSingleBanner ? false : true,
    centerPadding: "300px",
    slidesToShow: 1,
    slidesToScroll: 1,
    dots: true,
    arrows: false,
    lazyLoad: false,
    autoplay: true,
    speed: 500,
    // autoplaySpeed: 2500,
    // afterChange: (current) => checkIsVideoAvailable(current),
    beforeChange: (current, next)=> {
      setActiveSlide(next);
      checkIsVideoAvailable(next);
    },
    // afterChange: (current) => {
    //   setActiveSlide(current);
    //   checkIsVideoAvailable(current);

    //   let scrollIndex = current - Math.floor(VISIBLE_DOTS / 2);
    //   scrollIndex = Math.max(0, scrollIndex);
    //   scrollIndex = Math.min(scrollIndex, totalDots - VISIBLE_DOTS);

    //   setDotIndex(scrollIndex);
    // },

    appendDots: () => {
      return (
        <div
          className={styles.slickdots}
          style={{
            width: `${DOT_WIDTH * VISIBLE_DOTS}px`,
            overflow: "hidden",
            margin: "0 auto",
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
          }}
        >
          <ul
            ref={dotsContainerRef}
            style={{
              display: "flex",
              transition: "transform 0.3s ease",
              padding: 0,
              margin: 0,
              listStyle: "none",
              position: "relative",
              top: "5px",
            }}
          >
            {banners.map((_, i) => {
              const isActive = i === activeSlide;
              return (
                <li
                  key={i}
                  onClick={() => slickSlider.current?.slickGoTo(i)}
                  style={{
                    display: "inline-block",
                    margin: "0 4px",
                    cursor: "pointer",
                  }}
                >
                  {/* <button
                className={`dot-btn ${isActive ? "active-dot" : ""}`}
                style={{
                background: isActive ? "#fff" : "#888",
                transform: isActive ? "scale(1.5)" : "scale(1)",}}
              ></button> */}
                  <button
                    className="dot-btn"
                    style={{
                      background: isActive ? "#fff" : "#888",
                      transform: isActive ? "scale(1.5)" : "scale(1)",
                      transition:
                        "transform 0.3s ease, background-color 0.3s ease",
                      width: "10px",
                      height: "10px",
                      borderRadius: "50%",
                      border: "none",
                      padding: "0",
                      cursor: "pointer",
                    }}
                  ></button>
                </li>
              );
            })}
          </ul>
        </div>
      );
    },

    onInit: () => onInitalization(),
    customPaging: (i) => <button>{i + 1}</button>,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          centerPadding: "0px",
        },
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          centerPadding: "0px",
        },
      },
      {
        breakpoint: 480,
        settings: {
          className: "center",
          centerMode: true,
          infinite: isSingleBanner ? false : true,
          centerPadding: "40px",
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  };

  const checkIsVideoAvailable = (currentIndex) => {
    //clearing old video banner if applicable
    setIsbannerVideo(null);
    //clearing video timeout
    clearTimeout(videoTimeout.current);
    videoTimeout.current = null;

    const resolution = getResolution();
    if (currentIndex === 0) {
      window.addEventListener("resize", handleResize);
    }
    const currentBanner = banners?.[currentIndex];
    if (currentBanner?.videoAvilable && resolution.width > 991) {
      slickSlider?.current?.slickPause();
      videoTimeout.current = setTimeout(() => {
        slickSlider?.current?.slickPause();
        setIsbannerVideo(currentBanner);
      }, 3000);
    } else {
      slickSlider?.current?.slickPlay();
    }
  };

  const streamEnded = () => {
    setIsbannerVideo(null);
    cntrlImgdisplay("block");
    //pushing slide to next slide
    // slickSlider?.current?.slickGoTo(
    //   slickSlider?.current?.innerSlider?.state?.currentSlide + 1,
    //   true
    // );
    //resume play
    slickSlider?.current?.slickPlay();
  };

  if (banners && banners.length == 0) {
    return <></>;
  }

  return (
    <div className="banners_wrap">
      <span className={styles.banner_bottom_gradient}></span>
      <div className={styles.banner_cont} id="banner_cont">
        <Slider {...settings} ref={slickSlider}>
          {banners?.map((item, index) => (
            <div key={index}>
              <BannerWrappper item={item} index={index}>
                {isbannerVideo &&
                item.videoAvilable &&
                item.id === isbannerVideo?.id &&
                isbannerVideo?.params?.streamUrl ? (
                  <div
                    className={`${styles.JWPlayers_parent} ${styles.img_remvZIndex}`}
                  >
                    <ShakaBannerVideo
                      item={item}
                      streamPath={{
                        streamUrl: isbannerVideo?.params?.streamUrl,
                        imageUrl: item.imageUrl,
                        isbannerVideo: isbannerVideo,
                      }}
                      streamEnd={streamEnded}
                    />
                  </div>
                ) : (
                  <BannerImage
                    item={item}
                    addToFavourite={addToFavourite}
                    index={index}
                  />
                )}
              </BannerWrappper>
            </div>
          ))}
        </Slider>
      </div>
    </div>
  );
};

export default CenterBanner;
