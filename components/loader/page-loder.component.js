import styles from "@/components/loader/loader.module.scss";
import { ImageConfig } from "@/config/ImageConfig";

const PageLoader = () => {

  return (
    <div className={`${styles.page_loader}`}>
      <img
        className={`${styles.icon} rotate`} src={`${ImageConfig.PageLoader.loader}`} 
        alt="rotate"
      />
    </div>
  );
};

export default PageLoader;