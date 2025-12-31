// Values are keys from locale.js
import { ImageConfig } from "./ImageConfig";

const footerData = {
  topLeft: {
    title: "",
    description: "",
    image:
      "https://d2ivesio5kogrp.cloudfront.net/static/firstshows/images/FirstshowsPoster.jpg",
  },
  topRight: {
    title: "Watch_anywhere_anytime",
    description: "Description",
  },
  devicesLinks: [
    {
      title: "TV_app",
      list: [
        {
          image: ImageConfig.footer.androidTv,
          targetPath:
            "https://play.google.com/store/apps/details?id=com.tvapp.firstshow",
          targetType: "_blank",
          altText: "android tv",
        },
        {
          image: ImageConfig.footer.fireTv,
          targetPath: "https://www.amazon.com/gp/product/B08TY9S7XP",
          targetType: "_blank",
          altText: "fire tv",
        },
        {
          image: ImageConfig.footer.roku,
          targetPath:
            "https://channelstore.roku.com/en-gb/details/4edddc02344dc7fb4d6c4795ea2ef6ba/firstshows",
          targetType: "_blank",
          altText: "roku",
        },
        {
          image: ImageConfig.footer.samsungTv,
          targetPath:
            "https://www.samsung.com/levant/tvs/smart-tv/smart-hub-and-apps/",
          targetType: "_blank",
          altText: "samsung tv",
        },
      ],
    },
    {
      title: "Mobile_app",
      list: [
        {
          image: ImageConfig.footer.iosDevice,
          targetPath:
            "https://itunes.apple.com/app/firstshows/id1546724274?mt=8",
          targetType: "_blank",
          altText: "ios mobile",
        },
        {
          image: ImageConfig.footer.androidDevice,
          targetPath:
            "https://play.google.com/store/apps/details?id=com.firstshows",
          targetType: "_blank",
          altText: "android mobile",
        },
      ],
    },
  ],
  supportLinks: [
    {
      title: "Privacy_policy",
      targetPath: "/support/privacy-policy",
      targetType: "_self", // _blank, _self, method
    },
    {
      title: "Terms_Conditions",
      targetPath: "/support/terms",
      targetType: "_self",
    },
    {
      title: "Cookies",
      targetPath: "/support/cookie-policy",
      targetType: "_self",
    },
    {
      title: "Contact_Us",
      targetPath: "/support/help-center",
      targetType: "_self",
    },
  ],
  socialLinks: {
    title: "Connect_with_us",
    list: [
      {
        image: ImageConfig.socialIcons.facebook,
        targetPath: "https://www.facebook.com/FirstShowsOTT",
        targetType: "_blank", // _blank, _self,
        altText: "facebook",
      },
      {
        image: ImageConfig.socialIcons.instagram,
        targetPath: "https://www.instagram.com/first_shows",
        targetType: "_blank", // _blank, _self,
        altText: "instagram",
      },
      {
        image: ImageConfig.socialIcons.twitter,
        targetPath: "https://twitter.com/first_shows",
        targetType: "_blank", // _blank, _self,
        altText: "twitter",
      },
      {
        image: ImageConfig.socialIcons.youtube,
        targetPath: "https://youtube.com/channel/UCZ4UEG9gkXDpp1l4uefoC4Q",
        targetType: "_blank", // _blank, _self,
        altText: "youtube",
      },
    ],
  },
};

export default footerData;
