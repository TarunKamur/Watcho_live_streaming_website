import React, { useState, useEffect } from "react";
import styles from "@/components/artist/artist.module.scss";
import { actions, useStore } from "@/store/store";
import { getAbsolutePath } from "@/services/user.service";
import { useRouter } from "next/router";
import { ImageConfig } from "@/config/ImageConfig";

const Artist = () => {
  const {
    state: { PageData, navigateFrom },
    dispatch,
  } = useStore();
  const [detailsObj, setDetailsobj] = useState({});

  function getImagePath(path) {
    try {
      return !!path ? getAbsolutePath(path) : "";
    } catch (e) {}
  }

  const detailObject = () => {
    let details = {};
    let bgImage = PageData.data.map((data) => {
      if (data.paneType === "content") {
        let bg = data.content.backgroundImage;
        details.title = data.content.title;
         details.bgImage = getImagePath(bg);
         if(data?.content?.dataRows?.[0]?.elements.length > 0){
          data?.content?.dataRows?.[0]?.elements?.map((element)=>{
            if(element.elementSubtype == 'bgImage'){
              details.backgroundImage = getImagePath(element.data);
            }
          })
         }
      }
    });
    setDetailsobj(details);
  };

  useEffect(() => {
    detailObject();
  }, [PageData]);
  
  
  const router = useRouter();
  const onback = () => {
    router.push(navigateFrom || "/search");
  }

  return (
    <div className={`${styles.content_partner_section}`}>
      <div className={`${styles.partner_banner}`}>
        <div className={`${styles.backnav_section}`}>
          <img onClick={onback} src={`${ImageConfig.mobileHeader.leftArrow}`} alt="Back Icon" />
          <h2>{detailsObj?.title}</h2>
        </div>
        <img src={getImagePath(detailsObj?.backgroundImage)} alt="partner_bannr" />
      </div>         
    </div>
  );
};

export default Artist;