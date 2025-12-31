import { useStore } from "@/store/store";
import { useEffect, useRef, useState } from "react";
import styles from "@/components/tvshowtabs/tvshowtabs.module.scss";
import Grid from "../grid/grid.component";
import Tabs, { tabsClasses } from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import GridEpisodes from "../grid/grid-episodes.component";
import { analyticsForMyReco } from "@/services/myReco.service";

const Tvshowtabs = () => {
  const {
    state: { PageData },
  } = useStore();
  const [tabsData, setTabsData] = useState({});
  const [sectionData, setSectionData] = useState([]);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [activeContentTab, setActiveContentTab] = useState(0);
  const [recommendationsData, setRecommendationsData] = useState([]);
  const isNewEpisodeUI = false;

  useEffect(() => {
    if (PageData) {
      prepareTabsData(PageData.tabsInfo);
    }
  }, [PageData]);

  // useEffect(()=>{
  //   if(activeSlideIndex != null && !!tabsData?.tabs){
  //     handleSelection(tabsData.tabs[activeSlideIndex])
  //   }
  // },[activeSlideIndex])

  const prepareTabsData = (tData) => {
    for (let i = 0; i < tData.tabs.length; i++) {
      if (tData.tabs[i].code === tData.selectedTab) {
        setActiveSlideIndex(i);
        break;
      }
    }
    setTabsData({ ...tData });

    const sections = PageData.data.filter((ele) => ele.paneType === "section" && ele.contentCode != "content_actors");
    const recommendations = sections.filter(
      (ele) => ele.contentCode.includes("you-may-also-like")
    );
    setRecommendationsData(recommendations);
    setSectionData(sections);
  };

  const handleChange = (event, value) => {
    setActiveSlideIndex(value);
  };
  const handleContentTabChange = (event, newValue) => {
    setActiveContentTab(newValue);
let selectedLabel;
if (newValue > 0 && recommendationsData.length >= newValue) {
  selectedLabel =
    recommendationsData[newValue - 1]?.section?.sectionInfo?.name;
}
    if (newValue === 1) {
      setActiveSlideIndex(0);
    }
  };

  const DropdownTabs = ({ tabsData, activeSlideIndex, handleChange }) => {
    return (
      <select
        value={activeSlideIndex}
        className={`seasons_titles ${styles.seasontitles}`}
        onChange={(e) => handleChange(null, e.target.value)}
      >
        {tabsData?.tabs.map((tab, i) => (
          <option key={i} value={i} className={styles.titles}>
            {tab.title}
          </option>
        ))}
      </select>
    );
  };
  return (
    <div className={`tabsHome ${styles.tabsHome}`}>
      <Tabs
        value={activeContentTab}
        onChange={handleContentTabChange}
        className={`contentTabs ${styles.contentTabs}`}
      >
        <Tab className={styles.contenttab_button} label="Episodes" />
        {recommendationsData.length > 0 && (
          recommendationsData?.map((ele, index) => (
            <Tab className={styles.contenttab_button} label={ele?.section?.sectionInfo?.name} 
             key={index}
            />
          ))
        )}
      </Tabs>

      {activeContentTab === 0 ? (
        <div>
          {tabsData?.tabs && (
            <DropdownTabs
              tabsData={tabsData}
              activeSlideIndex={activeSlideIndex}
              handleChange={handleChange}
            />
          )}
          {sectionData && sectionData?.map((ele, index) => (
            <div
              key={`section-${index}`}
              className={`${styles.tabsInner} ${
                activeSlideIndex == index || tabsData?.tabs?.length === 1 
                  ? styles.active 
                  : styles.inactive
              }`}
            >
              {!ele?.contentCode?.includes("you-may-also-like") && 
                (isNewEpisodeUI ? <GridEpisodes gridData={ele} /> : <Grid gridData={ele} />)
              }
            </div>
          ))}
        </div>
      ) : (
        <div>
          {recommendationsData && recommendationsData?.[activeContentTab - 1] && (
            <div className={styles.tabsInner}>
              <Grid gridData={recommendationsData[activeContentTab - 1]} />
            </div>
          )}
        </div>
      )}
      <div>
        {/* {
          selectedSection &&  <Grid gridData={selectedSection} />
        }         */}
        {/* {sectionData &&
          sectionData.map((ele, index) => (
            <div
              key={index}
              className={`${styles.tabsInner}  ${activeSlideIndex == index || tabsData?.tabs.length == 1 ? `${styles.active}` : `${styles.inactive}`}`}
            >
              {ele?.section?.sectionInfo?.name == "Cast & Crew" ? " " : ""}
            </div>
          ))} */}
      </div>
    </div>
  );
};

export default Tvshowtabs;
