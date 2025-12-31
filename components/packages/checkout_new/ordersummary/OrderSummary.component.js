import React, { useEffect, useState, useRef, use } from "react";
import styles from "./OrderSummary.module.scss";
import { actions, useStore } from "@/store/store";
import { getItem } from "@/services/local-storage.service";
import { Ordersummaryconstant } from "@/.i18n/locale";
import { sendBranchEvent, sendEvent} from "@/services/analytics.service";
import usePostApiMutate from "@/hooks/usePostApidata";
import useGetApiMutate from "@/hooks/useGetApidata";
import VoucherCode from "@/components/packages/voucherCode/voucher.component";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { decryptData, encryptData, recoverDeID } from "@/services/utility.service";
import { unAuthorisedHandler } from '@/services/data-manager.service';
import { appConfig } from "@/config/app.config";
import { ImageConfig } from "@/config/ImageConfig";

const Razorpay = dynamic(
  () => import("@/components/packages/razorpay/Razorpay.component"),
  { ssr: false }
);
import PageLoader from "@/components/loader/page-loder.component";

const PopupModal = dynamic(
  () => import("@/components/popups/generic/popup-modal")
);
const durations = {
  M: "Month",
  D: "Day",
  W: "Week",
};

const transactionMsg = {
  mobitelcarrierbilling:
    "Transaction amount will be deducted from your registered Mobitel mobile balance",
  mysltbilling:
    "Transaction amount will be added to your registered SLTMOBITEL Fixed account (Payment should be made via MYSLT App)",
  payhere: "Transaction amount will be deducted from your Debit/Credit Card",
};

