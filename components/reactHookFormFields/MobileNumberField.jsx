import React from "react";
import { CountryDropdown } from "../country-dropdown/country-dropdown.component";
import CustomTextField from "./CustomTextField";
import styles from "./formStyles.module.scss";
/**
 * MobileNumberField is a functional component for rendering a mobile number input field with a country code dropdown.
 *
 * @param {Object} props - The props for the component.
 * @param {string} name - The name of the input field, used for form registration and error handling.
 * @param {string} label - The label text for the input field.
 * @param {function} register - The register function from react-hook-form for registering the input field.
 * @param {Object} errors - The errors object from react-hook-form to access and display validation errors.
 * @param {function} trigger - The trigger function from react-hook-form to manually trigger validation on blur.
 * @param {function} clearErrors - The clearErrors function from react-hook-form to clear errors on focus.
 * @param {function} [validateFunction] - Custom validation function for additional validation logic.
 * @param {string} selectCountry - The currently selected country code.
 * @param {function} [setSelectCountry] - Function to update the selected country code.
 * @param {boolean} props.isMandatory - if field is optional pass isMandatory as false.
 *
 * @returns {JSX.Element} The rendered mobile number input field component.
 */

const MobileNumberField = ({
  name,
  label,
  register,
  errors,
  trigger,
  clearErrors,
  validateFunction,
  selectCountry,
  setSelectCountry = () => {},
  setValue = () => {},
  ...props
}) => {
  return (
    <div className={` ${styles.textField} ${styles.inline} `}>
      <div className={` ${styles.c_dropdown}`}>
        <CountryDropdown
          getcountry={selectCountry}
          changeCountry={(value) => setSelectCountry(value)}
        />
        <span className={` ${styles.label} `}>Country code</span>
      </div>
      <CustomTextField
        name={name}
        label={label}
        customStyle={`inputfield ${styles.mobileNumber} ${styles.has_country_code}`}
        register={register}
        type="number"
        errors={errors}
        trigger={trigger}
        clearErrors={clearErrors}
        validateFunction={validateFunction}
        // length={10}
        onKeyDown={(e) => {
          if ([37, 38, 39, 40, 107, 109, 110, 187, 189, 190].indexOf(e.keyCode) > -1) {
            e.preventDefault();
          }
        }}
        // onKeyDown={(e) => {
        //   const blockedKeys = ['ArrowUp', 'ArrowDown', '=', '-', '+'];

        //   if (blockedKeys.includes(e.key)) {
        //     e.preventDefault();
        //   }
        // }}
        onWheel={(e) => e.target.blur()}
        {...props?.isMandatory}
        sx={{
          '& .MuiOutlinedInput-notchedOutline legend': { width: 0, },
          '& .MuiInputLabel-root': { transition: 'none' } ,
          '& .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiInputLabel-shrink': { opacity: 0, },
          '& .MuiOutlinedInput-notchedOutline': { borderWidth: '1px !important' }
        }}
        onPaste={(e) => {
          e.preventDefault();
          const pasteData = e.clipboardData.getData('text');
          const filteredInput = pasteData.replace(/\D/g, '');
          // e.target.value = filteredInput;
          setValue(name, filteredInput, {
            shouldValidate: true, // It will trigger validation
            shouldDirty: true, // It will update the value in the form state
          });
          const labelElement = e.target.closest(".MuiFormControl-root")?.querySelector("label");
          if (labelElement) {
            labelElement.style.opacity = "0";
          }
        }}

      />
    </div>
  );
};
export default MobileNumberField;
