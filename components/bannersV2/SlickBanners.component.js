import { getAbsolutePath } from "@/services/user.service";
import { useEffect, useRef, useState } from "react";
import styles from "./SlickBanners.module.scss";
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
import { setItem } from "@/services/local-storage.service";
import { analyticsForMyReco } from "@/services/myReco.service";
import { useRouter } from "next/router";

const BannerWrappper = (props) => {
  const { item } = props;
  const _isblank = item.isInternal ? "_self" : "_blank";

  const router = useRouter();

  const sendAnalytics = (bannerImage) => {
    // console.log(bannerImage, "bannerImage---");
    sendEvent("banner_clicked", {
      //before event name is carousel clicked
      TopNavigationName: localStorage.getItem("tab") || "Home",
      contentTitle:
        bannerImage?.title && bannerImage.title.trim()
          ? bannerImage.title
          : "NA",
      redirection_link: bannerImage?.target?.path,
    });
    sendMyrecoAnalytics();
  };

  const sendMyrecoAnalytics = () => {
    let carouselPosition = 0;
    let contentPosition = props?.index;
    carouselPosition = carouselPosition?.toString() || "";
    contentPosition = contentPosition?.toString() || "";
    const myRecoAnalyticsData = {
      contentPath: props?.item?.target?.path.replace(/^\/+/, ""),
      carouselPosition,
      contentPosition,
      trackingId: "",
      originName: "Banner",
    };
    const pagePath = {
      dataType: "",
      pagePath: router?.asPath,
    };
    analyticsForMyReco(myRecoAnalyticsData, pagePath);
  };

  return (
    <Link
      href={item.target.path}
      target={_isblank}
      aria-label="banner"
      onClick={() => sendAnalytics(item)}
    >
      {props.children}
    </Link>
  );
};

const SlickBanners = ({ bannerslist }) => {
  const [banners, setbanners] = useState([]);
  const [isbannerVideo, setIsbannerVideo] = useState(null);
  const imageElementRef = useRef(null);
  const slickSlider = useRef(null);
  const videoTimeout = useRef(null);
  const bannerInnerWidth = window.innerWidth;

  useEffect(() => {
    if (bannerslist) {
      const wbanners = bannerslist?.map((ele) => ({
        ...ele,
        imageUrl: getImagePath(ele.imageUrl),
        videoAvilable: !!ele.params?.streamUrl?.length,
      }));
      setbanners(wbanners);
      //setting banner video as muted when mounted
      sessionStorage.setItem("isMutedSessionStored", true);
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

  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    fade: true,
    autoplay: true,
    autoplaySpeed: 5000,
    afterChange: (current) => checkIsVideoAvailable(current),
    onInit: () => onInitalization(),
    appendDots: (dots) => (
      <div id="slickDots">
        <ul> {dots} </ul>
      </div>
    ),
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
    const currentBanner = banners[currentIndex];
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
    slickSlider?.current?.slickGoTo(
      slickSlider?.current?.innerSlider?.state?.currentSlide + 1,
      true
    );
    //resume play
    slickSlider?.current?.slickPlay();
  };

  if (banners && banners.length == 0) {
    return <></>;
  }

  return (
    <div className={styles.banners_wrap}>
      {/* <span className={styles.banner_bottom_gradient}></span> */}
      <div className={styles.banner_cont} id="banner_cont">
        <Slider {...settings} ref={slickSlider}>
          {banners.map((item) => (
            <div key={item.id}>
              <BannerWrappper item={item}>
                {!isbannerVideo && <BannerImage item={item} />}
                {isbannerVideo &&
                  item.videoAvilable &&
                  item.id === isbannerVideo?.id &&
                  isbannerVideo?.params?.streamUrl && (
                    <div
                      className={`${styles.JWPlayers_parent} ${styles.img_remvZIndex}`}
                      style={{ height: bannerInnerWidth * 0.4375 + "px" }}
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
                  )}
              </BannerWrappper>
            </div>
          ))}
        </Slider>
      </div>
    </div>
  );
};

export default SlickBanners;