const OrderSummary = (props) => {
  const { activegatewayIndex, orderSummary } = props;
  const {
    state: { packageUtil,localLang, userDetails,SystemConfig,SystemFeature, navigateFrom },
    dispatch,
  } = useStore();
  const selectedPackage = packageUtil?.selectedPackage || null;
  const selectedPlan = packageUtil?.selectedPlan || null;
  const selectedPlanIndex = packageUtil?.selectedPlanIndex || null;

  const { push, asPath, router } = useRouter();

  useEffect(() => {
    let source = "NA";
    if(navigateFrom?.includes("/movie")){
      source = "subscribe_player page";
    } else if(navigateFrom == "/settings"){
      source = "settings_exploreplans"
    }else if(navigateFrom == "/"){
      source = window.innerWidth < 762 ? "Hamburger_menu" : "";
    }
    // sendEvent("subscription_page_appeared", {
    //   pageName: "plans",
    //   source: source,
    // });
  }, []);

  const [showinput, setShowInput] = useState(false);
  const copunInputRef = useRef(null);
  const [copunmsg, setCopunmsg] = useState("");
  const [activeOrderSummary, setactiveOrderSummary] = useState();
  const [coupninfo, setCopuninfo] = useState("");
  const [popupData, setPopUpData] = useState({});
  const isUtUser = getItem("isUtuser");
  const [isloggedin, setIsloggedin] = useState(false);
  const [isPaymentPending, setPaymentPending] = useState(false);
  const [isRazorpay, setIsRazorPay] = useState({ enabled: false, data: {} });
  const [userActivepackages, setUserActivepackages] = useState([]);

  const { mutate: mutatePostData, data: applycopunResponse } = usePostApiMutate();
  const { mutate: mutateJustpayPayment, data: JustpayPaymentResponse } = usePostApiMutate();
  const { mutate: mutateRazorPayment, data: razorPaymentResponse } = usePostApiMutate();
  const { mutate: mutateGetactivePackages, data: dataGetactivePackagesListResponse } = useGetApiMutate();
  const handleCopunclick = () => {
    setShowInput(!showinput);
  };

  const navigateTo = (url) => {
    dispatch({ type: actions.navigateFrom, payload: asPath });
    if (isUtUser) {
      window.location.href = `${SystemConfig.configs.siteURL}${url}`;
    } else {
      push(`/${url}`);
    }
  };

  useEffect(() => {
    if(!!userDetails) {
      setIsloggedin(true);
      getActivePackages();
    }
  }, [userDetails]);
  
  const handleApply = () => {
    if (!copunInputRef.current.value) {
      return;
    }
    if (isloggedin) {
      ApplyCoupn(selectedPackage, packageUtil?.selectedPlanIndex);
    } else {
      popupDataSet();
    }
  };

  const ApplyCoupn = async (selectedPackage, activ_pkg_index) => {
    const payload = {
      couponCode: copunInputRef.current.value,
      gateway: selectedPackage.supportedGateway[0].code,
      packages:
      selectedPackage.packageInfo.packages[activ_pkg_index].id.toString(),
    };
    const url = `${process.env.initJson.api}/payment/api/v1/order/summary`;
    try {
      mutatePostData({ url, apiData: payload });
    } catch (e) {
      // con
    }
  };

  useEffect(() => {
    if (applycopunResponse && applycopunResponse.data) {
      if (applycopunResponse?.data?.status) {
        setCopunmsg("Coupon Applied");
        sendBranchEvent("apply_coupon", {
          planDuration: "",
          planAmount: "",
          planName: "",
          planId : selectedPlan?.id.toString(),
          couponCode: "",
        });
        dispatch({
          type: actions.packageUtil,
          payload: {
            order_summary: applycopunResponse?.data?.response,
          },
        });
        setactiveOrderSummary(applycopunResponse?.data?.response);
      }
      if (applycopunResponse?.data?.response?.couponInfo.status === true) {
        setCopuninfo(applycopunResponse?.data?.response?.couponInfo);
      } else if (
        applycopunResponse?.data?.error &&
        applycopunResponse?.data?.error?.code === -402
      ) {
        setCopunmsg(applycopunResponse?.data?.error?.message);
      }
    }
  }, [applycopunResponse]);

  const getActivePackages = () => {
    let url =
      process.env.initJson["api"] + "/service/api/auth/user/activepackages";
    try {
      mutateGetactivePackages(url);
    } catch (e) {}
  };

  useEffect(() => {
    if (
      dataGetactivePackagesListResponse &&
      dataGetactivePackagesListResponse.data
    ) {
      if (dataGetactivePackagesListResponse?.data?.status) {
        setUserActivepackages(
          dataGetactivePackagesListResponse?.data?.response
        );
      } else if (
        dataGetactivePackagesListResponse?.data?.error &&
        dataGetactivePackagesListResponse?.data?.error?.code === 401
      ) {
        unAuthorisedHandler();
      } 
    }
  }, [dataGetactivePackagesListResponse]);

    const proceedTopay = () => {
    if (isUtUser) {
      if (isloggedin) {
        if (selectedPackage.supportedGateway[0].code === "googleinapp") {
          window.location.href = `${SystemConfig.configs.siteURL}buy/googleinapp?_gid=${selectedPackage.packageInfo.packages[packageUtil?.selectedPlanIndex].parameters.googleInAppPackageCode}&_upgrade=${checkPlanActive("googleinapp")}${checkOldPurchaseToken()}&pi=${selectedPackage?.packageInfo?.packages[packageUtil?.selectedPlanIndex]?.id}${couponStr()}`;
        } else if (selectedPackage.supportedGateway[0].code === "appleinapp") {
          window.location.href = `${SystemConfig.configs.siteURL}buy/appleinapp?_gid=${selectedPackage.packageInfo.packages[packageUtil?.selectedPlanIndex].parameters.appleInAppProductId}&_upgrade=${checkPlanActive("appleinapp")}&pi=${selectedPackage?.packageInfo?.packages[packageUtil?.selectedPlanIndex]?.id}${couponStr()}`;
        } else if (selectedPackage.supportedGateway[0].code === "razorpay") {
          // proceedToPayWithRazor();
          window.location.href = `${SystemConfig.configs.siteURL}buy/razorpay?_upgrade=${checkPlanActive("razorpay")}&pi=${selectedPackage?.packageInfo?.packages[packageUtil?.selectedPlanIndex]?.id}${couponStr()}`;

        } else if (selectedPackage.supportedGateway[0].code === "juspay") {
          proceedToPayWithJstpay(packageUtil?.selectedPlanIndex);
        } else {
          const { name, currency, salePrice, durationCode } =
            selectedPackage?.packageInfo?.packages[packageUtil?.selectedPlanIndex];
          // sendBranchEvent("subscription_initiated", {
          //   planDuration: getPlanDurationInDays(durationCode),
          //   planCountry: getItem("LocationData")?.ipInfo?.country || "India",
          //   planCurrency: currency,
          //   planBU: activeOrderSummary.planName,
          //   actualPrice: activeOrderSummary.planPrice,
          //   discountPrice: activeOrderSummary.subTotal,
          // });
          // subscriptionInitiatedData(
          //   copunmsg === "Coupon Applied" ? "yes" : "no",
          //   getPlanName(),
          //   getPlanPrice(),
          //   getTotalPrice()
          // );
          push(
            `/buy/order-summary/${selectedPackage?.packageInfo?.packages[packageUtil?.selectedPlanIndex]?.id}`
          );
        }
      } else {
        window.location.href = `${SystemConfig.configs.siteURL}signin`;
      }
    } else if (isloggedin) {
      const { name, currency, salePrice, durationCode } =
        selectedPackage?.packageInfo?.packages[packageUtil?.selectedPlanIndex];
      if (selectedPackage.supportedGateway?.[0]?.code === "razorpay") {
        setPaymentPending(true);
        sendEvent("subscription_page_clicked", eventAnalytics("Proceed"));
        proceedToPayWithRazor();
      } else if (selectedPackage.supportedGateway[0]?.code === "juspay") {
        // sendEvent("payment_initiated", {
        //   planId : selectedPlan?.id.toString(),
        //   transactionValue: activeOrderSummary?.subTotal || selectedPlan?.salePrice,
        //   retailPrice: activeOrderSummary?.planPrice || selectedPlan?.salePrice,
        //   currency: currency,
        //   paymentProvider: selectedPackage.supportedGateway[0].code,
        //   sourceURL: getItem("Page View")?.previousPage || window.location.origin + '/buy/packages-list' ,
        // });
        sendEvent("subscription_page_clicked", eventAnalytics("Proceed"));
        proceedToPayWithJstpay(packageUtil?.selectedPlanIndex);
      } else {
        const { name, currency, salePrice, durationCode } =
          selectedPackage?.packageInfo?.packages[packageUtil?.selectedPlanIndex];

        // sendBranchEvent("subscription_initiated", {
        //   planDuration: getPlanDurationInDays(durationCode),
        //   planCountry: getItem("LocationData")?.ipInfo?.country || "India",
        //   planCurrency: currency,
        //   planBU: activeOrderSummary.planName,
        //   actualPrice: activeOrderSummary.planPrice,
        //   discountPrice: activeOrderSummary.subTotal,
        // });
        // sendEvent("payment_initiated", {
        //   planId: selectedPlan?.id.toString(),
        //   transactionValue: activeOrderSummary?.subTotal || selectedPlan?.salePrice,
        //   retailPrice: activeOrderSummary?.planPrice || selectedPlan?.salePrice,
        //   currency: currency,
        //   paymentProvider: selectedPackage.supportedGateway[0].code,
        //   sourceURL: getItem("Page View")?.previousPage || window.location.origin + '/buy/packages-list' ,
        // });
        // subscriptionInitiatedData(
        //   copunmsg === "Coupon Applied" ? "yes" : "no",
        //   getPlanName(),
        //   getPlanPrice(),
        //   getTotalPrice()
        // );
        sendEvent("subscription_page_clicked", eventAnalytics("Proceed"));
        push(
          `/buy/order-summary/${selectedPackage?.packageInfo?.packages[packageUtil?.selectedPlanIndex]?.id}`
        );
      }
    } else {
      popupDataSet();
    }
  };

  const checkPlanActive = (pGateway) => {
    return userActivepackages?.filter((ele) => ele.gateway === pGateway)
      ?.length > 0
      ? true
      : false;
  };

  const checkOldPurchaseToken = () => {
    return orderSummary?.oldPurchaseToken
      ? `&oldPurchaseToken=${orderSummary?.oldPurchaseToken}`
      : "";
  };

  const couponStr = () => {
    if (copunInputRef?.current?.value) {
      return `&coupon=${copunInputRef.current.value}`;
    }
    return "";
  };

  const proceedToPayWithJstpay = (activ_package_indx) => {
    const payload = {
      gateway: selectedPackage.supportedGateway[0].code,
      packages:
        selectedPackage.packageInfo.packages?.[activ_package_indx].id.toString(),
    };
    if (copunInputRef?.current?.value) {
      payload.couponCode = copunInputRef.current.value;
    }
    const url = `${process.env.initJson.api}/payment/api/v1/order/checkout`;
    try {
      mutateJustpayPayment({ url, apiData: payload });
    } catch (e) {
      console.log("Exception : ", e);
    }
  };

  const proceedToPayWithRazor = () => {
    // console.log(activePackage, "active package---");
    const data = {
      gateway: selectedPackage.supportedGateway[0].code,
      packages:
        selectedPackage.packageInfo.packages?.[packageUtil?.selectedPlanIndex].id.toString(),
    };
    if (copunInputRef?.current?.value) {
      data.couponCode = copunInputRef.current.value;
    }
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
  useEffect(() => {
    //console.log("JustpayPaymentResponse ",JustpayPaymentResponse);
    if (JustpayPaymentResponse) {
      if (JustpayPaymentResponse?.data?.status === true) {
        setItemEnc(
          "juspay_oi",
          JustpayPaymentResponse?.data?.response?.targetParams?.juspay_order_id
        );
        if (
          JustpayPaymentResponse?.data?.response?.targetParams?.web_payment_link
        ) {
          const { name, currency, salePrice, durationCode, id } =
          selectedPackage?.packageInfo?.packages[packageUtil?.selectedPlanIndex];
          // sendBranchEvent("subscription_initiated", {
          //   planDuration: getPlanDurationInDays(durationCode),
          //   planCountry: getItem("LocationData")?.ipInfo?.country || "India",
          //   planCurrency: currency,
          //   planBU: activeOrderSummary.planName,
          //   actualPrice: activeOrderSummary.planPrice,
          //   discountPrice: activeOrderSummary.subTotal,
          // });
          // subscriptionInitiatedData(
          //   // copunmsg === "Coupon Applied" ? "yes" : "no",
          //   id,
          //   getPlanName(),
          //   getPlanPrice(),
          //   getTotalPrice(),
          //   currency,
          //   "NA"
          // );
          window.location.href =
            JustpayPaymentResponse?.data?.response?.targetParams?.web_payment_link;
        }
      }

    }
  }, [JustpayPaymentResponse]);

  const getPlanName = () => {
    if (activeOrderSummary) {
      return activeOrderSummary.planName;
    }
    if (packageUtil?.selectedPlanIndex != undefined) {
      return (
        selectedPackage?.packageInfo?.packages[packageUtil?.selectedPlanIndex]?.name || "Default"
      );
    }
    return "";
  };

  const getPlanPrice = () => {
    if (activeOrderSummary) {
      return activeOrderSummary.planPrice;
    }
    if (packageUtil?.selectedPlanIndex != undefined) {
      return `${selectedPackage?.packageInfo?.packages[packageUtil?.selectedPlanIndex]?.currency} ${selectedPackage?.packageInfo?.packages[packageUtil?.selectedPlanIndex]?.salePrice}`;
    }
    return "";
  };

  const getTotalPrice = () => {
    if (activeOrderSummary) {
      return activeOrderSummary.subTotal;
    }
    if (packageUtil?.selectedPlanIndex != undefined) {
      return `${selectedPackage?.packageInfo?.packages[packageUtil?.selectedPlanIndex]?.currency} ${selectedPackage?.packageInfo?.packages[packageUtil?.selectedPlanIndex]?.salePrice}`;
    }
    return "";
  };

  const get_duration_by_code = (code = "") => {
    if (code == "") return "";
    let codeLength = code.length;
    let DurationCount = 1;
    let DurationText = code[0];
    if (codeLength > 1) {
      DurationCount = code[0];
      DurationText = code[1];
    }
    switch (DurationText) {
      case "M":
        return DurationCount == 1 ? "Month" : DurationCount + " months";
      case "Y":
        return DurationCount == 1 ? "Year" : DurationCount + " years";
      case "D":
        return DurationCount == 1 ? "Day" : DurationCount + " days";
      default:
        return "";
    }
  };

  const popupDataSet = () => {
    const pop = {
      type: "signin",
      isActive: true,
      title1:
        Ordersummaryconstant[localLang]?.Signin_To_Complete_Payment ||
        "Please signin to complete the Payment",
      yesButton1: Ordersummaryconstant[localLang]?.Sign_In || "Sign In",
      yesButtonType: "primary",
      yesButtonTarget1: () => navigateTo("signin"),
      noButton1: Ordersummaryconstant[localLang]?.Cancel || "Cancel",
      noButtontarget1: handleClose,
      noButtonType: "secondary",
      close: true,
      closeTarget: handleClose,
    };
    setPopUpData(pop);
  };

  const handleClose = () => {
    setPopUpData({});
    // closePopup(false, mobileViewClose);
  };
  const handleNavigation = (path) => {
    navigateTo(path);
  };

  // handling payment cancel
  const paymentCancelled = () => {
    setIsRazorPay({ enabled: false, data: {} });
    setPaymentPending(false);
    if (router.query?._rent) {
      if (navigateFrom) {
        router.replace(navigateFrom);
      } else {
        router.replace("/");
      }
    }
  };

  const eventAnalytics = (action="Proceed") => {
    const DeviceId = getItem("clientId");
    const platform = recoverDeID(DeviceId) || "web";
    let source = "";
    if(navigateFrom?.includes("/movie")){
      source = "subscribe_player page";
    } else if(navigateFrom == "/settings"){
      source = "settings_exploreplans"
    }else if(navigateFrom == "/"){
      source = window.innerWidth < 762 ? "Hamburger_menu" : "";
    }
    const eventAnalyticsData = {
      page_name: 'plans',
      source: source ? source : platform == 'pwa' ? 'pwa_plans' :  'NA',
      action: action,
      plan_price: activeOrderSummary?.subTotal || selectedPlan?.salePrice,
      plan_name: getPlanName() || "NA",
    }
    return eventAnalyticsData;
  }
  return (
    <>
    <div className="ordersummary">
      <div className="backarrow" onClick={
        () =>{
          handleNavigation('buy/packages-list')
          sendEvent("subscription_page_clicked", eventAnalytics("Top Back Arrow"));
        }}>
           <img src={`${ImageConfig.mobileHeader.leftArrow}`}  alt="Back Icon" />
           <img src={appConfig?.appLogo} className="ordersummary_logo" alt="logo" />
      </div>
    </div>
    {isPaymentPending && <PageLoader />}
    {isRazorpay.enabled && (
      <Razorpay
        razorpayData={isRazorpay.data}
        activePackage={{ ...selectedPackage, activ_pkg_indx: packageUtil?.selectedPlanIndex }}
        paymentCancelled={paymentCancelled}
        isPaymentPending={setPaymentPending}
      />
    )}
     
    <div className={styles.checkoutpage_ordersummary}>
      <div className={styles.checkoutpage_ordersummary_header}>
        <div> Order Summary </div>
      </div>

      <div className={styles.checkoutpage_ordersummary_info}>
        <span className={styles.checkoutpage_ordersummary_label}>
          Your Plan
        </span>

        <div className={styles.checkoutpage_ordersummary_packagerow}>
          <div className={styles.checkoutpage_ordersummary_packageleft}>
            {getPlanName() || ""}
            <span className={styles.features}>
              {selectedPackage?.availableContent?.message || ""}
            </span>
            <div className={styles.device_stream}>
            {/* {selectedPackage?.packageInfo?.packages[0]?.features?.max_session_count &&(
              <span className={styles.features}>
              {
                selectedPackage?.packageInfo?.packages[0]?.features
                  ?.max_session_count
              }{" "}
              ,
            </span>
            )} */}
            
            <span className={styles.features}>
            {
              selectedPackage?.packageInfo?.packages[0]?.features?.concurrent_streams
            }
            </span>
            </div>
          
          </div>

          <div className={styles.checkoutpage_ordersummary_packageright}>
            {/* {selectedPlan?.attributes?.CurrencySymbol?.value || ""}{" "} */}
            {getPlanPrice() || "0"}/{" "}
            {get_duration_by_code(selectedPlan?.durationCode?.toUpperCase()) || ""}
            {/* {/* <span className={styles.taxlabel}>+Taxes</span> */}
            <span className={styles.recurringlabel}>Recurring</span>
          </div>
        </div>
        {!(
          selectedPackage?.supportedGateway &&
          selectedPackage?.supportedGateway[0]?.code?.includes(
            "inapp"
          )
        ) && (
          <span
            className={`${styles.copun}`}
            onClick={handleCopunclick}
          >
            <span>
              {
                Ordersummaryconstant[localLang]
                  .Apply_coupon_code
              }
            </span>
          </span>
        )}

        {showinput && (
          <div className={`${styles.copun_input_container}`}>
            <p className={`${styles.label}`}>
              {
                Ordersummaryconstant[localLang]
                  .Enter_Coupon_Code
              }
            </p>
            <div className={`${styles.input_container}`}>
              <div className={`${styles.input_div}`}>
                <input type="text" ref={copunInputRef} />
              </div>
              <button
                type="button"
                className={`${styles.apply_btn} primary`}
                onClick={handleApply}
              >
                {Ordersummaryconstant[localLang].Apply}
              </button>
              {copunmsg && (
                <span
                  className={`${styles.copun_msg} ${
                    copunmsg === "Coupon Applied"
                      ? styles.copun_valid_msg
                      : styles.copun_err_msg
                  }`}
                >
                  {copunmsg}
                </span>
              )}
            </div>
          </div>
        )}
        {orderSummary?.discountInfo?.isFreeTrial == true && (
          <div className={`${styles.checkoutpage_ordersummary_transactionrow} ${styles.checkoutpage_ordersummary_freetrial_message}`}>
            <p>{selectedPlan?.attributes?.Description?.value}</p>
            <p>{selectedPlan?.freeTrial?.message}</p>
          </div>
        )}
        <div className={styles.checkoutpage_ordersummary_transactionrow}>
          <div className={styles.checkoutpage_ordersummary_transactionleft}>
            Transaction amount
            <span className={styles.transaction_desc}>
              {transactionMsg[
                selectedPackage?.supportedGateway?.[activegatewayIndex]?.code
              ] || ""}
            </span>
          </div>

           
          {selectedPlan && (
            <div>
              {(getTotalPrice() || "0")}
            </div>
          )}
        </div>
        {orderSummary?.discountInfo?.isFreeTrial == true && (
          <div className={styles.checkoutpage_ordersummary_freetrial}>
            <p>Charges may apply when the Free trial period ends.</p>
          </div>
        )}
        
        <button
          type="button"
          className={`${styles.proceed_pay} primary`}
          onClick={proceedTopay}
        >
          {Ordersummaryconstant[localLang].Proceed_To_Pay}
        </button>        {coupninfo && (
          <div className={`${styles.plan_info}`}>
            <span>
              {Ordersummaryconstant[localLang].Coupon_Discount}
            </span>
            <span>{coupninfo.couponDiscount}</span>
          </div>
        )}
      </div>

      { SystemConfig?.configs?.voucherCodeParams &&
        packageUtil?.selectedPlanIndex != undefined && (
          <VoucherCode
            setPopUpData={setPopUpData}
            navigateTo={navigateTo}
            isloggedin={isloggedin}
            proceedTopay={proceedTopay}
            packageId={
              packageUtil?.selectedPackage?.packageInfo?.packages[packageUtil?.selectedPlanIndex]?.id
            }
          />
        )
      }
      {popupData.isActive && popupData.type === "signin" && (
        <PopupModal popupData={popupData} />
      )}

      {/* <div className={styles.checkoutpage_ordersummary_buttons}>
        <div className={styles.checkoutpage_pay_buttons}>
          <button className={styles.checkoutpage_pay_btn}> cancel </button>
          <button
            className={styles.checkoutpage_pay_btn + " " + styles.primary}
          >
          PAY {selectedPlan?.currency || ""}{" "}
          {selectedPlan?.salePrice || "0"}.00
          </button>
        </div>
      </div> */}
    </div>
    </>
  );
};

export default OrderSummary;
