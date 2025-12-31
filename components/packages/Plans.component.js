import { useState, useEffect, useReducer, Fragment, useRef } from "react";
import { ImageConfig } from "@/config/ImageConfig";
import Button from "@mui/material/Button";
import ButtonGroup from "@mui/material/ButtonGroup";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import styles from "@/components/packages/Plans.module.scss";
import useGetApiMutate from "@/hooks/useGetApidata";
import {
  jsonToQueryParams,
  recoverDeID,
  decryptData,
  encryptData,
} from "@/services/utility.service";
import { appConfig } from "@/config/app.config";
import { useRouter } from "next/router";
import { useStore, actions } from "@/store/store";
import PopupModal from "../popups/generic/popup-modal";
import {
  getItem,
  setItem,
  setItemEnc,
  deleteItem,
  getItemEnc,
} from "@/services/local-storage.service";
import { PlansConstant } from "@/.i18n/locale";
import { systemConfigs, getNewConfigdata } from "@/services/user.service";
import usePostApiMutate from "@/hooks/usePostApidata";
import { sendEvent } from "@/services/analytics.service";
import dynamic from "next/dynamic";
import ApplyPromoCodePopup from "../popups/applypromocode/applypromocode";
import Link from "next/link";
import {
  checkLocation,
  unAuthorisedHandler,
} from "@/services/data-manager.service";
const CountrylistPopup = dynamic(
  () => import("../popups/countrylist/countrylist")
);
const Razorpay = dynamic(
  () => import("@/components/packages/razorpay/Razorpay.component"),
  { ssr: false }
);
import PageLoader from "@/components/loader/page-loder.component";
import PaymentModalPopup from "@/components/popups/payments_modal/payments_modal";

let initial_state = {
  apiResponse: {},
  packagesResponse: [],
  durations: [],
  activePackage: [],
  activ_pkg_indx: undefined,
  userActivepackages: [],
  activeOrderSummary: undefined,
  active_plan_index: "",
};

function pkgstateReducer(state, action) {
  const { type, payload } = action;
  switch (type) {
    case "addPackagesData": {
      let { apiResponse, isloggedin } = payload;
      state.apiResponse = apiResponse;
      if (apiResponse.status === true) {
        state.packagesResponse = apiResponse.response.packageResponse;
        state.durations = apiResponse.response.durations;
        state.activePackage = apiResponse.response.packageResponse[0];
      }
      return { ...state };
    }
    case "activePackage": {
      let { packageResponse, activ_pkg_indx, plan_index } = payload;
      return {
        ...state,
        activePackage: packageResponse,
        activ_pkg_indx,
        active_plan_index: plan_index,
      };
    }
    case "adduserActivepackages": {
      let { packages } = payload;
      return {
        ...state,
        userActivepackages: [...packages],
      };
    }
    case "activeOrderSummary": {
      let { activeOrderSummary } = payload;
      return {
        ...state,
        activeOrderSummary,
      };
    }
    default:
      return state;
  }
}

