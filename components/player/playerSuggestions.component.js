import React, { useEffect, useRef, useState } from "react";
import styles from "@/components/player/player.module.scss";
import Tab from "@mui/material/Tab";
import { getPagePath, jsonToQueryParams } from "@/services/utility.service";
import useGetApiMutate from "@/hooks/useGetApidata";
import { useRouter } from "next/router";
import Tabs, { tabsClasses } from "@mui/material/Tabs";
import SuggestionCard from "./suggestionCard.component";

import $ from "jquery";
import "malihu-custom-scrollbar-plugin/jquery.mCustomScrollbar.css";
import "malihu-custom-scrollbar-plugin/jquery.mCustomScrollbar.concat.min.js";

const PlayerSuggestions = ({ playerSuggestionsData, tabsData ,lefthandHeight}) => {
  const [suggestionData, setSuggestionsData] = useState([]);
  const [selectedTab, setSelectedTab] = useState(0);
  const [scrollHeightC, setScrollHeight] = useState(0);
  const router = useRouter();
  const { mutate: mutateGetRecommandationData, data: recommendationsData } =
    useGetApiMutate();
  const { mutate: mutatePaginationData, data: paginationData } =
    useGetApiMutate();

  const [tabChange, setTabChange] = useState(false);
  const paginationRef = useRef({ started: false });
  const tabsRef = useRef(null);
  let currentPagePath = getPagePath(router.asPath);

  const pagination = () => {
    if (
      suggestionData[selectedTab]?.section?.sectionData.hasMoreData === true
    ) {
      const path = getPagePath(router.asPath);
      const params = {
        path: path === "/" || path === "" || !path ? "home" : path,
        code: suggestionData[selectedTab]?.contentCode,
        offset: suggestionData[selectedTab]?.section?.sectionData?.lastIndex,
      };
      const PaginationsectionData =
        suggestionData[selectedTab]?.section?.sectionData;
      if (PaginationsectionData?.hasMoreData === true) {
        const url = `${
          process.env.initJson.api
        }/service/api/v1/section/data?${jsonToQueryParams(params)}`;
        try {
          mutatePaginationData(url);
        } catch (e) {
          // on err
        }
      }
    }
  };

  const handleScroll = (event) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    if (scrollTop + clientHeight >= scrollHeight - 100) {
      if (!paginationRef.current.started) {
        paginationRef.current.started = true;
        pagination();
      }
    }
  };

  useEffect(() => {
    if (tabChange) {
      paginationRef.current.started = false;
      setTabChange(false);
    }
  }, [tabChange]);

  useEffect(() => {
    setScrollHeight("100%");
  }, []);

  const perpareSelectedSections = () => {
    for (let i = 0; i < playerSuggestionsData.length; i += 1) {
      if (playerSuggestionsData[i].contentCode === tabsData.selectedTab) {
        setSelectedTab(i);
        break;
      }
    }
  };
  useEffect(() => {
    if (playerSuggestionsData) {
      setSuggestionsData(playerSuggestionsData);
      perpareSelectedSections();
    }
  }, [playerSuggestionsData]);

  useEffect(() => {
    setTimeout(() => {
      try {
        $("#contentLeft")?.mCustomScrollbar("destroy");
        var width = window.innerWidth;
        if (width >= 768) {
          $(() => {
            $("#contentLeft").css("height", lefthandHeight + "px");
            $("#contentLeft").mCustomScrollbar({
              theme: "dark-2",
              scrollInertia: 1000,
              scrollEasing: "linear",
              scrollbarPosition: "inside",
              mouseWheel: { scrollAmount: 200 },
              callbacks: {
                onScroll: () => {
                  window.scrollBy(0, 5);
                  window.scrollBy(0, -5);
                },
                onInit: () => {
                  setTimeout(() => {
                    let idset9 = document.getElementById("liveCard_scroll");
                    $("#contentLeft").mCustomScrollbar("scrollTo", idset9);
                  }, 300);
                },

                onTotalScroll: (e) => {
                  if (!paginationRef.current.started) {
                    paginationRef.current.started = true;
                    pagination();
                  }
                },
                onTotalScrollOffset: 100,
              },
            });
          });
        }
      } catch (e) {
        console.log(e)
      }
    }, 50);

    return () => {
      try{
      $("#contentLeft")?.mCustomScrollbar("destroy");
      }catch(e){
        console.log(e)
      }
    };

  }, [playerSuggestionsData,tabChange])

  useEffect(() => {
    const path = getPagePath(router.asPath);
    const params = {
      path: path === "/" || path === "" || !path ? "home" : path,
      code: suggestionData[selectedTab]?.contentCode,
    };
    const sectionData = suggestionData[selectedTab]?.section?.sectionData;
    if (
      sectionData?.hasMoreData === true &&
      sectionData?.data.length === 0 &&
      sectionData?.lastIndex === -1
    ) {
      const url = `${
        process.env.initJson.api
      }/service/api/v1/section/data?${jsonToQueryParams(params)}`;
      try {
        mutateGetRecommandationData(url);
      } catch (e) {
        // on err
      }
    }
  }, [selectedTab, suggestionData, mutateGetRecommandationData, router.asPath]);

  useEffect(() => {
    if (recommendationsData) {
      const updatedSuggestionData = [...suggestionData];
      if (updatedSuggestionData[selectedTab]?.section) {
        updatedSuggestionData[selectedTab].section.sectionData =
          recommendationsData?.data?.response[0];
        setSuggestionsData(updatedSuggestionData);
      }
    }
  }, [recommendationsData]);

  useEffect(() => {
    if (paginationData) {
      if (suggestionData[selectedTab]?.section) {
        const res = paginationData?.data?.response[0] || { data: [] };
        res.data = [
          ...suggestionData[selectedTab].section.sectionData.data,
          ...res.data,
        ];
        suggestionData[selectedTab].section.sectionData = res;
        setSuggestionsData([...suggestionData]);
      }
    }
  }, [paginationData]);

  const tabSxProps = {
    "& button": { alignItems: "flex-start", color: "#858585" },
    [`& .${tabsClasses.scrollButtons}`]: {
      "&.Mui-disabled": { opacity: 0.3 },
    },
    "& .MuiTab-root.Mui-selected": {
      background: "hsla(0,0%,100%,.06)",
    },
  };

  const tabIndicatorSxProps = {
    left: "0",
    display: "none",
  };

  const handleChange = (event, newValue) => {
    setSelectedTab(newValue);
    setTabChange(true);
  };

  useEffect(() => {
    // Scroll selected tab into view
    if (tabsRef.current) {
      const currTab = tabsRef.current.querySelector(`[tabindex="0"]`);
      if (currTab) {
        setTimeout(() => {
          currTab.scrollIntoView({
            behavior: "smooth",
            inline: "center",
            block: "center",
          });
          window.scrollTo(0, 0);
        }, 400);
      }
    }
  }, [selectedTab]);

  return (
    <div className={`${styles.playerSuggestionsMain}`} >
      <div className={`${styles.tabs}`}>
        {suggestionData.length > 0 && (
          <Tabs
            orientation="horizontal"
            variant="scrollable"
            ref={tabsRef}
            onChange={handleChange}
            value={selectedTab}
            sx={tabSxProps}
            TabIndicatorProps={{
              sx: tabIndicatorSxProps,
            }}
          >
            {suggestionData?.map((tab) => (
              <Tab
                key={tab?.contentCode}
                label={tab?.section?.sectionInfo?.name}
                className="tabs_btn support"
              />
            ))}
          </Tabs>
        )}
      </div>
      <div id='contentLeft'>
      <div className={`${styles.tabsData}`} >
        {suggestionData?.map((sd, i) => (
          <>
            {selectedTab === i && (
              <div
                key={sd?.contentCode + selectedTab}
                className={`${selectedTab === i ? `${styles.active}` : `${styles.inactive}`}`}
              >
                <div className={`${styles.content} `} onScroll={handleScroll}>
                  {sd?.section?.sectionData?.data.length > 0 &&
                    sd?.section?.sectionData?.data.map((suggestionCardData ,index) => (
                      <div
                        id={`${currentPagePath === suggestionCardData.target?.path ? "liveCard_scroll" : ""}`}
                      >
                        <SuggestionCard
                          suggestionCardData={suggestionCardData}
                          key={suggestionCardData?.target?.path}
                          eleIndex={index}
                        />
                      </div>
                    ))}
                </div>
              </div>
            )}
          </>
        ))}
      </div>
      </div>
    </div>
  );
};

export default PlayerSuggestions;
