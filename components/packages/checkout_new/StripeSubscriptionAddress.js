import React, { useEffect, useState } from "react";
import { CountryDropdown } from "@/components/country-dropdown/country-dropdown.component";
import styles from "./checkout.module.scss";

const StripeAddressComponent = ({
  stripeErrorStatus = true,
  formData,
  setPayDisabledProp,
}) => {
  const [selectCountry, setSelectCountry] = useState("");
  const [shippingInfo, setShippingInfo] = useState({
    address: "",
    country: "",
    city: "",
    state: "",
    postal_code: "",
  });
  const [errors, setErrors] = useState({
    address: "",
    country: "",
    city: "",
    state: "",
    postal_code: "",
  });
  const [touched, setTouched] = useState({
    address: false,
    country: false,
    city: false,
    state: false,
    postal_code: false,
  });

  useEffect(() => {
    if (stripeErrorStatus) {
      setShippingInfo({ ...shippingInfo, country: selectCountry?.code || "" });
    }
  }, [selectCountry, stripeErrorStatus]);

  useEffect(() => {
    validateForm();
  }, [shippingInfo]);

  const handleChange = (e) => {
    const { name, value } = e.target;
  
    // If the field is postal_code, ensure it is numeric and limit to 5 characters
    if (name === "postal_code") {
      // Remove non-digit characters
      const numericValue = value.replace(/\D/g, '');
  
      // Update state with numeric value, limited to 5 characters
      setShippingInfo({
        ...shippingInfo,
        [name]: numericValue.slice(0, 5),
      });
    } else {
      setShippingInfo({ ...shippingInfo, [name]: value });
    }
  };
  

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched({ ...touched, [name]: true });
    validateField(name, value);
  };

  const validateField = (name, value) => {
    if (!value.trim()) {
      setErrors({
        ...errors,
        [name]: `${name.charAt(0).toUpperCase() + name.slice(1)} is required`,
      });
    } else if (name === "postal_code" && value.trim().length < 5) {
      setErrors({
        ...errors,
        postal_code: "Postal Code must be at least 5 characters long",
      });
    } else {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const validateForm = () => {
    let formValid = true;
    const newErrors = {};

    Object.keys(shippingInfo).forEach((key) => {
        // Trim the value to remove any leading or trailing spaces
        const value = shippingInfo[key].trim();
        
        // Check for empty fields
        if (!value) {
            formValid = false;
            newErrors[key] = `${key.charAt(0).toUpperCase() + key.slice(1)} is required`;
        } else if (key === "postal_code" && value.length !== 5) {
            // Check if postal code is exactly 5 digits long
            formValid = false;
            newErrors.postal_code = "Postal Code must be exactly 5 digits long";
        }
    });

    // Check if the country is selected
    if (!selectCountry) {
        formValid = false;
        newErrors.country = "Country is required";
    }

    setErrors(newErrors);
    setPayDisabledProp(!formValid);

    // Only call formData if the form is valid (no errors)
    if (formValid) {
        console.log(shippingInfo);
        formData(shippingInfo);
    }
};



  return (
    stripeErrorStatus && (
      <div className={styles.shipping_info}>
        <div className={styles.form_group}>
          <input
            type="text"
            placeholder="Street Address"
            name="address"
            value={shippingInfo.address}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {touched.address && errors.address && (
            <span className={styles.paymentErrorMsg}>{errors.address}</span>
          )}
        </div>
        <div className={`${styles.form_group} ${styles.country_code}`}>
          <CountryDropdown
            getcountry={selectCountry}
            changeCountry={(value) => setSelectCountry(value)}
            isPaymentDropDown
            onBlur={(event) => {
              setTouched({ ...touched, country: true });
              handleBlur(event);
            }}
          />
          {touched.country && errors.country && (
            <span className={styles.paymentErrorMsg}>{errors.country}</span>
          )}
        </div>
        <div className={styles.form_group}>
          <input
            type="text"
            placeholder="City"
            name="city"
            value={shippingInfo.city}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {touched.city && errors.city && (
            <span className={styles.paymentErrorMsg}>{errors.city}</span>
          )}
        </div>
        <div className={styles.form_group}>
          <input
            type="text"
            placeholder="State"
            name="state"
            value={shippingInfo.state}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {touched.state && errors.state && (
            <span className={styles.paymentErrorMsg}>{errors.state}</span>
          )}
        </div>
        <div className={styles.form_group}>
          <input
            type="text"
            placeholder="Postal Code"
            name="postal_code"
            pattern="\d*"
            maxLength="5"
            value={shippingInfo.postal_code}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {touched.postal_code && errors.postal_code && (
            <span className={styles.paymentErrorMsg}>{errors.postal_code}</span>
          )}
        </div>
      </div>
    )
  );
};

export default StripeAddressComponent;