export default function Plans() {
  const packageDurations = appConfig?.planDurationTabs;
  const defaultSelectedIndex = 1; // Default selecting second package in package list
  const defaultSelectedDuration = packageDurations[1].code; // Default selecting second Tab in ButtonGroup Tabs
  const [defaultExpandedIndex, setDefaultExpandedIndex] =
    useState(defaultSelectedIndex);
  const [expandedPanel, setExpandedPanel] = useState(
    "panel" + defaultExpandedIndex
  );
  const [defaultSelectedTab, setDefaultSelectedTab] = useState(
    defaultSelectedDuration
  );
  const [selectedPackage, setSelectedPackage] = useState({});
  const [allPackages, setAllPackages] = useState({});
  const [popupData, setPopUpData] = useState({});
  const [PopUpCountryData, setPopUpCountryData] = useState({});
  const [couponPopupData, setCouponPopupData] = useState({});
  const [prefferedLang, setPrefferedLang] = useState("");
  const [isUtuser, setutUser] = useState();
  const [isloggedin, setIsLoggedIn] = useState(null);
  const [Currentprofile, setCurrentprofile] = useState();
  const [allLang, setallLang] = useState([]);
  const [selectedLang, setSelectedLang] = useState([]);
  const { mutate: mutatePostData, data: apiResponsePrefferences } =
    usePostApiMutate();
  const [profilesList, setProfileList] = useState([]);
  const isLanguageSelectedOnPageLoad = getItem("isLanguageSelectedOnPageLoad");
  const [isRazorpay, setIsRazorPay] = useState({ enabled: false, data: {} });
  const [isPaymentPending, setPaymentPending] = useState(false);
  const [showRestore, setShowRestore] = useState(false);
  const [paymentsPopupData, setPaymentsPopupData] = useState({});
  const [countryCode, setCountryCode] = useState(
    getItem("LocationData")?.data?.ipInfo?.countryCode || ""
  );
  const [countryName, setCountryName] = useState( getItem("LocationData")?.data?.ipInfo?.country || "");
  const [disableProceed, setDisableProceed] = useState(false);

  // const [ismobile, setIsmobile] = useState(false);
  // const [isAndroid, setIsAndroid] = useState(false);
  // const [isIos, setIsIos] = useState(false);

  const { mutate: mutatePostorderSummary, data: orderSummaryResponse } =
    usePostApiMutate();
  const {
    mutate: mutateGetactivePackages,
    data: dataGetactivePackagesListResponse,
  } = useGetApiMutate();
  const { mutate: mutateGetPackagesData, data: packageapiResponse } =
    useGetApiMutate();
  const [cstate, cdispatch] = useReducer(pkgstateReducer, initial_state);
  const { mutate: mutateRazorPayment, data: razorPaymentResponse } =
    usePostApiMutate();
  const { mutate: mutateGetUData, data: userapiUResponse } = useGetApiMutate();
  const { mutate: mutateGetrentPackagesData, data: rentpackageapiResponse } = useGetApiMutate();
  const {
    state: {
      Session,
      packageUtil,
      navigateFrom,
      localLang,
      SystemConfig,
      userDetails,
      SystemFeature,
    },
    dispatch,
  } = useStore();
  let systemConfigValue = !!SystemConfig ? SystemConfig : systemConfigs;

  const router = useRouter();
  const { asPath } = router;

  const {
    activePackage,
    activ_pkg_indx,
    userActivepackages,
    activeOrderSummary,
  } = cstate;
  const [latestUserDetails, setLatestUserDetails] = useState({});
  const [changeLang, setChangeLang] = useState("");
  const [noplans, setNoplans] = useState(false);
  const planSelectedCalled = useRef(0);

  // Handle Accordion Change using state
  const handleAccordionChange = (panel, index) => (event, isExpanded) => {
    setExpandedPanel(isExpanded ? panel : false);
    if (isExpanded) setDefaultExpandedIndex(index);
    else setDefaultExpandedIndex(-1);
  };
  
  useEffect(() => {
    if(planSelectedCalled?.current != selectedPackage?.id && selectedPackage?.id){
      sendEvent("Plan_Selected",{
          ctEventDataParam: {
          plan_selected:selectedPackage?.name || "NA",
          plan_duration:selectedPackage.durationCode || "NA",
          plan_price:selectedPackage?.salePrice || "0",
        }
      })
      planSelectedCalled.current = selectedPackage?.id;
    }
  }, [   selectedPackage]);
  // Handle Tab Change using state
  const handlePlanDurationChange = (planDuration) => {
    setDefaultSelectedTab(planDuration);
    setDefaultExpandedIndex(defaultSelectedIndex);
    setExpandedPanel("panel" + defaultSelectedIndex);
  };
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const toggleDropdown = (e) => {
    e.stopPropagation(); // Important: stops click from affecting dropdown children
    setDropdownVisible((prev) => !prev);
  };
  const handleBlur = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setDropdownVisible(false);
    }
  };
  // Get Packages Data from API
  const getPackages = () => {

    if (router?.query?._rent) {
      let params = {
        path: router.query._rent,
        package_type: getItem("package_type") ? getItem("package_type") : "2",
        skip_package_content: "true",
      };
      let rentUrl =
        process.env.initJson.api +
        "/package/api/v1/packages/info/for/content?" +
        jsonToQueryParams(params);
      try {
        mutateGetrentPackagesData(rentUrl);
      } catch (e) {}
    } else {
      let localLang;
      if (selectedLang && selectedLang?.length > 0) {
        localLang = selectedLang
          ?.map((ele) => ele.code)
          .slice(-1)
          .join();
      } else {
        localLang = getItem("ContentLanguages");
      }
      let params = {
        skip_package_content: true,
      };
      if (localLang && localLang !== "all") {
        params.lang_code = localLang;
      }
      let url =
        process.env.initJson.api +
        "/package/api/v2/packages/info?" +
        jsonToQueryParams(params);
      try {
        mutateGetPackagesData(url);
      } catch (e) {}
    }
  };

  const getLatestUserDetails = () => {
    const url = `${process.env.initJson.api}/service/api/auth/user/info`;
    try {
      mutateGetUData(url);
    } catch (e) {}
  };

  useEffect(() => {
    if (getItem("isUtuser")) {
      getLatestUserDetails();
    } else {
      setLatestUserDetails(userDetails || {});
    }
    let source = "NA";
    if (navigateFrom) {
      if (
        navigateFrom.includes("/movie") ||
        navigateFrom.includes("/tvshow")
      ) {
        source = "subscribe_player page";
      } else if (navigateFrom == "/settings") {
        source = "settings_exploreplans";
      } else if (navigateFrom == "/") {
        source = window.innerWidth < 762 ? "pwa_plans" : "NA";
        if (getItem("fromHamburgermenu")) {
          source= "Hamburger_menu";
        }
      }
    }
    if (source) {
      const DeviceId = getItem("clientId");
      const platform = recoverDeID(DeviceId) || "web";
      let contentDetails = {}
      if((localStorage.getItem("Content Viewed") || localStorage.getItem("Onboarding Started")) && navigateFrom != "/settings"){
        let sourceContent = localStorage.getItem("Content Viewed") || localStorage.getItem("Onboarding Started") || "";
        contentDetails = sourceContent ?  JSON.parse(sourceContent) : {};
      }
      
      const sourcePage = navigateFrom == "/" ? "Home" : navigateFrom;
      let content_id = contentDetails?.content_id ? contentDetails.content_id : getItem('contentId') ? getItem('contentId') : "NA";
      let content_title = contentDetails?.content_title ? contentDetails.content_title : getItem('contentTitle') ? getItem('contentTitle') : "NA";
      let content_type = contentDetails?.content_type ? contentDetails.content_type :  getItem('contentType') ? getItem('contentType') : "NA";
      let page_source = sourcePage ? sourcePage : getItem('pageSource') ? getItem('pageSource') : "NA";

      sendEvent("subscription_page_appeared", {
        page_name: "plans",
        source: source ? source : platform == "pwa" ? "pwa_plans" : "NA",
        ctEventDataParam: {
          page_source: page_source,
          content_id: content_id,
          content_title: content_title,
          content_type: content_type,
        }
      });
    }
    if(getItemEnc("lastPaymentResponse")){
      deleteItem("lastPaymentResponse");
    }
  }, []);

  useEffect(() => {
    if (userapiUResponse && userapiUResponse.data.response) {
      setIsLoggedIn(true);
      setLatestUserDetails(userapiUResponse.data.response);
    }
  }, [userapiUResponse]);


  useEffect(() => {
    if (rentpackageapiResponse && rentpackageapiResponse.data) {
      if (rentpackageapiResponse?.data?.status) {
        handleOrderSummaryRedirection(rentpackageapiResponse);
      } else if (
        rentpackageapiResponse?.data?.error &&
        rentpackageapiResponse?.data?.error?.code === 401
      ) {
        unAuthorisedHandler();
      }
    }
  }, [rentpackageapiResponse]);

  const handleOrderSummaryRedirection = (fetchPaymentDataResponse) => {
    let rentPackageapiResponseDuplicate = {};
    const packages = fetchPaymentDataResponse?.data?.response;
    packages.forEach((pkg, planIndex) => {
      if (pkg?.packageInfo?.packages?.length > 0) {
        pkg?.packageInfo?.packages?.forEach((package_data, pkgIndex) => {
          if (Object.keys(rentPackageapiResponseDuplicate)?.length === 0) {
            rentPackageapiResponseDuplicate = {
              ...fetchPaymentDataResponse?.data?.response,
              packageInfo:
                fetchPaymentDataResponse?.data?.response?.[
                  planIndex
                ]?.packageInfo,
              supportedGateway: pkg.supportedGateway,
              activ_pkg_indx: pkgIndex,
              plan_index: planIndex,
              planId: package_data.id
            };
          }
        });
      }
    });
    if (Object.keys(rentPackageapiResponseDuplicate)?.length > 0) {
      const packageUtilPayload =  {
        activ_pkg_indx: rentPackageapiResponseDuplicate.activ_pkg_indx,
        active_plan_index: rentPackageapiResponseDuplicate.plan_index,
        activePackage: rentPackageapiResponseDuplicate,
        activePackageId: rentPackageapiResponseDuplicate.planId
      }
      setItem("packageUtil", JSON.stringify(packageUtilPayload)); 
      dispatch({
        type: actions.packageUtil,
        payload:packageUtilPayload
      });
      const pathname = `/buy/order-summary/${rentPackageapiResponseDuplicate.planId}`;
      router.push(pathname);
    }
  }

  useEffect(() => {
    const fetchLocation = async () => {
      try {
        const res = await checkLocation();
        const ipInfo = res?.data?.ipInfo || res?.ipInfo || {};
        setCountryCode(ipInfo?.countryCode || "");
        setCountryName(ipInfo?.country || "");
      } catch (err) {
      }
    };

    if (!countryCode) {
      fetchLocation();
    }
  }, [countryCode]);

  useEffect(() => {
    if (!!Session) {
      if (getItem("isUtuser")) {
        setutUser(true);
      }
      let clientID = getItem("clientId");
      if (["6", "7"].includes(clientID)) {
        setShowRestore(true);
      }
      // getPackages();
    }
  }, [Session]);

  const hasCalledPackages = useRef(0);
  useEffect(() => {
    if (getItem("isUtuser")) {
      if (!!userDetails) {
        if (
          latestUserDetails?.userId &&
          hasCalledPackages.current < 2 &&
          selectedLang?.length > 0
        ) {
          hasCalledPackages.current++; // mark as called
          getPackages();
        }
      } else {
        if (hasCalledPackages.current === 0 && selectedLang?.length > 0) {
          hasCalledPackages.current++; // mark as called
          getPackages();
        }
      }
    } else {
      if (
        hasCalledPackages.current === 0 &&
        selectedLang &&
        selectedLang.length > 0
      ) {
        hasCalledPackages.current = true; // mark as called
        getPackages();
      }
    }
  }, [latestUserDetails, selectedLang]);

  useEffect(() => {
    if (!!userDetails) {
      setIsLoggedIn(true);
      getActivePackages();
    } else {
      setIsLoggedIn(false);
    }
  }, [userDetails]);

  const getOrderSummary = (params) => {
    let url = process.env.initJson["api"] + "/payment/api/v1/order/summary";
    try {
      mutatePostorderSummary({ url, apiData: params });
    } catch (e) {}
  };

  const getActivePackages = () => {
    let url =
      process.env.initJson["api"] + "/service/api/auth/user/activepackages";
    try {
      mutateGetactivePackages(url);
    } catch (e) {}
  };

  useEffect(() => {
    setDefaultExpandedIndex(defaultSelectedIndex);
    setExpandedPanel("panel" + defaultSelectedIndex);
    setDefaultSelectedTab(defaultSelectedDuration);
  }, [packageapiResponse]);

  // Set Selected Package Data on change of tabs and packages data
  useEffect(() => {
    if (
      allPackages?.[defaultSelectedTab]?.length > 0 &&
      allPackages?.[defaultSelectedTab]?.[defaultExpandedIndex]
    ) {
      setSelectedPackage(
        allPackages?.[defaultSelectedTab][defaultExpandedIndex]
      );
      setDisableProceed(false); // Enable Proceed button when the package is changed
    } else {
      setSelectedPackage({});
    }
  }, [
    defaultSelectedTab,
    defaultExpandedIndex,
    allPackages,
    packageapiResponse,
  ]);

  // Segregate Packages Data by Duration like monthly, yearly, others and set in state
  useEffect(() => {
    setAllPackages({});
    setNoplans(false);
    let packages_list = packageDurations.reduce((acc, duration) => {
      acc[duration.code] = [];
      return acc;
    }, {});
    if (packageapiResponse?.data?.response?.packageResponse?.length > 0) {
      const packages = packageapiResponse?.data?.response?.packageResponse;
      packages.forEach((pkg, planIndex) => {
        if (pkg?.packageInfo?.packages?.length > 0) {
          pkg?.packageInfo?.packages?.forEach((package_data, pkgIndex) => {
            package_data.activ_pkg_indx = pkgIndex;
            package_data.plan_index = planIndex;
            let packageapiResponseDuplicate = {
              ...packageapiResponse?.data?.response,
              packageInfo:
                packageapiResponse?.data?.response?.packageResponse?.[planIndex]
                  ?.packageInfo,
              supportedGateway: pkg.supportedGateway,
            };
            package_data.packageapiResponse = packageapiResponseDuplicate;
            package_data.supportedGateway = pkg.supportedGateway;
            const durationCode = package_data?.durationCode;
            const duration = packageDurations?.find(
              (d) => d?.code[0]?.toUpperCase() === durationCode
            );
            if (package_data?.isSubscribed === false) {
              if (duration) {
                packages_list[duration.code]?.push(package_data);
              } else {
                packages_list["others"]?.push(package_data);
              }
            }
          });
        }
      });
      setAllPackages(packages_list);
      setNoplans(true);
    }
    const selectedLang = allLang?.find((ele) => ele.isSelected);
    if (selectedLang) {
      setPrefferedLang(selectedLang.title);
    }

    if (packageapiResponse?.data?.status) {
      cdispatch({
        type: "addPackagesData",
        payload: { apiResponse: packageapiResponse.data, isloggedin },
      });
      if (packageUtil) {
        cdispatch({
          type: "activePackage",
          payload: {
            packageResponse: packageUtil.activePackage,
            activ_pkg_indx: packageUtil.activ_pkg_indx,
            plan_index: packageUtil.active_plan_index,
          },
        });
      }
    } else if (
      packageapiResponse?.data?.error &&
      packageapiResponse?.data?.error?.code === 401
    ) {
      unAuthorisedHandler();
    }
  }, [packageapiResponse]);

  useEffect(() => {
    if (
      dataGetactivePackagesListResponse &&
      dataGetactivePackagesListResponse.data
    ) {
      if (dataGetactivePackagesListResponse?.data?.status) {
        cdispatch({
          type: "adduserActivepackages",
          payload: {
            packages: dataGetactivePackagesListResponse.data.response,
          },
        });
        dispatch({
          type: actions.packageUtil,
          payload: {
            userActivepackages: dataGetactivePackagesListResponse.data.response,
          },
        });
      } else if (
        dataGetactivePackagesListResponse?.data?.error &&
        dataGetactivePackagesListResponse?.data?.error?.code === 401
      ) {
        unAuthorisedHandler();
      }
    }
  }, [dataGetactivePackagesListResponse]);

  useEffect(() => {
    if (orderSummaryResponse && orderSummaryResponse.data) {
      if (orderSummaryResponse?.data?.status) {
        cdispatch({
          type: "activeOrderSummary",
          payload: { activeOrderSummary: orderSummaryResponse.data.response },
        });
        setItem("planSummary", orderSummaryResponse?.data?.response);
        deleteItem("fromHamburgermenu");
        dispatch({
          type: actions.packageUtil,
          payload: {
            order_summary: orderSummaryResponse.data.response,
          },
        });
      } else if (
        orderSummaryResponse?.data?.error &&
        orderSummaryResponse?.data?.error?.code === 401
      ) {
        unAuthorisedHandler();
      }
    }
  }, [orderSummaryResponse]);

  // Get Duration by Code
  const getDurationByCode = (code = "") => {
    if (!code) return "";
    const [count, unit] = code.length > 1 ? [code.slice(0, -1), code.slice(-1)] : [1, code[0]];
    const units = { M: "month", Y: "year", D: "day", W: "week" };
    if(!units?.[unit]) return "";
    return count == 1 ? units[unit] : `${count} ${units[unit]}s`;
  };

  const handleApplyCoupon = () => {
    if (!isloggedin) {
      popupDataSet();
      return;
    } else if (Object.keys(selectedPackage).length === 0) {
      handlePackageSelection();
      return;
    }
    // if(selectedPackage?.supportedGateway?.[0]?.code == "stripe"){
    //   router.push(`/buy/order-summary/${selectedPackage?.id}`);
    //   return;
    // }
    if (selectedPackage?.isSelectable === false) {
      return;
    }
    let popupDetails = {
      type: "apply_coupon",
      isActive: true,
      closeTarget: handleClose,
    };
    setCouponPopupData(popupDetails);
  };

  const handleRedeemPin = () => {
    if (!isloggedin) {
      popupDataSet();
      return;
    } else {
      if (isUtuser && !getItem("isUtuser")) {
        dispatch({ type: actions.navigateFrom, payload: null });
        setItem("isUtuser", true); // When returns from payment failure screen, losing utuser flag in localstorage, so setting it again
      } else {
        dispatch({ type: actions.navigateFrom, payload: "/buy/packages-list" });
      }
      router.push("/redeem");
    }
  };

  const onback = () => {
    if (isUtuser) {
      let redirectTo = SystemConfig.configs.siteURL;
      if (navigateFrom && navigateFrom == "/settings") {
        redirectTo = redirectTo + "settings";
      }
      // if(changeLang){
      //   redirectTo = redirectTo + "?lang=" + changeLang;
      // }
      window.location.href = redirectTo;
    } else {
      triggerProceedEvent("Top Back Arrow");
      dispatch({ type: actions.navigateFrom, payload: null });
      router.back();
    }
  };

  const handleAllowedCountries = () => {
    let pop = {
      type: "allow_countries",
      isActive: true,
      img: `${ImageConfig.logo}`,
      closeTarget: handleClose,
    };
    setPopUpCountryData(pop);
    return;
  };

  useEffect(() => {
    if (selectedPackage?.id) {
      if (!!userDetails && !router.query?._rent) {
        setItem("packageResponse", selectedPackage);
        setItem("planId", selectedPackage.id.toString());
        setItem("gateway", selectedPackage.supportedGateway?.[0]?.code);
        let params = {
          gateway: selectedPackage.supportedGateway?.[0]?.code,
          packages: selectedPackage?.id?.toString(),
        };
        getOrderSummary(params);
      }
      let { activ_pkg_indx, plan_index } = selectedPackage;
      cdispatch({
        type: "activePackage",
        payload: {
          packageResponse: selectedPackage.packageapiResponse,
          activ_pkg_indx,
          plan_index,
        },
      });
      dispatch({
        type: actions.packageUtil,
        payload: {
          activ_pkg_indx: activ_pkg_indx,
          active_plan_index: plan_index,
          activePackage: selectedPackage.packageapiResponse,
          activePackageId: selectedPackage.id,
        },
      });
    }
  }, [selectedPackage]);

  const selectPaymentCallBack = (callBack) => {
    setDisableProceed(false);
    setPaymentsPopupData({});
    window.location.href = callBack || SystemConfig.configs.siteURL;
    // window.open(callBack || SystemConfig.configs.siteURL, "_blank");
  };
  const handleSubscribe = (selectedPackage) => {
    if (!selectedPackage?.id) {
      handlePackageSelection();
      return;
    }
    triggerProceedEvent();
    setDisableProceed(true); // disable proceed button once proceed button is clicked
    if (isUtuser) {
      if (isloggedin) {
        // const countryCode = getItem("LocationData")?.data?.ipInfo?.countryCode || "";
        if (
          countryCode &&
          countryCode === "IN" &&
          activePackage.supportedGateway[0].code === "googleinapp"
        ) {
          let inAppCallBackUrl = `${SystemConfig.configs.siteURL}buy/googleinapp?_gid=${activePackage.packageInfo.packages[activ_pkg_indx].parameters.googleInAppPackageCode}&_upgrade=${checkPlanActive("googleinapp")}${checkOldPurchaseToken()}&pi=${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}`;

          if (activePackage.supportedGateway[0].code == "appleinapp") {
            inAppCallBackUrl = `${SystemConfig.configs.siteURL}buy/appleinapp?_gid=${activePackage.packageInfo.packages[activ_pkg_indx].parameters.appleInAppProductId}&_upgrade=${checkPlanActive("appleinapp")}&pi=${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}`;
          }
          setPaymentsPopupData({
            isActive: true,
            type: "in_app_purchase",
            closeTarget: handlePaymentsPopupClose,
            inAppCallBackUrl: inAppCallBackUrl,
            selectPaymentCallBack: selectPaymentCallBack,
            inAppType: activePackage.supportedGateway[0].code,
          });
          return true;
        }
        if (activePackage.supportedGateway[0].code === "googleinapp") {
          setDisableProceed(false); // Enable proceed button
          window.location.href = `${SystemConfig.configs.siteURL}buy/googleinapp?_gid=${activePackage.packageInfo.packages[activ_pkg_indx].parameters.googleInAppPackageCode}&_upgrade=${checkPlanActive("googleinapp")}${checkOldPurchaseToken()}&pi=${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}`;
        } else if (activePackage.supportedGateway[0].code === "appleinapp") {
          setDisableProceed(false); // Enable proceed button
          window.location.href = `${SystemConfig.configs.siteURL}buy/appleinapp?_gid=${activePackage.packageInfo.packages[activ_pkg_indx].parameters.appleInAppProductId}&_upgrade=${checkPlanActive("appleinapp")}&pi=${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}`;
        } else if (activePackage.supportedGateway[0].code === "razorpay") {
          proceedToPayWithRazor();
          // window.location.href = `${SystemConfig.configs.siteURL}buy/razorpay?_upgrade=${checkPlanActive("razorpay")}&pi=${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}`;
          // router.push(
          //   `/buy/order-summary/${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}`
          // );
        } else if (activePackage.supportedGateway[0].code === "juspay") {
          proceedToPayWithJstpay(activ_pkg_indx);
        } else {
          router.push(
            `/buy/order-summary/${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}`
          );
        }
      } else {
        window.location.href = `${SystemConfig.configs.siteURL}signin`;
      }
    } else if (!isloggedin) {
      popupDataSet();
      return;
    } else {
      let { activ_pkg_indx, plan_index } = selectedPackage;
      dispatch({
        type: actions.packageUtil,
        payload: {
          activ_pkg_indx: activ_pkg_indx,
          active_plan_index: plan_index,
          activePackage: selectedPackage.packageapiResponse,
        },
      });
      if (activePackage.supportedGateway[0].code === "razorpay") {
        proceedToPayWithRazor();
        return;
      }
      router.push(`/buy/order-summary/${selectedPackage?.id}`);
    }
  };

  const triggerProceedEvent = (action = "Proceed") => {
    try {
      let source = "NA";
      if (navigateFrom) {
        if (navigateFrom.includes("/movie")) {
          source = "subscribe_player page";
        } else if (navigateFrom == "/settings") {
          source = "settings_exploreplans";
        } else if (navigateFrom == "/") {
          source = window.innerWidth < 762 ? "Hamburger_menu" : "NA";
        }
      }
      if (source) {
        let nonTvodPlans = [];
        if(userDetails?.packages?.length > 0){
          nonTvodPlans = userDetails?.packages?.filter(item => !item?.isTransactional);
        }
        if(nonTvodPlans?.length > 0){
          setItem("oldPackName", nonTvodPlans?.[0]?.name);
        }
        const DeviceId = getItem("clientId");
        const platform = recoverDeID(DeviceId) || "web";
        sendEvent("subscription_page_clicked", {
          page_name: "plans",
          source: source ? source : platform == "pwa" ? "pwa_plans" : "NA",
          action: action,
          plan_price: selectedPackage?.salePrice || "",
          plan_name: activeOrderSummary?.planName,
        });
        if(action == "Proceed"){
          // if(DeviceId != "11"){
            sendEvent("Payment_Initiated", {
              ctEventDataParam: {
                plan_selected: activeOrderSummary?.planName || "NA",
                plan_duration: selectedPackage.durationCode || "NA",
                plan_price: selectedPackage?.salePrice || "0",
              },
              fbEventDataParam : {
                fb_content_type : activeOrderSummary?.planName,
                fb_content_id : selectedPackage?.id ? String(selectedPackage?.id) : "",
                fb_currency : selectedPackage?.currency || "",
              }
            });
          // }
        }
      }
        //  if (userActivepackages?.length > 0) {
        //     sendEvent("subscription_pack_changed", {
        //     old_pack_name: userActivepackages?.[0]?.name,
        //     new_pack_name: activeOrderSummary?.planName,
        //     action: action,
        //     plan_price: activeOrderSummary?.planPrice,
        //     });
        //   }
    } catch (error) {}
  };
  const proceedToPayWithRazor = () => {
    const data = {
      gateway: activePackage.supportedGateway[0].code,
      packages:
        activePackage.packageInfo.packages?.[activ_pkg_indx].id.toString(),
    };
    if (SystemFeature?.encryptApisList?.fields?.payment == "true") {
      const encryptObj = {
        data: encryptData(JSON.stringify(data)),
        metadata: encryptData(JSON.stringify({ request: "order/checkout" })),
      };
      postPaymentData(
        `${process.env.initJson.api}/service/api/`,
        "v1/send",
        encryptObj
      );
    } else {
      postPaymentData(
        `${process.env.initJson.api}`,
        "/payment/api/v1/order/checkout",
        data
      );
    }
  };

  const postPaymentData = (prefix, urlPostfix, apiData) => {
    const url = `${prefix}${urlPostfix}`;
    mutateRazorPayment({ url, apiData });
  };

  useEffect(() => {
    if (SystemFeature?.encryptApisList?.fields?.payment === "true") {
      let responseData = razorPaymentResponse?.data?.data;
      if (responseData) {
        try {
          responseData = JSON.parse(decryptData(responseData));
          if (responseData.status) {
            setIsRazorPay({ enabled: true, data: responseData?.response });
          } else {
            setPaymentPending(false);
            dispatch({
              type: actions.NotificationBar,
              payload: { message: responseData.error?.message },
            });
          }
        } catch (e) {
          // console.log(e);
        }
      }
    } else {
      const responseData = razorPaymentResponse?.data;
      if (responseData) {
        if (responseData.status) {
          setIsRazorPay({ enabled: true, data: responseData.response });
        } else {
          setPaymentPending(false);
          dispatch({
            type: actions.NotificationBar,
            payload: { message: responseData.error?.message },
          });
        }
      }
    }
  }, [razorPaymentResponse]);

  const paymentCancelled = () => {
    setIsRazorPay({ enabled: false, data: {} });
    setPaymentPending(false);
    setDisableProceed(false); // Enable Proceed button if payment cancelled
    triggerProceedEvent("Cancel");
    // dispatch({
    //   type: actions.NotificationBar,
    //   payload: { message: 'Payment Cancelled', type: 'error' },
    // });
    // if (router.query?._rent) {
    //   if (navigateFrom) {
    //     router.replace(navigateFrom);
    //   } else {
    //     router.replace("/");
    //   }
    // }
  };

  const checkPlanActive = (pGateway) => {
    return userActivepackages?.filter((ele) => ele.gateway === pGateway)
      ?.length > 0
      ? true
      : false;
  };

  const checkOldPurchaseToken = () => {
    return activeOrderSummary?.oldPurchaseToken
      ? `&oldPurchaseToken=${activeOrderSummary?.oldPurchaseToken}`
      : "";
  };
  const handleNavigate = (path) => {
    router.push(path);
  };

  const popupDataSet = () => {
    const pop = {
      type: "signin",
      isActive: true,
      title1: "Please signin to complete the Payment",
      yesButton1: "Sign In",
      yesButtonType: "primary",
      yesButtonTarget1: () => navigateTo("signin"),
      noButton1: "Cancel",
      noButtontarget1: handleClose,
      noButtonType: "secondary",
      close: true,
      closeTarget: handleClose,
    };
    setPopUpData(pop);
  };

  const handleClose = () => {
    setPopUpData({});
    setPopUpCountryData({});
    setCouponPopupData({});
  };

  const handlePaymentsPopupClose = () => {
    setDisableProceed(false); // Enable Proceed button if payment popup closed
    setPaymentsPopupData({});
  };

  const navigateTo = (url) => {
    dispatch({ type: actions.navigateFrom, payload: asPath });
    if (isUtuser) {
      window.location.href = `${SystemConfig.configs.siteURL}${url}`;
    } else {
      router.push(`/${url}`);
    }
  };

  useEffect(() => {
    if (!!latestUserDetails) {
      setProfileList(latestUserDetails.profileParentalDetails);
      if (latestUserDetails.profileId) {
        let currentProfile = latestUserDetails?.profileParentalDetails.filter(
          (ele) => ele.profileId === latestUserDetails.profileId
        );
        setCurrentprofile(currentProfile);
        let lPartners = currentProfile?.[0]?.langs
          ? currentProfile[0].langs?.split(",")
          : ["all"];
        if (!!lPartners && lPartners?.length > 1) {
          lPartners = ["all"];
        } else {
          lPartners = lPartners?.slice(0, 1);
        }
        let data = "";
        data =
          systemConfigValue?.configs?.contentLanguageData &&
          JSON.parse(systemConfigValue.configs.contentLanguageData).items?.map(
            (ele) => {
              return { isSelected: lPartners?.includes(ele.code), ...ele };
            }
          );
        setallLang(data);
        let isSelectedlang = data?.filter((ele) => ele.isSelected == true);
        if (!!isSelectedlang && isSelectedlang?.length > 0) {
          setItem("ContentLanguages", isSelectedlang[0].code);
          setPrefferedLang(isSelectedlang[0].title);
          setSelectedLang(isSelectedlang);
        } else {
          defaultLang();
        }
      } else {
        defaultLang();
      }
    } else {
      defaultLang();
    }
  }, [SystemConfig, systemConfigValue, latestUserDetails]);
  const defaultLang = () => {
    let localLang = getItem("ContentLanguages");
    let contentLanguageData = "";
    if (systemConfigValue?.configs?.contentLanguageData) {
      contentLanguageData = JSON.parse(
        systemConfigValue?.configs?.contentLanguageData
      );
    } else {
      contentLanguageData = systemConfigs?.configs?.contentLanguageData
        ? JSON.parse(systemConfigs?.configs?.contentLanguageData)
        : "";
    }
    if (!!localLang) {
      let lPartners = localLang?.split(",").slice(0, 1);
      let data = "";
      data = contentLanguageData?.items?.map((ele, i) => {
        return { isSelected: lPartners.includes(ele.code), ...ele };
      });
      if (data?.length > 0) {
        setallLang(data);
        setSelectedLang(data?.filter((ele) => ele.isSelected == true));
      }
    } else {
      let data = "";
      data = contentLanguageData?.items?.map((ele, i, arr) => {
        if (i === arr?.length - 1) {
          return { isSelected: true, ...ele };
        } else {
          return { isSelected: false, ...ele };
        }
      });
      setallLang(data);
      setSelectedLang(data);
    }
  };

  useEffect(() => {
    if (!!apiResponsePrefferences?.data.status) {
      let langs = selectedLang
        ?.map((ele) => ele.code)
        .slice(-1)
        .join();
      setItem("ContentLanguages", langs);
      setChangeLang(langs);
      if (
        !!userDetails &&
        !!SystemFeature &&
        !!SystemFeature.userprofiles &&
        SystemFeature.userprofiles.fields.is_userprofiles_supported == "true"
      ) {
        let dd = profilesList.map((profile) => {
          if (profile.profileId == Currentprofile?.[0]?.profileId) {
            profile.langs = langs;
          }
          return profile;
        });
        userDetails.profileParentalDetails = dd;
        dispatch({ type: actions.userDetails, payload: { ...userDetails } });
        setItemEnc("uDetails", userDetails);
      }
      dispatch({ type: actions.PageRefresh, payload: true });
      const dropdownBox = document.querySelector(`.${styles.dropdownbox}`);
      // if(dropdownBox) {
      //   dropdownBox.style.visibility = 'hidden';
      //   setTimeout(() => {
      //     dropdownBox.style.visibility = 'visible';
      //   }, 500);
      // }
      dropdownBox.style.display = "none";
      document
        .querySelector(`.${styles.dropdown_heading}`)
        .addEventListener("mouseover", () => {
          dropdownBox.style.display = "block";
        });
      dropdownBox.addEventListener("mouseleave", () => {
        dropdownBox.style.display = "none";
      });

      deleteItem("systemConfigs");
      getNewConfigdata();
      getPackages();
    }
  }, [apiResponsePrefferences]);

  const handleToggle = (e, id) => {
    if (window.innerWidth <= 991 && !dropdownVisible) {
      return true;
    }
    allLang.forEach((ele) => {
      if (ele.code === id) {
        ele.isSelected = !ele.isSelected;
      } else {
        ele.isSelected = false;
      }
    });

    setallLang([...allLang]);
    createSelectedLang();
  };

  const createSelectedLang = () => {
    let sPartners = allLang?.filter((ele) => ele.isSelected == true);
    setSelectedLang(sPartners);
  };

  const applyPreference = () => {
    if (
      isLanguageSelectedOnPageLoad === undefined ||
      isLanguageSelectedOnPageLoad === null ||
      isLanguageSelectedOnPageLoad?.length === 0
    ) {
      setItem("isLanguageSelectedOnPageLoad", true);
    }
    if (
      !!userDetails &&
      SystemFeature?.userLanguagePreference?.fields?.considerFromProfiles ==
        "true"
    ) {
      let payload = {
        profileId: userDetails.profileId,
        profileName: Currentprofile[0].name,
        langs: selectedLang
          ?.map((ele) => ele.code)
          ?.slice(-1)
          .join(),
        image: Currentprofile[0].imageUrl,
        isProfileLockActive: Currentprofile[0].isProfileLockActive,
        isChildren: Currentprofile[0].isChildren,
      };
      if (payload?.langs) {
        const previous_selection =  getItem("ContentLanguages")
          ? getItem("ContentLanguages").toLowerCase()
          : "all"
        setTimeout(() => {
          sendEvent("preffered_language", {
            previous_selection:previous_selection,
            current_selection: payload?.langs ?  payload?.langs?.toLowerCase() : "all",
            ctEventDataParam: {
              language_selected: payload?.langs?.toLowerCase() == "bho" ? "bhoj" : payload?.langs ? payload?.langs?.toLowerCase() : "all",
            }
          });
        }, 2000);
        payload?.langs === "all" ? (payload.langs = null) : payload.langs;
        let url =
          process.env.initJson["api"] + "/service/api/auth/update/user/profile";
        try {
          mutatePostData({ url, apiData: payload });
        } catch (e) {}
      }
    } else {
      let payload = {
        selected_lang_codes: selectedLang
          ?.map((ele) => ele.code)
          .slice(-1)
          .join(),
      };
      if (payload?.selected_lang_codes) {
        const previous_selection =  getItem("ContentLanguages")
          ? getItem("ContentLanguages").toLowerCase()
          : "all"
        setTimeout(() => {
          sendEvent("preffered_language", {
            previous_selection:previous_selection,
            current_selection: payload?.selected_lang_codes ? payload?.selected_lang_codes?.toLowerCase() : "all",
            ctEventDataParam: {
              language_selected: payload?.selected_lang_codes?.toLowerCase() == "bho" ? "bhoj" : payload?.selected_lang_codes ? payload?.selected_lang_codes?.toLowerCase() : "all",
            }
          });
        }, 2000);
        
        payload?.selected_lang_codes === "all"
          ? (payload.selected_lang_codes = "")
          : payload.selected_lang_codes;
        let url =
          process.env.initJson["api"] +
          "/service/api/auth/update/session/preference";
        try {
          mutatePostData({ url, apiData: payload });
        } catch (e) {}
      }
    }
  };

  const handlePackageSelection = () => {
    const packages = allPackages?.[defaultSelectedTab];
    const index = packages?.length >= 2 ? defaultSelectedIndex : 0;
    setDefaultExpandedIndex(index);
    setExpandedPanel("panel" + index);
  };

  const formatDate = (dateTime) => {
    const date = new Date(dateTime);
    const options = { year: "numeric", month: "short", day: "2-digit" };
    const formattedDate = date
      .toLocaleDateString("en-GB", options)
      .replace(/ /g, " ");
    return formattedDate;
  };

  const restore = (e) => {
    e.stopPropagation();
    window.location.href = `${SystemConfig.configs.siteURL}buy/packages-list?restore=true`;
  };

  const dropdownSectionRef = useRef(null);

  useEffect(() => {
    const section = dropdownSectionRef.current;
    const handleMouseLeave = () => {
      defaultLang();
    };
    if (section) {
      section.addEventListener("mouseleave", handleMouseLeave);
    }
    // Clean up the event listener when the component unmounts
    return () => {
      if (section) {
        section.removeEventListener("mouseleave", handleMouseLeave);
      }
    };
  }, []);

  if(router.query?._rent){
    return <></>
  }

  return (
    <>
      {allPackages && allPackages?.length < 0 ? (
        <div className={`${styles.noplans}`}>
          <h1>{PlansConstant[localLang]?.oops_no_plans}</h1>
          <img
            alt="watchlist"
            src={`${ImageConfig.pageNotFound.noFavourites}`}
          />
          <div className={`${styles.noplans_desc}`}>
            <p>
              {PlansConstant[localLang]?.could_not_find_plans_contacthelpdesk}
            </p>
            <span>{PlansConstant[localLang]?.for_support_call}</span>
          </div>
          <button
            // onClick={goToHomePage}
            className={`${styles.backhomebtn}`}
          >
            {PlansConstant[localLang]?.back_to_home}
          </button>
        </div>
      ) : (
        <div className={`${styles.plans}`}>
          <div className={`${styles.plans_container}`}>
            <div className={`${styles.banner_section}`}>
              <div className={`${styles.banner_heading}`}>
                <img
                  onClick={onback}
                  src={`${ImageConfig.mobileHeader.leftArrow}`}
                  className={`${styles.leftarrow}`}
                  alt="Back Icon"
                />
                <div className={`${styles.heading_section}`}>
                  <Link href="/">
                    <img src={`${ImageConfig.logo}`} />
                  </Link>
                  <p>{PlansConstant[localLang]?.selectPlan}</p>
                </div>
              </div>
            </div>
            <div className={`${styles.select_plan}`}>
              <p>
                <b>{PlansConstant[localLang]?.upgradePlan}</b>
              </p>
            </div>
            <div className={`${styles.packages_section}`}>
              {userActivepackages?.length > 0 &&
                userActivepackages?.map((item) => (
                  <div className={`${styles.existing_plan}`}>
                    <div className={`${styles.currentplan_icon}`}>
                      <img
                        src={ImageConfig?.packages.currentPackagesTag}
                        className={`${styles.bestseller_img}`}
                      />
                    </div>
                    <div className={`${styles.existing_plan_data}`}>
                      <h3>
                        {item?.name ||
                          PlansConstant[localLang]?.no_package_name}
                      </h3>
                      <h4>
                        {PlansConstant[localLang]?.valid_till +
                          formatDate(item?.expiryDate)}
                      </h4>
                    </div>
                  </div>
                ))}

              <div className={`${styles.packages_block}`}>
                <div className={`${styles.buttongroup}`}>
                  <ButtonGroup
                    disableRipple
                    variant="outlined"
                    aria-label="Basic button group"
                    className={`${styles.package_buttons}`}
                  >
                    {packageDurations?.length > 0 &&
                      packageDurations.map((duration) => (
                        <Button
                          key={duration.id}
                          className={`${
                            defaultSelectedTab == duration.code &&
                            styles.package_active
                          }`}
                          onClick={() => {
                            handlePlanDurationChange(duration.code);
                          }}
                        >
                          {duration.name}
                        </Button>
                      ))}
                  </ButtonGroup>
                </div>
                {/* {allPackages[defaultSelectedTab]?.length > 0 && (
                <img
                  src="https://d3pzsvccentnu6.cloudfront.net/images/plan_tag.svg"
                  className={`${styles.bestseller_img}`}
                />
              )} */}
                <div className={`${styles.package_data}`}>
                  {allPackages?.[defaultSelectedTab]?.length > 0 &&
                    allPackages?.[defaultSelectedTab].map((pkg, index) => (
                      <Fragment key={index}>
                        <div className={`${styles.bestseller}`}>
                          {pkg?.attributes?.show_tag?.value == "true" && (
                            <img
                              src={ImageConfig?.packages.packagesTag}
                              className={`${styles.bestseller_img}`}
                            />
                          )}
                        </div>

                        <Accordion
                          key={index}
                          expanded={expandedPanel === `panel${index}`}
                          className={`${styles.package_option}`}
                          aria-expanded={expandedPanel === `panel${index}`}
                          onChange={handleAccordionChange(
                            `panel${index}`,
                            index
                          )}
                        >
                          <AccordionSummary
                            expandIcon={
                              <ExpandMoreIcon
                                className={`${styles.expand_icon}`}
                              />
                            }
                            aria-controls={`panel${index}-content`}
                            id={`panel${index}-header`}
                            className={`${styles.package_heading}`}
                          >
                            <h3>
                              {pkg?.attributes?.packageDisplayName?.value ||
                                pkg?.name ||
                                PlansConstant[localLang]?.no_package_name}
                            </h3>
                            <h2>
                              <span className={`${styles.rupee_icon}`}>
                                {pkg?.attributes.CurrencySymbol.value}{" "}
                              </span>

                              {pkg?.salePrice}
                              <sub>/{getDurationByCode(pkg.durationCode)}</sub>
                              {pkg?.salePrice !== pkg?.listPrice && (
                                <span className={`${styles.strikethrough}`}>
                                  <sup>
                                    <span
                                      className={`${styles.rupee_icon_strike}`}
                                    >
                                      {pkg?.attributes.CurrencySymbol.value}{" "}
                                    </span>
                                    {pkg?.listPrice}
                                  </sup>
                                </span>
                              )}
                            </h2>
                          </AccordionSummary>
                          <AccordionDetails
                            className={`${styles.package_content}`}
                          >
                            <div className={`${styles.package_features}`}>
                              {pkg?.features?.content_access && (
                                <div className={`${styles.feature}`}>
                                  <img
                                    src={
                                      pkg?.features?.content_access_image
                                        ? pkg?.features?.content_access_image
                                        : "https://d3pzsvccentnu6.cloudfront.net/images/content_icon.svg"
                                    }
                                    alt="language icon"
                                  />
                                  <h4> {pkg?.features?.content_access}</h4>
                                </div>
                              )}
                              {pkg?.features?.content_restricted && (
                                <div className={`${styles.feature}`}>
                                  <img
                                    src={
                                      pkg?.features?.content_restricted_image
                                        ? pkg?.features
                                            ?.content_restricted_image
                                        : "https://d3pzsvccentnu6.cloudfront.net/images/mobile_tab_icon.svg"
                                    }
                                    alt="device icon"
                                  />
                                  <h4> {pkg?.features?.content_restricted}</h4>
                                </div>
                              )}

                              {pkg?.features?.support_ads && (
                                <div className={`${styles.feature}`}>
                                  <img
                                    src={
                                      pkg?.features?.support_ads_image
                                        ? pkg?.features?.support_ads_image
                                        : "https://d3pzsvccentnu6.cloudfront.net/images/addfree_icon.svg"
                                    }
                                    alt="addfree icon"
                                  />
                                  <h4>{pkg?.features?.support_ads}</h4>
                                </div>
                              )}
                              {pkg?.features?.hd_available && (
                                <div className={`${styles.feature}`}>
                                  <img
                                    src={
                                      pkg?.features?.hd_available_image
                                        ? pkg?.features?.hd_available_image
                                        : "https://d3pzsvccentnu6.cloudfront.net/images/quality_icon.svg"
                                    }
                                    alt="quality icon"
                                  />
                                  <h4>{pkg?.features?.hd_available}</h4>
                                </div>
                              )}
                            </div>
                             {pkg?.features?.note && (
                              <h5>{pkg?.features?.note}</h5>
                             )}
                            <ul>
                              {pkg?.features?.concurrent_streams && (
                                <li>
                                  {pkg?.features?.concurrent_streams?.replace(
                                    "• ",
                                    ""
                                  )}
                                </li>
                              )}
                              {pkg?.features?.offer_info && (
                                <li>
                                  {pkg?.features?.offer_info?.replace("• ", "")}
                                </li>
                              )}
                              {pkg?.features?.allowed_countries && (
                                <li>
                                  {/* {pkg?.features?.allowed_countries?.replace(
                                    "• ",
                                    ""
                                  )}{" "} */}
                                  {"Watch in " + countryName + " "}
                                  {pkg?.attributes?.travelTo?.value &&
                                    pkg?.attributes?.travelTo?.value?.split(",")
                                      ?.length > 0 && (
                                      <>
                                        <br />
                                        <span
                                          onClick={() =>
                                            handleAllowedCountries()
                                          }
                                        >
                                          {" + " +
                                            pkg?.attributes?.travelTo?.value?.split(
                                              ","
                                            )?.length +
                                            " Countries "}
                                        </span>
                                      </>
                                    )}
                                </li>
                              )}
                              {/* <li>
                            Watch in India
                            <span>+ 3 Countries</span>
                          </li> */}
                            </ul>
                            {pkg?.features?.contact_Info && (
                              <p>
                                {pkg?.features?.contact_Info?.replace("• ", "")}
                              </p>
                            )}
                          </AccordionDetails>
                        </Accordion>
                      </Fragment>
                    ))}
                  {!noplans ||
                    ((!allPackages?.[defaultSelectedTab] ||
                      allPackages?.[defaultSelectedTab]?.length === 0) && (
                      // <p className={`${styles.no_package_found}`}>
                      //   {PlansConstant[localLang]?.no_package_available}
                      // </p>

                      <div className={`${styles.noplans}`}>
                        <h1>
                          {PlansConstant[localLang]?.no_package_available}
                        </h1>
                        <img
                          alt="empty_cart"
                          src={`${ImageConfig.packages.emptyCard}`}
                        />
                        <div className={`${styles.noplans_desc}`}>
                          {/* <p> { PlansConstant[localLang]?.could_not_find_plans_contacthelpdesk  } </p> */}
                          <span>
                            {" "}
                            {PlansConstant[localLang]?.for_support_call}{" "}
                          </span>
                        </div>
                        {/* <button className={`${styles.backhomebtn}`} >
                        {PlansConstant[localLang]?.back}
                      </button> */}
                      </div>
                    ))}
                </div>
              </div>
              <p className={`${styles.terms}`}>
                {PlansConstant[localLang]?.terms_description}{" "}
                <span
                  onClick={() =>
                    handleNavigate("https://about.chaupal.tv/terms-conditions/")
                  }
                >
                  {PlansConstant[localLang]?.terms_text}
                </span>
              </p>
              <div className={`${styles.subscribe_price}`}>
                {isloggedin ? (
                  <>
                    {selectedPackage?.salePrice &&
                    selectedPackage?.isSelectable === true ? (
                      <button
                        className={`${styles.subscribe_btn}`}
                        onClick={() => handleSubscribe(selectedPackage)}
                        disabled={disableProceed}
                      >
                        <div className={`${styles.subscribebtn_txt}`}>
                          <h4>
                            <b>
                              {userActivepackages?.length > 0
                                ? PlansConstant[localLang]?.upgrade_with
                                : PlansConstant[localLang]?.continue_with}{" "}
                              {`${selectedPackage?.attributes?.CurrencySymbol?.value} ${selectedPackage?.salePrice}`}
                            </b>
                          </h4>
                          {/* <p>{`${selectedPackage?.attributes?.packageDisplayName?.value || selectedPackage?.name || PlansConstant[localLang]?.no_package_name} at ₹${selectedPackage?.salePrice}`}</p> */}
                        </div>
                        <img
                          src={`${ImageConfig.packages.rightArrowback}`}
                          className={`${styles.rightarrow}`}
                          alt="leftarrow"
                        />
                      </button>
                    ) : (
                      <button
                        className={`${styles.subscribe_btn}`}
                        onClick={() => handlePackageSelection()}
                      >
                        <div className={`${styles.subscribebtn_txt}`}>
                          <h4>
                            <b>
                              {selectedPackage?.isSelectable === false
                                ? PlansConstant[localLang]?.already_subscribed
                                : PlansConstant[localLang]?.select_package}
                            </b>
                          </h4>
                          <p>
                            {selectedPackage?.isSelectable === false
                              ? PlansConstant[localLang]
                                  ?.already_active_higher_plan
                              : PlansConstant[localLang]
                                  ?.choose_any_package_to_continue}
                          </p>
                        </div>
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    className={`${styles.subscribe_btn}`}
                    onClick={() => navigateTo("signin")}
                  >
                    <div className={`${styles.subscribebtn_txt}`}>
                      <h4>{PlansConstant[localLang]?.signin}</h4>
                    </div>
                  </button>
                )}
                <div className={`${styles.prepaid_option}`}>
                  <p>
                    {/* <span>Have a coupon code?</span> */}
                    <span onClick={handleApplyCoupon}>
                      {" "}
                      {PlansConstant[localLang]?.apply_promo_code}
                    </span>
                  </p>
                  <span className={styles.seperator}></span>
                  {showRestore ? (
                    <p>
                      <span onClick={(e) => restore(e)}>
                        {PlansConstant[localLang]?.restore}
                      </span>
                    </p>
                  ) : (
                    <p>
                      {/* {PlansConstant[localLang]?.havePrepaidPin} */}
                      <span onClick={() => handleRedeemPin()}>
                        {PlansConstant[localLang]?.applypin}
                      </span>
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div
              ref={dropdownSectionRef}
              className={`${styles.dropdown_section}`}
            >
              <div className={`${styles.dropdown}`}>
                <div className={`${styles.dropdown_heading}`}>
                  <p>{PlansConstant[localLang]?.your_language} </p>
                  <div
                    className={`${styles.dropdown_hover}`}
                    onClick={toggleDropdown}
                    tabIndex={0}
                    onBlur={handleBlur}
                  >
                    <span className={`${styles.language_text}`}>
                      {prefferedLang}
                    </span>
                    <div className={styles.languageSelector}>
                      <div className={`${styles.languages_icon}`}>
                        <img
                          src={`${ImageConfig.desktopHeader.languageSelectionIcon}`}
                          alt="language icon"
                        />
                      </div>
                      <div
                        className={`${styles.dropdownbox} ${
                          dropdownVisible ? styles.visible : ""
                        }`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {allLang &&
                          allLang?.map((lang, index) => (
                            <Fragment key={lang.code}>
                              <span
                                className={`${styles.language} ${lang.isSelected ? styles.selected : ""}`}
                                //  onClick={dropdownVisible ? (e) => handleToggle(e, lang.code) : undefined}
                                onClick={(e) => handleToggle(e, lang.code)}
                              >
                                {lang.title}
                                <input
                                  type="checkbox"
                                  className={`${styles.checkbox}`}
                                  checked={lang.isSelected}
                                  readOnly
                                />
                              </span>
                              {index !== allLang?.length - 1 && <hr></hr>}
                            </Fragment>
                          ))}
                        <button onClick={applyPreference}>
                          {PlansConstant[localLang]?.apply}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className={`${styles.plans_bottom}`}>
            <div className={`${styles.terms}`}>
              {PlansConstant[localLang]?.terms_description}
              <span
                onClick={() =>
                  handleNavigate("https://about.chaupal.tv/terms-conditions/")
                }
              >
                {PlansConstant[localLang]?.terms_text}
              </span>
            </div>
            {isloggedin ? (
              <div className={`${styles.buttons}`}>
                {selectedPackage?.salePrice &&
                selectedPackage?.isSelectable === true ? (
                  <button
                    className={`${styles.subscribe_btn}`}
                    onClick={() => handleSubscribe(selectedPackage)}
                    disabled={disableProceed}
                  >
                    <div className={`${styles.subscribebtn_txt}`}>
                      <h4>
                        {userActivepackages?.length > 0
                          ? PlansConstant[localLang]?.upgrade_with
                          : PlansConstant[localLang]?.continue_with}{" "}
                        {`${selectedPackage?.attributes?.CurrencySymbol?.value}${selectedPackage?.salePrice}`}
                      </h4>
                      {/* <p>{`${selectedPackage?.attributes?.packageDisplayName?.value || selectedPackage?.name || PlansConstant[localLang]?.no_package_name} at ${selectedPackage?.attributes?.CurrencySymbol?.value}${selectedPackage?.salePrice}`}</p> */}
                    </div>
                    <img
                      src={`${ImageConfig.packages.rightArrowback}`}
                      className={`${styles.rightarrow}`}
                      alt="leftarrow"
                    />
                  </button>
                ) : (
                  <button
                    className={`${styles.subscribe_btn}`}
                    onClick={() => handlePackageSelection()}
                  >
                    <div className={`${styles.subscribebtn_txt}`}>
                      <h4>
                        <b>
                          {selectedPackage?.isSelectable === false
                            ? PlansConstant[localLang]?.already_subscribed
                            : PlansConstant[localLang]?.select_package}
                        </b>
                      </h4>
                      <p>
                        {selectedPackage?.isSelectable === false
                          ? PlansConstant[localLang]?.already_active_higher_plan
                          : PlansConstant[localLang]
                              ?.choose_any_package_to_continue}
                      </p>
                    </div>
                  </button>
                )}
              </div>
            ) : (
              <div className={`${styles.buttons}`}>
                <button
                  className={`${styles.subscribe_btn}`}
                  onClick={() => navigateTo("signin")}
                >
                  <div className={`${styles.subscribebtn_txt}`}>
                    <h4>{PlansConstant[localLang]?.signin}</h4>
                  </div>
                </button>
              </div>
            )}
            <div className={`${styles.coupon_and_cardsection}`}>
              <p>
                <span>{PlansConstant[localLang]?.have_a_coupon_code}</span>
                <button onClick={handleApplyCoupon}>
                  {PlansConstant[localLang]?.apply_promo_code}
                </button>
              </p>
              <span className={styles.seperator}></span>
              <p>
                <span>{PlansConstant[localLang]?.havePrepaidPin}</span>
                <button onClick={() => handleRedeemPin()}>
                  {PlansConstant[localLang]?.redeemPin}
                </button>
              </p>
            </div>
          </div>
          {popupData.isActive && popupData.type === "signin" && (
            <PopupModal popupData={popupData} />
          )}
          {PopUpCountryData.isActive && (
            <CountrylistPopup
              popupData={PopUpCountryData}
              CountryList={selectedPackage?.attributes?.travelTo?.value}
              countryName={countryName}
            />
          )}
          {couponPopupData.isActive && (
            <ApplyPromoCodePopup
              popupDataCoupon={couponPopupData}
              activePackage={activePackage}
              activ_pkg_indx={activ_pkg_indx}
              active_OrderSummary={activeOrderSummary}
              userActivepackages={userActivepackages}
              isloggedin={isloggedin}
              isUtuser={isUtuser}
              selectPaymentCallBack={selectPaymentCallBack}
              setPaymentsPopupData={setPaymentsPopupData}
              handlePaymentsPopupClose={handlePaymentsPopupClose}
              countryCode={countryCode}
              getDurationByCode={getDurationByCode}
            />
          )}
          {isPaymentPending && <PageLoader />}
          {isRazorpay.enabled && (
            <Razorpay
              razorpayData={isRazorpay.data}
              activePackage={{ ...activePackage, activ_pkg_indx }}
              paymentCancelled={paymentCancelled}
              isPaymentPending={setPaymentPending}
            />
          )}
          {paymentsPopupData.isActive && (
            <PaymentModalPopup popupData={paymentsPopupData} />
          )}
        </div>
      )}
    </>
  );
}
