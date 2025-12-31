// Values are keys from locale.js
import { ImageConfig } from "./ImageConfig";

const footerData = {
  topLeft: {
    title: "",
    description: "",
    image:
      "https://d2ivesio5kogrp.cloudfront.net/static/aastha/images/aastha_multiple_devices.png",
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
            "https://play.google.com/store/apps/details?id=com.tvapp.aastha",
          targetType: "_blank",
          altText: "android tv",
        },
        {
          image: ImageConfig.footer.fireTv,
          targetPath: "https://www.amazon.com/gp/product/B07JKZFTTT",
          targetType: "_blank",
          altText: "fire tv",
        },
        {
          image: ImageConfig.footer.lGTv,
          targetPath: "https://in.lgappstv.com/main/tvapp/detail?appId=468239",
          targetType: "_blank",
          altText: "lg tv",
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
          targetPath: "https://apps.apple.com/app/id1475090689",
          targetType: "_blank",
          altText: "ios mobile",
        },
        {
          image: ImageConfig.footer.androidDevice,
          targetPath:
            "https://play.google.com/store/apps/details?id=com.aastha",
          targetType: "_blank",
          altText: "android mobile",
        },
      ],
    },
  ],
  supportLinks: [
    {
      title: "Terms_Conditions",
      targetPath: "/support/terms",
      targetType: "_self",
    },
    {
      title: "Contact_Us",
      targetPath: "/support/contact-us",
      targetType: "_self",
    },
  ],
  socialLinks: {
    title: "Connect_with_us",
    list: [
      {
        image: ImageConfig.socialIcons.facebook,
        targetPath: "https://www.facebook.com/aasthatv/",
        targetType: "_blank", // _blank, _self,
        altText: "facebook",
      },
      {
        image: ImageConfig.socialIcons.instagram,
        targetPath: "https://www.instagram.com/aasthatvchannel/channel",
        targetType: "_blank", // _blank, _self,
        altText: "instagram",
      },
      {
        image: ImageConfig.socialIcons.twitter,
        targetPath: "https://twitter.com/aasthatvchannel",
        targetType: "_blank", // _blank, _self,
        altText: "twitter",
      },
      {
        image: ImageConfig.socialIcons.youtube,
        targetPath: "https://www.youtube.com/channel/UCRUAdVm9ZOF4JheOd8qIQHA",
        targetType: "_blank", // _blank, _self,
        altText: "youtube",
      },
    ],
  },
};

export default footerData;
