import React, { useEffect, useRef, useState } from "react";
import styles from "./invoice.module.scss";
import { useRouter } from "next/router";
import usePostApiMutate from "@/hooks/usePostApidata";
import { getItem } from "@/services/local-storage.service";
import { getQueryParams } from "@/services/utility.service";

export default function Invoice() {
  const { mutate: mutateInvoiceApi, data: InvoiceData } = usePostApiMutate();

  const router = useRouter();
  // let staticInitdata, boxid, sessid;
  const [queryParams, setQueryparams] = useState({});
  const orderId = getItem("invoice_orderId");

  // useEffect(() => {
  //   if (router) {
  //     if (!hasRunOnce.current) {
  //       hasRunOnce.current = true;
  //       const pPath = router.asPath;
  //       console.log(pPath, "ppath")
  //       // const pPath='https://news9plus-testweb.revlet.net/sso/manage?ut=Ymk9PT0yYzgzZGRhMmU2NDRlYTZkJiYmc2k9PT01ODQwYzA2My1jODVhLTQzZmYtYjgxYi1mNTk0ZWRlNGMwZWQmJiZjaT09PTExJiYmdXRtX3NvdXJjZT09PUFQUCYmJnJlZGlyZWN0PT09aW52b2ljZSYmJm9yZGVySWQ9PT03R1E2ME9MMlRBSjhQQ0FURDU'

  //       const up = getQueryParams(pPath);
  //       console.log(up, "up----");
  //       setQueryparams(up);
  //       //   if (up.rCode == 111) {
  //       //     router.push("/buy/packages-list");
  //       //   } else {
  //       //     paymentCapture(order_id, up.token, up.rID, up.tID, up.rCode);
  //       //   }
  //       // } else {
  //       //   setErrorMsg("Transaction failed.");
  //       // }
  //     }
  //   }
  // }, [router.query]);

  const getInvoice = async () => {
    const postData = { orderId: orderId };
    // const pPath = router.asPath;
    // const pPath= 'https://news9plus-testweb.revlet.net/sso/manage?ut=Ymk9PT0yYzgzZGRhMmU2NDRlYTZkJiYmc2k9PT1jNDcwODlhYi1lZWJiLTRkZGQtYjNkZi05NWY1M2MzNWNhYmMmJiZjaT09PTExJiYmdXRtX3NvdXJjZT09PUFQUCYmJnJlZGlyZWN0PT09aW52b2ljZSYmJm9yZGVySWQ9PT01MEExNDM2NkNEQTMwM0I4N0U'

    // const up = getQueryParams(pPath);
    // console.log(up, "params----");
    console.log(postData);
    const url = process.env.initJson["api"] + "/payment/api/v1/get/invoice";

    const apiData = new URLSearchParams();
    apiData.append("order_id", orderId);
    mutateInvoiceApi({ url, apiData });
  };

  useEffect(() => {
    if (!!InvoiceData?.data) {
      if (!!InvoiceData?.data?.status) {
        var base64String = InvoiceData?.data?.response;
        const binaryString = window.atob(base64String);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);

        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }

        const blob = new Blob([bytes], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${orderId}.pdf`;
        link.click();

        // if (isUtUser) {
        //   window.location.href = `${SystemConfig?.configs?.siteURL}appclose&redirectionURL=invoice&orderId=${orderId}`;
        // } else if (navigateFrom) {
        //   router.replace(navigateFrom);
        // } else {
        //   // router.replace("/");
        //   console.log("downloaded invoice---");
        // }
      } else {
        if (
          InvoiceData?.data?.error &&
          InvoiceData?.data?.error?.code === 401
        ) {
          dispatch({
            type: actions.NotificationBar,
            payload: { message: "Session expired!" },
          });
          unAuthorisedHandler();
        } else {
          // setEmailError(apiResponse?.data?.error);
        }
      }
    }
  }, [InvoiceData]);

  return (
    <>
      <div className={styles.invoice_section}>
        <button
          onClick={() => {
            getInvoice();
          }}
        >
          Download
        </button>
      </div>
    </>
  );
}
