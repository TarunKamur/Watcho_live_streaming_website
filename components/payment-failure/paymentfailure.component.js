import { useEffect, useState } from "react";
import styles from "./paymentfailure.module.scss";
import { useStore } from "@/store/store";
import { Paymentconstant } from "@/.i18n/locale";
import { useRouter } from "next/router";
import { clearStorage, getItem } from "@/services/local-storage.service";
import { sendEvent, subscriptionFailureData } from "@/services/analytics.service";
import { isMobile } from "react-device-detect";
import { isTvUser, recoverDeID } from "@/services/utility.service";
function PaymentFailure() {
  const {
    state: { paymentResponse, localLang, navigateFrom, SystemConfig },
  } = useStore();
  const router = useRouter();
  useEffect(() => {
    let isUtuser = getItem("isUtuser");
    let source = "NA";
    if(navigateFrom){
      if(navigateFrom.includes("/movie") || navigateFrom.includes("/tvshow")){
        source = "subscribe_player page";
      } else if(navigateFrom == "/settings"){
        source = "settings_exploreplans"
      }else if(navigateFrom == "/"){
        source = window.innerWidth < 762 ? "Hamburger_menu" : "NA";
      }
    }
    if(source){
      const DeviceId = getItem("clientId");
      const platform = recoverDeID(DeviceId) || "web";
      sendEvent("subscription_page_appeared", {
        page_name: 'transaction_failed',
        source: source ? source : platform == 'pwa' ? 'pwa_plans' :  'NA',
      });
      sendEvent("Payment_Failed",{
       plan_selected:paymentResponse?.response?.planName,
       plan_duration:paymentResponse?.response?.duration,
       plan_price:paymentResponse?.response?.orderAmount,
       failed_reason:"",
       failed_code:""
      })
    }
    // console.log("paymentResponse : ", paymentResponse, "isUtuser : ", isUtuser);
    if (!paymentResponse?.response && !isUtuser) {
      subscriptionFailureData();
      //router.push('/');
      return;
    }
  }, []);
  // if(!paymentResponse?.response){
  //   return;
  // }
  const handleGoBack = () => {
    let isUtuser = getItem("isUtuser");
    if (!!isUtuser) {
      const deviceId = getItem("clientId");
      if(isTvUser(deviceId)){
        clearStorage();
      }
      window.location.href = SystemConfig?.configs?.siteURL;
    } else if (navigateFrom) {
      router.replace(navigateFrom);
    } else {
      router.replace("/");
    }
  };
  return (
    <div className={`${styles.payment_success_container}`}>
      <div>
        {!isMobile ? (
          <img
            src={`https://d5sqt4swzv7w9.cloudfront.net/images/payment_failure.svg`}
          />
        ) : (
          <img src="https://d5sqt4swzv7w9.cloudfront.net/images/Payment_Fail_Mobile.svg" />
        )}
      </div>
      <div className={`${styles.payment_success_inner}`}>
        <h1 className={`${styles.message1}`}>
          {Paymentconstant[localLang].Payment_Failed}
        </h1>
        {paymentResponse?.data?.error?.details && (
          <h5 className={`${styles.message2}`}>
            {paymentResponse?.data?.error?.details?.msg1}
          </h5>
        )}
        {paymentResponse?.response?.message && (
          <h5 className={`${styles.message2}`}>
            {paymentResponse?.response?.message}
          </h5>
        )}
        <div className={`${styles.btn_wrap}`}>
          <button
            type="button"
            onClick={handleGoBack}
            className={`${styles.btn}`}
          >
            {paymentResponse?.response?.targetParams.buttonText || "Retry"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default PaymentFailure;
