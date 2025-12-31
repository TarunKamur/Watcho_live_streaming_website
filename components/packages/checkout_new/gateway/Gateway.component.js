import React, { useCallback } from "react";
import styles from "./Gateway.module.scss";

const Gateway = (props) => {
  const { isSelected, gateway, handleSetGateWay, index } = props;
  const gatewayClick = () => {
    handleSetGateWay(index);
  };
  return (
    <div
      className={
        styles.checkoutpage_payment_option +
        " " +
        (isSelected && styles.selected)
      }
      onClick={gatewayClick}
    >
      {gateway?.name}
    </div>
  );
};

export default Gateway;
