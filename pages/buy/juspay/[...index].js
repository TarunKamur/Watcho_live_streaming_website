import * as React from "react";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import MetaTags from "@/components/meta-tags/meta-data";
import { AddSeoTags } from "@/services/seo.service";
import { useRouter } from "next/router";
import usePostApiMutate from "@/hooks/usePostApidata";
import PageLoader from "@/components/loader/page-loder.component";
import { setItemEnc } from "@/services/local-storage.service";

// const PaymentSuccess = dynamic(
//   () => import("@/components/packages/payment-success/paymentsuccess.component"),
//   { ssr: false }
// );

export default function Payments({ seodata }) {
  const router = useRouter();
  const { mutate: mutateJustpayPayment, data: JustpayPaymentResponse } =
    usePostApiMutate();
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (router && router?.query?.index && router?.query?.index.length > 0) {
      proceedToPayWithJstpay(router.query.index);
    }
  }, [router.query]);

  const proceedToPayWithJstpay = (query) => {
    const tk = query[1];
    const payload = {
      gateway: "juspay",
      packages: query[0].toString(),
      externalTransactionToken: tk,
    };
    const url = `${process.env.initJson.api}/payment/api/v1/order/checkout`;
    try {
      mutateJustpayPayment({ url, apiData: payload });
    } catch (e) {
      console.log("Exception : ", e);
    }
  };

  useEffect(() => {
    if (JustpayPaymentResponse) {
      setLoading(false);
      if (JustpayPaymentResponse?.data?.status === true) {
        setItemEnc(
          "juspay_oi",
          JustpayPaymentResponse?.data?.response?.targetParams?.juspay_order_id
        );
        if (
          JustpayPaymentResponse?.data?.response?.targetParams?.web_payment_link
        ) {
          window.location.href =
            JustpayPaymentResponse?.data?.response?.targetParams?.web_payment_link;
        }
      } else {
        setErrorMsg(JustpayPaymentResponse?.data?.error?.message);
      }
    }
  }, [JustpayPaymentResponse]);

  return (
    <>
      {seodata && <MetaTags seodata={seodata} />}
      {loading ? (
        <PageLoader />
      ) : (
        <>
          {errorMsg && <h2>{errorMsg}</h2>}
          {/* Render other components here */}
        </>
      )}
    </>
  );
}

export async function getServerSideProps({ req, resolvedUrl }) {
  return AddSeoTags(req, resolvedUrl, "default");
}
