import { useEffect, useRef, useState } from "react";
import { Dialog } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
// import styles from "./share-popup.module.scss";
import styles from "./applypromocode.module.scss";
import { useStore, actions } from "@/store/store";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import usePostApiMutate from "@/hooks/usePostApidata";
import { getItem, setItem, setItemEnc } from "@/services/local-storage.service";
import { sendEvent } from "@/services/analytics.service";
import {
  decryptData,
  encryptData,
  recoverDeID,
} from "@/services/utility.service";
import PageLoader from "@/components/loader/page-loder.component";
import { ApplyPromoConstant } from "@/.i18n/locale";

const Razorpay = dynamic(
  () => import("@/components/packages/razorpay/Razorpay.component"),
  { ssr: false }
);
export default function ApplyPromoCodePopup({
  popupDataCoupon,
  activePackage,
  activ_pkg_indx,
  active_OrderSummary,
  isloggedin,
  userActivepackages,
  isUtuser,
  selectPaymentCallBack,
  setPaymentsPopupData,
  handlePaymentsPopupClose,
  countryCode,
  getDurationByCode
}) {
  const {
    state: { SystemConfig, SystemFeature, navigateFrom, localLang },
    dispatch,
  } = useStore();
  const [promoApplied, setPromoApplied] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [open, setOpen] = useState(false);
  const [couponName, setCouponName] = useState("");
  const [showinput, setShowInput] = useState(false);
  const [copunmsg, setCopunmsg] = useState("");
  const [coupninfo, setCopuninfo] = useState("");
  const { mutate: mutatePostData, data: applycopunResponse } =
    usePostApiMutate();
  const copunInputRef = useRef(null);
  const [popupData, setPopUpData] = useState({});
  const [activeOrderSummary, setactiveOrderSummary] = useState();
  const [isRazorpay, setIsRazorPay] = useState({ enabled: false, data: {} });
  const [isPaymentPending, setPaymentPending] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showRestore, setShowRestore] = useState(false);
  const [showIframe, setShowIframe] = useState("");

  const router = useRouter();
  const { push, asPath } = router;
  const { mutate: mutateRazorPayment, data: razorPaymentResponse } =
    usePostApiMutate();
  const [paymentResponse, setpaymentResponse] = useState("");
  const { mutate: mutateJustpayPayment, data: JustpayPaymentResponse } =
    usePostApiMutate();

  const handleDialog = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };
  useEffect(() => {
    let clientID = getItem("clientId");
    if (["6", "7"].includes(clientID)) {
      setShowRestore(true);
      setIsIOS(true);
    }
    if (clientID == "11") {
      setIsAndroid(true);
    }
  }, []);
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

  // handling payment cancel
  const paymentCancelled = () => {
    setIsRazorPay({ enabled: false, data: {} });
    setPaymentPending(false);
    triggerProceedEvent("Cancel");
    if (router.query?._rent) {
      if (navigateFrom) {
        router.replace(navigateFrom);
      } else {
        router.replace("/");
      }
    }
  };

  useEffect(() => {
    if (
      router.query?._rent &&
      activePackage?.supportedGateway?.[activ_pkg_indx]?.code == "razorpay"
    ) {
      setPaymentPending(true);
      proceedToPayWithRazor();
      return;
    }
    setShowInput(false);
    if (activeOrderSummary?.couponInfo?.status === true) {
      setCopuninfo(activeOrderSummary.coupninfo);
    }
    setactiveOrderSummary(active_OrderSummary);
    return () => {
      setCopunmsg("");
      setCopuninfo("");
      setpaymentResponse("");
    };
  }, [activePackage, activ_pkg_indx, active_OrderSummary]);

  const handleCopunclick = () => {
    setShowInput(!showinput);
  };

  const handleApply = (couponName = "") => {
    if (couponName) {
      copunInputRef.current.value = couponName;
      setCouponName(couponName);
    }
    if (!copunInputRef.current.value) {
      return;
    }
    if (isloggedin) {
      ApplyCoupn(activePackage, activ_pkg_indx);
    } else {
      popupDataSet();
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
  useEffect(() => {
    if (applycopunResponse && applycopunResponse.data) {
      if (applycopunResponse?.data?.status) {
        setCopunmsg("Coupon Applied");
        // sendBranchEvent("apply_coupon", {
        //   planDuration: "",
        //   planAmount: "",
        //   planName: "",
        //   planId: getItem("planId"),
        //   couponCode: "",
        // });
        dispatch({
          type: actions.packageUtil,
          payload: {
            order_summary: applycopunResponse?.data?.response,
          },
        });
        setactiveOrderSummary(applycopunResponse?.data?.response);
        setPromoApplied(true);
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

  const navigateTo = (url) => {
    dispatch({ type: actions.navigateFrom, payload: asPath });
    if (isUtuser) {
      window.location.href = `${SystemConfig.configs.siteURL}${url}`;
    } else {
      push(`/${url}`);
    }
  };

  const ApplyCoupn = async (active_package, activ_pkg_index) => {
    setItem("copunvalue", copunInputRef?.current?.value);
    const payload = {
      couponCode: copunInputRef.current.value,
      gateway: active_package.supportedGateway[0].code,
      packages:
        activePackage.packageInfo.packages[activ_pkg_index].id.toString(),
    };
    const url = `${process.env.initJson.api}/payment/api/v1/order/summary`;
    try {
      mutatePostData({ url, apiData: payload });
    } catch (e) {
      // con
    }
  };

  const getPlanName = () => {
    if (activ_pkg_indx != undefined) {
      return (
        activePackage?.packageInfo?.packages[activ_pkg_indx]?.name || "default"
      );
    }
    if (activeOrderSummary) {
      return activeOrderSummary.planName;
    }
    return "";
  };

  const getPlanPrice = () => {
    if (activ_pkg_indx != undefined) {
      return `${activePackage?.packageInfo?.packages[activ_pkg_indx]?.currency} ${activePackage?.packageInfo?.packages[activ_pkg_indx]?.salePrice}`;
    } else if (activeOrderSummary) {
      return activeOrderSummary.planPrice;
    }
    return "";
  };

  const getTotalPrice = () => {
    if (activeOrderSummary) {
      return activeOrderSummary.subTotal;
    }
    if (activ_pkg_indx != undefined) {
      return `${activePackage?.packageInfo?.packages[activ_pkg_indx]?.currency} ${activePackage?.packageInfo?.packages[activ_pkg_indx]?.salePrice}`;
    }
    return "";
  };

  const proceedToPayWithRazor = () => {
    const data = {
      gateway: activePackage.supportedGateway[0].code,
      packages:
        activePackage.packageInfo.packages?.[activ_pkg_indx].id.toString(),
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

  const checkPlanActive = (pGateway) => {
    return userActivepackages?.filter((ele) => ele.gateway === pGateway)
      ?.length > 0
      ? true
      : false;
  };

  const checkOldPurchaseToken = () => {
    return active_OrderSummary?.oldPurchaseToken
      ? `&oldPurchaseToken=${active_OrderSummary?.oldPurchaseToken}`
      : "";
  };
  const proceedToPayWithJstpay = (activ_pkg_indx) => {
    const payload = {
      gateway: activePackage.supportedGateway[0].code,
      packages:
        activePackage.packageInfo.packages?.[activ_pkg_indx].id.toString(),
    };
    if (copunInputRef?.current?.value) {
      payload.couponCode = copunInputRef.current.value;
    }
    const url = `${process.env.initJson.api}/payment/api/v1/order/checkout`;
    try {
      mutateJustpayPayment({ url, apiData: payload });
    } catch (e) {
      // console.log("Exception : ", e);
    }
  };
  useEffect(() => {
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
            activePackage?.packageInfo?.packages[activ_pkg_indx];
          window.location.href =
            JustpayPaymentResponse?.data?.response?.targetParams?.web_payment_link;
        }
      }
    }
  }, [JustpayPaymentResponse]);

  const couponStr = () => {
    if (copunInputRef?.current?.value) {
      return `&coupon=${copunInputRef.current.value}`;
    }
    return "";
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
          source = window.innerWidth < 762 ? "Hamburger_menu" : "";
        }
      }
        if (source) {
          const DeviceId = getItem("clientId");
          const platform = recoverDeID(DeviceId) || "web";
          sendEvent("subscription_page_clicked", {
            page_name: "plans",
            source: source ? source : platform == "pwa" ? "pwa_plans" : "NA",
            action: action,
            plan_price: copunInputRef?.current?.value
              ? activeOrderSummary?.subTotal
              : activeOrderSummary?.planPrice,
            plan_name: activeOrderSummary?.planName
          });
          sendEvent("Payment_Initiated", {
            fbEventDataParam : {
              fb_content_type : activeOrderSummary?.planName,
              fb_content_id : activePackage?.packageInfo?.packages[activ_pkg_indx]?.id ? String(activePackage?.packageInfo?.packages[activ_pkg_indx]?.id) : "",
              fb_currency : activePackage?.packageInfo?.packages[activ_pkg_indx]?.currency || "",
            }
          });
        }
      
    } catch (error) {}
  };
  const proceedTopay = () => {
    //console.log("activePackage.supportedGateway[0].code ",activePackage.supportedGateway[0].code);
    triggerProceedEvent("Proceed");
    if (isUtuser) {
      if (isloggedin) {
        //console.log("activePackage.supportedGateway[0].code ",activePackage.supportedGateway[0].code);
        if (
          countryCode &&
          countryCode === "IN" &&
          activePackage.supportedGateway[0].code === "googleinapp"
        ) {
          let inAppCallBackUrl = `${SystemConfig.configs.siteURL}buy/googleinapp?_gid=${activePackage.packageInfo.packages[activ_pkg_indx].parameters.googleInAppPackageCode}&_upgrade=${checkPlanActive("googleinapp")}${checkOldPurchaseToken()}&pi=${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}${couponStr()}`;

          if (activePackage.supportedGateway[0].code == "appleinapp") {
            inAppCallBackUrl = `${SystemConfig.configs.siteURL}buy/appleinapp?_gid=${activePackage.packageInfo.packages[activ_pkg_indx].parameters.appleInAppProductId}&_upgrade=${checkPlanActive("appleinapp")}&pi=${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}${couponStr()}`;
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
          window.location.href = `${SystemConfig.configs.siteURL}buy/googleinapp?_gid=${activePackage.packageInfo.packages[activ_pkg_indx].parameters.googleInAppPackageCode}&_upgrade=${checkPlanActive("googleinapp")}${checkOldPurchaseToken()}&pi=${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}${couponStr()}`;
        } else if (activePackage.supportedGateway[0].code === "appleinapp") {
          window.location.href = `${SystemConfig.configs.siteURL}buy/appleinapp?_gid=${activePackage.packageInfo.packages[activ_pkg_indx].parameters.appleInAppProductId}&_upgrade=${checkPlanActive("appleinapp")}&pi=${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}${couponStr()}`;
        } else if (activePackage.supportedGateway[0].code === "razorpay") {
          proceedToPayWithRazor();
          // window.location.href = `${SystemConfig.configs.siteURL}buy/razorpay?_upgrade=${checkPlanActive("razorpay")}&pi=${selectedPackage?.packageInfo?.packages[packageUtil?.selectedPlanIndex]?.id}${couponStr()}`;
        } else if (activePackage.supportedGateway[0].code === "juspay") {
          proceedToPayWithJstpay(activ_pkg_indx);
        } else {
          push(
            `/buy/order-summary/${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}`
          );
        }
      } else {
        window.location.href = `${SystemConfig.configs.siteURL}signin`;
      }
    } else if (isloggedin) {
      const { currency } = activePackage?.packageInfo?.packages[activ_pkg_indx];
      if (activePackage.supportedGateway?.[0]?.code === "razorpay") {
        setPaymentPending(true);
        // sendEvent("payment_initiated", {
        //   planId: getItem("planId"),
        //   transactionValue: activeOrderSummary.subTotal,
        //   retailPrice: activeOrderSummary.planPrice,
        //   currency: currency,
        //   paymentProvider: getItem("gateway"),
        //   sourceURL: getItem("Page View")?.previousPage,
        // });
        proceedToPayWithRazor();
      } else if (activePackage.supportedGateway[0]?.code === "juspay") {
        // sendEvent("payment_initiated", {
        //   planId: getItem("planId"),
        //   transactionValue: activeOrderSummary.subTotal,
        //   retailPrice: activeOrderSummary.planPrice,
        //   currency: currency,
        //   paymentProvider: getItem("gateway"),
        //   sourceURL: getItem("Page View")?.previousPage,
        // });
        proceedToPayWithJstpay(activ_pkg_indx);
      } else {
        const { name, currency, salePrice, durationCode } =
          activePackage?.packageInfo?.packages[activ_pkg_indx];

        // sendBranchEvent("subscription_initiated", {
        //   planDuration: getPlanDurationInDays(durationCode),
        //   planCountry: getItem("LocationData")?.ipInfo?.country || "India",
        //   planCurrency: currency,
        //   planBU: activeOrderSummary.planName,
        //   actualPrice: activeOrderSummary.planPrice,
        //   discountPrice: activeOrderSummary.subTotal,
        // });
        sendEvent("payment_initiated", {
          planId: getItem("planId"),
          transactionValue: activeOrderSummary.subTotal,
          retailPrice: activeOrderSummary.planPrice,
          currency: currency,
          paymentProvider: getItem("gateway"),
          sourceURL: getItem("Page View")?.previousPage,
        });
        push(
          `/buy/order-summary/${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}`
        );
      }
    } else {
      popupDataSet();
    }
  };
  const restore = (e) => {
    e.stopPropagation();
    // window.open(SystemConfig.configs.siteURL + "openlink?redirect=/buy/packages-list?restore=true", "_self");
    window.location.href = `${SystemConfig.configs.siteURL}buy/packages-list?restore=true`;
  };

  const navigatePrivacyPolicy = () => {
    setShowIframe("privacy-policy");
  };

  const navigateTerms = () => {
    setShowIframe("terms");
  };

  const closeIframe = () => {
    setShowIframe("");
  };

  const handlePromoApply = (coupon_text = " ") => {
    if (!coupon_text.trim()) {
      // Don't apply if coupon is empty
      return;
    }
    setPromoApplied(true);
    setSuccessMessage("Promo code applied successfully!");
    if (!!coupon_text) {
      setCouponName(coupon_text);
    } else {
      setCouponName("");
    }
  };
  const handleClose = () => {
    setOpen(false);
    if (popupDataCoupon && popupDataCoupon.closeTarget) {
      popupDataCoupon.closeTarget();
    }
  };

  const handleCouponClose = () => {
    setPromoApplied(false);
    setCouponName("");
    copunInputRef.current.value = "";
    setCopunmsg("");
  };

  useEffect(() => {
    setOpen(true);
  }, []);

  const getBilledText = (code="") => {
    if(!code){
      return ""
    }
    let billedDuration = getDurationByCode(code);
    if(billedDuration === "month" || billedDuration === "year" || billedDuration === "day" || billedDuration === "week"){
      billedDuration = billedDuration.charAt(0).toUpperCase() + billedDuration.slice(1)
    }
    const billedDurationText = billedDuration ? `Billed Every ${billedDuration}` : '';
    return billedDurationText;
  }

  return (
    <Dialog
      open={open}
      onClose={(e) => handleClose(e)}
      sx={{
        "& .MuiPaper-root": { borderRadius: "2px !important", margin: "10px" },
      }}
    >
      {isPaymentPending && <PageLoader />}
      {isRazorpay.enabled && (
        <Razorpay
          razorpayData={isRazorpay.data}
          activePackage={{ ...activePackage, activ_pkg_indx }}
          paymentCancelled={paymentCancelled}
          isPaymentPending={setPaymentPending}
        />
      )}
      <div className={styles.content_modal}>
        <div className={styles.content_header}>
          <h3>{ApplyPromoConstant[localLang]?.apply_promo_code}</h3>
          <CloseIcon
            className={`${styles.cross_icon}`}
            onClick={handleClose}
          ></CloseIcon>
        </div>
        <div className={styles.content_body}>
          <p>{ApplyPromoConstant[localLang]?.your_plan}</p>
          <div className={styles.plan_details}>
            <img src="https://d3pzsvccentnu6.cloudfront.net/images/star_icon.svg" />
            <div className={styles.package_name}>
              <h3>{getPlanName()}</h3>
              <span>{getBilledText(activePackage?.packageInfo?.packages?.[activ_pkg_indx]?.durationCode)}</span>
            </div>
            <span className={styles.price}>{getPlanPrice()}</span>
          </div>
          <div className={styles.apply_code}>
            <p>{ApplyPromoConstant[localLang]?.have_promo_code}</p>
            {promoApplied ? (
              <div className={styles.entered_code}>
                <input
                  type="text"
                  placeholder="Enter Code"
                  value={couponName}
                  ref={copunInputRef}
                />
                <img
                  src="https://d3pzsvccentnu6.cloudfront.net/images/remove_coupon.svg"
                  className={styles.cross_icon}
                  onClick={() => {
                    handleCouponClose();
                  }}
                />
              </div>
            ) : (
              <div className={styles.enter_code_apply}>
                <input
                  type="text"
                  value={couponName}
                  placeholder="Enter Code"
                  onChange={(e) => {
                    setCouponName(e.target.value);
                    copunmsg && setCopunmsg("");
                  }}
                  disabled={promoApplied}
                  ref={copunInputRef}
                />
                <button
                  onClick={() => handleApply()}
                  disabled={!couponName.trim()}
                >
                  {ApplyPromoConstant[localLang]?.apply}
                </button>
              </div>
            )}
            {promoApplied && (
              <p className={styles.success_text}>{successMessage}</p>
            )}
            {copunmsg && (
              <p
                className={`${styles.error_text} ${
                  copunmsg === "Coupon Applied"
                    ? styles.copun_valid_msg
                    : styles.copun_err_msg
                }`}
              >
                {copunmsg == "Coupon Applied"
                  ? copunInputRef.current.value + " Code applied Successfully"
                  : copunmsg}
              </p>
            )}
          </div>
          {/* <div className={styles.code_details}>
              <div className={styles.code_and_offer}>
                  <h4>GROUPONEXCLUSIVE</h4>
                  <p>Get 50% off with this offer</p>
              </div> 
              <button onClick={() =>handleApply("GROUPONEXCLUSIVE")}>Apply</button>
            </div> */}
          {/* <span className={styles.offer_saved_amount}>You have saved ₹24 with this offer</span> */}
          {isUtuser &&
            activePackage?.supportedGateway?.[0]?.code &&
            activePackage.supportedGateway[0].code === "googleinapp" && (
              <p className={styles.coupon_notsupport_note}>
                <sup>*</sup>
                {ApplyPromoConstant[localLang]?.coupon_notsupport_note}
              </p>
            )}
          {promoApplied && coupninfo ? (
            <div className={styles.discount_and_total_price}>
              <div className={styles.discount_amount}>
                <p>{ApplyPromoConstant[localLang]?.discount_applied}</p>
                <span>{coupninfo?.couponDiscount.replace(/[-]/g, "")}</span>
              </div>
              <div className={styles.total_amount}>
                <p>{ApplyPromoConstant[localLang]?.total_amount}</p>
                <span>{getTotalPrice()}</span>
              </div>
            </div>
          ) : (
            <div className={styles.total_price}>
              <p>{ApplyPromoConstant[localLang]?.total_amount}</p>
              <span>{getPlanPrice()}</span>
            </div>
          )}
          <button className={styles.proceed_btn} onClick={proceedTopay}>
            {ApplyPromoConstant[localLang]?.proceed_to_pay}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
