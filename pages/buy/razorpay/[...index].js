import * as React from "react";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import MetaTags from "@/components/meta-tags/meta-data";
import { AddSeoTags } from "@/services/seo.service";
import { useRouter } from "next/router";
import { actions, useStore } from "@/store/store";
import usePostApiMutate from "@/hooks/usePostApidata";
import PageLoader from "@/components/loader/page-loder.component";
import { decryptData, jsonToQueryParams } from "@/services/utility.service";
import useGetApiMutate from "@/hooks/useGetApidata";
import styles from "./payments.module.scss";

const Razorpay = dynamic(
  () => import("@/components/packages/razorpay/Razorpay.component.js"),
  { ssr: false }
);

// const PaymentSuccess = dynamic(
//   () => import("@/components/packages/payment-success/paymentsuccess.component"),
//   { ssr: false }
// );

export default function Payments({ seodata }) {
  const router = useRouter();
  const { mutate: mutateRazorpayPayment, data: razorPaymentResponse } =
    usePostApiMutate();
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [isRazorpay, setIsRazorPay] = useState({ enabled: false, data: {} });
  const [isPaymentPending, setPaymentPending] = useState(false);
  const { mutate: mutateGetrentPackagesData, data: rentpackageapiResponse } =
    useGetApiMutate();
  const { mutate: mutateGetPackagesData, data: packageapiResponse } =
    useGetApiMutate();
  const {
    state: { SystemConfig, SystemFeature, navigateFrom, localLang },
    dispatch,
  } = useStore();
  const [activePackage, setActivePackage] = useState("");
  const [activeIndex, setactiveIndex] = useState(0);

  const [packageId, setPackageId] = useState("");
  const [showPaymentMethodPopup, setShowPaymentMethodPopup] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("");

  const paymentMethods = [
    { id: "upi", label: "UPI", icon: "📱" },
    { id: "card", label: "Card", icon: "💳" },
    { id: "emandate", label: "Others", icon: "🏦" },
  ];

  useEffect(() => {
    if (router && router?.query?.index && router?.query?.index.length > 0) {
      setPackageId(router.query.index[0]);
      console.log(router.query, "callback url -----");
      // proceedToPayWithRazorpay(router.query.index);
      setShowPaymentMethodPopup(true);
      setLoading(false);
    }
  }, [router.query]);

  const handlePaymentMethodSelection = (method) => {
    setSelectedPaymentMethod(method);
  };

  const proceedToPayment = () => {
    if (!selectedPaymentMethod) {
      dispatch({
        type: actions.NotificationBar,
        payload: { message: "Please select a payment method" },
      });
      return;
    }

    setShowPaymentMethodPopup(false);
    proceedToPayWithRazorpay(
      [packageId, router.query.index[1]],
      selectedPaymentMethod
    );
  };

  useEffect(() => {
    getPackages();
  }, []);

  useEffect(() => {
    if (packageapiResponse) {
      if (packageapiResponse?.data?.status) {
        const activePackageInfo =
          packageapiResponse?.data?.response?.packageResponse.map(
            (eachPackage, index) => {
              if (eachPackage.packageInfo?.packages[0]?.id == packageId)
                setactiveIndex(index);
              return eachPackage;
            }
          );
        console.log(
          packageapiResponse?.data?.hg?.packageResponse[0].packageInfo
            ?.packages[0]?.id,
          "active---"
        );
        setActivePackage(activePackageInfo[0]);
      }
      console.log(
        packageapiResponse?.data?.response?.packageResponse,
        "packageApi response----"
      );
    }
  }, [packageapiResponse]);

  const getPackages = () => {
    let params;
    let url;
    if (router.query._rent) {
      params = {
        path: router.query._rent,
        package_type: "2",
        skip_package_content: "true",
      };
      url =
        process.env.initJson.api +
        "/package/api/v1/packages/info/for/content?" +
        jsonToQueryParams(params);
      try {
        mutateGetrentPackagesData(url);
      } catch (e) {}
    } else {
      params = {
        skip_package_content: true,
      };
      url =
        process.env.initJson.api +
        "/package/api/v2/packages/info?" +
        jsonToQueryParams(params);
      try {
        mutateGetPackagesData(url);
      } catch (e) {}
    }
  };

  const proceedToPayWithRazorpay = (query, method) => {
    const tk = query[1];
    const payload = {
      // gateway: "razorpayCAW",
      gateway: "razorpay",
      packages: query[0].toString(),
      userConsent: "true",
      method: method,
      // webview_intent: "true"
    };
    const url = `${process.env.initJson.api}/payment/api/v1/order/checkout`;
    try {
      mutateRazorpayPayment({ url, apiData: payload });
    } catch (e) {
      console.log("Exception : ", e);
    }
  };

  useEffect(() => {
    if (SystemFeature?.encryptApisList?.fields?.payment === "true") {
      let responseData = razorPaymentResponse?.data?.data;
      if (responseData) {
        try {
          responseData = JSON.parse(decryptData(responseData));
          if (responseData.status) {
            setIsRazorPay({ enabled: true, data: responseData?.response });
            setLoading(false);
          } else {
            setLoading(false);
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
          setLoading(false);
        } else {
          setLoading(false);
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
    setShowPaymentMethodPopup(true);
    setSelectedPaymentMethod("");
    setLoading(false);
    if (router.query?._rent) {
      if (navigateFrom) {
        router.replace(navigateFrom);
      } else {
        router.replace("/");
      }
    }
  };

  return (
    <>
      {seodata && <MetaTags seodata={seodata} />}
      {showPaymentMethodPopup && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>Choose Payment Method</h2>
            </div>

            <div className={styles.paymentMethods}>
              {paymentMethods?.map((method) => (
                <div
                  key={method.id}
                  className={`${styles.paymentMethod} ${
                    selectedPaymentMethod === method.id ? styles.selected : ""
                  }`}
                  onClick={() => handlePaymentMethodSelection(method.id)}
                >
                  <div className={styles.radioContainer}>
                    <input
                      type="radio"
                      id={method.id}
                      name="paymentMethod"
                      checked={selectedPaymentMethod === method.id}
                      onChange={() => handlePaymentMethodSelection(method.id)}
                    />
                    <span className={styles.radioIndicator} />
                    <span className={styles.methodIcon}>{method.icon}</span>
                    <label htmlFor={method.id} className={styles.paymentLabel}>
                      {method.label}
                    </label>
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.modalActions}>
              <button
                className={styles.proceedButton}
                onClick={proceedToPayment}
                disabled={!selectedPaymentMethod}
              >
                Proceed to Pay
              </button>
            </div>
          </div>
        </div>
      )}
      {loading ? (
        <PageLoader />
      ) : (
        isRazorpay.enabled && (
          <Razorpay
            razorpayData={isRazorpay.data}
            activePackage={{ ...activePackage, activeIndex }}
            paymentCancelled={paymentCancelled}
            isPaymentPending={setPaymentPending}
          />
        )
      )}
      <>{errorMsg && <h2>{errorMsg}</h2>}</>
    </>
  );
}

export async function getServerSideProps({ req, resolvedUrl }) {
  return AddSeoTags(req, resolvedUrl, "default");
}
