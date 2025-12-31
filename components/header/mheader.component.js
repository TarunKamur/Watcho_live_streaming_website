import { Fragment } from "react";
import { useStore, actions } from "@/store/store";
import Drawer from "@mui/material/Drawer";
import { useEffect, useState } from "react";
import defaultStyles from "@/components/header/header.module.scss";
import vestaStyles from "@/components/header-vesta/header.module.scss";
import Link from "next/link";
import { appConfig } from "@/config/app.config";
import useWindowScroll from "@/hooks/useWindowScroll";
import { ImageConfig } from "@/config/ImageConfig";
import dynamic from "next/dynamic";
import Sidemenu from "./sidemenu.component";
import { useRouter } from "next/router"; // Import the useRouter hook
import { sendEvent } from "@/services/analytics.service";

const Lottieimage = dynamic(() => import('../images/lottieImage'), {
  ssr: false,
});

const styles =
  appConfig.header.menuItemsType === "vesta" ? vestaStyles : defaultStyles;

const menuItem = (obj, imgPath, activeBottomMenu, handleClick = "") => {
  const { dispatch } = useStore();
  return (
    <div
      // className={`${obj.targetPath == activeMenu || (obj.targetPath == "/" && activeMenu == "") ? styles.active : ""}`}
       className={`${activeBottomMenu && activeBottomMenu == obj.code ? styles.active : ""}`}

    >
      <Link
       href={obj.code === "account" ? "/myaccount" : obj.targetPath ? `/${obj.targetPath}` : "/"}
        // className={`${obj.targetPath == activeMenu || (obj.targetPath == "/" && activeMenu == "") ? styles.active : ""}`}
        className={`${activeBottomMenu && activeBottomMenu == obj.code ? styles.active : ""}`}
        onClick={(e) => {
          if (handleClick) {
            handleClick(e, obj.code);
          }
          sendEvent("tab_viewed", {
            tab: obj?.displayText,
            panel: "Bottom",
          });
          dispatch({ type: actions.navigateFrom, payload: '/' });
        }}
      >
        <div className={`${styles.imageDiv}`}>
          <img
            className={`${styles.default}`}
            src={`${appConfig.staticImagesPath}bottom-menu-${imgPath}-default.svg`}
            alt={obj.displayText}
          />
          <img
            className={`${styles.selected}`}
            src={`${appConfig.staticImagesPath}bottom-menu-${imgPath}-active.svg`}
            alt={obj.displayText}
          />
        </div>
       <span>{obj.displayText}</span> 
      </Link>
    </div>
  );


};

