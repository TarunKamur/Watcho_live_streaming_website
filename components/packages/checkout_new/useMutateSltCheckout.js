import useGetApiMutate from "@/hooks/useGetApidata";
import usePostApiMutate from "@/hooks/usePostApidata";
import { setItem } from "@/services/local-storage.service";
import { jsonToQueryParams } from "@/services/utility.service";
import { useStore } from "@/store/store";
import { useCallback, useEffect, useMemo, useState } from "react";
import { unAuthorisedHandler } from "@/services/data-manager.service";

const useMutateSltCheckout = (activegatewayIndex) => {
  const {
    state: { packageUtil = {}, SystemFeature, userDetails },
  } = useStore();
  const selectedPackage = packageUtil?.selectedPackage || null;
  const selectedPlan = packageUtil?.selectedPlan || null;

  const { mutate: mutateCheckout, data: checkoutresponse } = usePostApiMutate();

  // const { mutate: mutateGetOtp, data: getotpresponse } = usePostApiMutate();

  // const { mutate: getUserConcern, data: userconcernResponse } =
  //   useGetApiMutate();

  const [checkoutdata, setCheckoutdata] = useState();
  // const [userconern, setUserconern] = useState();
  // const [otpdata, setOtpData] = useState();

  const postCheckout = (args) => {
    let payload = {};
    const supportedGateways = [];
    selectedPlan?.gateway?.split(",").forEach((gatewayCode) => {
      selectedPackage?.supportedGateway?.forEach((eachGateway) => {
        if (gatewayCode === eachGateway.code) {
          supportedGateways.push(eachGateway);
        }
      });
    });
    let gatewayCode = supportedGateways[activegatewayIndex]?.code || "";
    // console.log(gatewayCode);
    // console.log(activegatewayIndex);

    // if (
    //   gatewayCode == "mobitelcarrierbilling" &&
    //   userconern?.consentStatus == "false"
    // ) {
    // } else if (
    //   gatewayCode == "mysltbilling" &&
    //   userconern?.consentStatus == "false"
    // ) {
    //   let url =
    //     "https://omnilogin.slt.lk/PeoTVGo?bridge_id=" + userDetails.phoneNumber;
    //   let height = 650;
    //   let width = 600;
    //   let left = window.innerWidth / 2 - width / 2;
    //   let top = window.innerHeight / 2 - height / 2;
    //   window.open(
    //     url,
    //     "_blank",
    //     `width=${width},height=${height},status,resizable,left=${left},top=${top}screenX=${left},screenY=${top}`
    //   );
    // } else if (
    //   gatewayCode == "mysltbilling" &&
    //   userconern?.consentStatus == "true"
    // ) {
    // }
    //args is the otp from otp-popup
    // else if (
    //   SystemFeature?.otpauthentication?.fields?.is_otp_verify_for_payments ==
    //     "true" &&
    //   SystemFeature?.otpauthentication?.fields?.otp_required_payment_gateways?.includes(
    //     gatewayCode
    //   ) &&
    //   args === undefined
    // ) {
    //   payload["mobile"] = userDetails.phoneNumber;
    //   payload["context"] = "payment";

    // try {
    //   let url = process.env.initJson["api"] + "/service/api/auth/get/otp";
    //   mutateGetOtp({ url, apiData: payload });
    // } catch (e) {}
    // }
    if (SystemFeature?.encryptApisList?.fields?.payment === "true") {
      const encryptObj = {
        data: encryptData(JSON.stringify(params)),
        metadata: encryptData(JSON.stringify({ request: "order/checkout" })),
      };
      const url = `${process.env.initJson.api}/service/api/v1/send`;
      try {
        mutateCheckoutEncrypted({ url, apiData: encryptObj });
      } catch (e) {}
    } else {
      payload["gateway"] = gatewayCode;
      payload["packages"] = selectedPlan?.id?.toString();
      // if (!!args) {
      //   payload["otp"] = args;
      // }
      let url = process.env.initJson["api"] + "/payment/api/v1/order/checkout";
      try {
        mutateCheckout({ url, apiData: payload });
      } catch (e) {}
    }
  };

  // const checkUserConcern = (params) => {
  //   let url =
  //     process.env.initJson["api"] +
  //     "/payment/api/v1/user/get/auth/consent?" +
  //     jsonToQueryParams(params);
  //   console.log(url);
  //   try {
  //     getUserConcern(url);
  //   } catch (e) {}
  // };

  // useEffect(() => {
  //   let gatewayCode =
  //     selectedPackage?.supportedGateway?.[activegatewayIndex]?.code || "";
  //   if (
  //     gatewayCode === "mobitelcarrierbilling" ||
  //     gatewayCode === "mysltbilling"
  //   ) {
  //     checkUserConcern({
  //       gateway: gatewayCode,
  //     });
  //   }
  // }, [activegatewayIndex]);

  useEffect(() => {
    if (checkoutresponse && checkoutresponse.data) {
      setItem("mpaisa-orderId", checkoutresponse?.data?.response?.orderId);
      setItem(
        "mpaisa-rID",
        checkoutresponse?.data?.response?.targetParams?.requestID
      );
      setItem(
        "mpaisa-tID",
        checkoutresponse?.data?.response?.targetParams?.tID
      );
      if (checkoutresponse?.data?.status) {
        setCheckoutdata(checkoutresponse?.data?.response);
      } else if (
        checkoutresponse?.data?.error &&
        checkoutresponse?.data?.error?.code === 401
      ) {
        unAuthorisedHandler();
      } else {
        setCheckoutdata(checkoutresponse?.data);
      }
    }
    return () => {
      setCheckoutdata(undefined);
    };
  }, [checkoutresponse]);

  // useEffect(() => {
  //   if (userconcernResponse && userconcernResponse.data) {
  //     if (userconcernResponse?.data?.status) {
  //       setUserconern(userconcernResponse?.data?.response);
  //     } else if (
  //       userconcernResponse?.data?.error &&
  //       userconcernResponse?.data?.error?.code === 401
  //     ) {
  //       unAuthorisedHandler();
  //     } else {
  //       setUserconern(userconcernResponse?.data);
  //     }
  //   }

  //   return () => {
  //     setUserconern(undefined);
  //   };
  // }, [userconcernResponse]);

  // useEffect(() => {
  //   if (getotpresponse && getotpresponse.data) {
  //     if (getotpresponse?.data?.status) {
  //       setOtpData({
  //         from: "checkout",
  //         verification: "payment",
  //         context: "payment",
  //         data: {
  //           title1: `One Time Password (OTP) has been sent to your mobile  ${getotpresponse?.data?.response?.target.slice(0, 5)}******${getotpresponse?.data?.response?.target.substring(6)}`,
  //           number: getotpresponse?.data?.response?.target,
  //         },
  //         apiResponse: { ...getotpresponse },
  //       });
  //     } else if (
  //       getotpresponse?.data?.error &&
  //       getotpresponse?.data?.error?.code === 401
  //     ) {
  //       unAuthorisedHandler();
  //     } else {
  //       setOtpData(getotpresponse?.data);
  //     }
  //   }
  //   return () => {
  //     setOtpData(undefined);
  //   };
  // }, [getotpresponse]);

  // console.log(userconern);

  return { checkoutdata, postCheckout };
};

export default useMutateSltCheckout;
