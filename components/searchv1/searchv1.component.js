import React, { useRef } from "react";
import styles from "@/components/search/search.module.scss";
import { useEffect, useState } from "react";
import { setItem, getItem } from "@/services/local-storage.service";
import { actions, useStore } from "@/store/store";
import useDebounce from "@/hooks/useDebounce";
import { getPlansDetails, jsonToQueryParams } from "@/services/utility.service";
import useGetApiMutate from "@/hooks/useGetApidata";
import { unAuthorisedHandler } from "@/services/data-manager.service";
import { useRouter } from "next/router";
import { getQueryParams } from "@/services/utility.service";
import Sections from "../sections/sections.component";
import SearchGridv1 from "../searchv1-grid/searchv1-grid.component";
import useWindowScroll from "@/hooks/useWindowScroll";
import CloseIcon from "@mui/icons-material/Close";
import "swiper/css";
import { SearchV1constant } from "@/.i18n/locale";
import { appConfig } from "@/config/app.config";
import { ImageConfig } from "@/config/ImageConfig";
import { sendBranchEvent, sendEvent } from "@/services/analytics.service";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import e from "malihu-custom-scrollbar-plugin/jquery.mCustomScrollbar.concat.min";

const Search1 = () => {
  const router = useRouter();
  const { query } = router;

  const [paramSearch, setParamSearch] = useState(query.search || "");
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
  const {
    mutate: mutateGetSuggestions,
    data: apiResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetApiMutate();
  const {
    mutate: mutateGetResults,
    data: resultsApiResponse,
    resultsIsLoading,
    resultsIsError,
    resultsError,
    resultsRefetch,
  } = useGetApiMutate();
  const {
    mutate: mutateGetCPath,
    data: CpathApiResponse,
    CpathIsLoading,
    CpathIsError,
    CpathError,
    CpathRefetch,
  } = useGetApiMutate();
  const {
    mutate: mutateGetpaginationData,
    data: apiPaginationResponse,
    isPaginationLoading,
    isPaginationError,
    Paginationerror,
    Paginationrefetch,
  } = useGetApiMutate();

  const {
    mutate: mutateGetSortData,
    data: apiSortResponse,
    isSortLoading,
    isSortError,
    Sorterror,
    Sortrefetch,
  } = useGetApiMutate();

  const { scrolledBottompx, scrolledToppx } = useWindowScroll();
  const [displayDefaultSections, setDisplayDefaultSections] = useState(true);
  // const [paginationVal,setPaginationVal] = useState({ "page":0,"status":true})
  const paginationVal = useRef({ page: 0, status: true });
  const paginationRef = useRef({
    started: false,
  });

  useEffect(() => {
    let params = getQueryParams(router.asPath);
    if (!!params) {
      setSearchKey(params.search);
      getSearchResults(params.search);
    }
    let data = getItem("searchHistory");
    !!data && setSearchHistory(data);
  }, []);

  // Not needed.
  // useEffect(() => {
  //   if (paramSearch != undefined && paramSearch != searchKey) {
  //     setSearchKey(paramSearch);
  //     getSearchDataApi(paramSearch);
  //   }
  // }, [paramSearch]);

  const searchData = (event) => {
    event.preventDefault();
    setSearchKey(event.target.value);
    if (!!event.target.value) {
      getSearchSuggestions(event.target.value.trim());
    } else {
      setDisplayDefaultSections(true);
      setErrorMessage("");
      setSuggestionList([]);
    }
  };

  const getSearchSuggestions = useDebounce((key) => {
    if (key.length >= 3) {
      let payload = { query: key };
      let url =
        process.env.initJson["search"] +
        "/service/api/v1/search/suggestions?" +
        jsonToQueryParams(payload);
      mutateGetSuggestions(url);
    } else {
      setSuggestionList([]);
    }
  }, 500);

  useEffect(() => {
    if (!!apiResponse?.data) {
      if (!!apiResponse?.data?.status) {
        setDisplaySuggestions(true);
        setSuggestionList(apiResponse?.data?.response);
      } else {
        // setSuggestionList([]);
        setDisplaySuggestions(false);
      }
    } else {
    }
  }, [apiResponse]);

  useEffect(() => {
    if (!!apiSortResponse?.data) {
      setDisplayStaticMenus(true);
      paginationVal.current = { page: 0, status: true };
      if (!!apiSortResponse?.data?.status) {
        setErrorMessage("");
        prepareSearchHistory(searchKey);
        setSuggestionList([]);
        setDisplaySuggestions(false);
        let rData = prepareData(apiSortResponse?.data, true);
        setDisplaySearchsuggest(false);
        setResultsData(rData);
        // setPaginationVal({"page":paginationVal.page + 1, "status":true})
        paginationVal.current = {
          page: paginationVal.current?.page + 1,
          status: true,
        };
      } else {
        setDisplayStaticMenus(false);
        setDisplaySearchsuggest(true);
        setResultsData();
        setDisplayDefaultSections(false);
        // setPaginationVal({"page":paginationVal.page + 1, "status":false})
        paginationVal.current = {
          page: paginationVal.current.page + 1,
          status: false,
        };
        setErrorMessage(apiSortResponse?.data?.error?.message);
      }
    } else {
    }
  }, [apiSortResponse]);

  const {
    state: { SystemConfig, localLang, SystemLanguages },
    dispatch,
  } = useStore();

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
    setSuggestionList([]);
    getSearchDataApi(key);
    router.replace({
      pathname: "/search",
      query: { search: key },
    });
  };

  const getSearchDataApi = (key, tabCode = defaultSelectionTab) => {
    setResultsData();
    // paginationVal.current["status"]
    let payload = { query: key, page: 0, pageSize: 36 };
    let url =
      process.env.initJson["search"] +
      "/service/api/v1/get/search/query?" +
      jsonToQueryParams(payload);
    mutateGetResults(url);
  };

  const prepareData = (data, errStat) => {
    const resultsData = {};
    if (searchStaticMenus?.length > 0) {
      searchStaticMenus.forEach((menuItem) => {
        const sourceType = menuItem.code;
        const matchingData = data?.response.find(
          (item) => item?.sourceType === sourceType
        );
        if (matchingData) {
          resultsData[sourceType] = {
            data: matchingData.data,
            status: true,
          };
          setNoOfResults(matchingData.data.length);
        } else if (errStat) {
          resultsData[sourceType] = {
            data: "No Results Found",
            status: false,
          };
          setNoOfResults(0);
        }
      });
      return resultsData;
    }
  };

  useEffect(() => {
    paginationRef.current.started = false;

    if (!!resultsApiResponse?.data) {
      sendEvent("search", {
        // ...getPlansDetails(),
        search_query: searchKey,
        TotalItems: resultsApiResponse?.data?.response?.length,
        isfound: resultsApiResponse?.data?.response?.length > 0 ? true : false,
      });
      sendBranchEvent("search", {
        isFound: resultsApiResponse?.data?.response?.length > 0 ? true : false,
        searchItemPosition: "",
        searchString: searchKey,
        totalitems: resultsApiResponse?.data?.response?.length,
      });
      setDisplayStaticMenus(true);
      paginationVal.current = { page: 0, status: true };
      if (!!resultsApiResponse?.data?.status) {
        setErrorMessage("");
        prepareSearchHistory(searchKey);
        setSuggestionList([]);
        setDisplaySuggestions(false);
        let rData = prepareData(resultsApiResponse?.data, true);
        setDisplaySearchsuggest(false);
        setResultsData(rData);
        // setPaginationVal({"page":paginationVal.page + 1, "status":true})
        paginationVal.current = {
          page: paginationVal.current?.page + 1,
          status: true,
        };
      } else {
        setDisplayStaticMenus(false);
        setDisplaySearchsuggest(true);
        setResultsData();
        setDisplayDefaultSections(false);
        // setPaginationVal({"page":paginationVal.page + 1, "status":false})
        paginationVal.current = {
          page: paginationVal.current.page + 1,
          status: false,
        };
        setErrorMessage(resultsApiResponse?.data?.error?.message);
      }
    } else {
    }
  }, [resultsApiResponse]);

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

  const handleSubmit = (event) => {
    event.preventDefault();
    setDisplaySuggestions(false);
    if (searchKey.trim().length >= 3) {
      setDefaultSelectionTab(searchStaticMenus[0]?.code);
      setTimeout(() => {
        getSearchResults(searchKey);
      }, 550);
    }
  };

  const handleTabsClick = (tabCode) => {
    setDefaultSelectionTab(tabCode.code);
    sendEvent("Sreach_sort_filter", {
      search_query: searchKey,
      Totalitems: "",
      sortType: "",
      Filterapplied: tabCode.code == "All" ? "false" : "true",
    });
  };

  const [open, setOpen] = useState(false);
  const [selectedSort, setSelectedSort] = useState("1");
  const [noOfResults, setNoOfResults] = useState(0);
  const handleSortClick = () => {
    setOpen(true);
  };
  const handleSort = (event) => {
    event.preventDefault();
    sortData(defaultSelectionTab, selectedSort);
    setOpen(false);
    setSelectedSort(selectedSort);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedSort("1");
  };

  const getDefaultData = () => {
    let payload = { path: "search" };
    let url =
      process.env.initJson["api"] +
      "/service/api/v1/page/content?" +
      jsonToQueryParams(payload);
    mutateGetCPath(url);
  };

  useEffect(() => {
    if (!!CpathApiResponse?.data) {
      if (!!CpathApiResponse?.data?.status) {
        dispatch({
          type: actions.PageData,
          payload: CpathApiResponse?.data?.response,
        });
        setDefaultCards(true);
      } else {
        if (
          CpathApiResponse?.data?.error &&
          CpathApiResponse?.data?.error?.code == 401
        ) {
          unAuthorisedHandler();
          // getNewSession();
        }
      }
    } else {
    }
  }, [CpathApiResponse]);

  const clearSearchKey = () => {
    setSearchKey("");
    setSuggestionList([]);
    setDisplayDefaultSections(true);
    setErrorMessage("");
    document.getElementById("search-rs").focus();
  };

  const pagination = () => {
    if (paginationVal.current?.status) {
      let params = {
        query: searchKey,
        page: paginationVal.current?.page,
        pageSize: 36,
      };
      let url =
        process.env.initJson["search"] +
        "/service/api/v1/get/search/query?" +
        jsonToQueryParams(params);
      try {
        mutateGetpaginationData(url);
      } catch (e) {}
    }
  };

  const sortData = (defaultSelectionTab = "All", selectedSort = "1") => {
    if (defaultSelectionTab && selectedSort) {
      let params = {
        query: searchKey,
        page: 0,
        pageSize: 36,
        bucket: defaultSelectionTab,
        sort_criteria:
          selectedSort === "1" ? "releaseDate:asc" : "releaseDate:desc",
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

  if (
    scrolledBottompx !== null &&
    scrolledBottompx < window.innerHeight &&
    scrolledToppx > 150 &&
    !!resultsData
  ) {
    if (
      paginationRef.current.started === false &&
      resultsData[defaultSelectionTab]?.status
    ) {
      paginationRef.current.started = true;
      pagination();
    }
  }

  const mergeObjects = (obj1, obj2) => {
    let mergedObject = {};

    for (let key in obj1) {
      if (obj1[key].status == true) {
        if (obj2.hasOwnProperty(key)) {
          mergedObject[key] = { data: [...obj1[key].data, ...obj2[key].data] };
          mergedObject[key].status = true;
        } else {
          mergedObject[key] = obj1[key];
        }
      } else {
        mergedObject[key] = obj1[key];
      }
    }
    for (let key in obj2) {
      if (obj2[key].status == true) {
        if (!obj1.hasOwnProperty(key)) {
          mergedObject[key] = obj2[key];
        }
      }
    }
    return mergedObject;
  };

  useEffect(() => {
    window.scrollBy(0, -1);
    if (apiPaginationResponse?.data?.status) {
      paginationRef.current.started = false;
      let pData = prepareData(apiPaginationResponse?.data, false);
      paginationVal.current = {
        page: paginationVal.current?.page + 1,
        status: true,
      };
      setResultsData(mergeObjects(resultsData, pData));
    }
  }, [apiPaginationResponse]);

  return (
    <div className={`${styles.search_page}`}>
      <div className="container">
        <div className={`${styles.search_cont}`}>
          <form onSubmit={handleSubmit} autoComplete="off">
            <input
              type="text"
              id="search-rs"
              value={searchKey}
              spellCheck="false"
              onChange={searchData}
              autoFocus
              placeholder={SearchV1constant[localLang].Search_place_holder}
            />
            <img
              className={`${styles.search_img}`}
              alt="Search Icon"
              src={`${ImageConfig.search.searchIcon}`}
            />

            {searchKey.trim().length > 0 && (
              <>
                <CloseIcon
                  className={`${styles.clear_img}`}
                  onClick={clearSearchKey}
                ></CloseIcon>
              </>
            )}
          </form>

          <div className={` ${styles.suggestion_list}`}>
            <ul>
              {!!displaySuggestions &&
                suggestionList.map((data) => {
                  return (
                    <li key={data} onClick={() => submitSuggestion(data)}>
                      {data}
                    </li>
                  );
                })}
            </ul>
          </div>

          {searchStaticMenus && !!displayStaticMenus && (
            // {searchStaticMenus && (
            <div className={` ${styles.search_tabs}`}>
              {/* <ul>
                {searchStaticMenus.map((tab) => {
                  return (
                    <li
                      onClick={() => handleTabsClick(tab)}
                      className={`${
                        tab.code == defaultSelectionTab ? styles.active : ""
                      }`}
                      key={tab.displayName}
                    >
                      {tab.displayName}
                    </li>
                  );
                })}
              </ul> */}
              <div className={`${styles.search_sidemenu_main}`}>
                <div className={`${styles.search_sidemenu_text}`}>
                  {`${noOfResults} Results for`} <span>{`‘${searchKey}’`}</span>
                </div>
                <div className={`${styles.search_results_dropdown_container}`}>
                  <select
                    className={`${styles.search_results_drowpdown}`}
                    onChange={(e) =>
                      handleTabsClick(
                        searchStaticMenus.find(
                          (tab) => tab.displayName === e.target.value
                        )
                      )
                    }
                  >
                    {searchStaticMenus.map((tab) => (
                      <option
                        className={`${styles.search_results_options}`}
                        key={tab.displayName}
                      >
                        {tab.displayName}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  className={`${styles.search_sort_desktop}`}
                  onClick={(e) => handleSortClick()}
                >
                  <img src={`${ImageConfig?.search?.searchShort}`} alt="sort" />
                </button>
              </div>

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
                        SORT BY
                      </div>
                      <form className={`${styles.pop_up_form_main_container}`}>
                        <div
                          className={`${styles.sort_input_container}`}
                          onClick={() => setSelectedSort("1")}
                        >
                          <label htmlFor="latest-oldest">
                            Latest to Oldest
                          </label>
                          {selectedSort === "1" ? (
                            <span className={`${styles.sort_input_custom}`}>
                              ✔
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
                            Oldest to Latest
                          </label>
                          {selectedSort === "2" ? (
                            <span className={`${styles.sort_input_custom}`}>
                              ✔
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
                            Proceed
                          </button>
                        </div>
                      </form>
                    </div>
                  </DialogContent>
                </Dialog>
              )}

              {/* {searchStaticMenus?.length > 0 && (
                <div className={`${styles.search_results_mobile}`}>
                  <select
                    onChange={(e) =>
                      handleTabsClick(
                        searchStaticMenus.find(
                          (tab) => tab.displayName === e.target.value
                        )
                      )
                    }
                  >
                    {searchStaticMenus.map((tab) => (
                      <option key={tab.displayName}>{tab.displayName}</option>
                    ))}
                  </select>
                </div>
              )} */}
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
                      return (
                        <li key={i}>
                          <>
                            <span>
                              <div onClick={() => getSearchResults(key)}>
                                {key}
                              </div>
                              <CloseIcon
                                className={`${styles.clear_img}`}
                              ></CloseIcon>
                            </span>
                          </>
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
          <Sections></Sections>
        )}
      </div>
      <div className={`${styles.search_results}`}>
        {resultsData &&
          resultsData[defaultSelectionTab]?.status &&
          resultsData[defaultSelectionTab]?.data && (
            <SearchGridv1
              gridData={resultsData[defaultSelectionTab].data}
            ></SearchGridv1>
          )}
        {!!resultsData && resultsData[defaultSelectionTab]?.status == false && (
          <div className={`${styles.error_message}`}>
            {resultsData[defaultSelectionTab].data}
          </div>
        )}
        {!resultsData && errorMessage && (
          <div className={`${styles.error_message}`}> {errorMessage}</div>
        )}
      </div>
    </div>
  );
};

export default Search1;
