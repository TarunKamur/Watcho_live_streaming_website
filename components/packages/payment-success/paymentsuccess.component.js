import { actions, useStore } from "@/store/store";
import { Paymentconstant } from "@/.i18n/locale";
import { ImageConfig } from "@/config/ImageConfig";
import { useRouter } from "next/router";
import { useEffect } from "react";
import styles from "./paymentsuccess.module.scss";
import { clearStorage, getItem, setItemEnc } from "@/services/local-storage.service";
import {
  sendEvent,
  sendProfileAnalyticsEvent,
  subscriptionSuccessData,
} from "@/services/analytics.service";
import { isMobile } from "react-device-detect";
import useGetApiMutate from "@/hooks/useGetApidata";
import { setUserDetails } from "@/services/user.service";
import { recoverDeID } from "@/services/utility.service";

function PaymentSuccess() {
 
  const {
    state: { paymentResponse, navigateFrom, localLang, SystemConfig, dispatch,userDetails },
  } = useStore();
  const { mutate: mutateGetUData, data: apiUResponse } = useGetApiMutate();
  const router = useRouter();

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
    console.log("paymentResponse : ", paymentResponse, "isUtuser : ", isUtuser);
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
        page_name: 'success',
        source: source ? source : platform == 'pwa' ? 'pwa_plans' :  'NA',
      });
    }
     if (userDetails?.packages.length > 0) {
        refreshUserDetails()
        sendEvent("subscription_pack_changed", {
          old_pack_name: userDetails?.packages?.[0]?.name,
          new_pack_name: paymentResponse?.response?.planName,
          action: "ACT",
        });
      }
    if (!paymentResponse && !isUtuser) {
      // router.push("/");
    } else {
      subscriptionSuccessData();
    }
    
  }, []);

  useEffect(() => {
    const url = `${process.env.initJson.api}/service/api/auth/user/info`;
    mutateGetUData(url);
  }, []);

  useEffect(() => {
    if (apiUResponse) {
      setUserDetails(apiUResponse.data.response);
      sendProfileAnalyticsEvent(apiUResponse?.data?.response, "clevertap");
      // dispatch({
      //   type: actions.userDetails,
      //   payload: apiUResponse.data.response,
      // });
      // dispatch({ type: actions.PageRefresh, payload: true });
    }
  }, [apiUResponse]);

  const handlestartWatching = () => {
    let isUtuser = getItem("isUtuser");
    if (!!isUtuser) {
      clearStorage();
      window.location.href = SystemConfig?.configs?.siteURL;
    } 
    else if (navigateFrom && navigateFrom != "/languages/languages-list") {
      router.replace(navigateFrom);
    } 
    else {
      router.replace("/");
    }
  };
  return (
    <div className={`${styles.payment_success_container}`}>
      <div>
        {!isMobile ? (
          <img
            src={`${ImageConfig.payments.paymentSuccess}`}
            alt="payment-success"
          />
        ) : (
          <img
            src={`https://d5sqt4swzv7w9.cloudfront.net/images/Payment_Successful_Mobile.svg`}
            alt="payment-success"
          />
        )}
      </div>
      <div className={`${styles.payment_success_inner}`}>
        <h1 className={`${styles.message1}`}>
          {paymentResponse?.response?.targetParams.msg1}
        </h1>
        <h5 className={`${styles.message2}`}>
          {paymentResponse?.response?.targetParams.msg2}
        </h5>
        {/* <h5 className={`${styles.message2}`}>
          Your Next billing date will be {paymentResponse?.response?.expiryDate}
        </h5> */}

        <p className={`${styles.message2}`}>
          Transaction ID :{paymentResponse?.response?.orderId || ""}
        </p>

        <div className={`${styles.btn_wrap}`}>
          <button
            type="button"
            className={`${styles.btn}`}
            onClick={handlestartWatching}
          >
            {Paymentconstant[localLang].Start_Watching}
          </button>
        </div>
      </div>
    </div>
  );
}

export default PaymentSuccess;
