import styles from "@/components/settings/subscriptions.module.scss";
import { useStore } from "@/store/store";
import { useEffect, useRef, useState } from "react";
import useGetApiMutate from "@/hooks/useGetApidata";
import { appConfig } from "@/config/app.config";
import { getItem } from "@/services/local-storage.service";
import usePostApiMutate from "@/hooks/usePostApidata";
import { Subscriptionconstant } from "@/.i18n/locale";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { sendEvent } from "@/services/analytics.service";
import { getPlansDetails } from "@/services/utility.service";
const SubscrptionModal = dynamic(
  () => import("../popups/subscription-popup/subscriptionModal-modal")
);
export default function SubscitpionList({ showButton, activepackages }) {
  const {
    state: { userDetails, SystemConfig, localLang },
  } = useStore();
  const {
    mutate: mutateGetsubData,
    data: apiResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetApiMutate();
  const { mutate: unSubscribeApi, data: unSunscribeApiResponse } =
    usePostApiMutate();
  const { mutate: reSubscribeApi, data: reSunscribeApiResponse } =
    usePostApiMutate();

  const refetchUser = useRef(false);
  const [subslist, setSubsList] = useState([]);
  const [utPaymentUp, setUtPaymentUp] = useState(true);
  const [popupData, setPopUpData] = useState({});
  const router = useRouter();

  let showCancelSubscription = true;
  if (
    SystemConfig?.configs?.showCancelSubscription &&
    SystemConfig?.configs?.showCancelSubscription == "false"
  ) {
    showCancelSubscription = false;
  }

  useEffect(() => {
    if (!!userDetails && refetchUser.current == false) {
      refetchUser.current = true;
      getUserSubscriptions();
    }
  }, [userDetails]);

  useEffect(() => {
    if (!!apiResponse) {
      setSubsList(apiResponse.data.response);
      showButton(apiResponse.data.response);
    }
  }, [apiResponse]);

  useEffect(() => {
    if (!!reSunscribeApiResponse) {
      if (reSunscribeApiResponse.data.response) {
        let pop = {
          isActive: true,
          title1: reSunscribeApiResponse.data.response?.msg1,
          warning: "Are you sure you want to unsubscribe?",
          Des: reSunscribeApiResponse.data.response?.msg2,
          yesButton2: "OK",
          yesButtonType: "primary",
          yesButtonTarget2: closePopup,
          close: true,
          closeTarget: closePopup,
          successImg: true,
        };
        setPopUpData(pop);
      } else {
        let pop = {
          isActive: true,
          title1: reSunscribeApiResponse?.data?.error?.message,
          Des: reSunscribeApiResponse?.data?.error?.details?.msg1,
          yesButton2: "OK",
          yesButtonType: "primary",
          yesButtonTarget2: handleClose,
          close: true,
          closeTarget: handleClose,
          failureImg: true,
        };
        setPopUpData(pop);
      }
    }
  }, [reSunscribeApiResponse]);

  useEffect(() => {
    if (!!unSunscribeApiResponse) {
      if (unSunscribeApiResponse.data.response) {
        sendEvent("unsubscribe_completed", getPlansDetails());
        let pop = {
          isActive: true,
          title1: "Your subscription has been cancelled successfully",
          yesButton2: "OK",
          yesButtonType: "primary",
          yesButtonTarget2: closePopup,
          close: true,
          closeTarget: closePopup,
          successImg: true,
        };
        setPopUpData(pop);
      } else {
        let pop = {
          isActive: true,
          title1: unSunscribeApiResponse?.data?.error?.message,
          Des: unSunscribeApiResponse?.data?.error?.details?.msg1,
          yesButton2: "OK",
          yesButtonTarget2: handleClose,
          close: true,
          closeTarget: handleClose,
          failureImg: true,
        };
        setPopUpData(pop);
      }
    }
  }, [unSunscribeApiResponse]);

  const closePopup = () => {
    getUserSubscriptions();
    setPopUpData({});
  };

  const getUserSubscriptions = () => {
    let url =
      process.env.initJson["api"] + "/service/api/auth/user/activepackages";
    mutateGetsubData(url);
  };

  const subscriptionHandler = (pack) => {
    sendEvent("unsubscribe_initiate", getPlansDetails(true));
    let date = new Date(+pack?.expiryDate);
    let pop;
    if (pack.gateway === "appleinapp") {
      const AppleInAppText =
        SystemConfig?.configs?.appleinappResubscribeMessage;
      pop = {
        isActive: true,
        title1:
          AppleInAppText ||
          "To cancel your subscription, please visit Apple App Store",
        yesButton1: "Ok",
        yesButtonType: "primary",
        yesButtonTarget1: handleClose,
        close: true,
        closeTarget: handleClose,
      };
    } else if (pack.gateway === "googleinapp") {
      const GoogleInAppText =
        SystemConfig?.configs?.googleinappResubscribeMessage;
      pop = {
        isActive: true,
        title1:
          GoogleInAppText ||
          "To cancel your subscription, please visit Google Play Store",
        yesButton1: "Ok",
        yesButtonType: "primary",
        yesButtonTarget1: handleClose,
        close: true,
        closeTarget: handleClose,
      };
    } else {
      pop = {
        isActive: true,
        title1: "Cancel Subscription",
        warning: "Are you sure you want to unsubscribe?",
        Des: `We will stop your recurring payment from ${date.getUTCDate() + "/" + (date.getUTCMonth() + 1) + "/" + date.getUTCFullYear()}( the day your current active package ends)`,
        yesButton1: "Yes",
        yesButtonType: "primary",
        yesButtonTarget1: () => proceedToUnsubscribe(pack),
        noButton1: "Cancel",
        noButtontarget1: handleClose,
        noButtonType: "secondary",
        close: true,
        closeTarget: handleClose,
      };
    }

    setPopUpData(pop);
  };

  const branchData = () => {
    const login = getItem("isloggedin") === true;

    const uDetails = checkUserLogin();
    const packagesInfo = uDetails?.packages || [];
    let planDetails;
    if (login) {
      // const userDetails = JSON.parse(getItemEnc("uDetails") || "{}");
      if (packagesInfo.length > 0) {
        planDetails = {
          planDuration: subslist[0]?.packageType,
          actualPrice: subslist[0]?.saleAmount,
          planName: subslist[0]?.name,
          planId: subslist[0]?.id,
          discountPrice: subslist[0]?.saleAmount,
          subStartDate: subslist[0]?.purchaseDate,
          planCountry: getItem("LocationData")?.ipInfo?.country || "NA",
          currency: subslist[0]?.currencySymbol || "INR",
        };
      }
    }
    return planDetails;
  };

  const proceedToUnsubscribe = (packageData) => {
    let apiData = new FormData();
    apiData.append("package_id", packageData.id);
    apiData.append("gateway", packageData.gateway);
    let url =
      process.env.initJson["api"] + "/payment/api/v1/cancel/subscription";
    try {
      unSubscribeApi({ url, apiData });
    } catch (e) {}
    // sendEvent("unsubscribe_yes", getPlansDetails());
    sendEvent("subscription_cancel", {
      PlanId: subslist[0]?.id,
      PlanStartdate: subslist[0]?.purchaseDate,
      PlanEndDate: subslist[0]?.expiryDate,
      isAutorenew: subslist[0]?.isRecurring,
      sourceURL: getItem("Page View")?.previousPage || "settings",
    });
    // sendBranchEvent("subscription_canel", branchData());
  };

  const handleClose = () => {
    setPopUpData({});
    sendEvent("unsubscribe_no", getPlansDetails(true));
  };

  const reSubscribeHandler = (packageData) => {
    let pop = {
      isActive: true,
      title1: "Resubscribe",
      subTitle: "Please click on 'Confirm' to Resubscribe",
      yesButton1: "Confirm",
      yesButtonType: "primary",
      yesButtonTarget1: () => proceedToResubscribe(packageData),
      noButton1: "Cancel",
      noButtontarget1: handleClose,
      noButtonType: "secondary",
      close: true,
      closeTarget: handleClose,
    };
    setPopUpData(pop);
  };

  const proceedToResubscribe = (packageData) => {
    let apiData = { order_id: packageData.orderId };
    let url =
      process.env.initJson["api"] + "/payment/api/v1/package/resubscribe";
    try {
      reSubscribeApi({ url, apiData });
    } catch (e) {}
  };

  //need to implement this, for now setting utPaymentUp to true
  function web_setting_config_change() {
    let isUtuser = getItem("isUtuser");
    let web_setting_config = SystemConfig?.web_setting_config;
    if (!!isUtuser) {
      // let deviceType = this.ottGlobalService.recoverDeID(this.userService.getDeviceId()) ;
      let app_version = getItem("app-version");
      //ios
      // if(deviceType == 'iphone' || this.deviceType == 'ipad'){
      //   if( !!web_setting_config && !!web_setting_config.ios_pay_app && web_setting_config.ios_pay_app.length){
      //     if(web_setting_config["ios_pay_app"].includes(app_version)){
      //       setUtPaymentUp(false);
      //       return;
      //     }
      //   }
      // }
      //andriod
      // else if(deviceType == 'andriod')  {
      //   if(!.web_setting_config && !!web_setting_config.android_pay_app && web_setting_config.android_pay_app.length){
      //     if(web_setting_config["android_pay_app"].includes(app_version)){
      //       setUtPaymentUp(false);
      //       return;
      //     }
      //   }
      // }
      setUtPaymentUp(true);
    } else {
      setUtPaymentUp(true);
    }
  }

  const transactionRedirection = () => {
    let isUtuser = getItem("isUtuser");
    sendEvent("transaction_history", getPlansDetails());
    if (!!isUtuser && appConfig.settings.transaction === 2) {
      window.open(
        SystemConfig.configs.siteURL + "openlink?redirect=/transaction",
        "_self"
      );
    } else {
      router.push("/transaction");
    }
    sendEvent("transaction_history", getPlansDetails());
  };

  const convertEpochToDate = (epochTime) => {
    const epochTimeInt = parseInt(epochTime, 10);
    if (isNaN(epochTimeInt)) return "";
    const date = new Date(epochTimeInt);
    const options = { year: "numeric", month: "long", day: "numeric" };
    return date.toLocaleDateString("en-US", options).replace(",", "");
  };
  return (
    <>
      <div className={`${styles.subscriptions_list}`}>
        {!!userDetails && subslist?.length == 0 ? (
          <div className={`${styles.details_hd}`}>
            {
              Subscriptionconstant[localLang]
                .You_Do_not_have_an_active_subscription
            }
          </div>
        ) : (
          <div className={`${styles.packageInfo}`}>
            {subslist?.map((pack, i) => {
              return (
                <div className={`${styles.pack_block}`} key={i}>
                  {/* <span className={`${styles.no_of_pack}`}>{i + 1}</span> */}
                  <div className={`${styles.clearfix}`}>
                    <span className={`${styles.pl_name}`}>
                      {pack.name}{" "}
                      {pack.packageType === "Annual" && (
                        <span> {Subscriptionconstant[localLang].Annual}</span>
                      )}
                      {!!pack.isCurrentlyActivePlan && i == 0 && (
                        // <span className={`${styles.plan_status}`}>
                        //   ({Subscriptionconstant[localLang].Current_Plan})
                        // </span>
                        <span className={`${styles.active}`}>
                          {Subscriptionconstant[localLang].Active}
                        </span>
                      )}
                      {!pack.isCurrentlyActivePlan && (
                        <span className={`${styles.plan_status}`}>
                          {pack.effectiveFrom}
                        </span>
                      )}
                    </span>
                    {!!appConfig?.settings?.unSubscribe &&
                      !pack.isUnSubscribed &&
                      pack?.gateway != "voucher" &&
                      utPaymentUp &&
                      showCancelSubscription && (
                        <button
                          onClick={() => subscriptionHandler(pack)}
                          className={`${styles.link} ${styles.mobile_link}`}
                        >
                          {Subscriptionconstant[localLang].Cancel_Subscription}
                        </button>
                      )}
                    {!!appConfig?.settings?.resubscribe &&
                      !!pack.showResubscribe &&
                      pack?.gateway != "voucher" &&
                      utPaymentUp && (
                        <button
                          onClick={() => reSubscribeHandler(pack)}
                          className={`${styles.web_link} ${styles.mobile_link}`}
                        >
                          {Subscriptionconstant[localLang].Resubscribe}
                        </button>
                      )}
                    {!!pack?.nextBillingInfo?.chargeAmt && (
                      <span className={`${styles.info}`}>
                        {/* {!!pack.currencySymbol ? pack.currencySymbol : "₹"}
                        {pack?.nextBillingInfo?.chargeAmt} / {pack.packageType} */}
                        <span className={styles.planDates_text}>
                          Start date :
                        </span>{" "}
                        {convertEpochToDate(pack.effectiveFrom)}
                        {pack?.isFreeTrail && (
                          <b>
                            (
                            {
                              Subscriptionconstant[localLang]
                                .After_the_free_trial
                            }
                            )
                          </b>
                        )}
                      </span>
                    )}
                    {!!!pack?.nextBillingInfo?.chargeAmt && (
                      <span className={`${styles.info}`}>
                        {!!pack.currencySymbol ? pack.currencySymbol : "₹"}
                        {pack.packageAmount === 0
                          ? pack.saleAmount
                          : pack.packageAmount}{" "}
                        / {pack.packageType}{" "}
                        {pack?.isFreeTrail && (
                          <b>
                            (
                            {
                              Subscriptionconstant[localLang]
                                .After_the_free_trial
                            }
                            )
                          </b>
                        )}
                      </span>
                    )}
                  </div>
                  <div>
                    {!!pack.isRecurring ? (
                      <>
                        {!pack.isUnSubscribed ? (
                          <span className={`${styles.info}`}>
                            <span className={styles.planDates_text}>
                              Valid till :
                            </span>{" "}
                            {`${convertEpochToDate(pack.expiryDate)}`}
                          </span>
                        ) : (
                          <span className={`${styles.info}`}>
                            {pack.message}
                          </span>
                        )}
                      </>
                    ) : (
                      <label className={`${styles.info}`}>{pack.message}</label>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <div className={`${styles.trans_history}`}>
          <div onClick={() => transactionRedirection()}>
            <div className={`${styles.trans_text}`}>
              {Subscriptionconstant[localLang].Transaction_History}
            </div>
          </div>
        </div>
      </div>
      {popupData.isActive && (
        <SubscrptionModal popupData={popupData}></SubscrptionModal>
      )}
    </>
  );
}
