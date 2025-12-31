// Values are keys from locale.js
import { ImageConfig } from "./ImageConfig";

const footerData = {
  topLeft: {
    title: "Watch_brand_name_anywhere_anytime",
    description: "Description",
    image: "",
  },
  topRight: {
    title: "",
    description: "",
  },
  devicesLinks: [
    {
      title: "TV_app",
      list: [
        {
          image: ImageConfig.footer.androidTv,
          targetPath:
            "https://play.google.com/store/apps/details?id=ahaflix.tv&hl=en_IN",
          targetType: "_blank",
          altText: "android tv",
        },
        {
          image: ImageConfig.footer.fireTv,
          targetPath:
            "https://www.amazon.in/Arha-Media-Broadcasting-Private-Limited/dp/B083N2WNGT",
          targetType: "_blank",
          altText: "fire tv",
        },
        {
          image: ImageConfig.footer.samsungTv,
          targetPath: "",
          targetType: "_blank",
          altText: "samsung tv",
        },
        {
          image: ImageConfig.footer.lGTv,
          targetPath: "",
          targetType: "_blank",
          altText: "lg tv",
        },
        // {
        //   image: ImageConfig.footer.appleTv,
        //   targetPath:
        //     "https://apps.apple.com/in/app/aha-100-local-entertainment/id1488739001",
        //   targetType: "_blank",
        //   altText: "lg tv",
        // },
      ],
    },
    {
      title: "Download aha mobile app",
      list: [
        {
          image: ImageConfig.footer.iosDevice,
          targetPath:
            "https://apps.apple.com/in/app/aha-100-local-entertainment/id1488739001",
          targetType: "_blank",
          altText: "ios mobile",
        },
        {
          image: ImageConfig.footer.androidDevice,
          targetPath:
            "https://play.google.com/store/apps/details?id=ahaflix.tv&pli=1",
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
      targetPath: "/support/contact-us",
      targetType: "_self",
    },
  ],
  socialLinks: {
    title: "Connect_with_us",
    list: [
      {
        image: ImageConfig.socialIcons.facebook,
        targetPath: "https://www.facebook.com/ahavideoIN",
        targetType: "_blank", // _blank, _self,
        altText: "facebook",
      },
      {
        image: ImageConfig.socialIcons.instagram,
        targetPath: "https://www.instagram.com/ahavideoin/",
        targetType: "_blank", // _blank, _self,
        altText: "instagram",
      },
      {
        image: ImageConfig.socialIcons.twitter,
        targetPath: "https://x.com/ahavideoIN",
        targetType: "_blank", // _blank, _self,
        altText: "twitter",
      },
      // {
      //   image: ImageConfig.socialIcons.youtube,
      //   targetPath: "https://www.youtube.com/channel/UCJesCx0t-hgHC2Mjlas8zPg",
      //   targetType: "_blank", // _blank, _self,
      //   altText: "youtube",
      // },
      // {
      //   image: ImageConfig.socialIcons.linkedin,
      //   targetPath: "https://www.linkedin.com/company/wassa-tv/",
      //   targetType: "_blank", // _blank, _self,
      //   altText: "linkedin",
      // },
    ],
  },
};

export default footerData;
