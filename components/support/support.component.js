import { useEffect, useState } from "react";
import styles from "@/components/support/support.module.scss";
import Link from "next/link";
import { useRouter } from "next/router";
import { getPagePath } from "@/services/utility.service";
import { Supportconstant } from "@/.i18n/locale";
import { appConfig } from "@/config/app.config";
import { getItem } from "@/services/local-storage.service";
import { useStore } from "@/store/store";
import { ImageConfig } from "@/config/ImageConfig";
import Logo from "../logo/logo.component";
import PageNotFound from "../page-not-found/page-not-found.component";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import { sendEvent } from "@/services/analytics.service";

const isUtUser = getItem("isUtuser");
const SupportPages = () => {
  const {
    state: { localLang },
  } = useStore();
  // eslint-disable-next-line no-unused-vars
  const [value, setValue] = useState(0);
  const [allowRoute, setAllowRoute] = useState();
  // eslint-disable-next-line no-unused-vars
  const [path, setPath] = useState();
  const router = useRouter();
  const pPath = getPagePath(router.asPath);
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line no-nested-ternary
  const supportPageHeading = pPath.includes("/")
    ? pPath.split("/")[1].includes("-")
      ? pPath.split("/")[1].replace("-", " ")
      : pPath.split("/")[1]
    : pPath === "support"
      ? "about us"
      : pPath;
  const [supportPageTitle, setsupportPageTitle] = useState(supportPageHeading);

  const staticPages = appConfig?.supportConfig?.supportPages;

  const tabSxProps = {
    "& button": { alignItems: "flex-start", color: "#858585" },
  };

  const tabIndicatorSxProps = {
    left: "0",
    backgroundColor: "$primary.color",
  };

  const handleClick = (e) => {
    if (!!e?.url && e?.target === "_self") {
      const urlPath = !path
        ? router.asPath.split("/")[router.asPath.split("/").length - 1]
        : path;
      if (urlPath === "support") {
        router.push(`/support/${e.url}`);
      } else {
        router.push(e.url);
      }
      setPath(e.url);
    } else if (e?.target === "_blank") {
      window.open(e?.url);
    }
  };

  const handleChange = (event, newValue) => {
    newValue && setValue(newValue);
  };

  const isRouteAvaliable = () => {
    let pathAvailable = false;
    if (!pPath.includes("help") || window.innerWidth >= 1025) {
      setAllowRoute(false);
      return;
    }
    if (!mounted) return false;
    // eslint-disable-next-line no-nested-ternary
    const route = pPath.includes("/")
      ? pPath.split("/")[1]
      : pPath === "support"
        ? "about-us"
        : pPath;
    for (let i = 0; i < staticPages?.length; i += 1) {
      if (staticPages[i].url === route) {
        pathAvailable = true;
        setsupportPageTitle(
          Supportconstant?.[localLang]?.[staticPages[i].displayName]
        );
        break;
      }
    }
    setAllowRoute(pathAvailable);
    return pathAvailable;
  };

  useEffect(() => {
    setMounted(true);
    isRouteAvaliable();
  }, [router.asPath]);

  const privacyPolicyTab = {
    displayName: "privacy-policy",
    target: "_self",
    url: "privacy-policy",
  };

  useEffect(() => {
    const handleMessage = (event) => {
      if (event.data === "privacyPolicyClicked") {
        handleClick(privacyPolicyTab);
      }
    };

    window.addEventListener("message", handleMessage);

    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [router]);

  // for support pages
  useEffect(() => {
    if (router.isReady) {
      if (router.asPath.includes("support")) {
        let urlPath = !path
          ? router.asPath.split("/")[router.asPath.split("/").length - 1]
          : path;
        let index = staticPages?.findIndex((tab) => tab?.url === urlPath);
        let tabName = staticPages?.find((tab) => tab?.url === urlPath);
        if (!tabName && staticPages?.length > 0) {
          tabName = {
            url: urlPath?.includes("support") && staticPages[value]?.url,
          };
          urlPath = staticPages[value].url;
          index = 0;
        }
        setValue(index);
        sendEvent("Help_Clicked", { url: tabName?.url || "NA" });
        if (!!tabName?.url && tabName.url === urlPath) {
          setTimeout(() => {
            if (document.getElementById("staticPage")) {
              document.getElementById("staticPage").innerHTML =
                `<iframe id="support" src="/${urlPath}.html?lang=${localLang}" width="100%" height="100%"/>`;
              // fetch(`/${urlPath}.html`).then((rse) => {
              //     rse.text().then(htmlData => {
              //         document.getElementById(staticPageRenderId).innerHTML = (htmlData);
              //     })
              // })
            }
          }, 100);
        }
      }
    }
  }, [path, router.isReady]);

  if (!mounted) return null;
  return (
    // eslint-disable-next-line react/jsx-no-useless-fragment
    <div className={styles.mainContainer}>
      {allowRoute === true || allowRoute === undefined ? (
        <Logo showLogo>
          <div className={`${styles.supportMain}`}>
            <div className={`sideBar ${styles.sideBar}`}>
              <div className={`${styles.sideBarLeft}`}>
                <Link href="/" className={`${styles.back_home}`}>
                  <img
                    src={`${ImageConfig.support.helpBackArrow}`}
                    alt="back"
                  />
                  {Supportconstant[localLang].Back}
                </Link>
                <span>{Supportconstant[localLang].Help_Center}</span>
              </div>
              <Tabs
                orientation="vertical"
                onChange={(e) => {
                  handleChange(e);
                }}
                sx={tabSxProps}
                TabIndicatorProps={{
                  sx: tabIndicatorSxProps,
                }}
                variant="scrollable"
                value={value}
              >
                {staticPages?.length > 0 &&
                  staticPages.map((tab, index) => {
                    return (
                      <Tab
                        key={tab?.url}
                        label={
                          index === value ? (
                            <h1
                              style={{
                                fontSize: "0.875rem",
                                fontWeight: "normal",
                              }}
                            >
                              {Supportconstant?.[localLang]?.[tab.displayName]}
                            </h1>
                          ) : (
                            <>
                              {Supportconstant?.[localLang]?.[tab.displayName]}
                            </>
                          )
                        }
                        className="tabs_btn support"
                        onClick={() => handleClick(tab)}
                      />
                    );
                  })}
              </Tabs>
            </div>
            <div className={`${styles.content}`}>
              {!isUtUser && (
                <div className={`${styles.topNav}`}>
                  <h1>
                    {/* <Link > */}
                    <img
                      onClick={() => router.back()}
                      src={`${ImageConfig.support.helpBackArrow}`}
                    />
                    {/* </Link> */}
                    {pPath === "support/terms"
                      ? "Terms and Conditions"
                      : supportPageTitle}
                  </h1>
                </div>
              )}
              <div
                id="staticPage"
                className={`${styles.staticPage} ${isUtUser ? `hideTopNav` : ""} ${pPath === "support/help" ? "staticPageHelp" : ""}`}
              />
            </div>
          </div>
        </Logo>
      ) : (
        allowRoute === false && (
          <PageNotFound
            detailsInfo={{
              message: "Content you are looking for is not found",
              code: "5000",
            }}
          />
        )
      )}
    </div>
  );
};

export default SupportPages;
