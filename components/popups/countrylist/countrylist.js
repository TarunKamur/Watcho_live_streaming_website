import React, { useEffect, useRef, useState } from "react";
import { Dialog } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import styles from "./countrylist.module.scss";
import { ImageConfig } from "@/config/ImageConfig";

export default function CountrylistPopup({ popupData, CountryList, countryName = "" }) {
  const handleClose = (e) => {
    e.preventDefault();
    popupData.closeTarget();
  };
  const shareDialog = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!e.target.closest(`.${styles.main_modal}`)) {
      handleClose(e);
    }
  };
  return (
    <Dialog
      open={popupData.isActive ? popupData.isActive : false}
      onClose={(e) => handleClose(e)}
      onClick={(e) => shareDialog(e)}
    >
      <div className={styles.sharecontent_modal}>
        <div className={styles.main_modal}>
          <div className={styles.modal_wrapper}>
            <div className={styles.modal_content}>
              <CloseIcon
                className={`${styles.cross_icon}`}
                onClick={handleClose}
              ></CloseIcon>
              <h2 className={styles.modal_title}>
                The plan will allow you to watch premium content in {countryName} and {CountryList.split(",").length} more countries:
              </h2>
             <img src={`${ImageConfig.countrylistpopup?.countrylistpopupdivider}`} alt="divider" />
              
              <ul>
                {CountryList.split(",").map((country) =>
                <li>{country}</li>
                )}
              </ul>
              
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
