import React, { useState, useEffect } from "react";
import styles from "@/components/social-login/socialLogin.module.scss";
import { useStore } from "@/store/store";
import Script from "next/script";
import { SocialLoginconstant } from "@/.i18n/locale";
import { ImageConfig } from "@/config/ImageConfig";
import { sendEvent } from "@/services/analytics.service";
const SocialLogin = ({ socialLoginCallBck, setSignInWithEmail }) => {
  const {
    state: { SystemFeature, localLang },
  } = useStore();
  const isFacebookEnabled =
    SystemFeature?.sociallogin?.fields?.facebook === "true";
  const isGoogleEnabled = SystemFeature?.sociallogin?.fields?.google === "true";
  const isLinkedinEnabled =
    SystemFeature?.sociallogin?.fields?.linkedin === "true";
  // const isAppleEnabled = SystemFeature?.sociallogin?.fields?.apple === "true";
  const isAppleEnabled = true;
  const googlePlusLogin = async () => {
    sendEvent("signin_initiated",{page_action: "Proceed", method: "Social"})
    const client = google.accounts.oauth2.initTokenClient({
      client_id: process.env.GOOGLE_CLIENTID,
      scope:
        "https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile",
      ux_mode: "popup",
      callback: (tokenResponse) => {
        if (tokenResponse && tokenResponse.access_token) {
          var xhr = new XMLHttpRequest();
          xhr.open(
            "GET",
            "https://www.googleapis.com/oauth2/v1/userinfo?access_token=" +
              tokenResponse.access_token
          );
          xhr.onreadystatechange = function (e) {
            if (xhr.readyState === 4 && xhr.status === 200) {
              let profile = JSON.parse(xhr.response);
              let data = {
                login_mode:
                  SystemFeature?.encryptApisList?.fields?.signin == "true"
                    ? "5"
                    : 5,
                login_type: "google",
                login_id: profile.id,
                email: profile.email,
                name: profile.name,
              };
              if (!!data.email) {
                setSignInWithEmail(true);
                socialLoginCallBck(data);
              } else {
                // _self.socialErrMessage = "social_login_error_msg";
              }
            }
          };
          xhr.send(null);
        }
      },
    });
    client.requestAccessToken();
  };

  const faceBookLogin = () => {
    sendEvent("signin_initiated",{page_action: "Proceed", method: "Social"})
    FB.login(
      function (response) {
        if (response.status === "connected") {
          doFBLogin();
        }
      },
      {
        scope: "public_profile,email",
        return_scopes: true,
        perms: "user_address, user_mobile_phone",
      }
    );
  };

  const doFBLogin = () => {
    FB.api(
      "/me",
      "GET",
      { fields: "email,name,id,first_name,last_name,verified" },
      function (response) {
        if (!response.error) {
          let signinData = {
            login_mode:
              SystemFeature?.encryptApisList?.fields?.signin == "true"
                ? "5"
                : 5,
            login_type: "facebook",
            login_id: response.id,
            email: response.email,
            name: response.name,
            first_name: response.first_name,
            last_name: response.last_name,
          };
          if (!!signinData.email || !!signinData.login_id) {
            setSignInWithEmail(true);
            socialLoginCallBck(signinData);
          } else {
            socialErrMessage = "social_login_error_msg";
          }
        } else {
          socialErrMessage = response.error.message;
        }
      }
    );
  };

  const parseJwt = (token) => {
    try {
      const base64Url = token.split(".")[1]; // Get payload part
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0)?.toString(16))?.slice(-2))
          ?.join("")
      );
      return JSON.parse(jsonPayload);
    } catch (e) {
      console.error("Error decoding JWT:", e);
      return null;
    }
  };

  const handleAppleLogin = async () => {
    sendEvent("signin_initiated",{page_action: "Proceed", method: "Social"})
    if (!window.AppleID) {
      console.error("AppleID SDK is not loaded");
      return;
    }

    try {
      window.AppleID.auth.init({
        clientId: process.env.APPLE_CLIENTID,
        scope: "name email",
        redirectURI: process.env.APPLE_REDIRECT_URI,
        usePopup: true, // Use popup instead of redirect
      });

      window.AppleID.auth.signIn().then((response) => {
        // console.log("Apple Login Response:", response);
        if (response?.authorization) {
          const { id_token } = response?.authorization;
          // console.log("Apple ID Token:", id_token);
          // console.log("Authorization Code:", code);
    
          let decodedIdToken = parseJwt(id_token);
          let data = {
            login_mode: 5, // Adjust according to your logic
            login_type: "apple",
            login_key: id_token || "",
            login_id: decodedIdToken?.sub || "",
            email: decodedIdToken?.email || "",
            name: response?.user?.name?.firstName || "Apple User",
          };
    
          // console.log("Apple Login Data:", data);
          if (data?.email) {
            setSignInWithEmail(true);
            socialLoginCallBck(data);
          } else {
            console.error("Error: Unable to fetch email from Apple response");
          }
        }
      }).catch((error) => {
        console.error("Apple Login Error:", error);
      });
    } catch (error) {
      console.error("Apple Login Error:", error);
    }
  };

  useEffect(() => {
    const loadAppleSDK = () => {
      if (document.getElementById("apple-signin-sdk")) return;

      const script = document.createElement("script");
      script.src = "https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js";
      script.id = "apple-signin-sdk";
      script.async = true;
      script.onload = () => {
        // console.log("Apple Sign In SDK loaded");
      };

      document.body.appendChild(script);
    };

    loadAppleSDK();
  }, []);

  return (
    <>
      {/* <!-- google share and login library -->     */}
      <Script
        src="https://accounts.google.com/gsi/client"
        onload="console.log('TODO: add onload function')"
      />
      {/* <!-- facebook share and login library Load the JS SDK asynchronously -->     */}
      <Script>
        {`
  window.fbAsyncInit = function() {
    FB.init({
      appId      : ${process.env.FB_CLIENTID},
      xfbml      : true,
      version    : 'v22.0'
    });
    FB.AppEvents.logPageView();
  };

  (function(d, s, id){
     var js, fjs = d.getElementsByTagName(s)[0];
     if (d.getElementById(id)) {return;}
     js = d.createElement(s); js.id = id;
     js.src = "https://connect.facebook.net/en_US/sdk.js";
     fjs.parentNode.insertBefore(js, fjs);
   }(document, 'script', 'facebook-jssdk'));

        `}
      </Script>
      <div className={` ${styles.social_login} `}>
        <div className={` ${styles.social1} `}>
          {isFacebookEnabled && (
            <button
              type="button"
              className={`${styles.login_button}`}
              onClick={faceBookLogin}
            >
              <img
                className={`${styles.login_image}`}
                alt="Facebook-icon"
                src={ImageConfig.socialLogins.facebook}
              />
              {/* <span className={`${styles.fb_text} ${styles.web}`}>
                {SocialLoginconstant[localLang].Login_with_Facebook}
              </span> */}
              <span className={`${styles.login_text}`}>
                {SocialLoginconstant[localLang].Facebook}
              </span>
            </button>
          )}
          {isGoogleEnabled && (
            <button
              type="button"
              className={`${styles.login_button}`}
              onClick={googlePlusLogin}
            >
              <img
                className={`${styles.login_image}`}
                alt="Google-icon"
                src={ImageConfig.socialLogins.google}
              ></img>
              {/* <span className={`${styles.google_text} ${styles.web}`}>
                {SocialLoginconstant[localLang].Login_with_Google}
              </span> */}
              <span className={`${styles.login_text}`}>
                {SocialLoginconstant[localLang].Google}
              </span>
            </button>
          )}
          {isAppleEnabled && (
            <button type="button" className={`${styles.login_button}`}
            onClick={handleAppleLogin}
            >
              <img
                className={`${styles.login_image}`}
                alt="Apple-icon"
                src={`${ImageConfig.socialLogins.apple}`}
              ></img>
              <span className={`${styles.login_text}`}>
                {SocialLoginconstant[localLang].Apple}
              </span>
            </button>
          )}
        </div>
      </div>
    </>
  );
};

export default SocialLogin;
