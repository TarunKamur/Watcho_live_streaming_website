/* eslint-disable react-hooks/exhaustive-deps */
import Link from "next/link";
import styles from "@/components/subscription-failure/subscriptionFailure.module.scss"
import { appConfig } from "@/config/app.config";
import { useStore } from "@/store/store";
import { useRouter } from "next/router";
import { Forgotpassword, subscriptionFailure } from "@/.i18n/locale";
import { ImageConfig } from "@/config/ImageConfig";
import { clearStorage, getItem } from "@/services/local-storage.service";
import { isTvUser, recoverDeID } from "@/services/utility.service";
import { sendEvent } from "@/services/analytics.service";
import { useEffect } from "react";
const SubscriptionFailure = () => {
  const {
    state: { paymentResponse, localLang, navigateFrom, SystemConfig },dispatch} = useStore();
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

      let error_message = "payment_cancelled"; 
      const errorMsg = paymentResponse?.error?.message;
      if (errorMsg && typeof errorMsg === "object") {
        error_message = errorMsg?.error?.reason || "payment_cancelled";
      }
      sendEvent("Payment_Failed",{
       plan_name:paymentResponse?.response?.planName,
       plan_price:paymentResponse?.response?.orderAmount,
       error_message: error_message,
        ctEventDataParam: {
          plan_selected:paymentResponse?.response?.planName,
          plan_duration:paymentResponse?.response?.duration,
          plan_price:paymentResponse?.response?.orderAmount,
          failed_reason: error_message,
          failed_code: paymentResponse?.error?.code || ""
        }
      })
    }
    if (!paymentResponse?.response && !isUtuser) {
      // subscriptionFailureData();
      //router.push('/');
      return;
    }
  }, []);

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
    <>
     <div className={` ${styles.container}`}>
        <div className={styles.subscription_failureContainer}>
            <Link href="/" 
            onClick={(e) => {
              e.preventDefault();
              handleGoBack()
            }}
            aria-label="Back Navigation">
                <img
                className={`${styles.backnav}`}
                src={`${ImageConfig.changePassword.leftArrow}`}
                alt="app-logo"
                />
            </Link> 
            <Link   className={`${styles.helpText}`}  href="/support/contact-us">
                {Forgotpassword?.[localLang]?.Help}
            </Link> 
            <div className={styles.logo}>
                <Link href="/" aria-label="app logo">
                <img
                    className={` ${styles.tablet_logo}`}
                    src={appConfig?.appLogo}
                    alt="app-logo"
                />
                </Link>
            </div>
            <div className={styles.subscription_failureBody}>
                <div className={styles.logoContainer}>
                    <Link href="/" aria-label="app logo">
                        <img
                            className={` ${styles.tablet_logo}`}
                            src={appConfig?.appLogo}
                            alt="app-logo"
                        />
                    </Link>
                </div>
                <img src={ImageConfig.subscriptionFailure.failure_icon} className={`${styles.failure_img}`} alt="failure-img" />
                <h4>{subscriptionFailure[localLang].Payment_Failed}</h4>
                <p>{paymentResponse?.error?.message ? paymentResponse?.error?.message : subscriptionFailure[localLang].Could_Not_process_your_payment} <br /> <br /> {subscriptionFailure[localLang].Please_try_again} </p>
                <button onClick={() => handleGoBack()} >
                   {paymentResponse?.response?.targetParams?.buttonText || subscriptionFailure[localLang].Retry}
                </button>
            </div>
            <button onClick={() => handleGoBack()} className={styles.btn}>
                 {paymentResponse?.response?.targetParams?.buttonText || subscriptionFailure[localLang].Retry}
            </button>
        </div>
      </div>
    </>
  );
};

export default SubscriptionFailure;
