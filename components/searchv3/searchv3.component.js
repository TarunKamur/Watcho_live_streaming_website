/* eslint-disable jsx-a11y/no-onchange */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useRef, useEffect, useState } from "react";
import styles from "@/components/search/search.module.scss";
import { setItem, getItem } from "@/services/local-storage.service";
import { actions, useStore } from "@/store/store";
import useDebounce from "@/hooks/useDebounce";
import {
  getPlansDetails,
  jsonToQueryParams,
  getQueryParams,
} from "@/services/utility.service";
import useGetApiMutate from "@/hooks/useGetApidata";
import { unAuthorisedHandler, getBoxId } from "@/services/data-manager.service";
import { useRouter } from "next/router";
import useWindowScroll from "@/hooks/useWindowScroll";
import CloseIcon from "@mui/icons-material/Close";
import "swiper/css";
import { SearchV1constant, Searchconstant } from "@/.i18n/locale";
import { ImageConfig } from "@/config/ImageConfig";
import { sendEvent } from "@/services/analytics.service";
import SearchGridv3 from "../searchv3-grid/searchv3-grid.component";
import Sections from "../sections/sections.component";
import PageLoader from "../loader/page-loder.component";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";

const SearchV3 = () => {
  const router = useRouter();
  const [searchKey, setSearchKey] = useState("");
  const [searchHistory, setSearchHistory] = useState([]);
  const [searchStaticMenus, setSearchStaticMenus] = useState([]);
  const [suggestionList, setSuggestionList] = useState([]);
  const [displaySuggestions, setDisplaySuggestions] = useState(true);
  const [resultsData, setResultsData] = useState();
  const [errorMessage, setErrorMessage] = useState("");
  const [defaultSelectionTab, setDefaultSelectionTab] = useState("all");
  const [defaultCards, setDefaultCards] = useState(false);
  const [displayStaticMenus, setDisplayStaticMenus] = useState(false);
  const [displaySearchsuggest, setDisplaySearchsuggest] = useState(false);
  const [isPaginationEnd, setIsPaginationEnd] = useState(true);
  const [pageLoading, isPageLoading] = useState(false);
  const [isDataExistInOtherSections, setIsDataExistInOtherSections] =
    useState(false);
  const [displayNoResultsData, setDisplayNoResultsData] = useState(false);
  const [noResultsDataGrid, setNoResultsDataGrid] = useState([]);
  const [noDataFoundTitle, setNoDataFoundTitle] = useState("");
  const { mutate: mutateGetSuggestions, data: apiResponse } = useGetApiMutate();
  const { mutate: mutateGetResults, data: resultsApiResponse } =
    useGetApiMutate();
  const { mutate: mutateGetCPath, data: CpathApiResponse } = useGetApiMutate();
  const { mutate: mutateGetpaginationData, data: apiPaginationResponse } =
    useGetApiMutate();
  const { mutate: mutateGetSortData, data: apiSortResponse } =
    useGetApiMutate();
  const { scrolledBottompx } = useWindowScroll();
  const [displayDefaultSections, setDisplayDefaultSections] = useState(true);
  const paginationVal = useRef({ page: 0, status: true });
  const paginationRef = useRef({
    started: false,
  });

  const [searchType, setSearchType] = useState("Keyword");
  const [queryStartTime, setQueryStartTime] = useState(0);
  const {
    state: { SystemConfig, localLang, SystemLanguages },
    dispatch,
  } = useStore();

  const enableSort = true;

  useEffect(() => {
    if (SystemConfig) {
      dispatch({ type: actions.PageData, payload: {} });
      getDefaultData();
    }
  }, [SystemConfig]);

  useEffect(() => {
    if (SystemLanguages?.[localLang]?.searchStaticMenus) {
      getStaticMenus(SystemLanguages[localLang].searchStaticMenus);
    } else if (SystemConfig?.configs?.searchStaticMenus) {
      getStaticMenus(SystemConfig.configs.searchStaticMenus);
    }
  }, [SystemLanguages, localLang, SystemConfig]);

  useEffect(() => {
    const params = getQueryParams(router.asPath);
    if (params) {
      setSearchKey(params.search);
      getSearchDataApi(params.search);
    }
    const data = getItem("searchHistory");
    if (data) setSearchHistory(data);
    if (router.asPath == "/search") {
      setDisplayNoResultsData(true);
    }
    setDisplayStaticMenus(false);
  }, [router.asPath]);

  useEffect(() => {
    if (
      scrolledBottompx !== null &&
      scrolledBottompx < 300 &&
      paginationVal.current.status &&
      !isPaginationEnd
    ) {
      paginationRef.current.started = true;
      if (searchKey != "") pagination();
    }
  }, [scrolledBottompx]);

  useEffect(() => {
    if (apiResponse?.data) {
      if (apiResponse?.data?.status) {
        setDisplaySuggestions(true);
        setSuggestionList(apiResponse?.data?.response);
      } else {
        setDisplaySuggestions(false);
      }
    }
  }, [apiResponse]);

  useEffect(() => {
    paginationRef.current.started = false;

    if (resultsApiResponse?.data) {
      prepareSearchHistory(searchKey);
      // console.log(resultsApiResponse?.data);
      // sendEvent("search", { ...getPlansDetails(), search_query: searchKey });
      sendEvent("searched", {
        search_query: searchKey,
        search_type: searchType,
        result_appeared: resultsApiResponse?.data?.status ? "Yes" : "No",
        ctEventDataParam: {
         status: resultsApiResponse?.data?.status ? "success" : "fail",
         keyword:searchKey,
         query_time: queryStartTime ? (Date.now() - queryStartTime) / 1000  : 0,
      }
      });
      setItem("tab", "search");
      setDisplayStaticMenus(true);
      paginationVal.current = { page: 0, status: true };
      if (resultsApiResponse?.data?.status) {
        setErrorMessage("");
        // prepareSearchHistory(searchKey);
        setSuggestionList([]);
        setDisplaySuggestions(false);
        const rData = prepareData(resultsApiResponse?.data, true);
        setDisplaySearchsuggest(false);
        setResultsData(rData);
        // console.log(rData , "rData");
        setPaginationRef();
        setIsDataExistInOtherSections({ display: true, searchKey });
        isPageLoading(false);
        setDisplayNoResultsData(false);
        setNoDataFoundTitle("");
      } else {
        if (isDataExistInOtherSections?.searchKey != searchKey) {
          setDisplayStaticMenus(false);
          setIsDataExistInOtherSections({});
        }
        setDisplaySearchsuggest(true);
        setResultsData();
        setDisplayDefaultSections(false);
        setIsPaginationEnd(true);
        // setErrorMessage(resultsApiResponse?.data?.error?.message);
        setErrorMessage(
          `Oops! we can't find "` +
            searchKey +
            `"! But check out our other offerings :`
        );
        isPageLoading(false);
        setDisplayNoResultsData(true);
        setNoDataFoundTitle(
          `Oops! we can't find ` +
            searchKey +
            `! But check out our other offerings :`
        );
        setNoOfResults(0);
        if (!displayStaticMenus) {
          setDefaultSelectionTab(searchStaticMenus[0]?.code);
          setSelectedDropDown(searchStaticMenus[0]?.displayName);
        }
      }
    }
  }, [resultsApiResponse]);

  useEffect(() => {
    if (apiSortResponse?.data) {
      // sendEvent("search", { ...getPlansDetails(), search_query: searchKey });
      setItem("tab", "search");
      setDisplayStaticMenus(true);
      if (apiSortResponse?.data?.status) {
        setErrorMessage("");
        prepareSearchHistory(searchKey);
        setSuggestionList([]);
        setDisplaySuggestions(false);
        const rData = prepareData(apiSortResponse?.data, true);
        setDisplaySearchsuggest(false);
        setResultsData(rData);
        // console.log(rData , "rData");
        setPaginationRef();
        setIsDataExistInOtherSections({ display: true, searchKey });
        isPageLoading(false);
      } else {
        if (isDataExistInOtherSections?.searchKey != searchKey) {
          setDisplayStaticMenus(false);
          setIsDataExistInOtherSections({});
        }
        setDisplaySearchsuggest(true);
        setResultsData();
        setDisplayDefaultSections(false);
        setIsPaginationEnd(true);
        setErrorMessage(apiSortResponse?.data?.error?.message);
        isPageLoading(false);
      }
    }
  }, [apiSortResponse]);

  const prepareNoResultsData = (noResultsData) => {
    if (noResultsData?.data?.length > 0) {
      let gridSectionTitle = "";
      let data = noResultsData?.data?.reduce((acc, item) => {
        if (
          item?.section?.sectionInfo?.code !== "artist-section" &&
          item?.section?.sectionData?.data?.length > 0
        ) {
          acc.push(...item?.section?.sectionData?.data);
          gridSectionTitle = item?.section?.sectionInfo?.name;
        }
        return acc;
      }, []);

      if (data?.length > 0) {
        setNoResultsDataGrid({
          data: data,
          gridSectionTitle: gridSectionTitle,
        });
      }
    }
  };

  useEffect(() => {
    if (CpathApiResponse?.data) {
      if (CpathApiResponse?.data?.status) {
        dispatch({
          type: actions.PageData,
          payload: CpathApiResponse?.data?.response,
        });
        prepareNoResultsData(CpathApiResponse?.data?.response);
        setDefaultCards(true);
      } else if (
        CpathApiResponse?.data?.error &&
        CpathApiResponse?.data?.error?.code == 401
      ) {
        unAuthorisedHandler();
      }
    }
  }, [CpathApiResponse]);

  useEffect(() => {
    window.scrollBy(0, -1);
    if (apiPaginationResponse?.data?.status) {
      paginationRef.current.started = false;
      const pData = prepareData(apiPaginationResponse?.data, false);
      setPaginationRef();
      setIsPaginationEnd(
        apiPaginationResponse?.data?.response?.lastSearchOrder == "done"
      );
      setResultsData(mergeObjects(resultsData, pData));
      isPageLoading(false);
    }
  }, [apiPaginationResponse]);

  const searchData = (event) => {
    event.preventDefault();
    setSearchKey(event.target.value);
    if (event.target.value) {
      getSearchSuggestions(event.target.value.trim());
    } else {
      // setDisplayDefaultSections(true);
      setErrorMessage("");
      // setDisplayNoResultsData(false);
      setNoDataFoundTitle("");
    }
  };

  const getSearchSuggestions = useDebounce((key) => {
    if (key.length >= 3) {
      const payload = {
        query: key,
        // last_search_order: "typesense"
      };
      const url = `${
        process.env.initJson.search
      }/service/api/v1/search/suggestions?${jsonToQueryParams(payload)}`;
      mutateGetSuggestions(url);
      setIsPaginationEnd(false);
    } else {
      setSuggestionList([]);
    }
  }, 500);

  const getStaticMenus = (menuList) => {
    const staticMenu = JSON.parse(menuList);
    setSearchStaticMenus(staticMenu);
    setDefaultSelectionTab(staticMenu[0].code);
  };

  const clearHistory = () => {
    setItem("searchHistory", []);
    setSearchHistory([]);
  };

  const getSearchResults = (key) => {
    setDisplaySuggestions(false);
    setSearchKey(key);
    isPageLoading(true);
    setSuggestionList([]);
    // getSearchDataApi(key);
    if (key == router.query.search) {
      getSearchDataApi(key);
    } else {
      router.replace({
        pathname: "/search",
        query: { search: key },
      });
    }
  };

  const getSearchDataApi = (key, tabCode) => {
    setResultsData();
    setQueryStartTime(Date.now());
    const payload = {
      query: key,
      page_size: 12,
      // last_search_order: "typesense",
      bucket: tabCode || defaultSelectionTab,
      sort_criteria:
        selectedSort === "1" ? "releaseDate:desc" : "releaseDate:asc",

      // bucket:"all",
      // box_id: getBoxId(),
    };
    const url = `${
      process.env.initJson.search
    }/service/api/v3/get/search/query?${jsonToQueryParams(payload)}`;
    mutateGetResults(url, {
      onSuccess: (res) => {
        if (res?.data?.response?.lastSearchOrder) {
          setIsPaginationEnd(res?.data?.response?.lastSearchOrder == "done");
        }
      },
    });
  };

  const prepareData = (data, errStat) => {
    // console.log(data?.response , searchStaticMenus, "matchingData");
    const resultData = {};
    if (searchStaticMenus?.length > 0) {
      searchStaticMenus.forEach((menuItem) => {
        const sourceType = menuItem.code;
        const matchingData =
          data?.response && data?.response.searchResults?.data;

        if (matchingData) {
          resultData[sourceType] = {
            data: matchingData,
            status: true,
          };
        } else if (errStat) {
          resultData[sourceType] = {
            data: "No Results Found",
            status: false,
          };
        }
      });
    } else {
      const sourceType = data?.response.searchResults?.sourceType;
      const matchingData = data?.response && data?.response.searchResults?.data;

      if (matchingData) {
        resultData[sourceType] = {
          data: matchingData,
          status: true,
        };
      } else if (errStat) {
        resultData[sourceType] = {
          data: "No Results Found",
          status: false,
        };
      }
    }
    return resultData;
  };

  const submitSuggestion = (key) => {
    setDefaultSelectionTab(searchStaticMenus[0]?.code);
    paginationVal.current = { page: 0, status: true };
    setSearchKey(key);
    getSearchResults(key);
  };

  const prepareSearchHistory = (searchKeyVal) => {
    const tempSearchHistory = [...searchHistory];
    if (searchHistory.includes(searchKeyVal)) {
      const keyIndex = tempSearchHistory.indexOf(searchKeyVal);
      tempSearchHistory.splice(keyIndex, 1);
    }
    if (tempSearchHistory.length > 4) {
      tempSearchHistory.pop();
    }
    tempSearchHistory.unshift(searchKeyVal);
    setSearchHistory(tempSearchHistory);
    setItem("searchHistory", tempSearchHistory);
  };

  const removeSingleSearchHistory = (key) => {
    const tempSearchHistory = [...searchHistory];
    const keyIndex = tempSearchHistory.indexOf(key);
    tempSearchHistory.splice(keyIndex, 1);
    setSearchHistory(tempSearchHistory);
    setItem("searchHistory", tempSearchHistory);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setDisplaySuggestions(false);
    setSearchType("Keyword");
    if (searchKey.trim().length >= 3) {
      // setDefaultSelectionTab(searchStaticMenus[0]?.code);
      setTimeout(() => {
        getSearchResults(searchKey);
      }, 550);
    }
  };

  const handleTabsClick = (tabCode) => {
    setDefaultSelectionTab(tabCode.code);
    if(searchKey.length > 3){
        isPageLoading(true)
    }
    if (searchKey != "") getSearchDataApi(searchKey, tabCode.code);
  };

  const getDefaultData = () => {
    const payload = { path: "search" };
    const url = `${
      process.env.initJson.api
    }/service/api/v1/page/content?${jsonToQueryParams(payload)}`;
    mutateGetCPath(url);
  };

  const clearSearchKey = () => {
    setSearchKey("");
    setDisplayNoResultsData(true);

    setSuggestionList([]);
    setDisplayDefaultSections(true);
    setErrorMessage("");
    setDisplayStaticMenus(false);
    setDisplaySearchsuggest(false);
    document.getElementById("search-rs").focus();
    // if (isDataExistInOtherSections?.searchKey != searchKey) {
      setDisplayNoResultsData(true);
      setNoDataFoundTitle("");
    // }
  };

  const pagination = () => {
    if (paginationVal.current?.status) {
      const params = {
        query: searchKey,
        last_doc: paginationVal.current?.page,
        pageSize: 12,
        // last_search_order: "typesense",
        bucket: defaultSelectionTab,
        box_id: getBoxId(),
        sort_criteria:
          selectedSort === "1" ? "releaseDate:desc" : "releaseDate:asc",
      };
      const url = `${
        process.env.initJson.search
      }/service/api/v3/get/search/query?${jsonToQueryParams(params)}`;
      try {
        mutateGetpaginationData(url, {
          onSuccess: (res) => {
            if (res?.data?.response?.lastSearchOrder) {
              setIsPaginationEnd(
                res?.data?.response?.lastSearchOrder == "done"
              );
            }
          },
        });
        isPageLoading(true);

        paginationVal.current.status = false;
      } catch (e) {
        /* empty */
      }
    }
  };

  // const mergeObjects = (obj1, obj2) => {
  //   console.log(obj1, obj2, "mergeObjects---")
  //   const mergedObject = { ...obj1 };

  //   Object.keys(obj2).forEach((key) => {
  //     const value = obj2[key];
  //     if (value.status === true) {
  //       if (mergedObject[key]?.status === true) {
  //         mergedObject[key] = {
  //           data: [...mergedObject[key].data, ...value.data],
  //           status: true,
  //         };
  //       } else {
  //         mergedObject[key] = value;
  //       }
  //     }
  //   });

  //   return mergedObject;
  // };

  const mergeObjects = (obj1, obj2) => {
    // Helper function to merge arrays and remove duplicates based on the `name` property

    const removeDuplicates = (arr) => {
      // console.log(arr);
      const seen = new Set();
      return arr.filter((item) => {
        if (!!item?.target?.pageAttributes?.id) {
          if (seen.has(item?.target?.pageAttributes?.id)) {
            return false;
          }
          seen.add(item?.target?.pageAttributes?.id);
          return true;
        } else if (!!item.display.name) {
          if (seen.has(item.display.name)) {
            return false;
          }
          seen.add(item.display.name);
          return true;
        }
        return true;
      });
    };
    const mergedObject = { ...obj1 };

    Object.keys(obj2).forEach((key) => {
      const value = obj2[key];
      if (value.status === true) {
        if (mergedObject[key]?.status === true) {
          // Remove duplicates from the combined data array
          mergedObject[key] = {
            data: removeDuplicates([...mergedObject[key].data, ...value.data]),
            status: true,
          };
        } else {
          mergedObject[key] = value;
        }
      }
    });

    return mergedObject;
  };
  const setPaginationRef = () => {
    setTimeout(() => {
      paginationVal.current = {
        page: paginationVal.current.page + 1,
        status: true,
      };
    }, 200);
  };

  const [noOfResults, setNoOfResults] = useState(0);
  const [selectedSort, setSelectedSort] = useState("1");
  const [open, setOpen] = useState(false);

  const handleSortClick = () => {
    // sendEvent("search_sort_clicked", {
    //   sort_type: selectedSort === "1" ? "latest_to_oldest" : "oldest_to_latest",
    // });
    setOpen(true);
  };
  const handleClose = () => {
    setOpen(false);
    setSelectedSort("1");
  };

  const handleSort = (event) => {
    event.preventDefault();
    sendEvent("search_sort_clicked", {
      sort_type: selectedSort === "1" ? "latest_to_oldest" : "oldest_to_latest",
    });
    sortData(defaultSelectionTab, selectedSort);
    setOpen(false);
    setSelectedSort(selectedSort);
    paginationVal.current = { page: 0, status: true };
    setIsPaginationEnd(false);
  };

  const sortData = (defaultSelectionTab = "All", selectedSort = "1") => {
    if (defaultSelectionTab && selectedSort) {
      let params = {
        query: searchKey,
        page_size: 12,
        bucket: defaultSelectionTab,
        sort_criteria:
          selectedSort === "1" ? "releaseDate:desc" : "releaseDate:asc",
      };
      let url =
        process.env.initJson["search"] +
        "/service/api/v3/get/search/query?" +
        jsonToQueryParams(params);
      try {
        mutateGetSortData(url);
      } catch (e) {}
    }
  };

  const defaultTabName = searchStaticMenus?.[0]?.displayName || "All";
  const [selectedDropDown, setSelectedDropDown] = useState(defaultTabName);
  const [openDropDown, setOpenDropDown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenDropDown(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (resultsData?.[defaultSelectionTab]?.data?.length > 0) {
      setNoOfResults(resultsData?.[defaultSelectionTab]?.data?.length);
    }
  }, [resultsData]);

  return (
    <div className={`${styles.search_page}`}>
      {pageLoading && <PageLoader isBackgroundBlur />}
      <div className="container">
        <div className={`${styles.search_cont}`}>
          <form onSubmit={handleSubmit} autoComplete="off">
            <input
              type="text"
              id="search-rs"
              value={searchKey}
              spellCheck="false"
              onChange={searchData}
              // eslint-disable-next-line jsx-a11y/no-autofocus
              autoFocus
              placeholder={Searchconstant[localLang].Search_place_holder}
            />
            <img
              className={`${styles.search_img}`}
              alt="Search Icon"
              src="https://d3pzsvccentnu6.cloudfront.net/images/bottom-menu-search-default.svg"
            />

            {searchKey.trim().length > 0 && (
              <CloseIcon
                className={`${styles.clear_img}`}
                onClick={clearSearchKey}
              />
            )}
          </form>
          <div className={` ${styles.suggestion_list}`}>
            <ul>
              {!!displaySuggestions &&
                suggestionList.map((data) => {
                  return (
                    <li
                      key={data}
                      onClick={() => {
                        submitSuggestion(data);
                        setSearchType("Suggestions");
                      }}
                    >
                      {data}
                    </li>
                  );
                })}
            </ul>
          </div>
          {searchStaticMenus && !!displayStaticMenus && (
            <div className={` ${styles.search_tabs}`}>
              <div className={`${styles.search_sidemenu_main}`}>
                <div className={`${styles.search_sidemenu_text}`}>
                  {noOfResults > 0 && (
                    <>
                      {`${noOfResults} Results for`}{" "}
                      <span>{`‘${searchKey}’`}</span>
                    </>
                  )}
                </div>
                <div className={`${styles.search_results_dropdown_block}`}>
                  <div
                    className={`${styles.search_results_dropdown_text}`}
                    onClick={() => setOpenDropDown(!openDropDown)}
                  >
                    {selectedDropDown}
                  </div>
                  {openDropDown && (
                    <div className={`${styles.search_results_dropdown}`}>
                      {searchStaticMenus.map((tab) => (
                        <div
                          key={tab.displayName}
                          className={`${styles.search_results_dropdown_option}`}
                          onClick={(e) => {
                            setSelectedDropDown(tab.displayName);
                            setOpenDropDown(false);
                            handleTabsClick(tab);
                            setSearchType("Keyword");
                          }}
                        >
                          {tab.displayName}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {enableSort && (
                  <button
                    className={`${styles.search_sort_desktop}`}
                    onClick={(e) => handleSortClick()}
                  >
                    <img src={`${ImageConfig.search.searchShort}`} alt="sort" />
                  </button>
                )}
              </div>

              {/*Modal starts here */}
              {open && (
                <Dialog
                  className={`${styles.pop_up_main_container}`}
                  open={open}
                  onClose={handleClose}
                  aria-labelledby="responsive-dialog-title"
                >
                  <DialogContent
                    className={`${styles.pop_up_content_container}`}
                  >
                    <div className={`${styles.search_sort_popup_container}`}>
                      <div className={`${styles.search_sort_popup_title}`}>
                        {Searchconstant[localLang].SortBy}
                      </div>
                      <form className={`${styles.pop_up_form_main_container}`}>
                        <div
                          className={`${styles.sort_input_container}`}
                          onClick={() => setSelectedSort("1")}
                        >
                          <label htmlFor="latest-oldest">
                            {Searchconstant[localLang].Latest_to_oldest}
                          </label>
                          {selectedSort === "1" ? (
                            <span className={`${styles.sort_input_custom}`}>
                              <span className={`${styles.tickmark}`}></span>
                            </span>
                          ) : (
                            <span
                              className={`${styles.sort_input_custom_default}`}
                            ></span>
                          )}
                        </div>
                        <div
                          className={`${styles.sort_input_container}`}
                          onClick={() => setSelectedSort("2")}
                        >
                          <label htmlFor="oldest-latest">
                            {Searchconstant[localLang].Oldest_to_latest}
                          </label>
                          {selectedSort === "2" ? (
                            <span className={`${styles.sort_input_custom}`}>
                              <span className={`${styles.tickmark}`}></span>
                            </span>
                          ) : (
                            <span
                              className={`${styles.sort_input_custom_default}`}
                            ></span>
                          )}
                        </div>
                        <div>
                          <button
                            onClick={(e) => handleSort(e)}
                            className={`${styles.proceed_button} `}
                          >
                            {Searchconstant[localLang].Proceed}
                          </button>
                        </div>
                      </form>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="container">
        {!!searchHistory &&
          searchHistory.length > 0 &&
          !displayStaticMenus &&
          !displaySearchsuggest && (
            <div className={`${styles.search_cont}`}>
              <div className={`${styles.recent_search}`}>
                <div className={` ${styles.recent_header}`}>
                  <span className={` ${styles.main_label}`}>
                    {SearchV1constant[localLang].Recent_Searches}
                  </span>
                  <span
                    className={` ${styles.clear_history}`}
                    onClick={clearHistory}
                  >
                    {SearchV1constant[localLang].Clear_History}
                  </span>
                </div>
                <div className={`${styles.hist_list}`}>
                  <ul>
                    {searchHistory?.map((key, i) => {
                      if (!key) return null;
                      return (
                        <li key={`${key + i}`}>
                          <span
                            onClick={() => {
                              getSearchResults(key);
                              setSearchType("Recent_searches");
                            }}
                          >
                            {key}
                            <svg
                              onClick={(e) => {
                                e.stopPropagation();
                                removeSingleSearchHistory(key);
                              }}
                              className="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium search_clear_img__xp21n css-i4bv87-MuiSvgIcon-root"
                              focusable="false"
                              aria-hidden="true"
                              viewBox="0 0 24 24"
                              data-testid="CloseIcon"
                              width="15px"
                              height="15px"
                              fill="currentColor"
                            >
                              <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"></path>
                            </svg>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          )}
      </div>
      <div className={`${styles.page_curosal}`}>
        {displayDefaultSections && defaultCards && !displayStaticMenus && (
          <Sections />
        )}
      </div>
      <div className={`${styles.search_results}`}>
        {/* {console.log(resultsData, resultsData[defaultSelectionTab]?.status,  resultsData[defaultSelectionTab]?.data  , "resultsData")} */}
        {resultsData &&
          resultsData[defaultSelectionTab]?.status &&
          resultsData[defaultSelectionTab]?.data && !displayNoResultsData && (
            <SearchGridv3
              gridData={resultsData[defaultSelectionTab].data}
              searchQuery={searchKey}
              noDataFoundTitle={noDataFoundTitle}
              searchTab={selectedDropDown}
            />
          )}
        {!!resultsData && resultsData[defaultSelectionTab]?.status == false && (
          <div className={`${styles.error_message}`}>
            {resultsData[defaultSelectionTab].data}
          </div>
        )}
        {!resultsData && errorMessage && (
          <div className={`${styles.error_message}`}> {errorMessage}</div>
        )}
        {noResultsDataGrid && displayNoResultsData && (
          <SearchGridv3
            gridData={noResultsDataGrid}
            searchQuery={searchKey}
            noDataFoundTitle={noDataFoundTitle}
            searchTab={selectedDropDown}
          />
        )}
      </div>
    </div>
  );
};

export default SearchV3;