const MHeader = ({ pagePath }) => {
  const {
    state: { SystemConfig, PageData, userDetails },
  } = useStore();
  const [duplicatemenus, setDuplicateMenus] = useState({});
  const [activetedmenu, setselectedmenu] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const { scrolledToppx } = useWindowScroll();
  const [prevScrollPos, setPrevScrollPos] = useState(0);
  const [showHeaderTop, setShowHeaderTop] = useState(true);
  const [isOpen, setIsopen] = useState(false);
  const [isBottomLayoutOpen, setIsBottomLayoutOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showBottomMenu, setShowBottomMenu] = useState(false);
  const [activeBottomMenu, setActiveBottomMenu] = useState('home_mobile');

  const router = useRouter(); // Initialize the router

  let mobileSubmenuCount =
    isMobile && SystemConfig?.configs?.mobileSubmenuCount
      ? JSON.parse(SystemConfig?.configs?.mobileSubmenuCount)?.mobile
      : SystemConfig?.configs?.mobileSubmenuCount
        ? JSON.parse(SystemConfig?.configs?.mobileSubmenuCount)?.tab
        : [];
  const favoritePath = SystemConfig?.configs?.favouritesTargetPath;
  const purchasedPath = SystemConfig?.configs?.myPurchasesTargetPathWeb;
  const hideHeaderTopPaths = [
    "search",
    "shorts",
    "settings",
    "settings/edit-profile",
    favoritePath,
    "buy/packages-list",
    "buy/order-summary/",
    "transaction",
    purchasedPath,
    "tvguide",
  ];

  const ToggleSidebar = () => {
    if(!isOpen) {
      setActiveBottomMenu("settings");
    }else{
      let activeMenu = getActiveMenu();
      setActiveBottomMenu(activeMenu);
    }
    setIsopen(!isOpen);
  };
  useEffect(() => {
    setShowBottomMenu(false); // Hide the bottom menu initially by default
    if (!!SystemConfig) {
      getMenus();
    }
    if (pagePath.path == "") {
      setselectedmenu("");
    }
    setIsopen(false);
    let activeMenu = getActiveMenu();
    setActiveBottomMenu(activeMenu);
    
  }, [SystemConfig, pagePath, router]);

  const getActiveMenu = () => {
    let activeMenu = "home_mobile"
    if(pagePath.path == "search"){
      activeMenu = "search";
    }else if(pagePath.path == "buy/packages-list"){
      activeMenu = "plans";
    }
    return activeMenu;
  };
  // console.log(SystemConfig?.configs?.mobileSubmenuCount);
  useEffect(() => {
    removeHeaderTopinPlayerAndDetailsPage();
  }, [PageData]);

  useEffect(() => {
    if (scrolledToppx !== null) {
      if (scrolledToppx < 200 || prevScrollPos > scrolledToppx) {
        setIsScrolled(false);
      } else {
        setIsScrolled(true);
      }
      setPrevScrollPos(scrolledToppx);
    }
  }, [scrolledToppx]);

  const getMenus = () => {
    let menuData = {
      bottom_menus: SystemConfig.menus,
    };
    if (menuData.bottom_menus.length > 0) {
      menuData.bottom_menus[0].targetPath = "";
      if (
        !!menuData.bottom_menus[0].subMenus &&
        menuData.bottom_menus[0].subMenus.length > 0
      ) {
        menuData.top_menus = menuData.bottom_menus[0].subMenus;
        menuData.bottom_menus[0].subMenus[0].targetPath = "";

        // Show bottom menu only for Home page and top menu pages
        menuData.top_menus.forEach((obj) => {
          if (pagePath.path == "" || pagePath.path == obj.targetPath || pagePath?.path?.includes('search')) {
            setShowBottomMenu(true);
          }
        });
      }
      if(menuData.bottom_menus[0].subMenus.length == 0){
        const languageUrls=["bhojpuri", "devotional", "haryanvi"]
        if (pagePath.path == "" || pagePath?.path?.includes('search')|| languageUrls.includes(pagePath?.path)) {
            setShowBottomMenu(true);
        }
      }

      //remove downloads from bottom menus as not reqeuired in mobile-web
      let filteredBbottomMenus = menuData?.bottom_menus.filter(
        (each) => each?.code != "downloads"
      );
      menuData["bottom_menus"] = filteredBbottomMenus;

      setDuplicateMenus(menuData);
    }
    setselectedmenu(pagePath.path);
  };

  const removeHeaderTopinPlayerAndDetailsPage = () => {
    let width = window.innerWidth;
    if (
      width <= 991 &&
      (PageData?.info?.pageType === "player" ||
        PageData?.info?.pageType === "details")
    ) {
      setShowHeaderTop(false);
    } else {
      setShowHeaderTop(true);
    }
  };

  useEffect(() => {
    function windowResizeHandler() {
      if (window.screen.width < 767) {
        setIsMobile(true);
      }
    }
    windowResizeHandler();
    window.addEventListener("resize", windowResizeHandler);
    return () => {
      window.removeEventListener("resize", windowResizeHandler);
    };
  }, []);

  const handleClick = (e, code) => {
    e.preventDefault();
    if (code === "settings") {
      if(!userDetails){
       router.push("/signin")
      }else{
       ToggleSidebar();
      }
    }
  };
  return (
    <>
      <div
        className={`${`${styles.nav_transparent}`} ${
          (scrolledToppx < 200 && PageData?.banners?.length > 0) ||
          PageData?.info?.pageType === "details"
            ? `${styles.has_trans}`
            : `${styles.no_trans}`
        }`}
      >
        {!(
          hideHeaderTopPaths.includes(pagePath?.path) ||
          pagePath?.path?.includes("buy/order-summary/")
        ) &&
          showHeaderTop ? (
            <div className={`${styles.mobile_header}`}>
              <div className={`${styles.mobile_header_top}`}>
                {/* <div>
                <label
                  className={styles.menu_icon}
                  htmlFor="menu_btn"
                  onClick={ToggleSidebar}
                >
                  <span className={styles.navicon} />
                </label>
              </div> */}
                {isOpen && (
                  <div>
                    <div
                      className={`${styles.sidebar} ${isOpen == true ? styles.active : ""}`}
                    >
                      <Sidemenu setIsopen={setIsopen} isOpen={isOpen} />
                    </div>
                    <div
                      className={`${styles.sidebar_overlay} ${isOpen == true ? styles.active : ""}`}
                      onClick={ToggleSidebar}
                    ></div>
                  </div>
                )}

                <Link href="/" aria-label="app logo">
                  {userDetails?.attributes?.isGoldPlan === "true" ? (
                    <img
                      className="app-logo-gold"
                      src={ImageConfig?.mobilelogo}
                      alt="logo"
                    />
                  ) : (
                    <img
                      className="app-logo"
                      src={ImageConfig?.mobilelogo}
                      alt="logo"
                    />
                  )}
                </Link>
                {/* {appConfig.lottieImage && ( */}
                {(!userDetails || userDetails?.packages?.length === 0) && (
                  <div className={`${styles.mobile_header_lottie}`}
                    onClick={() => router.push("/buy/packages-list")}
                  >
                    <Lottieimage imagepath={`${appConfig.lottieImage}`} />
                  </div>
                )}
                {!!appConfig?.header?.languages && (
                  <Link href="/languages/languages-list">
                    <span className={`${styles.language}`}>
                      <img
                        src={`${ImageConfig.desktopHeader.languageSelectionIcon}`}
                        alt="language_icon"
                      />
                    </span>
                  </Link>
                )}
                {/* <Link href="/search" aria-label="search icon"> */}
                <img
                  style={{ visibility: "hidden" }}
                  className={`${styles.searchIcon}`}
                  src={`${appConfig.staticImagesPath}bottom-menu-Shorts-active.svg`}
                />
                {/* </Link> */}
              </div>

              {duplicatemenus?.top_menus?.length > 0 && (
                <ul className={styles.headerMenus}>
                  {/* Back Button (Only if activetedmenu exists and matches a menu item) */}
                  {activetedmenu &&
                    duplicatemenus.top_menus.some(
                      (obj) => obj.targetPath === activetedmenu
                    ) && (
                      <li className={`${styles.menu_backnav}`} 
                        onClick={() => router.back()} >
                        <img
                          src={`${ImageConfig.mobileHeader.leftArrow}`}
                          alt="Back Icon"
                        />
                      </li>
                    )}
                  {duplicatemenus.top_menus
                    .filter(
                      (obj) =>
                        !activetedmenu || obj.targetPath === activetedmenu
                    )
                    .slice(0, mobileSubmenuCount)
                    .map((obj) => (
                      <li key={obj.code} className={
                            obj.targetPath === activetedmenu &&
                            obj.targetPath !== ""
                              ? styles.active
                              : ""
                          }>
                        <Link
                          target={
                            obj.params.targetType === "externalbrowser"
                              ? "_blank"
                              : "_self"
                          }
                          href={
                            obj.params.targetType === "externalbrowser"
                              ? obj.params.url
                              : obj.targetPath ? `/${obj.targetPath}` : "/"
                          }
                          onClick = {() => {
                            sendEvent("tab_viewed", {
                              tab: obj?.displayText,
                              panel: "Top",
                            });
                          }}
                        
                        >
                          {obj.targetPath === activetedmenu ? (
                            <h1>{obj.displayText}</h1>
                          ) : (
                            obj.displayText
                          )}
                        </Link>
                      </li>
                    ))}
      
                  {(!activetedmenu &&
                    duplicatemenus.top_menus.some(
                      (obj) => obj.targetPath === activetedmenu || obj.targetPath === "/"
                    )) && (
                    <li
                      onClick={() => setIsBottomLayoutOpen(true)}
                      className="relative cursor-pointer"
                    >
                      <img
                        src={`${appConfig.staticImagesPath}down_arrow.svg`}
                        alt="Expand Menu Icon"
                      />
                    </li>
                  )}
                </ul>
              )}
            </div>
          ) : (
            isOpen && (
              <div>
                <div
                  className={`${styles.sidebar} ${isOpen == true ? styles.active : ""}`}
                >
                  <Sidemenu setIsopen={setIsopen} isOpen={isOpen} />
                </div>
                <div
                  className={`${styles.sidebar_overlay} ${isOpen == true ? styles.active : ""}`}
                  onClick={ToggleSidebar}
                ></div>
              </div>
            )
          )
        }
      {showBottomMenu && (
        <ul className={`${styles.bottom_menus}`}>
          {duplicatemenus?.bottom_menus?.map((obj) => {
            return (
              <li key={obj.code}>
                {obj.code.includes("home") &&
                  menuItem(obj, "home", activeBottomMenu)}
                {obj.code === "search" &&
                  menuItem(obj, "search", activeBottomMenu)}
                {obj.code.includes("favourites") &&
                  menuItem(obj, "favourites", activeBottomMenu)}
                {obj.code.includes("watchlist") &&
                  menuItem(obj, "watchlist", activeBottomMenu)}
                {obj.code.includes("kids") &&
                  menuItem(obj, "kids", activeBottomMenu)}
                {obj.code.includes("account") &&
                  menuItem(obj, "myaccount", activeBottomMenu)}
                {obj.code.includes("guide") &&
                  menuItem(obj, "guide", activeBottomMenu)}
                {obj.code.includes("swag") &&
                  menuItem(obj, "swag", activeBottomMenu)}
                {(obj.code.includes("book") ||
                  obj.code.includes("dish") ||
                  obj.code.includes("d2h") ||
                  obj.code.includes("siti")) &&
                  menuItem(obj, "mydish", activeBottomMenu)}
                {obj.code.includes("plans") &&
                  menuItem(obj, "plans", activeBottomMenu)}
                {obj.code === "watch_now" &&
                  menuItem(obj, "watchnow", activeBottomMenu)}
                {obj.code === "catchup" &&
                  menuItem(obj, "catchup", activeBottomMenu)}
                {obj.code === "settings" &&
                  menuItem(obj, "settings", activeBottomMenu, handleClick)}
                {obj.code === "quizzop" &&
                  menuItem(obj, "myaccount", activeBottomMenu)}
                {obj.code === "shorts" &&
                  menuItem(obj, "Shorts", activeBottomMenu)}
              </li>
            );
          })}
        </ul>
      )}
      </div>
      {isBottomLayoutOpen && (
        <Drawer
          className={`${styles.parent}`}
          anchor="top"
          open={isBottomLayoutOpen}
          onClose={() => setIsBottomLayoutOpen(false)}
        >
          <div className={`${styles.bottomLayout}`}>
            <div className={`${styles.container}`}>
              <div className={`${styles.bottomLayout_inner}`}>
                <ul className={`${styles.headerMenus}`}>
                  {duplicatemenus?.top_menus
                    // ?.slice(mobileSubmenuCount)
                    .map((obj) => (
                      <Fragment key={obj.code}>
                        <li
                          // key={obj.code}
                          onClick={() => setIsBottomLayoutOpen(false)}
                        >
                          <Link
                            target={
                              obj.params.targetType === "externalbrowser"
                                ? "_blank"
                                : "_self"
                            }
                            href={
                              obj.params.targetType === "externalbrowser"
                                ? obj.params.url
                                : obj.targetPath ? `/${obj.targetPath}` : "/"
                            }
                            onClick = {() => {
                              sendEvent("tab_viewed", {
                                tab: obj?.displayText,
                                panel: "Top",
                              });
                            }}
                            className={`${
                              obj.targetPath === activetedmenu
                                ? styles.active
                                : ""
                            }`}
                          >
                            {obj.displayText}
                          </Link>
                        </li>
                        <img src="https://d3pzsvccentnu6.cloudfront.net/images/menu_divider_line.svg" />
                      </Fragment>
                    ))}
                </ul>

                <span
                  className={`${styles.close_icon}`}
                  onClick={() => setIsBottomLayoutOpen(false)}
                >
                  <img
                    // src="https://d3pzsvccentnu6.cloudfront.net/images/close_btn.svg"
                    src={`${ImageConfig.mobileHeader.close_btn}`}
                    alt="close"
                  />
                </span>
              </div>
            </div>
          </div>
        </Drawer>
      )}
    </>
  );
};

export default MHeader;
