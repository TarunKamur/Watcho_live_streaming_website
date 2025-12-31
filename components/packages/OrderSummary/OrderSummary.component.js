import { useState, useRef, useEffect } from "react";
import usePostApiMutate from "@/hooks/usePostApidata";
import { useRouter } from "next/router";
import { getItem, setItemEnc } from "@/services/local-storage.service";
import { actions, useStore } from "@/store/store";
import { Ordersummaryconstant } from "@/.i18n/locale";
import dynamic from "next/dynamic";
import { decryptData, encryptData } from "@/services/utility.service";
import PageLoader from "@/components/loader/page-loder.component";
import styles from "./OrderSummary.module.scss";
import VoucherCode from "../voucherCode/voucher.component";
import CloseIcon from "@mui/icons-material/Close";
import {
  Dialog,
  DialogTitle,
  DialogActions,
  Typography,
  ThemeProvider,
  createTheme,
  CssBaseline,
} from "@mui/material";
import {
  sendBranchEvent,
  sendEvent,
  subscriptionInitiatedData,
} from "@/services/analytics.service";
import { name } from "dayjs/locale/en-gb";
// import CloseIcon from "@mui/icons-material/Close";
const PopupModal = dynamic(
  () => import("@/components/popups/generic/popup-modal")
);
const Razorpay = dynamic(
  () => import("@/components/packages/razorpay/Razorpay.component"),
  { ssr: false }
);

