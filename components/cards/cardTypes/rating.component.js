import styles from "@/components/cards/card.module.scss";
import { appConfig } from "@/config/app.config";


export default function Rating ({eleIndex, topValue}) {
  return (
    <div
      className={`${styles.rating_badge} ${eleIndex[1] + 1 > 9 ? `${styles.dg}` : ``}`}
      style={{height:`${topValue}px`}}
    >
      {/* {console.log(eleIndex[1])} */}
      <img src={`${appConfig.staticImagesPath}top10_${eleIndex[1] + 1}.svg`} alt="top_10"/>
      {/* <p>{eleIndex[1] + 1}</p> */}
    </div>
  )  
};