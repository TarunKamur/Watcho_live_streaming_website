import styles from "./transactions-list.module.scss";
import { useEffect, useState } from "react";
import useGetApiMutate from "@/hooks/useGetApidata";
import { useRouter } from "next/router";
import { useStore, actions } from "@/store/store";
import { TransactionsListconstant } from "@/.i18n/locale";
import { appConfig } from "@/config/app.config";
import { ImageConfig } from "@/config/ImageConfig";
import usePostApiMutate from "@/hooks/usePostApidata";
import { getItem, setItem } from "@/services/local-storage.service";
import { unAuthorisedHandler } from "@/services/data-manager.service";
const TransactionsList = () => {
  const {
    state: { userDetails, localLang, navigateFrom, SystemConfig },
    dispatch,
  } = useStore();

  const {
    mutate: mutateTransaction,
    data: apiResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetApiMutate();
  const { mutate: mutateInvoiceApi, data: InvoiceData } = usePostApiMutate();
  const [transactionData, setTransactionData] = useState([]);
  const [orderId, setOrderId] = useState("");
  const router = useRouter();

  let isUtUser = getItem("isUtuser");

  const tableHeaderList = [
    {
      label: TransactionsListconstant[localLang].orderId,
      className: "orderIdcls",
    },
    {
      label: TransactionsListconstant[localLang].packageName,
      className: "statuscls",
    },
    {
      label: TransactionsListconstant[localLang].paymentMethod,
      className: "statuscls",
    },
    {
      label: TransactionsListconstant[localLang].amount,
      className: "amountcls",
    },
    {
      label: TransactionsListconstant[localLang].paymentDate,
      className: "orderIdcls",
    },
    {
      label: TransactionsListconstant[localLang].effectiveFrom,
      className: "orderIdcls",
    },
    {
      label: TransactionsListconstant[localLang].expiryTime,
      className: "orderIdcls",
    },
    {
      label: TransactionsListconstant[localLang].status,
      className: "statuscls",
    },
  ];

  useEffect(() => {
    if (!!apiResponse?.data) {
      if (!!apiResponse?.data?.status) {
        setTransactionData(apiResponse?.data?.response);
      } else {
        if (
          apiResponse?.data?.error &&
          apiResponse?.data?.error?.code === 401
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
    } else {
    }
  }, [apiResponse]);

  useEffect(() => {
    if (!!userDetails) {
      getTransactionData();
    }
  }, [userDetails]);

  const getTransactionData = () => {
    let url =
      process.env.initJson["api"] +
      `/service/api/auth/transaction/history?page=0`;
    mutateTransaction(url);
  };

  const TimestampFormatter = (timestamp) => {
    const timestampInt = parseInt(timestamp, 10);
    if (isNaN(timestampInt)) return "";
    const date = new Date(timestampInt);
    const formattedDate = date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });

    const formattedTime = date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    return `${formattedDate} ${formattedTime}`;
  };

  const handleBackToOorkaTv = () => {
    router.back();
  };

  const getInvoiceHandler = (data) => {
    const orderId = data.orderId;
    setItem("invoice_orderid", data.orderId);
    setOrderId(orderId);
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

        if (isUtUser) {
          window.location.href = `${SystemConfig?.configs?.siteURL}appclose?redirectionURL=invoice&orderId=${orderId}`;
        } else if (navigateFrom && navigateFrom !== "/languages/languages-list") {
          router.replace(navigateFrom);
        } else {
          // router.replace("/");
          // console.log("downloaded invoice---");
        }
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

  // if (isLoading) {
  //   // return (
  //   // )
  // }
  // if (isError || error) {
  //   // return (
  //   // )
  // }

  return !!userDetails ? (
    <>
      <div className={` ${styles.transactionCont}`}>
        {
          <div className={` ${styles.traHeader_cont}`}>
            <div
              className={` ${styles.backNav_cont}`}
              onClick={handleBackToOorkaTv}
            >
              <img alt="go" src={`${ImageConfig.packages.back}`} />
              <span className={`${styles.tabletHideHead}`}>
                {TransactionsListconstant[localLang].back}
              </span>
            </div>
            {transactionData.length > 0 && (
              <h4>{TransactionsListconstant[localLang].Transaction_History}</h4>
            )}
            <div></div>
          </div>
        }

        <div className={` ${styles.transactionList_cont}`}>
          {transactionData.length <= 0 && (
            <h5 className={` ${styles.NoHistry}`}>
              {TransactionsListconstant[localLang].No_transactions_found}
            </h5>
          )}
          {transactionData.length > 0 && (
            <table
              className={` ${styles.transListHeader} ${styles.eventlist} ${styles.tabletHideHead}`}
              border="0"
              cellPadding={0}
              cellSpacing={0}
            >
              <tr className={` ${styles.thead}`}>
                {tableHeaderList.map((value, index) => {
                  return (
                    <th
                      className={`${styles[value.className]} ${styles.commonStl} ${index == 0 && styles.aplyPadLeftplus}`}
                    >
                      {value.label}
                    </th>
                  );
                })}
              </tr>

              {transactionData.map((data, index) => {
                return (
                  <tr
                    className={`${styles.aplyPadLeft} ${styles.transListHeader} ${index % 2 ? styles.eventlist : ""}`}
                    key={index}
                  >
                    <td
                      className={` ${styles.orderIdcls} ${styles.commonListStl}`}
                    >
                      <div className={` ${styles.mobileViewHead}`}>
                        {tableHeaderList[0]?.label} :
                      </div>
                      <div> {data.orderId} </div>
                    </td>
                    <td
                      className={` ${styles.statuscls} ${styles.commonListStl}`}
                    >
                      <div className={` ${styles.mobileViewHead}`}>
                        {tableHeaderList[1]?.label} :
                      </div>
                      <div className={styles.downloadIconContainer}>
                        <span onClick={() => getInvoiceHandler(data)}>
                          {/* <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 512 512"
                            width={15}
                            fill="#F6901E"
                          >
                            <path d="M288 32c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 242.7-73.4-73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l128 128c12.5 12.5 32.8 12.5 45.3 0l128-128c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L288 274.7 288 32zM64 352c-35.3 0-64 28.7-64 64l0 32c0 35.3 28.7 64 64 64l384 0c35.3 0 64-28.7 64-64l0-32c0-35.3-28.7-64-64-64l-101.5 0-45.3 45.3c-25 25-65.5 25-90.5 0L165.5 352 64 352zm368 56a24 24 0 1 1 0 48 24 24 0 1 1 0-48z" />
                          </svg> */}
                          <img
                            src={ImageConfig.settings.download}
                            alt="click here to download"
                          />
                        </span>
                        {data.packageName}{" "}
                      </div>
                    </td>
                    <td
                      className={` ${styles.statuscls} ${styles.commonListStl}`}
                    >
                      <div className={` ${styles.mobileViewHead}`}>
                        {tableHeaderList[2]?.label} :
                      </div>
                      <div> {data.gateway} </div>
                    </td>
                    <td
                      className={` ${styles.amountcls} ${styles.commonListStl}`}
                    >
                      <div className={` ${styles.mobileViewHead}`}>
                        {tableHeaderList[3]?.label} :
                      </div>
                      <div>
                        {data.amount} {data.currency}
                      </div>
                    </td>
                    <td
                      className={` ${styles.orderIdcls} ${styles.commonListStl}`}
                    >
                      <div className={` ${styles.mobileViewHead}`}>
                        {tableHeaderList[4]?.label} :
                      </div>
                      <div> {TimestampFormatter(data.purchaseTime)} </div>
                    </td>
                    <td
                      className={` ${styles.orderIdcls} ${styles.commonListStl}`}
                    >
                      <div className={` ${styles.mobileViewHead}`}>
                        {tableHeaderList[5]?.label} :
                      </div>
                      <div>
                        {data.effectiveFrom
                          ? TimestampFormatter(data.effectiveFrom)
                          : process.env.initJson.tenantCode === "lynktelecom"
                            ? TimestampFormatter(data.purchaseTime)
                            : null}
                      </div>
                    </td>
                    <td
                      className={` ${styles.orderIdcls} ${styles.commonListStl}`}
                    >
                      <div className={` ${styles.mobileViewHead}`}>
                        {tableHeaderList[6]?.label} :
                      </div>
                      <div>{TimestampFormatter(data.expiryTime)} </div>
                    </td>
                    <td
                      className={` ${styles.statuscls} ${styles.commonListStl} ${styles.paymentsucss}`}
                    >
                      <div className={` ${styles.mobileViewHead}`}>
                        {tableHeaderList[7]?.label} :
                      </div>
                      <div> {data.message} </div>
                    </td>
                  </tr>
                );
              })}
            </table>
          )}
        </div>
      </div>
    </>
  ) : (
    <></>
  );
};

export default TransactionsList;
