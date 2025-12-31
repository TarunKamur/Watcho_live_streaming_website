import React, { useEffect, useState } from 'react';
import Modal from '@mui/material/Modal';
import Typography from '@mui/material/Typography';
import styles from './payments_modal.module.scss';
import { ImageConfig } from '@/environments/chaupal-beta/config/ImageConfig';
import { paymentModal } from '@/.i18n/locale';
import { actions, useStore } from "@/store/store";
 export default function paymentModalPopup({popupData}) {
    const inAppCallBackUrl = popupData?.inAppCallBackUrl;
    const {
       state: {
         localLang,
       },
       dispatch,
     } = useStore();
	const handleClose = (e) => {
        popupData.closeTarget();
    };
	return (
		<div className={styles.common_section}>
			<Modal className={`${styles.payment_section} ${styles.upgrade_watch}`} 
            open={popupData?.isActive ? popupData?.isActive : false }
            onClose={(e) => handleClose(e)}   
            aria-labelledby="modal-modal-title" aria-describedby="modal-modal-description">
				<div className={styles.main_modal}>
					<div className={styles.upgrade_closebtn}>
						<Typography className={styles.close_btn} id="modal-modal-title" variant="h6" component="h2">
							<img src={`${ImageConfig.paymentModal.close_icon}`} alt="closebtn" onClick={()=>handleClose()} />
						</Typography>
					</div>
					<Typography id="modal-modal-description">
						<div className={styles.box_content}>
							<div className={styles.bottom_centered}>
                               {paymentModal?.[localLang]?.Choose_your_mode_of_payment}  
							</div>
							<hr className={styles.seperator} />
							<div className={styles.details}>
                                <div className={styles.content} onClick={()=>popupData.selectPaymentCallBack(`${inAppCallBackUrl}&payment_mode=card`)}>
                                   <p> {paymentModal?.[localLang]?.Card_Payment}  </p>
                                   <div className={styles.pay_with}>
                                        <span> {paymentModal?.[localLang]?.Pay_with_Card}  </span>
                                        <div className={styles.apps}>
                                            <img src={`${ImageConfig.paymentModal.mastercard_thumb}`}/>
                                            <img src={`${ImageConfig.paymentModal.visa_thumb}`}/>
                                            <img src={`${ImageConfig.paymentModal.amex_thumb}`}/>
                                            <img src={`${ImageConfig.paymentModal.rupay_thumb}`}/>
                                        </div>
                                   </div>
                                </div>
                                <div className={styles.content} onClick={()=>popupData.selectPaymentCallBack(`${inAppCallBackUrl}&payment_mode=upi`)}>
                                    <p> {paymentModal?.[localLang]?.UPI_Payment}   </p>
                                    <div className={styles.pay_with}>
                                        <span>  {paymentModal?.[localLang]?.Pay_with_any_UPI}  </span>
                                        <div className={styles.apps}>
                                            <img src={`${ImageConfig.paymentModal.gpay_thumb}`}/>
                                            <img src={`${ImageConfig.paymentModal.phonepe_thumb}`}/>
                                            <img src={`${ImageConfig.paymentModal.paytm_thumb}`}/>
                                            <img src={`${ImageConfig.paymentModal.upi_thumb}`}/>
                                        </div>
                                   </div>
                                </div>
                                <div className={styles.content} onClick={()=>popupData.selectPaymentCallBack(`${inAppCallBackUrl}&payment_mode=${popupData.inAppType}`)}>
                                   <p> {paymentModal?.[localLang]?.Google_Play} </p>
                                   <div className={styles.pay_with}>
                                        <span> {paymentModal?.[localLang]?.Pay_with_Google_Play_app} </span>
                                        <div className={styles.apps}>
                                            <img src={`${ImageConfig.paymentModal.google_play}`}/>
                                        </div>
                                   </div>
                                </div>
                                <div className={styles.subcontent_section}>
                                    <img src={`${ImageConfig.paymentModal.shield_logo}`}/>
                                    <span>  {paymentModal?.[localLang]?.safe_nd_secure_payment}  </span> 
							    </div>
							</div>
						</div>
					</Typography>
				</div>
			</Modal>
		</div >
	);
}