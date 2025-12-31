import { useEffect, useState } from "react";
import styles from "./Duration.module.scss";
import Link from "next/link";
import { actions, useStore } from "@/store/store";
import { Durationconstant } from "@/.i18n/locale";
import { appConfig } from "@/config/app.config";
import ActivePlans from "@/components/packages/activePlans/active-plans.component";
import { getItem } from "@/services/local-storage.service";
import { Packagesconstant } from "@/.i18n/locale";
import { ImageConfig } from "@/config/ImageConfig";
//import styles from "@/components/subscriptions/subscriptions.module.scss";

function Durations({
  packagesResponse,
  handleActivePackage,
  userActivepackages,
  ismobile,
  showmobileSummary,
  active_plan_index,
  title,
  active_OrderSummary,
}) {
  const [activePlanIndex, setActivePlanIndex] = useState(undefined);
  const {
    state: { Session, userDetails, packageUtil, localLang, SystemConfig },
    dispatch,
  } = useStore();
  //   const [selectedPackage, setselectedPackage] = useState('pro');

  //     const handleAgeGroupChange = (event) => {
  //         setselectedPackage(event.target.value);
  //     };
  const [isUtuser, setutUser] = useState(false);
  const [showRestore, setShowRestore] = useState(false);
  useEffect(() => {
    if (getItem("isUtuser")) {
      setutUser(true);
      let clientID = getItem("clientId");
      if (["6", "7"].includes(clientID)) {
        setShowRestore(true);
      }
    }
    if (active_plan_index !== "") {
      setActivePlanIndex(active_plan_index);
      return;
    }
    if (userDetails) {
      if (
        is_selected_plan_subscribed() === false &&
        packageUtil &&
        packageUtil.active_plan_index !== undefined
      ) {
      }
    } else {
      if (packageUtil && packageUtil.active_plan_index !== undefined) return;
    }
    let isFound = false;

    if (packagesResponse) {
      for (let i = 0; i < packagesResponse.length; i++) {
        let _index = 0;
        let prev_row = i - 1;
        while (prev_row >= 0) {
          _index =
            _index + packagesResponse[prev_row].packageInfo.packages.length;
          prev_row = prev_row - 1;
        }
        for (
          let j = 0;
          j < packagesResponse[i].packageInfo.packages.length;
          j++
        ) {
          if (packagesResponse[i].packageInfo.packages[j].durationCode == "Y") {
            setActivePlanIndex(j + _index);
            break;
          }
        }
      }
    }

    //packagesResponse
  }, [packagesResponse, userActivepackages]);
  const checkPlanActive = (pGateway) => {
    return userActivepackages?.filter((ele) => ele.gateway === pGateway)
      ?.length > 0
      ? true
      : false;
  };

  const checkOldPurchaseToken = () => {
    return active_OrderSummary?.oldPurchaseToken
      ? `&oldPurchaseToken=${active_OrderSummary?.oldPurchaseToken}`
      : "";
  };
  const handleDurationClick = (
    packagesResponse,
    plan_index,
    activ_pkg_indx
  ) => {
    const isUtUser = getItem("isUtuser");
    if (isUtUser) {
      if (userDetails) {
        //  if (packagesResponse.supportedGateway[0].code === "googleinapp") {
        //    window.location.href = `${SystemConfig.configs.siteURL}buy/googleinapp?_gid=${packagesResponse?.packageInfo?.packages?.[activ_pkg_indx]?.parameters?.googleInAppPackageCode}&_upgrade=${checkPlanActive('googleinapp')}${checkOldPurchaseToken()}&pi=${packagesResponse?.packageInfo?.packages[activ_pkg_indx]?.id}`;
        //    return;
        //  } else
        // if (packagesResponse.supportedGateway[0].code === "appleinapp") {
        //   window.location.href = `${SystemConfig.configs.siteURL}buy/appleinapp?_gid=${packagesResponse?.packageInfo?.packages?.[activ_pkg_indx]?.parameters?.appleInAppProductId}&_upgrade=${checkPlanActive("appleinapp")}&pi=${packagesResponse?.packageInfo?.packages[activ_pkg_indx]?.id}`;
        //   return;
        // }
      } else {
        window.location.href = `${SystemConfig.configs.siteURL}signin`;
        return;
      }
    }
    setActivePlanIndex(plan_index);
    handleActivePackage(packagesResponse, activ_pkg_indx, plan_index);
  };

  const getplanStatus = (packageId) => {
    if (userActivepackages.length > 0) {
      let plan = userActivepackages.filter((pkg) => pkg.id === packageId)[0];

      if (
        plan &&
        plan.isCurrentlyActivePlan === true &&
        plan.isUnSubscribed === false
      ) {
        return "Current Plan";
      } else if (
        plan &&
        plan.isCurrentlyActivePlan === true &&
        plan.isUnSubscribed === true
      ) {
        return "Subscribed";
      }
      return "";
    }
    return "";
  };

  const isSelected = (index2, _index) => {
    return index2 + _index === activePlanIndex;
  };

  const is_selected_plan_subscribed = () => {
    if (
      packageUtil &&
      packageUtil.activePackage &&
      packageUtil.active_plan_index !== undefined
    ) {
      if (userActivepackages && userActivepackages.length > 0) {
        for (
          let k = 0;
          k < packageUtil.activePackage.packageInfo.packages.length;
          k++
        ) {
          for (let i = 0; i < userActivepackages.length; i++) {
            if (
              packageUtil.activePackage.packageInfo.packages[k].id ===
              userActivepackages.id
            ) {
              return true;
            }
          }
        }
      }
      return false;
    }
  };

  // const restore = (e) => {
  //   e.stopPropagation();
  //   // window.open(SystemConfig.configs.siteURL + "openlink?redirect=/buy/packages-list?restore=true", "_self");
  //   window.location.href = `${SystemConfig.configs.siteURL}buy/packages-list?restore=true`;
  // };

  const get_duration_by_code = (code = "") => {
    if (code == "") return "";
    let codeLength = code.length;
    let DurationCount = 1;
    let DurationText = code[0];
    if (codeLength > 1) {
      DurationCount = code[0];
      DurationText = code[1];
    }
    switch (DurationText) {
      case "M":
        return DurationCount == 1 ? "month" : DurationCount + "months";
      case "Y":
        return DurationCount == 1 ? "year" : DurationCount + "years";
      case "D":
        return DurationCount == 1 ? "day" : DurationCount + "days";
      default:
        return "";
    }
  };
  return (
    <>
      <div
        className={`${styles.durations_container} ${
          ismobile ? styles.mobile : ""
        }`}
      >
        {ismobile &&
          userDetails &&
          appConfig.packageSettings.activePlans !== "false" && (
            <div className={`${styles.active_plans_container}`}>
              <ActivePlans
                userActivepackages={userActivepackages}
                ismobile={ismobile}
                title={title}
              ></ActivePlans>
            </div>
          )}
        {ismobile && appConfig.packageSettings.activePlans !== "true" && (
          <h1 className={`${styles.plans_heading}`}>
            {title
              ? title
              : Packagesconstant[localLang].Choose_the_plan_thats_right_for_you}
          </h1>
        )}
        {(appConfig.packageSettings.activePlans !== "true" || !userDetails) &&
          packagesResponse.map((packageResponseData, index1) => {
            let _index = 0;
            let prev_row = index1 - 1;
            while (prev_row >= 0) {
              _index =
                _index + packagesResponse[prev_row].packageInfo.packages.length;
              prev_row = prev_row - 1;
            }

            return packageResponseData.packageInfo.packages.map(
              (pkg, index2) => {
                return (
                  <div
                    key={index2 + _index}
                    className={`${styles.pkg_content} ${
                      isSelected(index2, _index) ||
                      activePlanIndex == index2 + _index
                        ? styles.selected
                        : ""
                    } ${
                      pkg.isSelectable === false || pkg.isSubscribed === true
                        ? " " + styles.disable
                        : ""
                    }`}
                    onClick={() => {
                      if (
                        !(
                          pkg.isSelectable === false ||
                          pkg.isSubscribed === true
                        )
                      ) {
                        setActivePlanIndex(index2 + _index);
                      }
                    }}
                  >
                    <div
                      key={index2 + _index}
                      className={
                        `${styles.duration}` +
                        `${pkg.attributes?.offerDescription?.value !== "" && pkg.attributes?.offerDescription?.value !== undefined ? " " + styles.offerDescriptionClass : ""}`
                      }

                      // onClick={() =>
                      //   handleDurationClick(packageResponseData, index2 + _index, index2)
                      // }
                    >
                      {getplanStatus(pkg.id) && (
                        <span className={`${styles.plan_status}`}>
                          {getplanStatus(pkg.id)}
                        </span>
                      )}

                      <div className={`${styles.duration_right}`}>
                        <div
                          className={`${styles.duration_left} ${
                            pkg.attributes?.tag?.value != "" &&
                            pkg.attributes?.tag?.value != undefined
                              ? styles.recommendedClass
                              : ""
                          } 
                          ${getplanStatus(pkg.id) ? styles.testPackNew : ""}
                          `}
                        >
                          {pkg.attributes?.tag?.value === "Recommended" ? (
                            <div className={`${styles.recommended}`}>
                              <span>Recommended</span>
                            </div>
                          ) : pkg.attributes?.tag?.value != "" &&
                            pkg.attributes?.tag?.value != undefined ? (
                            <div className={`${styles.newplans}`}>
                              <span>{pkg.attributes?.tag?.value}</span>
                            </div>
                          ) : null}

                          <div className={`${styles.pack_info} `}>
                            {pkg.features?.["ads-free"] === "true" && (
                              <div className={`${styles.ad_free}`}>
                                <img src={ImageConfig.payments.adfree} />
                                <span>Ad-free</span>
                              </div>
                            )}

                            {/* <div className={`${styles.radio_btn}`}>
                              <div
                                className={`${styles.radio_btn_inner}`}
                              ></div>
                            </div> */}
                          </div>
                        </div>

                        <div className={`${styles.duration_right_inner}`}>
                          <div className={`${styles.pack_meta}`}>
                            <p className={`${styles.pack_type}`}>{pkg.name}</p>
                            {/* <span className={`${styles.terms}`}>
                        <Link href="/support/terms">
                          {Durationconstant[localLang].Terms_and_Conditions}
                        </Link>
                        {Durationconstant[localLang].Apply}
                      </span> */}
                            {pkg?.features &&
                              Object.keys(pkg.features).length > 0 && (
                                <div
                                  className={`${styles.packdetails_section}`}
                                >
                                  <ul>
                                    {Object.keys(pkg.features).map(
                                      (key, index) => {
                                        return (
                                          pkg.features[key] && (
                                            <li
                                              key={index}
                                              className={`${styles.feature}`}
                                            >
                                              {pkg.features[key]}{" "}
                                              <span className={styles.pipe}>
                                                |{" "}
                                              </span>
                                            </li>
                                          )
                                        );
                                      }
                                    )}
                                    {/* {pkg.features["video"] && (
                                      <li>
                                        <h5 className={`${styles.feature}`}>
                                          {pkg.features["video"]}
                                        </h5>
                                      </li>
                                    )} */}
                                    {/* {pkg.features["audio"] && (
                                      <li>
                                        <h5 className={`${styles.feature}`}>
                                          {pkg.features["audio"]}
                                        </h5>
                                      </li>
                                    )} */}
                                    {/* {pkg.features["languages"] && (
                                      <li>
                                        <h5 className={`${styles.feature}`}>
                                          {pkg.features["languages"]}
                                        </h5>
                                      </li>
                                    )} */}
                                    {/* {pkg.features['plan-duration'] && 
                                        <li>
                                        <h5 className={`${styles.feature}`}>{pkg.features['plan-duration']}</h5>
                                        </li>
                                        } */}
                                    {/* {pkg.features["validity"] && (
                                      <li>
                                        <h5 className={`${styles.feature}`}>
                                          {pkg.features["validity"]}
                                        </h5>
                                      </li>
                                    )} */}
                                  </ul>
                                </div>
                              )}
                            {/* <div className={`${styles.tax_info}`}>
                        {Durationconstant[localLang].Inclusive_of_all_Taxes}
                      </div> */}
                          </div>
                        </div>
                        <div className={styles.duration_right_down}>
                          <div className={styles.price_restore}>
                            <div className={`${styles.price_info}`}>
                              <div className={`${styles.price}`}>
                                {pkg.currency}
                                {` ${pkg.salePrice}`}
                                <span>
                                  /{get_duration_by_code(pkg.durationCode)}
                                </span>
                              </div>
                              {pkg.listPrice != "" &&
                                pkg.listPrice !== pkg.salePrice && (
                                  <div className={`${styles.offer}`}>
                                    {pkg.currency}
                                    {` ${pkg.listPrice}`}
                                  </div>
                                )}
                            </div>
                          </div>
                          <div
                            className={
                              `${styles.subscribe_button}` +
                              `${isSelected(index2, _index) ? " " + styles.selected : ""}` +
                              `${
                                pkg.isSelectable === false ||
                                pkg.isSubscribed == true
                                  ? " " + styles.disable
                                  : ""
                              }`
                            }
                            onClick={() => {
                              pkg.isSelectable === true &&
                              pkg.isSubscribed === false
                                ? handleDurationClick(
                                    packageResponseData,
                                    index2 + _index,
                                    index2
                                  )
                                : "";
                              if (
                                activePlanIndex != undefined &&
                                !showRestore &&
                                isUtuser
                                //  &&
                                // pkg.isSelectable === true &&
                                // pkg.isSubscribed === false
                              ) {
                                // window.scrollTo(0, 0);
                                // showmobileSummary();
                              }
                            }}
                          >
                            <button type="submit">Subscribe</button>
                          </div>
                        </div>
                      </div>
                    </div>
                    {pkg.attributes?.offerDescription?.value !== undefined &&
                      pkg?.attributes?.offerDescription?.value !== "" && (
                        <div className={styles.offerDescription}>
                          <img src={ImageConfig.payments.gift} />
                          {pkg.attributes?.offerDescription?.value}
                        </div>
                      )}
                  </div>
                );
              }
            );
          })}
        {/* {packagesResponse[0]?.supportedGateway?.find(g => g?.code!=="appleinapp") &&                          */}
        {/* {isUtuser && showRestore && (
          <div className={`${styles.already_subscribed}`}>
            {" "}
            Already Subscribed? <span onClick={restore}>Restore Purchase</span>
          </div>
        )} */}
      </div>
      {/* <span className={`${styles.terms}`}>
        <a target="_blank" href="#">
          Terms and Conditions
        </a>
        apply
      </span> */}

      {/* {
        (appConfig.packageSettings.activePlans !== 'true' || !userDetails) &&
        <div className={styles.continue_btn}>      <button
          className={
            `${styles.mobile_continue} primary` +
            `${activePlanIndex == undefined ? " " + styles.disabled : ""}`
          }
          onClick={() => {
            if (activePlanIndex != undefined) {
              window.scrollTo(0, 0)
              showmobileSummary();
            }
          }}
        >
          {Durationconstant[localLang].Continue}
        </button>
        </div>

      } */}
    </>
  );
}

export default Durations;
