import Link from "next/link";
import { useRouter } from "next/router";
import styles from "@/components/activate-voucher/activate-voucher.module.scss";
import { appConfig } from "@/config/app.config";
import { useStore, actions } from "@/store/store";
import { ActivateVoucher } from "@/.i18n/locale";
import { getItem } from "@/services/local-storage.service";
import usePostApiMutate from "@/hooks/usePostApidata";
import { useEffect, useState } from "react";
import VoucherStatus from "./voucher-status.component";
import { ImageConfig } from "@/config/ImageConfig";

const VoucherActivate = () => {
  const {
    state: { SystemConfig, navigateFrom, localLang },
    dispatch,
  } = useStore();
  const [voucherValue, setVoucherValue] = useState("");
  const [errMsg, setErrMsg] = useState("");
  const isLoggedIn = getItem("isloggedin");
  const [showSuccessPage, setshowSuccessPage] = useState(false);
  const { mutate: mutateActivateVoucherData, data: activateVoucherResponse } =
    usePostApiMutate();

  let isUtUser = getItem("isUtuser");

  // voucher api response
  useEffect(() => {
    if (activateVoucherResponse?.data?.status) {
      setshowSuccessPage(true);
      setTimeout(() => {
        if (isUtUser) {
          window.location.href = `${SystemConfig?.configs?.siteURL}appclose?redirectionURL=${activateVoucherResponse?.data?.status}`;
        } else if (
          navigateFrom &&
          navigateFrom !== "/languages/languages-list"
        ) {
          router.replace(navigateFrom);
        } else {
          router.replace("/");
        }
      }, 3000);
    } else {
      setErrMsg(activateVoucherResponse?.data?.error?.message);
    }
  }, [activateVoucherResponse]);

  // voucher input value change
  const inputChangeHandler = (event) => {
    setVoucherValue(event.target.value);
  };

  // on applying voucher -- YOTT-1400
  const applyVoucherHandler = (event) => {
    event.preventDefault();
    if (!!voucherValue && voucherValue.length > 8) {
      let url = process.env.initJson["api"] + "/service/api/v1/voucher/apply";
      let apiData = new FormData();
      apiData.append("voucher_code", voucherValue);
      mutateActivateVoucherData({ url, apiData });
    } else {
      setErrMsg(
        `${ActivateVoucher[localLang].Please_enter_a_valid_voucher_code}`
      );
    }
  };

  const router = useRouter();
  const onBack = () => {
    if (isUtUser) {
      let redirectTo = SystemConfig.configs.siteURL;
      if (navigateFrom && navigateFrom == "/buy/packages-list") {
        redirectTo = redirectTo + "buy/packages-list";
      }
      window.location.href = redirectTo;
    } else {
      // if (!!navigateFrom) {
      //   dispatch({ type: actions.navigateFrom, payload: null });
      //   router.push(navigateFrom);
      // } else {
      //   router.push("/");
      // }
      router.back();
    }
  };

  return (
    // <div className={`${styles.activate_voucher}`}>
    //   <Link href="/" aria-label="app logo" className={`${styles.desktop_only}`}>
    //     <img className={` ${styles.tablet_logo}`} src={appConfig?.appLogo} />
    //   </Link>
    //   {!showSuccessPage ? (
    //     <div className={`${styles.activate_inner}`}>
    //       <h2>
    //         {ActivateVoucher?.[localLang]?.Activate_Voucher ||
    //           "Activate voucher"}
    //       </h2>
    //       {/* <p className={`${styles.msg2}`}>{ActivateVoucher[localLang].Please_sign_in_to_activate_your_voucher}</p> */}
    //       <p className={`${styles.msg1}`}>
    //         {!isLoggedIn
    //           ? ActivateVoucher[localLang]
    //               .Please_sign_in_to_activate_your_voucher
    //           : ActivateVoucher[localLang].Please_enter_the_Voucher_code_below}
    //       </p>
    //       {isLoggedIn ? (
    //         <form>
    //           <div className={`${styles.form_rows}`}>
    //             <label className={`${styles.isActivate}`}>
    //               <span className={`${styles.title}`}>
    //                 {ActivateVoucher[localLang].Enter_the_code}
    //               </span>
    //               <input
    //                 type="text"
    //                 value={voucherValue}
    //                 onChange={inputChangeHandler}
    //                 placeholder={
    //                   ActivateVoucher?.[localLang]?.Enter_Voucher_Code
    //                 }
    //                 className={`${styles.form_control}`}
    //               />
    //             </label>
    //             {!!errMsg && (
    //               <div className={`${styles.text_danger1}`}>{errMsg}</div>
    //             )}
    //           </div>
    //           <button
    //             className={`${styles.btn} primary`}
    //             onClick={applyVoucherHandler}
    //           >
    //             {ActivateVoucher[localLang].Apply}
    //           </button>
    //         </form>
    //       ) : (
    //         <>
    //           <Link className={`${styles.signin_btn} primary`} href="/signin">
    //             {ActivateVoucher[localLang].Sign_In}
    //           </Link>
    //           <p className={`${styles.msg}`}>
    //             {ActivateVoucher[localLang].By_continuing_you_agree}
    //             <Link className={`${styles.link}`} href="/support/terms">
    //               {ActivateVoucher[localLang].Terms_and_Conditions}
    //             </Link>
    //           </p>
    //         </>
    //       )}
    //     </div>
    //   ) : (
    //     <VoucherStatus
    //       date={new Date()}
    //       voucherData={activateVoucherResponse?.data?.response}
    //     />
    //   )}
    // </div>
    <>
      <div className={`${styles.activate_voucher}`}>
        <span className={` ${styles.mobileBack}`}>
          <img
            alt="back"
            className={` ${styles.back}`}
            src="https://d5sqt4swzv7w9.cloudfront.net/images/back-arrow.svg"
            onClick={onBack}
          />
          Redeem Voucher
        </span>
        <Link
          href="/"
          aria-label="Back Navigation"
          onClick={(e) => {
            e.preventDefault();
            onBack();
          }}
        >
          <img
            className={`${styles.backnav}`}
            src={`${ImageConfig.changePassword.leftArrow}`}
            alt="app-logo"
          />
        </Link>
        <Link
          className={`${styles.help_link}`}
          href="https://help.chaupal.tv/portal/en/kb"
        >
          {ActivateVoucher?.[localLang]?.Help}
        </Link>
        <div className={`${styles.redeem_voucher}`}>
          <div className={`${styles.redeem_voucher_inner}`}>
            <div className={`${styles.background_circle_left}`}></div>
            <div className={`${styles.background_circle_right}`}></div>
            <form className={styles.form}>
              <div className={` ${styles.logo}`}>
                <img
                  className={` ${styles.tablet_logo}`}
                  src={appConfig?.appLogo}
                  alt="app-logo"
                />
              </div>
              <div>
                {/* <p className={`${styles.redeem_voucher_title_text}`}></p> */}
                <div className={`${styles.form_rows}`}>
                  <label className={`${styles.isActivate}`}>
                    <span className={`${styles.redeem_voucher_title_text}`}>
                      {
                        ActivateVoucher?.[localLang]
                          ?.Please_enter_the_Voucher_code_below
                      }
                    </span>
                    <input
                      type="text"
                      value={voucherValue}
                      onChange={inputChangeHandler}
                      placeholder="Voucher code"
                      className={`${styles.form_control_btn}`}
                      maxLength={16}
                    />
                  </label>
                </div>
                <div className={`${styles.text_danger1}`}>
                  {!!errMsg ? errMsg : ""}
                </div>
              </div>
              <div className={`${styles.center_break_line}`}></div>
              <div className={`${styles.btn_block}`}>
                <button
                  className={`${styles.btn} primary`}
                  onClick={applyVoucherHandler}
                >
                  {ActivateVoucher[localLang].Apply}
                </button>
              </div>
            </form>
          </div>
          {showSuccessPage && (
            <div className={`${styles.success_alert_block}`}>
              <div className={`${styles.news_nine_plus_logo_block}`}>
                <img
                  className={` ${styles.news_nine_plus_rounded_logo}`}
                  alt="back"
                  src={ImageConfig.logo}
                />
              </div>
              <div className={`${styles.success_alert_text}`}>
                Your Voucher Code applied Successfully
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default VoucherActivate;
