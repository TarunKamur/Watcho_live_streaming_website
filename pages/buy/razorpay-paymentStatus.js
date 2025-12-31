import * as React from "react";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import MetaTags from "@/components/meta-tags/meta-data";
import { AddSeoTags } from "@/services/seo.service";
import { useRouter } from "next/router";
import useGetApiMutate from "@/hooks/useGetApidata";
import PageLoader from "@/components/loader/page-loder.component";

import { actions, useStore } from "@/store/store";
import usePostApiMutate from "@/hooks/usePostApidata";
import { getItem, getItemEnc } from "@/services/local-storage.service";
import { Paymentconstant } from "@/.i18n/locale";
export default function Payments({ seodata }) {
  const {
    state: { userDetails, localLang },
    dispatch,
  } = useStore();
  const router = useRouter();
 const { mutate: mutateRazorPayment, data: razorPaymentCaptureResponse } =
     usePostApiMutate();
  const { mutate: mutateRazorCheckPayment, data: razorPaymentCheckResponse } =
      useGetApiMutate();
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState("");
  const planSummary = getItem("planSummary");

  const [razorpayResp, setRazorPayResponse] = useState({});
  

  const checkOrderTimer = React.useRef();
  

  useEffect(() => {
    //console.log(router.query.index)
    if (router) {
    //   const pPath = router.asPath;
        // const pPath="https://news9plus-testweb.revlet.net/buy/razorpay-paymentStatus?order_id=D0K92TE152H2QRFU8F&razorpay_payment_id=pay_QM3TgTS4VPOgRZ&razorpay_signature=158d9cb801d12316d4f348f7466562aab5e25bd94739da970a90ee27cbdc9978&razorpay_order_id=order_QM3PIM5VcfoWdl&razorpay_customer_id=cust_QJE7QIbL2E8Z1L"


        const {
            order_id,
            razorpay_payment_id,
            razorpay_signature,
            razorpay_order_id,
            razorpay_customer_id
          } = router.query;
        
          let razorPayResponsedata = {
            order_id: order_id,
            razorpay_payment_id: razorpay_payment_id,
            razorpay_signature: razorpay_signature,
            customerId: razorpay_customer_id,
            razorpay_order_id:razorpay_order_id
          };
          // eslint-disable-next-line no-unused-expressions
          // isPaymentPending && isPaymentPending(true); // to enable loader
          paymentCapture(razorPayResponsedata);
          setRazorPayResponse(razorPayResponsedata);
      
    }
   
  }, [router.query]);

  const checkOrder = () => {
    let url = `${process.env.initJson.api}/payment/api/v1/order/status?order_id=${razorpayResp.order_id}`;
    mutateRazorCheckPayment(url);
  };

   useEffect(() => {
      if (razorPaymentCaptureResponse && razorPaymentCaptureResponse.status) {
        checkOrder();
      }
    }, [razorPaymentCaptureResponse]);

     // To handle payment status
      useEffect(() => {
        if (razorPaymentCheckResponse && razorPaymentCheckResponse.status) {
          let dataResponse = razorPaymentCheckResponse.data.response;
    
          // setting payment response to context
          if (razorPaymentCheckResponse.data) {
            dispatch({
              type: actions.paymentResponse,
              payload: razorPaymentCheckResponse.data,
            });
          }
    
          // payment pending case
          if (dataResponse?.status?.toLowerCase() == "p") {
            // setting backdrop as loader
            // isPaymentPending(true);
            setShowLoader(false);
            checkOrderTimer.current = setTimeout(() => {
              setTimerCount((prevCount) => prevCount + 5000);
              reCheckOrder(dataResponse.orderID);
            }, 5000);
          }
          // payment success case
          else if (
            dataResponse?.status.toLowerCase() == "s" ||
            dataResponse?.status.toLowerCase() == "e"
          ) {
            // setShowLoader(false);
            // updateUser();
            router.push("/buy/payment-success");
          } else {
            router.push("/buy/payment-failure");
          }
        }
      }, [razorPaymentCheckResponse]);

     // Rechecking order incase of pending for 1 min
      const reCheckOrder = (orderID) => {
        setTimerCount((prevCount) => prevCount + 5000);
        if (timerCount < 6000) {
          // check for 1 minute.
          checkOrder(orderID);
        } else {
          setShowLoader(false);
          // isPaymentPending(false);
          clearTimeout(checkOrderTimer.current);
          // redirecting to payment failure
          const paymentFailureResponse = {
            response: {
              targetParams: {
                msg1: activePackage.supportedGateway[0].name,
                msg2: Paymentconstant[localLang].Transaction_Failed,
                buttonText: Paymentconstant[localLang].Retry,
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

  const paymentCapture = (apiData) => {
    let url = `${process.env.initJson.api}/payment/api/v1/payment/capture`;
    mutateRazorPayment({ url, apiData });
  };
  return (
    <>
      {seodata && <MetaTags seodata={seodata} />}
      {loading && <PageLoader />}
    </>
  );
}

export async function getServerSideProps({ req, resolvedUrl }) {
  return AddSeoTags(req, resolvedUrl, "default");
}
