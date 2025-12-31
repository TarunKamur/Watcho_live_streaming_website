/* eslint-disable react-hooks/exhaustive-deps */
import Link from "next/link";
import styles from "@/components/subscription-success/subscriptionSuccess.module.scss";
import { appConfig } from "@/config/app.config";
import { useEffect, useState } from "react";
import { useStore } from "@/store/store";
import { useRouter } from "next/router";
import {
  formatTimestamp,
  generalDateFormat,
  isTvUser,
  recoverDeID,
} from "@/services/utility.service";
import { Forgotpassword } from "@/.i18n/locale";
import dynamic from "next/dynamic";

import { ImageConfig } from "@/config/ImageConfig";
import {
  sendEvent,
  sendProfileAnalyticsEvent,
  subscriptionSuccessData,
} from "@/services/analytics.service";
import {
  clearStorage,
  deleteItem,
  getItem,
  getItemEnc,
  setItemEnc,
} from "@/services/local-storage.service";
import { setUserDetails } from "@/services/user.service";
import useGetApiMutate from "@/hooks/useGetApidata";

const SubscriptionSuccess = () => {
  const {
    state: {
      paymentResponse: paymentResponseInfo,
      navigateFrom,
      localLang,
      SystemConfig,
      userDetails,
      packageUtil
    },
  } = useStore();
  const router = useRouter();
  // console.log("paymentResponse data success  : ", paymentResponse);

  const [activeSubsList, setActiveSubsList] = useState([]);
  const { mutate: mutateGetUData, data: apiUResponse } = useGetApiMutate();
  const { mutate: mutateGetsubData, data: apiResponse } = useGetApiMutate();
  const [subscriptionDetails, setSubscriptionDetails] = useState({});
  const [paymentResponse, setPaymentResponse] = useState(paymentResponseInfo);
  const refreshUserDetails = async () => {
    try {
      const url = `${process.env.initJson.api}/service/api/auth/user/info`;
      const response = await mutateGetUData(url);
      if (response?.data?.response) {
        const userDetails = response?.data?.response;
        setItemEnc("uDetails", userDetails);
        setUserDetails(response.data.response);
        sendProfileAnalyticsEvent(response.data.response, "clevertap");
        dispatch({
          type: actions.userDetails,
          payload: response?.data?.response,
        });
      }
    } catch (error) {
      console.error("Error refreshing user details:", error);
    }
  };

  useEffect(() => {
    let isUtuser = getItem("isUtuser");
    let source = "NA";
    if (navigateFrom) {
      if (navigateFrom.includes("/movie") || navigateFrom.includes("/tvshow")) {
        source = "subscribe_player page";
      } else if (navigateFrom == "/settings") {
        source = "settings_exploreplans";
      } else if (navigateFrom == "/") {
        source = window.innerWidth < 762 ? "Hamburger_menu" : "NA";
      }
    }
    if (source && !getItemEnc("lastPaymentResponse") && paymentResponse?.response?.orderId) {
      const DeviceId = getItem("clientId");
      const platform = recoverDeID(DeviceId) || "web";
      sendEvent("subscription_page_appeared", {
        page_name: "success",
        source: source ? source : platform == "pwa" ? "pwa_plans" : "NA",
      });
    }
  
    if(!paymentResponse && getItemEnc("lastPaymentResponse")){
      setPaymentResponse( getItemEnc("lastPaymentResponse"));
    }
    // if (userDetails?.packages.length > 0) {
    //   let oldPackName = userDetails?.packages?.[0]?.name;
    //   if(getItem('oldPackName') && getItem('oldPackName') != oldPackName){
    //     oldPackName = getItem('oldPackName');
    //   }
    //   refreshUserDetails();
    //   sendEvent("subscription_pack_changed", {
    //     old_pack_name: oldPackName,
    //     new_pack_name: paymentResponse?.response?.planName,
    //     action: "ACT",
    //   });
    //   deleteItem("oldPackName");
    // }
    if (!paymentResponse && !isUtuser) {
      // router.push("/");
    } else {
      subscriptionSuccessData();
    }
  }, []);

  useEffect(() => {
    if (!!apiResponse) {
      setActiveSubsList(apiResponse.data.response);
    }
  }, [apiResponse]);

  useEffect(() => {
    if (activeSubsList?.length > 0) {
      const activeSubs = activeSubsList?.filter(
        (item) => item.orderId === paymentResponse?.response?.orderId
      );
      setSubscriptionDetails(activeSubs?.[0] || {});
      let packInfo = {};
      if(packageUtil && packageUtil?.activePackage){
        packInfo = packageUtil?.activePackage?.packageInfo?.packages?.[packageUtil.activ_pkg_indx] || {}
      }
      const packagesInfo = getItem("packagesInfo") || {};
      const plan_duration = packInfo?.durationCode || packagesInfo?.durationCode || "";
      const currency = packInfo?.currency || packagesInfo?.currency || "";
      if(paymentResponse?.response?.orderId && !getItemEnc("lastPaymentResponse")){
        sendEvent("Charged",{
          ctEventDataParam: {
            payment_mode:paymentResponse?.response?.gateway,
            plan_selected:paymentResponse?.response?.planName,
            plan_duration:plan_duration,
            // subscription_start_date: new Date(Number(activeSubs?.[0]?.effectiveFrom)).toISOString(),
            subscription_start_date: new Date(Number(activeSubs?.[0]?.effectiveFrom)).toISOString(),
            // subscription_end_date: new Date(Number(activeSubs?.[0]?.expiryDate)).toISOString(),
            subscription_end_date: new Date(Number(activeSubs?.[0]?.expiryDate)).toISOString(),
            order_id:paymentResponse?.response?.orderId,
            plan_price:paymentResponse?.response?.orderAmount,
            promo_code: getItem('copunvalue') || "",
            final_amount :paymentResponse?.response?.orderAmount,
          }
        })
      }

      
      if(paymentResponse?.response?.orderId && !getItemEnc("lastPaymentResponse")){
        sendEvent("Purchase",{
          value : paymentResponse?.response?.orderAmount ? parseFloat(paymentResponse?.response?.orderAmount) : 0,
          currency : currency,
          transaction_id : paymentResponse?.response?.orderId,
          // coupon : getItem('copunvalue') || "",
          payment_type : activeSubs?.[0]?.paymentProfileDetails?.cardType || "",
          plan_id: activeSubs?.[0].id ? String(activeSubs?.[0]?.id) : "",
          plan_name : paymentResponse?.response?.planName || "",
          plan_duration: plan_duration,
          subscription_model : activeSubs?.[0]?.isTvod ? "tvod" : "svod",
          fbEventDataParam : {
            fb_content_type : paymentResponse?.response?.planName || "",
            fb_content_id : activeSubs?.[0].id ? String(activeSubs?.[0]?.id) : "",
            fb_currency : currency || "",
          }
        })
        setItemEnc("lastPaymentResponse", paymentResponse);
      }

      const nonTvodPlans = activeSubsList?.filter(
        (item) => item?.isTvod == false
      );
      
      let oldPackName = "";
      if(getItem('oldPackName') && getItem('oldPackName') != oldPackName){
        oldPackName = getItem('oldPackName');
      }
      if(nonTvodPlans && nonTvodPlans?.length > 0 && oldPackName){
        sendEvent("subscription_pack_changed", {
          old_pack_name: oldPackName,
          new_pack_name: paymentResponse?.response?.planName,
          action: "ACT",
        });
        deleteItem("oldPackName");
      }
     
      deleteItem("packagesInfo");
    }
  }, [activeSubsList]);

  useEffect(() => {
    const url = `${process.env.initJson.api}/service/api/auth/user/info`;
    mutateGetUData(url);
    getUserSubscriptions();
  }, []);

  const getUserSubscriptions = () => {
    let url =
      process.env.initJson["api"] + "/service/api/auth/user/activepackages";
    mutateGetsubData(url);
  };

  useEffect(() => {
    if (apiUResponse) {
      setUserDetails(apiUResponse.data.response);
      if(!getItemEnc("lastPaymentResponse") && paymentResponse?.response?.orderId){
        sendProfileAnalyticsEvent(apiUResponse?.data?.response, "clevertap");
      }
    }
  }, [apiUResponse]);

  const handlestartWatching = () => {
    deleteItem("lastPaymentResponse");
    let isUtuser = getItem("isUtuser");
    if (!!isUtuser) {
      const deviceId = getItem("clientId");
      if (isTvUser(deviceId)) {
        clearStorage();
      }
      window.location.href = SystemConfig?.configs?.siteURL;
    } else if (navigateFrom && navigateFrom != "/languages/languages-list") {
      router.replace(navigateFrom);
    } else {
      router.replace("/");
    }
  };

  return (
    <>
      <div className={` ${styles.forgot_password_container}`}>
        <div className={styles.passwordResetSuccessContainer}>
          <Link
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handlestartWatching();
            }}
            aria-label="Back Navigation"
          >
            <img
              className={`${styles.otp_backnav}`}
              src={`${ImageConfig.changePassword.leftArrow}`}
              alt="app-logo"
            />
          </Link>
          {/* <Link 
         className={`${styles.helpText}`}
         href="/support/contact-us">
              {Forgotpassword?.[localLang]?.Help}
          </Link>  */}
          <div className={styles.logo}>
            <Link href="/" aria-label="app logo">
              <img
                className={` ${styles.tablet_logo}`}
                src={appConfig?.appLogo}
                alt="app-logo"
              />
            </Link>
          </div>

          <div className={styles.passwordResetSuccessBody}>
            <div className={styles.logoContainer}>
              <Link href="/" aria-label="app logo">
                <img
                  className={` ${styles.tablet_logo}`}
                  src={appConfig?.appLogo}
                  alt="app-logo"
                />
              </Link>
            </div>
            <img
              src={ImageConfig.forgotpassword.success}
              className={`${styles.success_img}`}
              alt="success-tick-mark"
            />
            <h4>Subscription Successful</h4>
            <div className={styles.subscription_details}>
              {userDetails && (
                <div className={styles.subscription_about}>
                  <p>User ID</p>
                  <span>
                    {userDetails.phoneNumber
                      ? userDetails.phoneNumber
                      : userDetails.email}
                  </span>
                </div>
              )}
              {paymentResponse?.response?.planName && (
                <div className={styles.subscription_about}>
                  <p>{subscriptionDetails?.isTvod ? 'TVOD' : 'Subscribed to'}</p>
                  <span>{paymentResponse?.response?.planName}</span>
                </div>
              )}
            </div>
            <div className={styles.subscription_receipt}>
              <p>View receipt</p>
              {subscriptionDetails?.purchaseDate && (
                <div className={styles.subscription_info}>
                  <p>Date & time :</p>
                  <span>
                    {formatTimestamp(subscriptionDetails?.purchaseDate)}
                  </span>
                </div>
              )}
              {subscriptionDetails?.packageAmount && (
                <div className={styles.subscription_info}>
                  <p>Amount Paid :</p>
                  <span>{`${subscriptionDetails?.currencySymbol}${subscriptionDetails?.packageAmount}`}</span>
                </div>
              )}
              {paymentResponse?.response?.orderId && (
                <div className={styles.subscription_info}>
                  <p>Order No :</p>
                  <span>{paymentResponse?.response?.orderId}</span>
                </div>
              )}
              {subscriptionDetails?.effectiveFrom && (
                <div className={styles.subscription_info}>
                  <p>Valid from :</p>
                  <span>
                    {generalDateFormat(subscriptionDetails?.effectiveFrom)}
                  </span>
                </div>
              )}
              {subscriptionDetails?.isRecurring &&
                subscriptionDetails?.nextBillingInfo?.billingDate && (
                  <div className={styles.subscription_info}>
                    <p>Renews on :</p>
                    <span>
                      {generalDateFormat(
                        subscriptionDetails?.nextBillingInfo?.billingDate
                      )}
                    </span>
                  </div>
                )}
              {subscriptionDetails?.isTvod &&
                subscriptionDetails?.customAttributes?.packageType != "4" && (
                  <div className={styles.subscription_info}>
                    <p>Expires on :</p>
                    <span>
                      {generalDateFormat(
                        subscriptionDetails?.expiryDate
                      )}
                    </span>
                  </div>
                )}
              {subscriptionDetails?.paymentProfileDetails?.cardType && (
                <div className={styles.subscription_info}>
                  <p>Payment mode :</p>
                  <span className={styles.payment_type}>
                    {subscriptionDetails?.paymentProfileDetails?.cardType}
                  </span>
                </div>
              )}
            </div>
            <button onClick={() => handlestartWatching()}>
              Enjoy your Subscription Benefits
            </button>
          </div>
          <button onClick={() => handlestartWatching()} className={styles.btn}>
            Enjoy your Subscription Benefits
          </button>
        </div>
      </div>
    </>
  );
};

export default SubscriptionSuccess;
