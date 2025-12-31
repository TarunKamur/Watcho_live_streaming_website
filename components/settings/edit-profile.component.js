/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable react-hooks/exhaustive-deps */
import styles from "@/components/settings/edit-profile.module.scss";
import { actions, useStore } from "@/store/store";
import React, { useEffect } from "react";
import { appConfig } from "@/config/app.config";
import { useRouter } from "next/router";
import usePostApiMutate from "@/hooks/usePostApidata";
import { fromStyle, validateN } from "@/services/utility.service";
import { EditProfileconstant, Settingsconstant } from "@/.i18n/locale";
import { ImageConfig } from "@/config/ImageConfig";
import { unAuthorisedHandler } from "@/services/data-manager.service";
import { useForm } from "react-hook-form";
import dayjs from "dayjs";
import Loader from "../loader/loader.component";
import DynamicFieldsMapper from "../reactHookFormFields/DynamicFieldsMapper";

export default function EditProfile() {
  const {
    state: { userDetails, localLang },
    dispatch,
  } = useStore();
  const {
    mutate: mutateUpdateUserDetails,
    data: apiResponse,
    isLoading,
  } = usePostApiMutate();
  const loopGender = [
    {
      label: `${EditProfileconstant?.[localLang]?.Male}`,
      checked: false,
      value: "M",
    },
    {
      label: `${EditProfileconstant?.[localLang]?.Female}`,
      checked: false,
      value: "F",
    },
    {
      label: `${EditProfileconstant?.[localLang]?.Other}`,
      checked: false,
      value: "O",
    },
  ];
  const router = useRouter();
  const {
    register,
    handleSubmit,
    clearErrors,
    formState: { errors },
    trigger,
    watch,
    formState,
    control,
  } = useForm({
    mode: "onChange",
    shouldFocusError: false,
    defaultValues: {
      name: appConfig?.settings?.editProfile?.name
        ? userDetails?.firstName || ""
        : "",
      firstName: appConfig?.settings?.editProfile?.firstLastName
        ? userDetails?.firstName || ""
        : "",
      lastName: appConfig?.settings?.editProfile?.firstLastName
        ? userDetails?.lastName || ""
        : "",
      mobile: userDetails?.phoneNumber?.split("-")[1] || "",
      age: appConfig?.settings?.editProfile?.age ? userDetails?.age || "" : "",
      dateOfBirth: appConfig?.settings?.editProfile?.dob
        ? userDetails?.dob || ""
        : "",
      gender: userDetails?.gender
        ? loopGender.find((item) => item.value === userDetails.gender)?.value ||
          ""
        : "",
    },
  });

  useEffect(() => {
    const data = apiResponse?.data;
    if (!data) return;

    const { status, response, error } = data;

    let message;
    if (status) {
      message = response.message;
      router.push("/settings");
    } else if (error?.code === 401) {
      message = "Session expired!";
      unAuthorisedHandler();
    } else if (error?.code === -102) {
      message = error?.message;
    }

    dispatch({
      type: actions.NotificationBar,
      payload: { message },
    });
  }, [apiResponse]);

  const onSubmit = (data) => {
    const apiData = {
      first_name: appConfig?.settings?.editProfile?.name
        ? data.name
        : data.firstName,
      last_name: appConfig?.settings?.editProfile?.firstLastName
        ? data.lastName
        : "",
      gender: data.gender,
    };
    if (appConfig?.settings?.editProfile?.age) {
      apiData.age = data.age.toString();
    } else if (appConfig?.settings?.editProfile?.dob) {
      apiData.date_of_birth = data.dateOfBirth.toString();
    }

    const url = `${process.env.initJson.api}/service/api/auth/update/preference`;
    mutateUpdateUserDetails({ url, apiData });
  };

  const validateName = (value) => {
    if (appConfig?.settings?.editProfile?.name) {
      const result = validateN(
        value,
        appConfig.namePattern,
        `${EditProfileconstant?.[localLang]?.Profile_Name}`,
        localLang
      );
      return result?.valid || result.error;
    }
    if (appConfig?.settings?.editProfile?.firstLastName) {
      const fNameResult = validateN(
        value,
        appConfig.namePattern,
        "First Name",
        localLang
      );
      return fNameResult?.valid || fNameResult.error;
    }
    return true;
  };
  const validateLastName = (value) => {
    const lNameResult = validateN(
      value,
      appConfig.namePattern,
      "Last Name",
      localLang
    );
    return lNameResult?.valid || lNameResult.error;
  };

  const validateAge = () => {
    const ageWatch = watch("age");
    if (ageWatch > 100) {
      return "Enter valid age ";
    }
    if (ageWatch >= 18) {
      return true;
    }
    if (ageWatch == "") {
      return `${EditProfileconstant[localLang].Age_Required}`;
    }
    return `${EditProfileconstant[localLang].Age_must_be_at_least}`;
  };

  const handleDatePicker = (timestamp) => {
    const dob = dayjs(timestamp);
    const now = dayjs();
    const age = now.diff(dob, "year");
    if (age >= 18) {
      return true;
    }
    return "You must be at least 18 years old.";
  };
  const fieldsConfig = [
    {
      key: "name",
      label: EditProfileconstant?.[localLang]?.Name,
      name: "name",
      validateFunction: validateName,
      props: {
        inputProps: { maxLength: appConfig.signup.firstNameCharLimit },
        customClassName: styles.editProfileDetails,
      },
      isDisplay:
        appConfig?.settings?.editProfile?.name &&
        !appConfig?.settings?.editProfile?.firstLastName,
      register,
      trigger,
      clearErrors,
      errors,
    },
    {
      key: "firstName",
      label: "First Name*",
      name: "firstName",
      validateFunction: validateName,
      props: {
        inputProps: { maxLength: appConfig.signup.firstNameCharLimit },
        customClassName: styles.editProfileDetails,
      },
      isDisplay:
        !appConfig?.settings?.editProfile?.name &&
        appConfig?.settings?.editProfile?.firstLastName,
      register,
      trigger,
      clearErrors,
      errors,
    },
    {
      key: "lastName",
      label: "Last Name*",
      name: "lastName",
      validateFunction: validateLastName,
      props: {
        inputProps: { maxLength: appConfig.signup.lastNameCharLimit },
        customClassName: styles.editProfileDetails,
      },
      isDisplay:
        !appConfig?.settings?.editProfile?.name &&
        appConfig?.settings?.editProfile?.firstLastName,
      register,
      trigger,
      clearErrors,
      errors,
    },
    // {
    //   key: "mobile",
    //   label: EditProfileconstant?.[localLang]?.Mobile_Number,
    //   name: "mobile",
    //   onWheel: (e) => e.target.blur(),
    //   isDisplay: true,
    //   props: {
    //     disabled: true,
    //     type: "number",
    //     customClassName: styles.editProfileDetails,
    //     inputProps: {
    //       style: { cursor: "not-allowed" },
    //     },
    //   },
    //   register,
    //   trigger,
    //   clearErrors,
    //   errors,
    // },
    {
      key: "age",
      label: EditProfileconstant?.[localLang]?.Age,
      name: "age",
      validateFunction: validateAge,
      props: {
        inputProps: { maxLength: 3, min: 0, fromStyle },
        customClassName: styles.editProfileDetails,
      },
      isDisplay:
        appConfig?.settings?.editProfile?.age &&
        !appConfig?.settings?.editProfile?.dob,
      register,
      trigger,
      clearErrors,
      errors,
    },
    {
      key: "dateOfBirth",
      label: "Date of Birth",
      name: "dateOfBirth",
      validateFunction: handleDatePicker,
      component: "date_picker",
      props: {
        control,
        styles,
        fromStyle,
        appConfig,
      },
      isDisplay:
        !appConfig?.settings?.editProfile?.age &&
        appConfig?.settings?.editProfile?.dob,
      register,
      trigger,
      clearErrors,
      errors,
    },
    {
      key: "Gender",
      label: EditProfileconstant[localLang].Gender,
      name: "gender",
      validationKey: "Gender",
      validateFunction: () => ({}),
      component: "radio_field",
      props: {
        control,
        options: loopGender,
        errors,
        radioColor: "primary",
      },
      isDisplay: true,
      register,
      trigger,
      clearErrors,
      errors,
    },
  ];

  return (
    <div className={`${styles.editProfileCont}`}>
      <h2 className={` ${styles.mobileBack}`}>
        <img
          onClick={() => router.back()}
          alt="back"
          className={` ${styles.back}`}
          src={`${ImageConfig.profile.back}`}
        />
        {EditProfileconstant[localLang].Personal_Details}
      </h2>
      <div className={`${styles.editProfileCen}`}>
        <h4>{EditProfileconstant[localLang].Enter_your_details}</h4>
        <div className={`${styles.editForm}`}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className={styles.editProfileFields}>
              {fieldsConfig.map((field) => (
                <DynamicFieldsMapper field={field} />
              ))}
            </div>
            <div className={` ${styles.btncont} `}>
              <button
                className={` ${styles.button} ${styles.cancel} `}
                type="button"
                onClick={() => router.back()}
              >
                {EditProfileconstant[localLang].Cancel}
              </button>
              <button
                className={` ${styles.button} ${styles.submit} ${!formState.isDirty && styles.disabled} primary`}
                type="submit"
                disabled={!formState.isDirty || !!isLoading}
              >
                {isLoading ? (
                  <Loader type="button" />
                ) : (
                  <div>{EditProfileconstant[localLang].Submit}</div>
                )}
              </button>
            </div>
          </form>
          <div className={`${styles.noteFields}`}>
            {EditProfileconstant[localLang].Note}
          </div>
        </div>
      </div>
    </div>
  );
}
