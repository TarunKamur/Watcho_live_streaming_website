import * as React from "react";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import MetaTags from "@/components/meta-tags/meta-data";
import { AddSeoTags } from "@/services/seo.service";
import { useRouter } from "next/router";
import useGetApiMutate from "@/hooks/useGetApidata";
import PageLoader from "@/components/loader/page-loder.component";
import { getQueryParams } from "@/services/utility.service";
import { actions, useStore } from "@/store/store";
import usePostApiMutate from "@/hooks/usePostApidata";
import { getItem, getItemEnc } from "@/services/local-storage.service";
import { sendBranchEvent, sendEvent } from "@/services/analytics.service";
const PaymentSuccess = dynamic(
  () =>
    import("@/components/packages/payment-success/paymentsuccess.component"),
  { ssr: false }
);
const PaymentFailure = dynamic(
  () => import("@/components/payment-failure/paymentfailure.component"),
  { ssr: false }
);

export default function Payments({ seodata }) {
  const {
    state: { userDetails, localLang },
    dispatch,
  } = useStore();
  const router = useRouter();
  const { mutate: mutateOrderStatesCall, data: orderStatusResponse } =
    useGetApiMutate();
  const { mutate: mutatePaymentCapture, data: paymentCaptureResponse } =
    usePostApiMutate();
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState("");
  useEffect(() => {
    //console.log(router.query.index)
    if (router) {
      const pPath = router.asPath;
      const up = getQueryParams(pPath);
      // console.log("up : ", up.order_id);
      const juspay_order_id = getItemEnc("juspay_oi");
      if (!!up?.order_id && juspay_order_id) {
        // orderStatusCall(up?.order_id);
        paymentCapture(juspay_order_id, up?.order_id);
      } else {
        setErrorMsg("Order id not getting from redirect url.");
      }
    }
  }, [router.query]);

  const paymentCapture = (juspay_order_id, order_id) => {
    try {
      const url = `${process.env.initJson.api}/payment/api/v1/payment/capture`;
      setLoading(true);
      mutatePaymentCapture({ url, apiData: { juspay_order_id, order_id } });
    } catch (e) {
      console.log("Exception : ", e);
    }
  };

  const orderStatusCall = (order_id) => {
    //console.log("activePackage ",activePackage);
    try {
      const url = `${process.env.initJson.api}/payment/api/v1/order/status?order_id=${order_id}`;
      setLoading(true);
      mutateOrderStatesCall(url);
    } catch (e) {
      console.log("Exception : ", e);
    }
  };

  useEffect(() => {
    if (orderStatusResponse) {
      setLoading(false);
      if (orderStatusResponse?.data?.status === true) {
        dispatch({
          type: actions.paymentResponse,
          payload: orderStatusResponse.data,
        });
        if (orderStatusResponse?.data?.response) {
          getPaymentStatus(orderStatusResponse?.data?.response);
        }
      } else {
        setPaymentStatus("failure");
        setErrorMsg(orderStatusResponse?.data?.error?.message);
      }
    }
  }, [orderStatusResponse]);

  useEffect(() => {
    if (paymentCaptureResponse) {
      console.log(paymentCaptureResponse, "payment capture----");
      setLoading(false);
      if (paymentCaptureResponse?.data?.status === true) {
        if (paymentCaptureResponse?.data?.response?.orderId) {
          orderStatusCall(paymentCaptureResponse?.data?.response?.orderId);
        }
      } else {
        setPaymentStatus("failure");
        dispatch({
          type: actions.paymentResponse,
          payload: paymentCaptureResponse,
        });
        setErrorMsg(paymentCaptureResponse?.data?.error?.message);
      }
    }
  }, [paymentCaptureResponse]);

  useEffect(() => {
    const planSummary = getItem("planSummary");
    const paymentObj = {
      planId: getItem("planId"),
      currency: planSummary?.planPrice.split(" ")?.[0],
      discountValue: planSummary?.discountInfo?.discountPrice,
      retailPrice: planSummary?.planPrice,
      transactionAmount: planSummary?.subTotal,
      couponCode:
        planSummary?.couponInfo?.couponCode == " "
          ? "NA"
          : planSummary?.couponInfo?.couponCode,
      isAutorenew: "NA",
      paymentProvider: getItem("gateway"),
      isUpgrade: "NA",
      bu: getItem("LocationData")?.data?.ipInfo?.country,
      sourceURL: JSON.parse(localStorage.getItem("Page View"))?.currentPag,
    };
    const summary = getItem("planSummary");
    const paymentSuccessbranchObj = {
      planDuration: getItem("planDuration"),
      planCountry: summary?.ipInfo?.country,
      planname: summary?.planName,
      planamount: summary?.payAmount,
      planCurrency: getItem("packageResponse")?.currency,
      actualPrice: summary?.planPrice,
      discountedPrice: summary?.discountInfo?.discountPrice || "NA",
      offerCode:
        summary?.couponInfo?.code == "" ? "NA" : summary?.couponInfo?.code,
      paymentMode: getItem("gateway"),
      paymentProvider: getItem("gateway"),
      isAutoRenewal: summary?.isRecurring,
      withCoupon: summary?.couponInfo?.status,
    };
    const paymentFailedBranchObj = {
      planDuration: getItem("planDuration"),
      planCountry: summary?.ipInfo?.country,
      planCurrency: getItem("packageResponse")?.currency,
      actualPrice: summary?.planPrice,
      discountedPrice: summary?.discountInfo?.discountPrice || "NA",
      planName: summary?.planName,
    };
    if (paymentStatus === "success") {
      // CT Source, CT App version, device id, Platform, userid, PlanId, Currency, DiscountValue, RetailPrice, TransactionAmount, CouponCode, PlanStartdate, PlanEndDate, isAutorenew, PaymentProvider, DeviceManufacturer, Isupgrade, BU, SourceURL

      sendEvent("subscription_completed", {
        ...paymentObj,
        planStartDate: orderStatusResponse?.data?.response?.startTime,
        planEndDate: orderStatusResponse?.data?.response?.expiryDate,
        paymentProvider: orderStatusResponse?.data?.response?.gateway,
      });
      sendBranchEvent("subscription_completed", paymentSuccessbranchObj);
    } else if (paymentStatus === "failure") {
      sendEvent("subscription_failed", {
        ...paymentObj,
        failureReason: paymentCaptureResponse?.data?.error?.message,
        errorCode: paymentCaptureResponse?.data?.error?.code,
      });
      sendBranchEvent("subscription_failed", paymentFailedBranchObj);
    }
  }, [paymentStatus]);

  const getPaymentStatus = (Response) => {
    switch (Response.status) {
      case "F":
        setPaymentStatus("failure");
        break;
      case "S":
        setPaymentStatus("success");
        break;
      case "P":
        setPaymentStatus("failure");
        break;
    }
  };
  return (
    <>
      {seodata && <MetaTags seodata={seodata} />}
      {/* {errorMsg &&
            <h2>{errorMsg}</h2>
        }
        {loading && <PageLoader />}
        {paymentStatus === 'success' ?
            <PaymentSuccess /> : <PaymentFailure />
        } */}
      {/* {errorMsg && <h2>{errorMsg}</h2>} */}
      {loading && <PageLoader />}
      {paymentStatus == "success" && <PaymentSuccess />}
      {paymentStatus == "failure" && <PaymentFailure />}
    </>
  );
}

export async function getServerSideProps({ req, resolvedUrl }) {
  return AddSeoTags(req, resolvedUrl, "default");
}
