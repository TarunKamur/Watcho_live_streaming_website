import Link from "next/link";
import styles from "@/components/logo/logo.module.scss";

import { ImageConfig } from "@/config/ImageConfig";

const Logo = ({ children, showLogo }) => {
  return (
    <>
      {showLogo && (
        <Link href="/" aria-label="app logo">
          <img
            alt="logo"
            className={`${styles.logo}`}
            src={ImageConfig?.logo}
          />
        </Link>
      )}
      {children}
    </>
  );
};

export default Logo;
