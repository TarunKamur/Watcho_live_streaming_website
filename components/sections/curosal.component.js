import { Swiper, SwiperSlide } from "swiper/react";
import { useEffect, useState, useRef } from "react";
import { Navigation, FreeMode } from "swiper/modules";
import styles from "@/components/sections/sections.module.scss";
import Skeleton from "../skeleton/skeleton.component";

import Card from "@/components/cards/card.component";
import {
  NoOfCardsToRender,
  cardsRatio,
  getAvaliableCardTypes,
} from "@/services/cards.service";
import { debounceFunction } from "@/services/utility.service";
import usePostApiMutate from "@/hooks/usePostApidata";

function Curosal({ curosalData, PageData, rowIndex, removeSection }) {
  const prevRef = useRef(null);
  const nextRef = useRef(null);
  const [sData, setSectionData] = useState(null);
  const [cType, setCType] = useState("sheet_poster");
  const [swiperRef, setSwiperRef] = useState(null);
  const [breakpoints, setBreakpoints] = useState(null);
  const [nofcardsperSlide, setNumberofcardsperSlide] = useState(0);
  const carouselRef = useRef();
  const [deleteCardIndex, setDeleteCardIndex] = useState(null);
  const { mutate: deleteCard, data: deleteCardResponse } = usePostApiMutate();

  // To handle cards spacing in carousel when images of 1-10 numbers are appeared
  const topTenSections = [
    "top-10",
    "top-10-landscape",
    "top-10-movies",
    "top10-haryanvi",
    "demo-top10",
    "demo-top10-landscape"
  ]; 

  useEffect(() => {
    let cardAllType = getAvaliableCardTypes();

    setCType(
      cardAllType.includes(curosalData.sectionData.data[0].cardType)
        ? curosalData.sectionData.data[0].cardType
        : "sheet_poster"
    );
    let no_of_cards_render = NoOfCardsToRender(
      curosalData.sectionData.data[0].cardType,
      curosalData.sectionData.data[0]
    );
    setBreakpoints(no_of_cards_render);
    setSectionData({ ...curosalData });
    let debouncFunc = debounceFunction(set_hover_class_data, 500);
    const resizeObserver = new ResizeObserver(() => {
      debouncFunc(no_of_cards_render);
    });
    if (carouselRef.current) resizeObserver.observe(carouselRef.current);
    return () => {
      resizeObserver.disconnect();
    };
  }, [curosalData]);

  useEffect(() => {
    if (deleteCardResponse?.data?.status) {
      setSectionData((prevData) => {
        const updatedData = prevData.sectionData.data.filter((value, index) => {
          return index !== deleteCardIndex;
        });
        return {
          ...prevData,
          sectionData: {
            ...prevData.sectionData,
            data: updatedData,
          },
        };
      });
    }
  }, [deleteCardResponse]);

  // callback to remove section from dom
  useEffect(() => {
    if (sData?.sectionData?.data.length == 0) {
      removeSection(sData?.sectionInfo?.code);
    }
  }, [sData?.sectionData?.data]);

  const calculateHeight = (cWidth) => {
    let cardR = cardsRatio(cType);
    let cHeight = cWidth * cardR;
    sData.width = cWidth;
    sData.height = cHeight;
    setSectionData({ ...sData });
  };

  const eleHandle = (swiper) => {
    swiper.params.navigation.prevEl = prevRef.current;
    swiper.params.navigation.nextEl = nextRef.current;
    swiper.navigation.init();
    swiper.navigation.update();
    // Get the width of the active slide (card)
    let activeSlideIndex = swiper.activeIndex;
    let activeSlideElement = swiper.slides[activeSlideIndex];
    let cardWidth = activeSlideElement?.clientWidth;
    calculateHeight(cardWidth);
    // swiper.update();
  };
  useEffect(() => {
    if (
      swiperRef &&
      !swiperRef.el.style.paddingLeft &&
      // (curosalData?.sectionInfo?.code === "top-10" || curosalData?.sectionInfo?.code === "demo-top10" || 
      //   curosalData?.sectionInfo?.code === "top-10-landscape" || curosalData?.sectionInfo?.code === "demo-top10-landscape" )
      topTenSections.includes(curosalData?.sectionInfo?.code)
    ) {
      swiperRef.el.style.paddingLeft = "50px"; // Apply 50px padding only for Top 10
      swiperRef.update();
    }
  }, [swiperRef, curosalData]); // Add curosalData as dependency

  
  const set_hover_class_data = (no_of_cards_render) => {
    if (!carouselRef.current) return;
    const breakpoints = Object.keys(no_of_cards_render).map((breakpoint) =>
      Number(breakpoint)
    );
    breakpoints.sort((a, b) => b - a); //increasing order
    let breakpoint;
    for (let i = 0; i < breakpoints.length; i++) {
      if (breakpoints[i] <= carouselRef.current.clientWidth) {
        breakpoint = breakpoints[i];
        break;
      }
    }
    if (no_of_cards_render[breakpoint]?.slidesPerView !== undefined)
      setNumberofcardsperSlide(no_of_cards_render[breakpoint].slidesPerView);
  };

  const removedCard = (event, item, indexToRemove) => {
    event.preventDefault();
    setDeleteCardIndex(indexToRemove);
    const apiData = {
      viewType: "continue_watching",
      pagePath: item.target.path,
    };
    let url =
      process.env.initJson["api"] + "/service/api/v1/delete/view/archive";
    deleteCard({ url, apiData });
  };
  let customClass = "";
  // if (curosalData?.sectionInfo?.code == "top-10") {
  //   customClass = "top10_carousel";
  // }
  if (topTenSections.includes(curosalData?.sectionInfo?.code)) {
    customClass = "top10_carousel";
  }

  return (
    <div className={`${styles.swiperClass} swiperClass`} ref={carouselRef}>
      {sData && (
        <Swiper
          onSwiper={setSwiperRef}
          spaceBetween={window.innerWidth < 767 ? 8 : 14}
          speed={500}
          breakpoints={breakpoints}
          autoplay={false}
          freeMode={window.innerWidth < 767 ? true : false}
          // preventInteractionOnTransition = {window.innerWidth < 767 ? false : true}
          modules={[Navigation, FreeMode]}
          scrollbar={{
            el: ".swiper-scrollbar",
            draggable: window.innerWidth < 767 ? true : false,
          }}
          mousewheel={window.innerWidth < 767 ? true : false}
          className={`${styles.cardSwiper}`}
          navigation={{
            disabledClass: `${styles.disable_arrow}`,
            prevEl: prevRef.current,
            nextEl: nextRef.current,
          }}
          onInit={(swiper) => eleHandle(swiper)}
          onUpdate={(swiper) => eleHandle(swiper)}
        >
          {sData.sectionData?.data.map((item, index) => (
            <SwiperSlide
              key={`row-${rowIndex}-item-${index}-${item.target.path}`}
              className={`${styles.CustomSwiperSlide} ${customClass} `}
              data-test-slide={`slide-${rowIndex}-${index}`}
            >
              <Card
                key={item.target.path}
                pagedata={PageData}
                sectionInfo={{ sectionData: curosalData, index }}
                item={item}
                cardType={cType}
                cWidth={sData.width}
                CHeight={sData.height}
                eleIndex={[rowIndex, index]}
                noofCards={sData.sectionData?.data.length}
                nofcardsperSlide={nofcardsperSlide}
                sectionData={curosalData}
                removeCard={removedCard}
              ></Card>
            </SwiperSlide>
          ))}
          <div className={`${styles.prev}`} ref={prevRef}></div>
          <div className={`${styles.next}`} ref={nextRef}></div>
        </Swiper>
      )}
      {!sData && (
        <div>
          <Skeleton custom={true} type={["section"]} />
        </div>
      )}
    </div>
  );
}

export default Curosal;
