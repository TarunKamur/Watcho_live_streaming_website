import { useEffect, useState } from "react";
import styles from "@/components/packages/Rentpackages.module.scss";
import Link from "next/link";
import { useRouter } from "next/router";
import { getPagePath } from "@/services/utility.service";
import { appConfig } from "@/config/app.config";
import { getItem } from "@/services/local-storage.service";
import { useStore } from "@/store/store";
import { ImageConfig } from "@/config/ImageConfig";


const isUtUser = getItem("isUtuser");
const Rentpackages = () => {
  const {
      state: { PageData, userDetails, SystemFeature, localLang },
      dispatch,
    } = useStore();
  const router = useRouter();
  const [isSelected, setIsSelected] =useState();
  return (
    <div className={styles.mainContainer}>
      <Link href="/" aria-label="Back Navigation">
          <img
            className={`${styles.backnav}`}
            src={`${ImageConfig.changePassword.leftArrow}`}
            alt="app-logo"
          />
      </Link>
      <div className={styles.heading}>
        <img
          onClick={() => router.back()}
          src={`${ImageConfig.support.helpBackArrow}`}
        />
        <h1>Order Summary</h1>
      </div>
      <div className={styles.Container}>
      <div className={styles.rentContent}>
        <div className={styles.section}>
            <p>Rent A Movie:</p>
            <span>Blackia 2</span>
        </div>
        <div className={styles.content}>
          <div  className={styles.rent_text}>
             <p>Total Rent amount</p>
             <span>Inclusive of taxes</span>
          </div>
          <span>₹69.00</span>
        </div>
      </div>
      <div className={styles.coupon_block}>
        <p>Do you have a coupon? </p>
        <div className={styles.enterCode}>
          <input type="text" placeholder="Enter Coupon Card or Gift Card"/>
          <button>Apply</button>
        </div>
      </div>
      <div className={styles.payment_content} >
        <label>
           <p>Select an option to pay</p>
        <div className={styles.payment_options}>
          <input type="radio"
             checked={isSelected}
             className={styles.radio_input} 
          />
          <div className={styles.payment_title}>
            <p>Payment Gateway</p>
            <span>Payment gateway for subscription</span>
          </div>
        </div>
        </label>  
      </div>
      <div className={styles.bottom_section}>
        <button>Pay Now ₹69.00</button>
      </div>
      </div>
    </div>
  );
};

export default Rentpackages;