export default function Ordersummary({
  activePackage,
  activ_pkg_indx,
  active_OrderSummary,
  isloggedin,
  userActivepackages,
  summaryPopup,
  closePopup,
  mobileViewClose,
}) {
  const darkTheme = createTheme({
    palette: {
      mode: "dark",
    },
  });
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

  const { push, asPath } = useRouter();
  const {
    state: { SystemConfig, SystemFeature, navigateFrom, localLang },
    dispatch,
  } = useStore();
  const { mutate: mutateRazorPayment, data: razorPaymentResponse } =
    usePostApiMutate();
  const [paymentResponse, setpaymentResponse] = useState("");
  const router = useRouter();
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
    if (router.query?._rent) {
      if (navigateFrom) {
        router.replace(navigateFrom);
      } else {
        router.replace("/");
      }
    }
  };

  const isUtUser = getItem("isUtuser");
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
    // eslint-disable-next-line consistent-return
    return () => {
      setCopunmsg("");
      setCopuninfo("");
      setpaymentResponse("");
    };
  }, [activePackage, activ_pkg_indx, active_OrderSummary]);

  const handleCopunclick = () => {
    setShowInput(!showinput);
  };

  const handleApply = () => {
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
        sendBranchEvent("apply_coupon", {
          planDuration: "",
          planAmount: "",
          planName: "",
          planId: getItem("planId"),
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

  const navigateTo = (url) => {
    dispatch({ type: actions.navigateFrom, payload: asPath });
    if (isUtUser) {
      window.location.href = `${SystemConfig.configs.siteURL}${url}`;
    } else {
      push(`/${url}`);
    }
  };

  const handleClose = () => {
    setPopUpData({});
    closePopup(false, mobileViewClose);
  };

  const ApplyCoupn = async (active_package, activ_pkg_index) => {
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
    if (activeOrderSummary) {
      return activeOrderSummary.planName;
    }
    if (activ_pkg_indx != undefined) {
      return (
        activePackage?.packageInfo?.packages[activ_pkg_indx]?.name || "default"
      );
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
    if (activ_pkg_indx != undefined) {
      return `${activePackage?.packageInfo?.packages[activ_pkg_indx]?.currency} ${activePackage?.packageInfo?.packages[activ_pkg_indx]?.salePrice}`;
    } else if (activeOrderSummary) {
      return activeOrderSummary.subTotal;
    }
    return "";
  };

  const proceedToPayWithRazor = () => {
    // console.log(activePackage, "active package---");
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
    // if (isUtUser && isAndroid) {
    //   payload["gateway"] = "googleinapp";
    // }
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
            activePackage?.packageInfo?.packages[activ_pkg_indx];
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

  const couponStr = () => {
    if (copunInputRef?.current?.value) {
      return `&coupon=${copunInputRef.current.value}`;
    }
    return "";
  };

  const getPlanDurationInDays = (code) => {
    let amount = code.length == 1 ? 1 : code.split()[0];
    let durationCode = code.length === 1 ? code : code.match(/[A-Za-z]+/)?.[0];
    switch (durationCode) {
      case "Y": // Years
        return amount * 365;
      case "M": // Months
        return amount * 30;
      case "W": // Weeks
        return amount * 7;
      default:
        throw new Error("Unsupported unit in duration code");
    }
  };

  // console.log(activePackage?.packageInfo?.packages[activ_pkg_indx],"plan---")

  const proceedTopay = () => {
    //console.log("activePackage.supportedGateway[0].code ",activePackage.supportedGateway[0].code);
    if (isUtUser) {
      if (isloggedin) {
        //console.log("activePackage.supportedGateway[0].code ",activePackage.supportedGateway[0].code);
        if (activePackage.supportedGateway[0].code === "googleinapp") {
          window.location.href = `${SystemConfig.configs.siteURL}buy/googleinapp?_gid=${activePackage.packageInfo.packages[activ_pkg_indx].parameters.googleInAppPackageCode}&_upgrade=${checkPlanActive("googleinapp")}${checkOldPurchaseToken()}&pi=${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}${couponStr()}`;
        } else if (activePackage.supportedGateway[0].code === "appleinapp") {
          window.location.href = `${SystemConfig.configs.siteURL}buy/appleinapp?_gid=${activePackage.packageInfo.packages[activ_pkg_indx].parameters.appleInAppProductId}&_upgrade=${checkPlanActive("appleinapp")}&pi=${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}${couponStr()}`;
        } else if (activePackage.supportedGateway[0].code === "razorpay") {
          proceedToPayWithRazor();
        } else if (activePackage.supportedGateway[0].code === "juspay") {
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
          // subscriptionInitiatedData(
          //   copunmsg === "Coupon Applied" ? "yes" : "no",
          //   getPlanName(),
          //   getPlanPrice(),
          //   getTotalPrice()
          // );
          push(
            `/buy/order-summary/${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}`
          );
        }
      } else {
        window.location.href = `${SystemConfig.configs.siteURL}signin`;
      }
    } else if (isloggedin) {
      const { name, currency, salePrice, durationCode } =
        activePackage?.packageInfo?.packages[activ_pkg_indx];
      if (activePackage.supportedGateway?.[0]?.code === "razorpay") {
        setPaymentPending(true);
        sendEvent("payment_initiated", {
          planId: getItem("planId"),
          transactionValue: activeOrderSummary.subTotal,
          retailPrice: activeOrderSummary.planPrice,
          currency: currency,
          paymentProvider: getItem("gateway"),
          sourceURL: getItem("Page View")?.previousPage,
        });
        proceedToPayWithRazor();
      } else if (activePackage.supportedGateway[0]?.code === "juspay") {
        sendEvent("payment_initiated", {
          planId: getItem("planId"),
          transactionValue: activeOrderSummary.subTotal,
          retailPrice: activeOrderSummary.planPrice,
          currency: currency,
          paymentProvider: getItem("gateway"),
          sourceURL: getItem("Page View")?.previousPage,
        });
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
        // subscriptionInitiatedData(
        //   copunmsg === "Coupon Applied" ? "yes" : "no",
        //   getPlanName(),
        //   getPlanPrice(),
        //   getTotalPrice()
        // );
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

  return (
    <div className="order_data">
      <ThemeProvider theme={darkTheme}>
        <Dialog
          open={summaryPopup}
          onClose={handleClose}
          aria-labelledby="alert-dialog-title"
          aria-describedby="alert-dialog-description"
          onClick={(e) => handleDialog(e)}
          sx={{
            "& .MuiPaper-root": {
              backgroundColor: "#121212",
              maxWidth: "500px",
              width: "100% !important",
              margin: "auto",
              borderRadius: "4px !important",
              "@media (max-width: 600px)": {
                maxWidth: "90%",
                width: "90%",
              },
            },
          }}
        >
          <div>
            <CssBaseline>
              {isPaymentPending && <PageLoader />}
              {isRazorpay.enabled && (
                <Razorpay
                  razorpayData={isRazorpay.data}
                  activePackage={{ ...activePackage, activ_pkg_indx }}
                  paymentCancelled={paymentCancelled}
                  isPaymentPending={setPaymentPending}
                />
              )}
              {!router.query._rent && (
                <div className={`${styles.order_summary_container}`}>
                  <div className={`${styles.close_icon}`}>
                    <CloseIcon
                      className={`${styles.cross_icon}`}
                      onClick={handleClose}
                    ></CloseIcon>
                  </div>
                  <div className={`${styles.order_summary_top}`}>
                    <span>{Ordersummaryconstant[localLang].Order_Summary}</span>
                    <span>{Ordersummaryconstant[localLang].Price}</span>
                  </div>

                  {activ_pkg_indx != undefined ? (
                    <div className={`${styles.order_summary_body}`}>
                      <div className={`${styles.order_summary_body_top}`}>
                        <p className={`${styles.label}`}>
                          {Ordersummaryconstant[localLang].Your_Plan}
                        </p>
                        <div className={`${styles.plan_info}`}>
                          <span>{getPlanName()}</span>
                          <span className={`${styles.price}`}>
                            {getPlanPrice()}
                          </span>
                        </div>
                        {/* (!showinput && !(['6', '7'].indexOf(getItem("clientId")) > -1)) */}
                        {!(
                          activePackage?.supportedGateway &&
                          activePackage?.supportedGateway[0]?.code?.includes(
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
                        {coupninfo && (
                          <div className={`${styles.plan_info}`}>
                            <span>
                              {Ordersummaryconstant[localLang].Coupon_Discount}
                            </span>
                            <span>{coupninfo.couponDiscount}</span>
                          </div>
                        )}
                      </div>
                      <div className={`${styles.order_summary_body_bottom}`}>
                        <div className={`${styles.total_amount}`}>
                          <span>
                            {Ordersummaryconstant[localLang].Total_Amount}
                          </span>
                          <span className={`${styles.price}`}>
                            {getTotalPrice()}
                          </span>
                        </div>
                        {paymentResponse && <p>{paymentResponse}</p>}
                        <button
                          type="button"
                          className={`${styles.proceed_pay} primary`}
                          onClick={proceedTopay}
                        >
                          {Ordersummaryconstant[localLang].Proceed_To_Pay}
                        </button>
                      </div>

                      {isIOS && (
                        <div className={styles.terms_container}>
                          <span>
                            By proceeding, I agree to{" "}
                            <span
                              className={styles.terms}
                              onClick={navigateTerms}
                            >
                              Terms & Conditions
                            </span>{" "}
                            and{" "}
                            <span
                              className={styles.terms}
                              onClick={navigatePrivacyPolicy}
                            >
                              Privacy Policy
                            </span>
                            .
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className={`${styles.no_packages}`}>
                      <p>Please Select a Package</p>
                    </div>
                  )}
                </div>
              )}

              {showRestore ? (
                <div className={`${styles.already_subscribed}`}>
                  Already Subscribed?{" "}
                  <span onClick={restore}>Restore Purchase</span>
                </div>
              ) : (
                SystemConfig?.configs?.voucherCodeParams &&
                activ_pkg_indx != undefined &&
                !isUtUser && (
                  <VoucherCode
                    setPopUpData={setPopUpData}
                    navigateTo={navigateTo}
                    isloggedin={isloggedin}
                    proceedTopay={proceedTopay}
                    packageId={
                      activePackage?.packageInfo?.packages[activ_pkg_indx]?.id
                    }
                  />
                )
              )}
              {popupData.isActive && popupData.type === "signin" && (
                <PopupModal popupData={popupData} />
              )}
              {!!showIframe && (
                <IframePopUp url={showIframe} closeIframe={closeIframe} />
              )}
            </CssBaseline>
          </div>
        </Dialog>
      </ThemeProvider>
    </div>
  );
}

const IframePopUp = ({ url, closeIframe }) => {
  const {
    state: { localLang },
  } = useStore();
  useEffect(() => {
    if (url == "terms") {
      navigateTerms();
    } else if (url == "privacy-policy") {
      navigatePrivacyPolicy();
    }
  }, []);

  useEffect(() => {
    const handleMessage = (event) => {
      if (event.data === "privacyPolicyClicked") {
        navigatePrivacyPolicy();
      }
    };

    window.addEventListener("message", handleMessage);

    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, []);

  const navigatePrivacyPolicy = () => {
    document.getElementById("staticPage").innerHTML =
      `<iframe id="support" src="/${"privacy-policy"}.html?lang=${localLang}" width="100%" height="100%"/>`;
  };

  const navigateTerms = () => {
    document.getElementById("staticPage").innerHTML =
      `<iframe id="support" src="/${"terms"}.html?lang=${localLang}" width="100%" height="100%"/>`;
  };

  return (
    <div className={styles.staticPage}>
      <CloseIcon className={styles.closeBtn} onClick={closeIframe}></CloseIcon>{" "}
      <div className={styles.Iframe}>
        <div id="staticPage" className={styles.Iframe2} />
      </div>
    </div>
  );
};
