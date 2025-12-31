import React, { useRef } from "react";
import Card from "@/components/cards/card.component";
import { useCallback, useEffect, useState } from "react";
import { actions, useStore } from "@/store/store";
import styles from "@/components/grid/grid.module.scss";
import {
  NoOfCardsToRender,
  cardsRatio,
  getAvaliableCardTypes,
} from "@/services/cards.service";
import { useRouter } from "next/router";
import useGetApiMutate from "@/hooks/useGetApidata";
import { getPagePath, jsonToQueryParams } from "@/services/utility.service";
import Skeleton from "../skeleton/skeleton.component";
import CardpreviewContextProvider from "../sections/previewContext";
import usePostApiMutate from "@/hooks/usePostApidata";
import Sections from "../sections/sections.component";
import Link from "next/link";
import { ImageConfig } from "@/environments/chaupal-beta/config/ImageConfig";
const Grid = ({ gridData }) => {
  const {
    state: { PageData, SystemConfig },
    dispatch,
  } = useStore();
  const router = useRouter();
  const [listData, setListData] = useState({});
  const [cPad, setCPad] = useState(0);
  const [cMargin, setCMargin] = useState(0);
  const [cType, setCType] = useState(
    !!gridData?.section?.sectionData?.data[0]?.cardType
      ? gridData?.section?.sectionData?.data[0]?.cardType
      : "sheet_poster"
  );
  const [cardData, setCardData] = useState(
    gridData?.section?.sectionData?.data[0]
  );
  const {
    mutate: mutateGetpaginationData,
    data: apiPaginationResponse,
    isLoading: isPaginationLoading,
  } = useGetApiMutate();
  const { mutate: mutateGetfavDelete, data: apifavDelete } = useGetApiMutate();

  const [deleteCardIndex, setDeleteCardIndex] = useState(null);
  const [isDeleted, setIsDeleted] = useState(false);
  const { mutate: deleteCard, data: deleteCardResponse } = usePostApiMutate();
  const paginationRef = useRef({
    started: false,
  });

  const cardAllType = getAvaliableCardTypes();

  let currentPagePath = router.asPath.replace("/", "");
  const [favEditButton, setFavEditbutton] = useState(false);

  // useEffect(() => {
  //   if (!!gridData) {
  //     prepareSections(gridData);
  //   }
  // }, [gridData, cType]);
  useEffect(() => {
      if (!!gridData) {
        prepareSections(gridData);
      }
      const handleResize = () => {
        if (!!gridData) {
          prepareSections(gridData);
        }
      };
      window.addEventListener("resize", handleResize);
      return () => {
        window.removeEventListener("resize", handleResize);
      };
  }, [gridData, cType]);


  useEffect(() => {
    if (apiPaginationResponse?.data?.status) {
      const modifiedListData = JSON.parse(JSON.stringify(listData));
      if (
        apiPaginationResponse?.data?.response[0]?.data &&
        apiPaginationResponse?.data?.response[0]?.data.length > 0
      ) {
        modifiedListData.section.sectionData.data = [
          ...listData.section?.sectionData?.data,
          ...apiPaginationResponse?.data?.response[0]?.data,
        ];
        modifiedListData.hasMoreData =
          apiPaginationResponse?.data?.response[0].hasMoreData;
        modifiedListData.offset =
          apiPaginationResponse?.data?.response[0].lastIndex;
      } else {
        modifiedListData.hasMoreData = false;
      }
      setListData(modifiedListData);
    }
    if (apiPaginationResponse) {
      setTimeout(() => {
        paginationRef.current.started = false;
      }, 200);
    }
  }, [apiPaginationResponse]);

  useEffect(() => {
    if (deleteCardResponse?.data?.status) {
      setListData((prevData) => {
        // Removing the item from the data array
        const updatedData = prevData.section.sectionData.data.filter(
          (value, index) => {
            return index !== deleteCardIndex;
          }
        );
        return {
          ...prevData,
          section: {
            ...prevData.section,
            sectionData: {
              ...prevData.section.sectionData,
              data: updatedData, // Updating the data array in the state
            },
          },
        };
      });
    }
  }, [deleteCardResponse]);

  const noOfCardsInRow = () => {
    let windowWidth = window.innerWidth;
    // console.log(cType , cardData);
    let cardPerResolution = { ...NoOfCardsToRender(cType, cardData) };
    let lessThanGivenValue = Object.keys(cardPerResolution).filter(
      (item) => item <= windowWidth
    );
    if (!!lessThanGivenValue) {
      let sorted = lessThanGivenValue.sort((a, b) => b - a);
      setCPad(cardPerResolution[sorted[0]]?.gridPadding);
      setCMargin(cardPerResolution[sorted[0]]?.cardPaddingGrid);
      return {
        cardsToShow: cardPerResolution[sorted[0]].cardsPerGridRow,
        cardPadding: cardPerResolution[sorted[0]].cardPaddingGrid,
        gridPadding: cardPerResolution[sorted[0]].gridPadding,
      };
    } else {
      let sorted = Object.keys(cardPerResolution).sort((a, b) => a - b);
      setCPad(cardPerResolution[sorted[0]]?.gridPadding);
      setCMargin(cardPerResolution[sorted[0]]?.cardPaddingGrid);
      return {
        cardsToShow: cardPerResolution[sorted[0]].cardsPerGridRow,
        cardPadding: cardPerResolution[sorted[0]].cardPaddingGrid,
        gridPadding: cardPerResolution[sorted[0]].gridPadding,
      };
    }
  };

  const prepareSections = (gridData) => {
    const data = JSON.parse(JSON.stringify(gridData));
    let cardT =
      data?.section?.sectionData?.data[0]?.cardType ||
      data?.searchResults?.data[0]?.cardType;
    let cardR = cardsRatio(cType);
    let totalPageCount =
      (document.body.clientWidth -
        2 * noOfCardsInRow()?.gridPadding -
        noOfCardsInRow()?.cardsToShow * (2 * noOfCardsInRow()?.cardPadding)) /
      noOfCardsInRow()?.cardsToShow;
    let cardWidth = totalPageCount;
    data.width = cardWidth;
    data.height = cardWidth * cardR;
    if (data?.section?.sectionData?.hasMoreData == true) {
      data.hasMoreData = true;
      data.offset = data?.section?.sectionData?.lastIndex;
    } else {
      data.hasMoreData = false;
      data.offset = data?.section?.sectionData?.lastIndex;
    }
    setCType(cardAllType.includes(cardT) ? cardT : "sheet_poster");
    setListData(data);
  };

  const pagination = useCallback(() => {
    if (listData && listData?.hasMoreData) {
      let params = {
        path: getPagePath(router.asPath),
        count: 24,
        code: listData.contentCode,
        offset: listData.offset,
      };
      let url =
        process.env.initJson.api +
        "/service/api/v1/section/data?" +
        jsonToQueryParams(params);
      try {
        mutateGetpaginationData(url);
      } catch (e) {}
    }
  }, [
    gridData,
    listData.contentCode,
    listData.offset,
    mutateGetpaginationData,
    router.asPath,
  ]);

  useEffect(() => {
    const scrollHandler = () => {
      const scrolledBottompx =
        document.documentElement.scrollHeight -
        window.innerHeight -
        window.scrollY;
      const scrolledToppx = window.scrollY;

      // const threshold =
      //   document.getElementById("appFooter").scrollHeight - 60 ||
      //   (window.innerWidth < 767 ? 640 : 300);

      if (
        scrolledBottompx !== null &&
        scrolledBottompx < window.innerHeight &&
        scrolledToppx > 150
      ) {
        if (paginationRef.current.started === false) {
          pagination();
          paginationRef.current.started = true;
        }
      }
    };

    document.addEventListener("scroll", scrollHandler);
    return () => {
      document.removeEventListener("scroll", scrollHandler);
    };
  }, [pagination]);

  const removedCard = (event, item, indexToRemove) => {
    event.preventDefault();
    if (favEditButton) {
      const url =
        process.env.initJson["api"] +
        "/service/api/auth/user/favourite/item?path=" +
        item?.target?.path +
        "&action=2";
      mutateGetfavDelete(url);
      setIsDeleted(true);
    } else {
      setDeleteCardIndex(indexToRemove);
      const apiData = {
        viewType: "continue_watching",
        pagePath: item.target.path,
      };
      const url =
        process.env.initJson["api"] + "/service/api/v1/delete/view/archive";
      deleteCard({ url, apiData });
    }
  };
  const favEditClicked = () => {
    if (!favEditButton) {
      setFavEditbutton(true);
    } else {
      if (isDeleted) {
        dispatch({ type: actions.PageRefresh, payload: true });
      }
      setFavEditbutton(false);
      setIsDeleted(false);
    }
  };

  return (
    <CardpreviewContextProvider>
      <div className={`${styles.listHome} listHome`}>
        {PageData.info.pageType != "details" && (
          <div
            className={`${styles.listTitle}`}
            style={{ padding: `0 ${cPad + cMargin}px` }}
          >
            <Link href="/" aria-label="Back Navigation">
            <img 
            // src="https://d3pzsvccentnu6.cloudfront.net/images/back-arrow.svg"
            src={`${ImageConfig.profile.back}`}
            />
            </Link>
            <h1>
              {listData.section?.sectionInfo?.name}
              {currentPagePath == SystemConfig.configs.favouritesTargetPath && (
                <span
                  className={`${styles.favBtnEdit}`}
                  onClick={favEditClicked}
                >
                  <p>{!!favEditButton ? "Done" : "Edit"}</p>
                </span>
              )}
            </h1>
          </div>
        )}
        {/* {gridData?.contentCode == "grouplist_recommendations" && (
          <h2 style={{ padding: `0 57px`, fontSize: "20px", fontWeight: 600 }}>
            {gridData?.section?.sectionInfo?.name}
          </h2>
        )} */}

        {gridData?.contentCode !== "grouplist_recommendations" && (
          <div
            className={`${styles.listItems}`}
            style={{ padding: `0 ${cPad - 2}px` }}
          >
            {listData &&
              listData?.section?.sectionData?.data.map((item, index) => (
                <div
                  key={item.target.path}
                  className={`${styles.cardItem}`}
                  style={{ margin: `${cMargin}px` }}
                >
                  <Card
                    removeCard={removedCard}
                    sectionInfo={{ sectionData: listData.section, index }}
                    key={item.target.path}
                    pagedata={PageData}
                    item={item}
                    cardType={cType}
                    cWidth={listData.width}
                    CHeight={listData.height}
                    sectionData={gridData.section}
                    favEditButton={favEditButton}
                    eleIndex={index}
                    originMedium={"C"}
                  />
                </div>
              ))}

            {listData &&
              listData.searchResults?.data.map((item, index) => (
                <div
                  key={index}
                  className={`${styles.cardItem}`}
                  style={{ margin: `${cMargin}px` }}
                >
                  <Card
                    key={index}
                    pagedata={PageData}
                    item={item}
                    cardType={cType}
                    cWidth={listData.width}
                    CHeight={listData.height}
                    sectionData={gridData.section}
                    eleIndex={index}
                  originMedium={"C"}
                  />
                </div>
              ))}
          </div>
        )}
        {isPaginationLoading && (
          <div>
            <Skeleton custom={true} type={["list"]} />
          </div>
        )}
        {gridData?.contentCode == "grouplist_recommendations" && <Sections />}
      </div>
    </CardpreviewContextProvider>
  );
};

export default Grid;
