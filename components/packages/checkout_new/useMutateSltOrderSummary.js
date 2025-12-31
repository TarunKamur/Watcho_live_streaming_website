import usePostApiMutate from "@/hooks/usePostApidata";
import { unAuthorisedHandler } from "@/services/data-manager.service";
import { useStore } from "@/store/store";
import { useMemo, useEffect, useState } from "react";
import { useRouter } from "next/router"; // Usage: Page router
import { setItem } from "@/services/local-storage.service";

const useMutateSltOrderSummary = (activegatewayIndex) => {
  const {
    state: { packageUtil = {} },
  } = useStore();
  const selectedPackage = packageUtil?.selectedPackage || null;
  const selectedPlan = packageUtil?.selectedPlan || null;

  const { mutate: mutateOrderSummary, data: orderSummaryResponse } =
    usePostApiMutate();

  const [summary, setSummary] = useState();
  const router = useRouter();

  const postOrderSummary = (params) => {
    let url = process.env.initJson["api"] + "/payment/api/v1/order/summary";
    try {
      mutateOrderSummary({ url, apiData: params });
    } catch (e) {}
  };

  useEffect(() => {
    if (selectedPackage == null || selectedPackage == undefined) {
      // router.replace("/buy/packages-list");
    }
    let payload = {};
    // let gatewayCode =
    //   selectedPackage?.supportedGateway?.[activegatewayIndex]?.code || "";
    const supportedGateways = [];
    selectedPlan?.gateway?.split(",").forEach((gatewayCode) => {
      selectedPackage?.supportedGateway?.forEach((eachGateway) => {
        if (gatewayCode === eachGateway.code) {
          supportedGateways.push(eachGateway);
        }
      });
    });
    let gatewayCode = supportedGateways[activegatewayIndex]?.code || "";
    setItem("gateway", gatewayCode);
    setItem("pacakge", selectedPlan?.id?.toString());
    payload["gateway"] = gatewayCode;
    payload["packages"] = selectedPlan?.id?.toString();
    postOrderSummary(payload);
  }, [activegatewayIndex]);

  useEffect(() => {
    if (orderSummaryResponse && orderSummaryResponse.data) {
      if (orderSummaryResponse?.data?.status) {
        setSummary(orderSummaryResponse?.data?.response);
      } else if (
        orderSummaryResponse?.data?.error &&
        orderSummaryResponse?.data?.error?.code === 401
      ) {
        unAuthorisedHandler();
      }
    }
  }, [orderSummaryResponse]);

  return { orderSummary: summary };
};

export default useMutateSltOrderSummary;
