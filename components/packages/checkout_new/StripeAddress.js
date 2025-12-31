import React, { useEffect, useState } from "react";
import { CountryDropdown } from "@/components/country-dropdown/country-dropdown.component";
import styles from "./checkout.module.scss";

const StripeAddressComponent = ({
  stripeErrorStatus,
  formData,
  setPayDisabledProp,
}) => {
  const [selectCountry, setSelectCountry] = useState("");
  const [shippingInfo, setShippingInfo] = useState({
    name: "",
    address: "",
    country: "",
    city: "",
    state: "",
  });
  const [errors, setErrors] = useState({
    name: "",
    address: "",
    country: "",
    city: "",
    state: "",
  });

  useEffect(() => {
    if (stripeErrorStatus) {
      setShippingInfo({ ...shippingInfo, country: selectCountry?.code || "" });
    }
  }, [selectCountry, stripeErrorStatus]);

  useEffect(() => {
    formData(shippingInfo);
    validateForm();
  }, [shippingInfo]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setShippingInfo({ ...shippingInfo, [name]: value });
  };

  const handleBlur = (e) => {
    console.log(e);
    const { name, value } = e.target;
    validateField(name, value);
  };

  const validateField = (name, value) => {
    if (!value.trim()) {
      setErrors({
        ...errors,
        [name]: `${name.charAt(0).toUpperCase() + name.slice(1)} is required`,
      });
    } else {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const validateForm = () => {
    let formValid = true;
    const newErrors = { ...errors };
    Object.keys(shippingInfo).forEach((key) => {
      // skipping city and state as they are otpional
      if (key !== "city" && key !== "state") {
        // Check if the trimmed value associated with the current key is falsy
        if (!shippingInfo[key].trim()) {
          // If the trimmed value is falsy (empty string), set formValid to false
          formValid = false;
        } else {
          // If the trimmed value is not falsy, clear any previous errors for this field
          newErrors[key] = "";
        }
      }
    });

    if (!selectCountry) {
      formValid = false;
    }
    setErrors(newErrors);
    setPayDisabledProp(!formValid);
  };

  return (
    stripeErrorStatus && (
      <div className={styles.shipping_info}>
        <div className={styles.form_group}>
          <input
            type="text"
            placeholder="Name as on your card"
            name="name"
            value={shippingInfo.name}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {errors.name && (
            <span className={styles.paymentErrorMsg}>{errors.name}</span>
          )}
        </div>
        <div className={styles.form_group}>
          <input
            type="text"
            placeholder="Street Address"
            name="address"
            value={shippingInfo.address}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {errors.address && (
            <span className={styles.paymentErrorMsg}>{errors.address}</span>
          )}
        </div>
        <div className={`${styles.form_group} ${styles.country_code}`}>
          <CountryDropdown
            getcountry={selectCountry}
            changeCountry={(value) => setSelectCountry(value)}
            isPaymentDropDown
            onBlur={(event) => handleBlur(event)}
          />
          {errors.country && (
            <span className={styles.paymentErrorMsg}>{errors.country}</span>
          )}
        </div>
        <div className={styles.form_group}>
          <input
            type="text"
            placeholder="City (optional)"
            name="city"
            value={shippingInfo.city}
            onChange={handleChange}
          />
          {errors.city && (
            <span className={styles.paymentErrorMsg}>{errors.city}</span>
          )}
        </div>
        <div className={styles.form_group}>
          <input
            type="text"
            placeholder="State (optional)"
            name="state"
            value={shippingInfo.state}
            onChange={handleChange}
          />
          {errors.state && (
            <span className={styles.paymentErrorMsg}>{errors.state}</span>
          )}
        </div>
      </div>
    )
  );
};

export default StripeAddressComponent;
