import usePostApiMutate from "@/hooks/usePostApidata";
import { actions, useStore } from "@/store/store";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import styles from "./checkout.module.scss";
import useGetApiMutate from "@/hooks/useGetApidata";
import {
  decryptData,
  encryptData,
  jsonToQueryParams,
  getQueryParams,
} from "@/services/utility.service";
import { Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import {
  clearStorage,
  deleteItem,
  getItem,
} from "@/services/local-storage.service";
import PageLoader from "@/components/loader/page-loder.component";
import { Checkoutconstant, Ordersummaryconstant } from "@/.i18n/locale";
import { checkLocation, unAuthorisedHandler } from "@/services/data-manager.service";
import { ImageConfig } from "@/config/ImageConfig";
import StripeAddressComponent from "./StripeAddress";
import StripeSubScriptonAddress from "./StripeSubscriptionAddress";
import useDebounce from "@/hooks/useDebounce";
import { sendEvent } from "@/services/analytics.service";
import dynamic from "next/dynamic";
const Razorpay = dynamic(
  () => import("@/components/packages/razorpay/Razorpay.component"),
  { ssr: false }
);
const PopupModal = dynamic(
  () => import("@/components/popups/generic/popup-modal")
);
const PaymentModalPopup = dynamic(
  () => import("@/components/popups/payments_modal/payments_modal")
);
let stripePromise;

const CheckoutForm = (props) => {
  const {
    state: { userDetails, localLang, packageUtil },
    dispatch,
  } = useStore();
  const [loading, setLoading] = useState(false);
  const [stripeRegulationError, setStripeRegulationError] = useState(false);
  const [addressFromData, setAddressFromData] = useState({});
  const [isPaydisabled, setPayDisabled] = useState(false);
  const { summary, checkoutdata } = props;
  const router = useRouter();

  const elements = useElements();
  const stripe = useStripe();
  const cardRef = useRef(null);
  const stripecardRef = useRef(null);
  const [errormsg, setErrormsg] = useState("");
  const { mutate: mutatePaymentCapture, data: paymentCaptureResponse } =
    usePostApiMutate();

  useEffect(() => {
    if (paymentCaptureResponse?.data?.status === true) {
      props.checkOrder(paymentCaptureResponse?.data?.response?.orderId);
    } else {
      // paymentErrorHandle(res['error'].message);
    }
  }, [paymentCaptureResponse]);

  useEffect(() => {
    if (elements) {
      const style = {
        base: {
          lineHeight: "24px",
          fontSmoothing: "antialiased",
          fontSize: "16px",
          fontFamily: "Poppins, sans-serif",
          paddingLeft: "40px",
          marginTop: "15px",
          "::placeholder": {
            color: "#999",
          },
          color: "#fff",
        },
      };
      stripecardRef.current = elements.create("card", { style });
      stripecardRef.current.addEventListener("change", ({ error }) => {
        // setErrormsg(error)
        error && error.message && setErrormsg(error.message);
        !error && setErrormsg("");
      });
      stripecardRef.current.mount(cardRef.current);
    }
  }, [elements]);
  const handleBack = () => {
    router.back();
  };

  const handlePayment = async (eve) => {
    eve.preventDefault();
    setLoading(true);
    setErrormsg("");
    if (!stripe || !elements) {
      return;
    }
    const addressData = {
      address: {
        line1: addressFromData?.address,
        city: addressFromData.city,
        state: addressFromData?.state,
        country: addressFromData?.country,
      },
    };
    const result = await stripe.confirmCardPayment(
      checkoutdata.response.targetParams.clientSecret,
      {
        payment_method: {
          card: stripecardRef.current,
          billing_details: {
            name: addressFromData?.name,
            // need to submit billing details and shipping details if purchased from INDIA
            ...(stripeRegulationError && { ...addressData }),
          },
        },
        ...(stripeRegulationError && {
          shipping: {
            name: addressFromData?.name,
            ...addressData,
          },
        }),
      }
    );

    if (result.error) {
      setLoading(false);
      const errorMsg = result.error.message;
      const addressMandatory =
        "As per Indian regulations, export transactions require a customer name and address.";
      if (errorMsg.includes(addressMandatory)) {
        setStripeRegulationError(true);
        setErrormsg(addressMandatory);
        setPayDisabled(true);
      } else if (errorMsg) {
        setErrormsg(errorMsg);
      }
    } else if (result.paymentIntent.status === "succeeded") {
      if (checkoutdata.response.targetParams.isCaptureCall) {
        let postData = {
          order_id: checkoutdata.response.orderId,
          customerId: checkoutdata.response.targetParams.customerId,
          address: "",
          postalCode: "",
          country: "",
        };
        if (checkoutdata.response.targetParams.paymentIntentId) {
          postData["payment_intent_id"] =
            checkoutdata.response.targetParams.paymentIntentId;
          postData["paymentintent_id"] =
            checkoutdata.response.targetParams.paymentIntentId;
        }
        if (checkoutdata.response.targetParams.subscriptionId) {
          postData["subscription_id"] =
            checkoutdata.response.targetParams.subscriptionId;
        }

        paymentCapture(postData); // capture payments
      }
    }
  };

  const paymentCapture = (data) => {
    let url = process.env.initJson["api"] + "/payment/api/v1/payment/capture";
    try {
      mutatePaymentCapture({ url, apiData: data });
    } catch (e) {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handlePayment}>
      {/* <PaymentElement /> */}
      {/* <CardElement options={{
        layout: "tabs",
      }} styles={{ color: '#fff' }} ref={cardRef}/> */}
      <div ref={cardRef} />
      {stripeRegulationError && (
        <StripeAddressComponent
          stripeErrorStatus={stripeRegulationError}
          formData={setAddressFromData}
          setPayDisabledProp={setPayDisabled}
        />
      )}
      <div className={`${styles.stripe_btns_footer}`}>
        <div className={`${styles.btns}`}>
          <button
            type="button"
            className={`${styles.btn}`}
            onClick={handleBack}
          >
            Back
          </button>
          <button
            className={`${styles.btn} primary ${isPaydisabled || checkoutdata?.error?.code === -1 ? styles.disabled : ""}`}
            type="submit"
            disabled={!stripe || isPaydisabled}
          >
            {Checkoutconstant[localLang].PAY}
            {summary?.subTotal}
          </button>
        </div>
        <div className={styles.checkout_err_msg}>
          {checkoutdata && checkoutdata.error && checkoutdata.error.message}
        </div>
        <div className={styles.checkout_err_msg}>{errormsg && errormsg}</div>
      </div>
      {loading && <PageLoader />}
    </form>
  );
};

export default function CheckOut() {
  const {
    state: {
      Session,
      userDetails,
      packageUtil,
      SystemFeature,
      localLang,
      SystemConfig,
    },
    dispatch,
  } = useStore();
  const { mutate: mutatePostorderSummary, data: orderSummaryResponse } =
    usePostApiMutate();
  const { mutate: mutateCheckout, data: checkoutResponse } = usePostApiMutate();
  const { mutate: mutateCheckoutEncrypted, data: checkoutResponseEncrypted } =
    usePostApiMutate();
  const { mutate: mutateGetPackagesData, data: packageapiResponse } =
    useGetApiMutate();
  const { mutate: getOrderStatus, data: OrderStatusResponse } =
    useGetApiMutate();
  const { mutate: mutateRazorPayment, data: razorPaymentResponse } =
    usePostApiMutate();
  const {
    mutate: mutateGetactivePackages,
    data: dataGetactivePackagesListResponse,
  } = useGetApiMutate();

  const [summary, setSummary] = useState();
  const [checkoutdata, setCheckoutData] = useState();
  const [stripeOptions, setStripeOptions] = useState();
  const [loading, setLoading] = useState(false);
  const checkOrderTimer = useRef();
  const [timerCount, setTimerCount] = useState(0);
  const [addressFromData, setAddressFromData] = useState({});
  const [isPaydisabled, setPayDisabled] = useState(false);
  const [checkoutParams, setCheckoutParams] = useState({});
  // Update checkout method dynamically if BE provide any key
  const [isUtuser, setutUser] = useState();
  const [isloggedin, setIsLoggedIn] = useState(null);
  const [PaymentGateway, setPaymentGateWay] = useState("");
  const [isRazorpay, setIsRazorPay] = useState({ enabled: false, data: {} });
  const [isPaymentPending, setPaymentPending] = useState(false);
  const router = useRouter();

  const [isPaymentIntent, setisPaymentIntent] = useState(
    packageUtil?.order_summary?.isPaymentIntent || false
  );

  const [activePackage, setActivePackage] = useState();
  const [activ_pkg_indx, setActiv_pkg_indx] = useState();
  const [active_plan_index, setActive_plan_index] = useState();
  const [order_summary, setOrder_summary] = useState();
  const [userActivepackages, setUserActivepackages] = useState();
  const [popupData, setPopUpData] = useState({});
  const [paymentsPopupData, setPaymentsPopupData] = useState({});
  const [countryCode, setCountryCode] = useState(
    getItem("LocationData")?.data?.ipInfo?.countryCode || ""
  );

  useEffect(() => {
    if (packageUtil) {
      setActivePackage(packageUtil?.activePackage);
      setActiv_pkg_indx(packageUtil?.activ_pkg_indx);
      setActive_plan_index(packageUtil?.active_plan_index);
      setOrder_summary(packageUtil?.order_summary);
      setUserActivepackages(packageUtil?.userActivepackages);
      // setisPaymentIntent(packageUtil?.order_summary?.isPaymentIntent || false);
      setisPaymentIntent(true);
    }else if(getItem('packageUtil')){
      const tempPackageUtil = JSON.parse(getItem('packageUtil'));
      if(Object.keys(tempPackageUtil)?.length > 0 && tempPackageUtil?.activePackageId && tempPackageUtil.activePackageId == router?.query?.pid?.[0]){
        dispatch({
          type: actions.packageUtil,
          payload:tempPackageUtil
        });
      }
    }
  }, [packageUtil]);

  useEffect(() => {
    // if(!packageUtil || !packageUtil?.activePackageId || packageUtil?.activePackageId != router?.query?.pid?.[0]){
    //   router.back();
    //   return;
    // }
    if (packageUtil?.activePackage?.supportedGateway[0]?.code) {
      setPaymentGateWay(packageUtil?.activePackage?.supportedGateway[0]?.code);
    }
  }, [packageUtil]);

  useEffect(() => {
    if (!!userDetails) {
      setIsLoggedIn(true);
    }
    deleteItem("package_type");
    // else {
    //   setTimeout(() => {
    //     getPackages();
    //   }, 1000);
    // }
    if (getItem("isUtuser")) {
      setutUser(true);
    }

    let stripe_key = getItem("systemConfigs")?.data.configs.stripeKey;
    stripePromise = loadStripe(stripe_key);
    // setisPaymentIntent(packageUtil?.order_summary?.isPaymentIntent || false);
    // setisPaymentIntent(false);
    return () => {
      stripePromise = undefined;
    };
  }, []);


  useEffect(() => {
    if(isUtuser){
      // Push a dummy state so user can't immediately go back
      window.history.pushState(null, "", window.location.href);

      const handlePopState = () => {
        // Redirect to an external domain when back is pressed
        handleCancel();
      };

      window.addEventListener("popstate", handlePopState);

      return () => {
        window.removeEventListener("popstate", handlePopState);
      };
    }
  }, [isUtuser]);

  useEffect(() => {
    const fetchLocation = async () => {
      try {
        const res = await checkLocation();
        const ipInfo = res?.data?.ipInfo || res?.ipInfo || {};
        setCountryCode(ipInfo?.countryCode || "");
      } catch (err) {
      }
    };
    if (!countryCode) {
      fetchLocation();
    }
  }, [countryCode]);

  useEffect(() => {
    if (!!userDetails) {
      // below condition is to skip order summary api.
      const isSkipCardDetails =
        packageUtil?.activePackage?.packageInfo?.master?.packageType ==
          "Non Recurring" &&
        packageUtil?.activePackage?.packageInfo?.packages?.[0]?.salePrice == 0;
      if (
        packageUtil &&
        (packageUtil.order_summary || packageUtil.activePackage)
      ) {
        if (!packageUtil.activePackage) {
          getPackages();
        } else if (!packageUtil.order_summary && !isSkipCardDetails) {
          let params = {
            gateway: getPackagegateway(
              packageUtil.activePackage,
              router.query.pid[0]
            ),
            packages: router.query.pid[0],
          };
          getOrderSummary(params);
        } else {
          setSummary(packageUtil.order_summary);
          let params = {
            gateway: getPackagegateway(
              packageUtil.activePackage,
              router.query.pid[0]
            ),
            packages: router.query.pid[0],
          };
          const coupon = getItem("copunvalue");
          if (coupon && coupon.trim() !== "") {
            params.couponCode = coupon;
          }
          if (params?.gateway == "stripe") {
            !isPaymentIntent ? setCheckoutParams(params) : checkOutapi(params);
          }
        }
      } else {
        getPackages();
      }
      if (!userActivepackages) {
        getActivePackages();
      }
    }
  }, [userDetails]);

  useEffect(() => {
    if (packageapiResponse && packageapiResponse.data) {
      if (
        packageapiResponse?.data?.status &&
        packageapiResponse?.data?.response?.packageResponse?.length > 0
      ) {
        let planId = router.query.pid[0];
        let packageapiResponseDuplicate = {};
        const packages = packageapiResponse?.data?.response?.packageResponse;
        packages.forEach((pkg, planIndex) => {
          if (pkg?.packageInfo?.packages?.length > 0) {
            pkg?.packageInfo?.packages?.forEach((package_data, pkgIndex) => {
              if (package_data.id.toString() === planId) {
                packageapiResponseDuplicate = {
                  ...packageapiResponse?.data?.response,
                  packageInfo:
                    packageapiResponse?.data?.response?.packageResponse?.[
                      planIndex
                    ]?.packageInfo,
                  supportedGateway: pkg.supportedGateway,
                  activ_pkg_indx: pkgIndex,
                  plan_index: planIndex,
                };
              }
            });
          }
        });
        if (Object.keys(packageapiResponseDuplicate)?.length > 0) {
          dispatch({
            type: actions.packageUtil,
            payload: {
              activ_pkg_indx: packageapiResponseDuplicate.activ_pkg_indx,
              active_plan_index: packageapiResponseDuplicate.plan_index,
              activePackage: packageapiResponseDuplicate,
              activePackageId: planId,
            },
          });
          let params = {
            gateway: packageapiResponseDuplicate?.supportedGateway?.[0]?.code,
            packages: router.query.pid[0],
          };
          if (!!userDetails) {
            getOrderSummary(params);
          }
        }
      } else if (
        packageapiResponse?.data?.error &&
        packageapiResponse?.data?.error?.code === 401
      ) {
        unAuthorisedHandler();
      }
    }
  }, [packageapiResponse]);

  useEffect(() => {
    if (
      dataGetactivePackagesListResponse &&
      dataGetactivePackagesListResponse.data
    ) {
      if (dataGetactivePackagesListResponse?.data?.status) {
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
    if (OrderStatusResponse?.data) {
      dispatch({
        type: actions.paymentResponse,
        payload: OrderStatusResponse.data,
      });
    }
    if (OrderStatusResponse?.data?.status === true) {
      if (OrderStatusResponse.data.response.status.toLowerCase() == "p") {
        checkOrderTimer.current = setTimeout(() => {
          setTimerCount((prevCount) => prevCount + 5000);
          reCheckOrder(dataResponse.orderID);
        }, 5000);
      } else if (
        OrderStatusResponse.data.response.status.toLowerCase() == "s" ||
        OrderStatusResponse.data.response.status.toLowerCase() == "e"
      ) {
        router.push("/buy/payment-success");
      } else {
        // paymentErrorHandle(OrderStatusResponse.data.message);
      }
    } else {
      // paymentErrorHandle(OrderStatusResponse.data.error.message);
    }
  }, [OrderStatusResponse]);

  const checkOrder = (orderID) => {
    let url =
      process.env.initJson["api"] +
      "/payment/api/v1/order/status?order_id=" +
      orderID;
    try {
      getOrderStatus(url);
    } catch (e) {
      setLoading(false);
    }
  };

  // Rechecking order incase of pending for 1 min
  const reCheckOrder = (orderID) => {
    setTimerCount((prevCount) => prevCount + 5000);
    if (timerCount < 60000) {
      // check for 1 minute.
      checkOrder(orderID);
    } else {
      isPaymentPending(false);
      clearTimeout(checkOrderTimer.current);
      // redirecting to payment failure
      const paymentFailureResponse = {
        response: {
          targetParams: {
            msg1: activePackage.supportedGateway[0].name,
            msg2: Paymentconstant[localLang].Transaction_Failed,
            buttonText: Paymentconstant[localLang].Retry,
            redirectUrl: router.pathname,
          },
        },
      };
      dispatch({
        type: actions.paymentResponse,
        payload: paymentFailureResponse,
      });
      router.push("/buy/payment-failure");
    }
  };
  const checkOutResponseHandling = (checkoutResponse) => {
    if (checkoutResponse?.data?.status) {
      if (
        checkoutResponse?.data?.response?.targetParams?.skipCardDetails ==
        "true"
      ) {
        setLoading(true);
        setTimeout(() => {
          checkOrder(checkoutResponse?.data?.response?.orderId);
        }, 2000);
        return;
      } else {
        //gate way integration...
        setLoading(false);
        setStripeOptions({
          clientSecret:
            checkoutResponse.data.response.targetParams.clientSecret,
          layout: {
            type: "tabs",
            defaultCollapsed: false,
          },
          appearance: {
            theme: "night",
            variables: {
              colorPrimaryText: "#262626",
              colorBackground: "#282828",
              colorPrimary: "#c30",
            },
            labels: "floating",
          },
        });
      }
    } else if (
      checkoutResponse?.data?.error &&
      checkoutResponse?.data?.error?.code === 401
    ) {
      unAuthorisedHandler();
      setLoading(false);
    } else {
      // setCheckoutData(checkoutResponse.data)
      setLoading(false);
      dispatch({
        type: actions.NotificationBar,
        payload: { message: checkoutResponse?.data?.error?.message },
      });
    }
    checkoutResponse?.data && setCheckoutData(checkoutResponse.data);
    deleteItem("copunvalue");
  };

  useEffect(() => {
    if (checkoutResponse && checkoutResponse.data) {
      checkOutResponseHandling(checkoutResponse);
    }
  }, [checkoutResponse]);

  // useEffect(()=>{
  //   console.log("45678",PaymentGateway)
  // },[PaymentGateway])

  useEffect(() => {
    if (checkoutResponseEncrypted?.data) {
      const checkoutResponseLocal = JSON.parse(
        decryptData(checkoutResponseEncrypted.data.data)
      );
      // console.log('decryptedResponse', checkoutResponseLocal);
      checkOutResponseHandling({ data: checkoutResponseLocal });
    }
  }, [checkoutResponseEncrypted]);

  useEffect(() => {
    if (orderSummaryResponse && orderSummaryResponse.data) {
      if (orderSummaryResponse?.data?.status) {
        setSummary(orderSummaryResponse?.data?.response);

        dispatch({
          type: actions.packageUtil,
          payload: {
            order_summary: orderSummaryResponse.data.response,
          },
        });
        // let getActivePackageAndPlans = getActivePackageAndPlan(
        //   packageapiResponse?.data,
        //   router.query.pid[0]
        // );
        const selectedGateway =
          packageUtil?.activePackage?.supportedGateway[0]?.code || "";
        setPaymentGateWay(selectedGateway);
        let params;
        // if (!packageapiResponse && !packageapiResponse?.data) {
        //   params = {
        //     gateway: getPackagegateway(packageUtil.activePackage, router.query.pid[0]),
        //     packages: router.query.pid[0]
        //   };
        // }
        // else{
        //   params = {
        //     gateway: getPackagegateway(undefined, router.query.pid[0],true),
        //     packages: router.query.pid[0]
        //   };
        // }
        params = {
          gateway: selectedGateway,
          packages: router.query.pid[0],
        };
        const coupon = getItem("copunvalue");
        if (coupon && coupon.trim() !== "") {
          params.couponCode = coupon;
        }
        if (selectedGateway == "stripe") {
          // !isPaymentIntent ? setCheckoutParams(params): checkOutapi(params);
          checkOutapi(params);
        }
      } else if (
        orderSummaryResponse?.data?.error &&
        orderSummaryResponse?.data?.error?.code === 401
      ) {
        unAuthorisedHandler();
      }
    }
  }, [orderSummaryResponse]);

  useEffect(() => {
    areAllFieldsFilled(addressFromData) && delayedCheckoutApi();
  }, [addressFromData]);

  // useEffect(() => {
  //   if(PaymentGateway != "stripe" && order_summary){
  //     proceedTopay()
  //   }
  // }, [PaymentGateway]);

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
  // debounce to delay when user changes text in already filled fields
  const delayedCheckoutApi = useDebounce(() => {
    checkOutapi({ ...checkoutParams, ...addressFromData });
  }, 2000);

  const areAllFieldsFilled = (fields) => {
    if (Object.keys(fields).length === 0) {
      return false;
    }
    return Object.values(fields).every((value) => value.trim() !== "");
  };

  function getPackagegateway(actviepackage, id, isdirectcheckout = false) {
    if (!isdirectcheckout) {
      if (actviepackage?.packageInfo && actviepackage?.supportedGateway) {
        let clientId = getItem("clientId");
        for (let j = 0; j < actviepackage.packageInfo.packages.length; j++) {
          let pkg_id = actviepackage.packageInfo.packages[j].id;
          if (pkg_id.toString() === id) {
            for (let i = 0; i < actviepackage.supportedGateway.length; i++) {
              if (clientId in [5, "5"]) {
                //android
                return actviepackage.supportedGateway[i].code;
              } else if (clientId in [6, 7, "6", "7"]) {
                //ios
                return actviepackage.supportedGateway[i].code;
              } else {
                return actviepackage.supportedGateway[i].code;
              }
            }
          }
        }
      }
    } else {
      let isFound = false;
      if (
        packageapiResponse.data.response &&
        packageapiResponse.data.response.packageResponse
      ) {
        for (
          let i = 0;
          i < packageapiResponse.data.response.packageResponse.length;
          i++
        ) {
          for (
            let j = 0;
            j <
            packageapiResponse.data.response.packageResponse[i].packageInfo
              .packages.length;
            j++
          ) {
            let pkg_id =
              packageapiResponse.data.response.packageResponse[i].packageInfo
                .packages[j].id;
            if (pkg_id.toString() === id) {
              isFound = true;
              return packageapiResponse.data.response.packageResponse[i]
                .supportedGateway[0].code;
            }
          }
        }
      }
      if (isFound == false) {
        let qParams = getQueryParams(router.asPath);
        return qParams?._gw;
      }
    }
  }

  const getPackages = () => {
    let params = {
      skip_package_content: true,
    };
    let url =
      process.env.initJson["api"] +
      "/package/api/v2/packages/info?" +
      jsonToQueryParams(params);
    try {
      mutateGetPackagesData(url);
    } catch (e) {}
  };

  const getOrderSummary = (params) => {
    let url = process.env.initJson["api"] + "/payment/api/v1/order/summary";
    try {
      mutatePostorderSummary({ url, apiData: params });
    } catch (e) {}
  };

  const checkOutapi = (params) => {
    // Based on system features condition, encrypting request
    setLoading(true);
    if (SystemFeature?.encryptApisList?.fields?.payment === "true") {
      const encryptObj = {
        data: encryptData(JSON.stringify(params)),
        metadata: encryptData(JSON.stringify({ request: "order/checkout" })),
      };
      const url = `${process.env.initJson.api}/service/api/v1/send`;
      try {
        mutateCheckoutEncrypted({ url, apiData: encryptObj });
      } catch (e) {}
    } else {
      const url =
        process.env.initJson["api"] + "/payment/api/v1/order/checkout";
      try {
        mutateCheckout({ url, apiData: params });
      } catch (e) {}
    }
  };
  const handleCancel = () => {
    dispatch({ type: actions.navigateFrom, payload: "/" });
    // const isUtUser = getItem("isUtuser");
    try {
      const clientId = getItem("clientId");
      if (isUtuser && clientId == "43") {
        console.log("clearing storage");
        clearStorage();
        setTimeout(() => {
          window.location.href = `${SystemConfig.configs.siteURL}`;
        }, 200);
      } else if (isUtuser) {
        window.location.href = `${SystemConfig.configs.siteURL}`;
      } else {
        const currentURL = window?.location?.href;
        router.back();
        setTimeout(() => {
          if (window?.location?.href === currentURL) {
            router.push("/");
          }
        }, 500);
      }
    } catch (e) {
      window.location.href = `${SystemConfig.configs.siteURL}`;
    }
  };

  function getActivePackageAndPlan(packageapiResponse, id) {
    if (
      packageapiResponse?.response &&
      packageapiResponse?.response?.packageResponse
    ) {
      for (
        let i = 0;
        i < packageapiResponse.response.packageResponse.length;
        i++
      ) {
        for (
          let j = 0;
          j <
          packageapiResponse.response.packageResponse[i].packageInfo.packages
            .length;
          j++
        ) {
          let pkg_id =
            packageapiResponse.response.packageResponse[i].packageInfo.packages[
              j
            ].id;
          if (pkg_id.toString() === id) {
            return {
              selectedPackage: packageapiResponse.response.packageResponse[i],
              selectedPlan:
                packageapiResponse.response.packageResponse[i].packageInfo
                  .packages[j],
              selectedPlanIndex: j,
              selectedPackageGateway:
                packageapiResponse.response.packageResponse[i]
                  .supportedGateway[0]?.code,
            };
          }
        }
      }
    }
  }

  const handlePaymentsPopupClose = () => {
    setPaymentsPopupData({});
  };

  const selectPaymentCallBack = (callBack) => {
    setPaymentsPopupData({});
    window.location.href = callBack || SystemConfig.configs.siteURL;
  };

  const proceedTopay = () => {
    if (isUtuser) {
      if (!!userDetails) {
        if ( countryCode && countryCode === "IN" && activePackage.supportedGateway[0].code === "googleinapp" ) {
          let inAppCallBackUrl = `${SystemConfig.configs.siteURL}buy/googleinapp?_gid=${activePackage.packageInfo.packages[activ_pkg_indx].parameters.googleInAppPackageCode}&_upgrade=${checkPlanActive("googleinapp")}${checkOldPurchaseToken()}&pi=${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}`;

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
          window.location.href = `${SystemConfig.configs.siteURL}buy/googleinapp?_gid=${activePackage.packageInfo.packages[activ_pkg_indx].parameters.googleInAppPackageCode}&_upgrade=${checkPlanActive("googleinapp")}${checkOldPurchaseToken()}&pi=${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}`;
        } else if (activePackage.supportedGateway[0].code === "appleinapp") {
          window.location.href = `${SystemConfig.configs.siteURL}buy/appleinapp?_gid=${activePackage.packageInfo.packages[activ_pkg_indx].parameters.appleInAppProductId}&_upgrade=${checkPlanActive("appleinapp")}&pi=${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}`;
        } else if (activePackage.supportedGateway[0].code === "razorpay") {
          setPaymentPending(true);
          proceedToPayWithRazor();
          // window.location.href = `${SystemConfig.configs.siteURL}buy/razorpay?_upgrade=${checkPlanActive("razorpay")}&pi=${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}`;
        } else if (activePackage.supportedGateway[0].code === "juspay") {
          proceedToPayWithJstpay(activ_pkg_indx);
        } else {
          const { name, currency, salePrice, durationCode } =
            activePackage?.packageInfo?.packages[activ_pkg_indx];
          router.push(
            `/buy/order-summary/${activePackage?.packageInfo?.packages[activ_pkg_indx]?.id}`
          );
        }
      } else {
        window.location.href = `${SystemConfig.configs.siteURL}signin`;
      }
    } else if (!!userDetails) {
      const { currency } = activePackage?.packageInfo?.packages[activ_pkg_indx];
      if (activePackage.supportedGateway?.[0]?.code === "razorpay") {
        setPaymentPending(true);
        sendEvent("payment_initiated", {
          planId: getItem("planId"),
          transactionValue: order_summary.subTotal,
          retailPrice: order_summary.planPrice,
          currency: currency,
          paymentProvider: getItem("gateway"),
          sourceURL: getItem("Page View")?.previousPage,
        });
        proceedToPayWithRazor();
      } else if (activePackage.supportedGateway[0]?.code === "juspay") {
        sendEvent("payment_initiated", {
          planId: getItem("planId"),
          transactionValue: order_summary.subTotal,
          retailPrice: order_summary.planPrice,
          currency: currency,
          paymentProvider: getItem("gateway"),
          sourceURL: getItem("Page View")?.previousPage,
        });
        proceedToPayWithJstpay(activ_pkg_indx);
      } else {
        const { name, currency, salePrice, durationCode } =
          activePackage?.packageInfo?.packages[activ_pkg_indx];
        // router.push(
        //   `/buy/packages-list`
        // );
      }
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

  const handleClose = () => {
    setPopUpData({});
  };
  const checkPlanActive = (pGateway) => {
    return userActivepackages?.filter((ele) => ele.gateway === pGateway)
      ?.length > 0
      ? true
      : false;
  };

  const checkOldPurchaseToken = () => {
    return order_summary?.oldPurchaseToken
      ? `&oldPurchaseToken=${order_summary?.oldPurchaseToken}`
      : "";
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

  const getActivePackages = () => {
    let url =
      process.env.initJson["api"] + "/service/api/auth/user/activepackages";
    try {
      mutateGetactivePackages(url);
    } catch (e) {}
  };

  const navigateTo = (url) => {
    let payload = router.asPath;
    if (url == "/") {
      payload = "/";
    }
    dispatch({ type: actions.navigateFrom, payload: payload });
    const isUtUser = getItem("isUtuser");
    const clientId = getItem("clientId");
    if (isUtUser && clientId == "43") {
      console.log("clearing storage");
      clearStorage();
      setTimeout(() => {
        window.location.href = `${SystemConfig.configs.siteURL}${url}`;
      }, 200);
    } else if (isUtUser) {
      window.location.href = `${SystemConfig.configs.siteURL}${url}`;
    } else {
      router.push(`/${url}`);
    }
  };

  const getPlanName = () => {
    let planName = "";
    if (summary?.planName?.split("-")[0]) {
      planName = summary?.planName?.split("-")[0];
    }
    if (packageUtil?.activePackage) {
      planName =
        packageUtil?.activePackage?.packageInfo?.packages?.[
          packageUtil.activ_pkg_indx
        ]?.name || planName;
    }
    return planName;
  };

  const getPlanAmount = () => {
    let planAmount = "";
    if (summary?.subTotal) {
      planAmount = summary?.subTotal;
    }
    if (
      packageUtil?.activePackage?.packageInfo?.packages?.[
        packageUtil.activ_pkg_indx
      ]?.salePrice
    ) {
      planAmount = `${packageUtil?.activePackage?.packageInfo?.packages?.[packageUtil.activ_pkg_indx]?.currency} ${packageUtil?.activePackage?.packageInfo?.packages?.[packageUtil.activ_pkg_indx]?.salePrice}`;
    }
    return planAmount;
  };
  return (
    <div className={`${styles.checkout_container}`}>
      <div className={`${styles.banner_section}`}>
        <div className={`${styles.banner_heading}`}>
          <img
            onClick={() => handleCancel()}
            src={`${ImageConfig.checkout.backArrow}`}
            className={`${styles.leftarrow}`}
            alt="leftarrow"
          />
          <div className={`${styles.heading_section}`}>
            <img src={`${ImageConfig.logo}`} onClick={() => navigateTo("/")} />
            <p>{/* {PlansConstant[localLang]?.selectPlan} */}</p>
          </div>
        </div>
      </div>
      <div className={`${styles.checkout_inner}`}>
        <div className={`${styles.secure_details}`}>
          <img
            className={`${styles.secure_img}`}
            src={`${ImageConfig.checkOut.payLock}`}
          />
          <p>{Checkoutconstant[localLang].Secure_Payments} </p>
        </div>
        <div className={`${styles.checkout_header}`}>
          {Checkoutconstant[localLang].Make_Payment}
        </div>
        <div className={`${styles.checkout_body}`}>
          <div className={`${styles.checkout_rows}`}>
            <div className={`${styles.checkout_row} ${styles.heading}`}>
              {Checkoutconstant[localLang].You_have_selected}
            </div>
            <div className={`${styles.checkout_row}`}>
              <span>{getPlanName()}</span>
              <span>{getPlanAmount()}</span>
            </div>
            <div className={`${styles.checkout_row}`}></div>
            {PaymentGateway == "stripe" ? (
              <div
                className={`${styles.checkout_row} ${styles.stripe_container}`}
              >
                {!isPaymentIntent && (
                  <StripeSubScriptonAddress
                    formData={setAddressFromData}
                    setPayDisabledProp={setPayDisabled}
                  />
                )}
                {stripePromise && stripeOptions && (
                  <Elements stripe={stripePromise} options={stripeOptions}>
                    <CheckoutForm
                      checkoutdata={checkoutdata}
                      summary={summary}
                      checkOrder={checkOrder}
                    />
                  </Elements>
                )}
              </div>
            ) : (
              <>
                <div className={`${styles.checkout_row}`}>
                  <button
                    type="button"
                    className={`${styles.proceed_pay} primary`}
                    onClick={() => proceedTopay()}
                  >
                    {Checkoutconstant[localLang].PAY}
                  </button>
                </div>
                {isRazorpay.enabled && (
                  <Razorpay
                    razorpayData={isRazorpay.data}
                    activePackage={{ ...activePackage, activ_pkg_indx }}
                    paymentCancelled={paymentCancelled}
                    isPaymentPending={setPaymentPending}
                  />
                )}
              </>
            )}
          </div>
        </div>

        <div className={`${styles.checkout_footer}`}>
          {/* <div className={`${styles.btns}`}>
            <button className={`${styles.btn}`} onClick={handleBack}>Back</button>
            <button className={`${styles.btn} ${(checkoutdata?.error?.code === -1 ? styles.disabled : '')}`} type="submit" disabled={!false}>PAY {summary?.subTotal}</button>
          </div> */}
          {/* <div className={styles.checkout_err_msg}>
            {checkoutdata &&
              checkoutdata.error &&
              checkoutdata.error.message}
          </div> */}
        </div>
      </div>
      {(loading || isPaymentPending) && <PageLoader />}
      {popupData.isActive && popupData.type === "signin" && (
        <PopupModal popupData={popupData} />
      )}
      {paymentsPopupData.isActive && (
        <PaymentModalPopup  popupData={paymentsPopupData} />
      )}
    </div>
  );
}
