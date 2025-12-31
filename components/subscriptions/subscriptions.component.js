import React, { useState } from 'react';
import styles from "@/components/subscriptions/subscriptions.module.scss";

// Functional component
export default function Subscitpion () {
 
    const [selectedPackage, setselectedPackage] = useState('pro');

    const handleAgeGroupChange = (event) => {
        setselectedPackage(event.target.value);
    };

 

  return (
    <div className={`${styles.subscitpions_cont_page}`}>
      <div className={`${styles.plans_view}`}>  
        <h1>Subscribe to Start Watching</h1>
        <div className={`${styles.plans_container}`}>
        <div className={`${styles.view_plans_section}`}>
        <div className={styles.packages_section}>
                <div className={styles.packages_group}>
                <div className={`${styles.package_block_section} ${styles.customRadio} ${selectedPackage === 'gold' ? styles.checked : ''}`}>
                        <input
                            type="radio"
                            id="gold"
                            value="gold"
                            className={`${styles.customRadio}`}
                            checked={selectedPackage === 'gold'}
                            onChange={handleAgeGroupChange}
                        />
                        <label htmlFor="gold" className={styles.profile_agegroup_selection_agegroup}>
                        <div className={styles.plans_name}>
                                <h3>Gold</h3><h5>899/ Year</h5>
                            </div>
                               <div className={styles.packdetails_section}>
                                   <ul>
                                        <li><h5>Video</h5><h5>4k UHD</h5></li>
                                        <li><h5>Audio</h5><h5> Stereo </h5></li>
                                        <li><h5>Add Free</h5><h5>No</h5></li>
                                        <li><h5>Watch On</h5><h5>2 Screens</h5></li>
                                   </ul>
                               </div>
                        </label>
                        <div className={styles.checkmark}></div>
                    </div>
                    <div className={`${styles.package_block_section} ${styles.customRadio} ${selectedPackage === 'annualpremium' ? styles.checked : ''}`}>
                        <input
                            type="radio"
                            id="annualpremium"
                            value="annualpremium"
                            className={`${styles.customRadio}`}
                            checked={selectedPackage === 'annualpremium'}
                            onChange={handleAgeGroupChange}
                        />
                        <label htmlFor="annualpremium" className={styles.profile_agegroup_selection_agegroup}>
                        <div className={styles.plans_name}>
                                <h3>Telugu Annual Premium</h3><h5>699/ Year</h5>
                            </div>
                               <div className={styles.packdetails_section}>
                                   <ul>
                                        <li><h5>Video</h5><h5>Full HD</h5></li>
                                        <li><h5>Audio</h5><h5> Stereo </h5></li>
                                        <li><h5>Add Free</h5><h5>No</h5></li>
                                        <li><h5>Watch On</h5><h5>2 Screens</h5></li>
                                   </ul>
                               </div>
                        </label>
                        <div className={styles.checkmark}></div>
                    </div>
                    <div className={`${styles.package_block_section} ${styles.customRadio} ${selectedPackage === 'quarterly' ? styles.checked : ''}`}>
                        <input
                            type="radio"
                            id="quarterly"
                            value="quarterly"
                            className={`${styles.customRadio}`}
                            checked={selectedPackage === 'quarterly'}
                            onChange={handleAgeGroupChange}
                        />
                        <label htmlFor="quarterly" className={styles.profile_agegroup_selection_agegroup}>
                        <div className={styles.plans_name}>
                                <h3>Telugu Quarterly</h3><h5>699 / Year</h5>
                            </div>
                               <div className={styles.packdetails_section}>
                                   <ul>
                                        <li><h5>Video</h5><h5>Full HD</h5></li>
                                        <li><h5>Audio</h5><h5> Stereo </h5></li>
                                        <li><h5>Add Free</h5><h5>No</h5></li>
                                        <li><h5>Watch On</h5><h5>2 Screens</h5></li>
                                   </ul>
                               </div>
                        </label>
                        <div className={styles.checkmark}></div>
                    </div>

                    <div className={`${styles.package_block_section} ${styles.customRadio} ${selectedPackage === 'annual' ? styles.checked : ''}`}>
                        <input
                            type="radio"
                            id="annual"
                            value="annual"
                            className={`${styles.customRadio}`}
                            checked={selectedPackage === 'annual'}
                            onChange={handleAgeGroupChange}
                        />
                        <label htmlFor="annual" className={styles.profile_agegroup_selection_agegroup}>
                        <div className={styles.plans_name}>
                                <h3>Telugu Annual</h3><h5>699 / Year</h5>
                            </div>
                               <div className={styles.packdetails_section}>
                                   <ul>
                                        <li><h5>Video</h5><h5>Full HD</h5></li>
                                        <li><h5>Audio</h5><h5> Stereo </h5></li>
                                        <li><h5>Add Free</h5><h5>No</h5></li>
                                        <li><h5>Watch On</h5><h5>2 Screens</h5></li>
                                   </ul>
                               </div>
                        </label>
                        <div className={styles.checkmark}></div>
                    </div>
                    <div className={`${styles.package_block_section} ${styles.customRadio} ${selectedPackage === 'mobile' ? styles.checked : ''}`}>
                        <input
                            type="radio"
                            id="mobile"
                            value="mobile"
                            className={`${styles.customRadio}`}
                            checked={selectedPackage === 'mobile'}
                            onChange={handleAgeGroupChange}
                        />
                        <label htmlFor="mobile" className={styles.profile_agegroup_selection_agegroup}>
                        <div className={styles.plans_name}>
                                <h3>Telugu Mobile</h3><h5>699 / Year</h5>
                            </div>
                               <div className={styles.packdetails_section}>
                                   <ul>
                                        <li><h5>Video</h5><h5>Full HD</h5></li>
                                        <li><h5>Audio</h5><h5> Stereo </h5></li>
                                        <li><h5>Add Free</h5><h5>No</h5></li>
                                        <li><h5>Watch On</h5><h5>2 Screens</h5></li>
                                   </ul>
                               </div>
                        </label>
                        <div className={styles.checkmark}></div>
                    </div>

                    

                    <div className={styles.btn_section}>
                    <button type="button" >Subscribe Now</button>
                    </div>
                </div>
                </div>
         
         
        </div>        
        </div>
      </div>
    </div>
  );
};


