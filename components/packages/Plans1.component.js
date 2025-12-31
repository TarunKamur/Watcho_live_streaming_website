import React, { useState, useEffect } from "react";
import { ImageConfig } from "@/config/ImageConfig";
import Button from "@mui/material/Button";
import ButtonGroup from "@mui/material/ButtonGroup";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import styles from "@/components/packages/Plans1.module.scss";
import useGetApiMutate from "@/hooks/useGetApidata";
import { jsonToQueryParams } from "@/services/utility.service";
import { appConfig } from "@/config/app.config";
import { useRouter } from "next/router";
import { useStore } from "@/store/store";
export default function Plans() {

  const packageDurations = appConfig?.planDurationTabs;
  const defaultSelectedIndex = 1; // Default selecting second package in package list
  const defaultSelectedDuration = packageDurations[1].code; // Default selecting second Tab in ButtonGroup Tabs
  const [defaultExpandedIndex, setDefaultExpandedIndex] = useState(defaultSelectedIndex);
  const [expandedPanel, setExpandedPanel] = useState("panel" + defaultExpandedIndex);
  const [defaultSelectedTab, setDefaultSelectedTab] = useState(defaultSelectedDuration);
  const [selectedPackage, setSelectedPackage] = useState({});
  const [allPackages, setAllPackages] = useState({});

  // Handle Accordion Change using state
  const handleAccordionChange = (panel,index) => (event, isExpanded) => {
    setExpandedPanel(isExpanded ? panel : false);
    if(isExpanded)
      setDefaultExpandedIndex(index);
    else
      setDefaultExpandedIndex(-1);
  }

  // Handle Tab Change using state
  const handlePlanDurationChange = (planDuration) => {
    setDefaultSelectedTab(planDuration);
    setDefaultExpandedIndex(defaultSelectedIndex);
    setExpandedPanel("panel" + defaultSelectedIndex);

  };
  
  // Get Packages Data from API 
  const { mutate: mutateGetPackagesData, data: packageapiResponse } = useGetApiMutate();
  const getPackages = () => {
    let params = {
      skip_package_content: true,
    };
    let url = process.env.initJson.api + "/package/api/v2/packages/info?" + jsonToQueryParams(params);
    try {
      mutateGetPackagesData(url);
    } catch (e) {
    }
  };

  // Get Packages Data from API on Page Load
  useEffect(() => {
    getPackages();
  }, []);

  // Set Selected Package Data on change of tabs and packages data
  useEffect(() => {
    if(allPackages?.[defaultSelectedTab]?.length > 0 && allPackages?.[defaultSelectedTab]?.[defaultExpandedIndex]) {
      setSelectedPackage(allPackages?.[defaultSelectedTab][defaultExpandedIndex]);
    }
    else {
      setSelectedPackage({});
    }
  },[defaultSelectedTab,defaultExpandedIndex,allPackages]);
  

  // Segregate Packages Data by Duration like monthly, yearly, others and set in state
  useEffect(() => {
    let packages_list = packageDurations.reduce((acc, duration) => {
      acc[duration.code] = [];
      return acc;
    }, {});

    if (packageapiResponse?.data?.response?.packageResponse?.length > 0) {
      let packages = packageapiResponse?.data?.response?.packageResponse;
      packages.forEach(pkg => {
        if (pkg?.packageInfo?.packages?.length > 0) {
          pkg?.packageInfo?.packages?.forEach((package_data) => {
            const durationCode = package_data?.durationCode;
            const duration = packageDurations?.find(d => d?.code[0]?.toUpperCase() === durationCode);
            if (duration) {
              packages_list[duration.code]?.push(package_data);
            } else {
              packages_list['others']?.push(package_data);
            }
          });
        }
      });
      setAllPackages(packages_list);
    }
  }, [packageapiResponse]);

  // Get Duration by Code
  const getDurationByCode = (code = "") => {
    if (!code) return "";
    const [count, unit] = code.length > 1 ? [code[0], code[1]] : [1, code[0]];
    const units = { M: "month", Y: "year", D: "day" };
    return count == 1 ? units[unit] : `${count} ${units[unit]}s`;
  }

  const { state: { navigateFrom } } = useStore();
  const router = useRouter();
  const onback = () => {
    router.push(navigateFrom || "/");
  }
  return (
    <>
      <div className={`${styles.plans}`}>
        <div className={`${styles.banner_section}`}>
          <div className={`${styles.banner_heading}`}>
            <img onClick={onback}
              src={`${ImageConfig.mobileHeader.leftArrow}`}
              className={`${styles.leftarrow}`}
              alt="Back Icon"
            />
            <div className={`${styles.heading_section}`}>
              <img src={`${ImageConfig.logo}`} />
              <p>
                <b>Select plan that fits your interest!</b>
              </p>
            </div>
          </div>
        </div>
        <div className={`${styles.packages_section}`}>
        <div className={`${styles.packages_block}`}>
          <div className={`${styles.buttongroup}`}>
            <ButtonGroup
              variant="outlined"
              aria-label="Basic button group"
              className={`${styles.package_buttons}`}
            >
              {packageDurations?.length > 0 && (
                packageDurations.map((duration) => (
                  <Button 
                    key={duration.id}
                    className={`${
                      defaultSelectedTab == duration.code && styles.package_active
                    }`}
                    onClick={() => {
                      handlePlanDurationChange(duration.code);
                    }}
                  >
                    {duration.name}
                  </Button>
                ))
              )}
            </ButtonGroup>
          </div>
          <img
             src="https://d3pzsvccentnu6.cloudfront.net/images/plan_tag.svg"
            className={`${styles.bestseller_img}`}
          />
          <div className={`${styles.package_data}`}>
          {allPackages[defaultSelectedTab]?.length > 0 &&(
            allPackages[defaultSelectedTab].map((pkg, index) => (
              <Accordion
                expanded={expandedPanel === `panel${index}`}
                className={`${styles.package_option}`}
                aria-expanded={expandedPanel === `panel${index}`}
                onChange={handleAccordionChange(`panel${index}`, index)}
              >
                <AccordionSummary
                  expandIcon={
                    <ExpandMoreIcon className={`${styles.expand_icon}`} />
                  }
                  aria-controls={`panel${index}-content`}
                  id={`panel${index}-header`}
                  className={`${styles.package_heading}`}
                >
                  <h3>{pkg?.name || 'No Package Name'}</h3>
                  <h2>
                    <CurrencyRupeeIcon className={`${styles.rupee_icon}`} />{pkg?.salePrice}<sub>/{getDurationByCode(pkg.durationCode)}</sub>
                    <span className={`${styles.strikethrough}`}>
                      <sup><CurrencyRupeeIcon className={`${styles.rupee_icon_strike}`} />{pkg?.listPrice}</sup>
                    </span>
                  </h2>
                </AccordionSummary>
                <AccordionDetails className={`${styles.package_content}`}>
                  <div className={`${styles.package_features}`}>
                    <div className={`${styles.feature}`}>
                      <img
                        src="https://d3pzsvccentnu6.cloudfront.net/images/content_icon.svg"
                        alt="language icon"
                      />
                      <h4> Punjabi, Haryanvi & Bhojpuri</h4>
                    </div>
                    {pkg?.features?.content_restricted && (
                      <div className={`${styles.feature}`}>
                        <img
                          src="https://d3pzsvccentnu6.cloudfront.net/images/mobile_tab_icon.svg"
                          alt="device icon"
                        />
                        <h4> {pkg?.features?.content_restricted}</h4>
                      </div>
                    )}
                    
                    <div className={`${styles.feature}`}>
                      <img
                        src="https://d3pzsvccentnu6.cloudfront.net/images/addfree_icon.svg"
                        alt="addfree icon"
                      />
                      <h4>Enjoy ad-free Streaming</h4>
                    </div>
                    {pkg?.features?.hd_available && (
                      <div className={`${styles.feature}`}>
                        <img
                          src="https://d3pzsvccentnu6.cloudfront.net/images/quality_icon.svg"
                          alt="quality icon"
                        />
                        <h4>{pkg?.features?.hd_available}</h4>
                      </div>
                    )}
                  </div>
                  <ul>
                    {pkg?.features?.concurrent_streams && (
                      <li>{pkg?.features?.concurrent_streams}</li>
                    )}
                    {pkg?.features?.offer_info && (
                      <li>{pkg?.features?.offer_info}</li>
                    )}
                    <li>
                      Watch in India
                      <span>+ 3 Countries</span>
                    </li>
                  </ul>
                  <p>For more support call to 9779774094</p>
                </AccordionDetails>
              </Accordion>
            ))
          )}
          </div>
          </div>
          {/* <p className={`${styles.terms}`}>
            Plans and content will be available only in the countries listed in
            the chosen plan. The availability of HD (720p), Full HD (1080p), and
            Ultra HD (4K) is dependent on your Internet service and the
            capabilities of your device. It should be noted that not all content
            is accessible in HD, Full HD or Ultra HD. For further information,
            please refer to the <span>Terms of Use.</span>
          </p> */}
          <div className={`${styles.subscribe_price}`}>
          {selectedPackage?.salePrice && selectedPackage?.isSubscribed == false ? (
            <button className={`${styles.subscribe_btn}`}>
              <div className={`${styles.subscribebtn_txt}`}>
                <h4>
                  <b>Subscribe Now</b>
                </h4>
                <p>{`${selectedPackage?.name || 'No Package Name'} at ₹${selectedPackage?.salePrice}`}</p>
              </div>
              <img
                src={`${ImageConfig.packages.rightArrowback}`}
                className={`${styles.rightarrow}`}
                alt="leftarrow"
              />
            </button>
          ) : (
            <button className={`${styles.subscribe_btn}`}>
              <div className={`${styles.subscribebtn_txt}`}>
                <h4>
                  <b>{selectedPackage?.isSubscribed ? 'Subscribed' : 'Select Package'}</b>
                </h4>
                <p>{selectedPackage?.isSubscribed ? 'Already Subscribed ' + selectedPackage?.name : 'Choose any package to continue'}</p>
              </div>
            </button>
          )}
            <div className={`${styles.prepaid_option}`}>
              <p>
                Have a prepaid card?
                <span>Redeem Prepaid PIN</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
