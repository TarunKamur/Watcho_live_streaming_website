import React from "react";
import Image from "next/image";
import styles from "@/components/cards/card.module.scss";
import { ImageConfig } from "@/config/ImageConfig";
import { getImagePath } from "@/services/user.service";
import Link from "next/link";

const SquarePoster = ({
  BadgeText,
  cardType,
  cardData,
  cWidth,
  CHeight,
  loaderProp,
  openProgInfoPopUp,
}) => {
  const isDeeplinking =
    !!cardData.template ||
    cardData?.target?.pageAttributes?.isDeeplinking === "true";
  const Wrapper = isDeeplinking ? "div" : Link;
  const wrapperProps = isDeeplinking
    ? {}
    : {
        href: cardData?.target?.path || "#",
        rel: "noopener noreferrer",
        onContextMenu: (e) => e.stopPropagation(),
      };
  return (
    <Wrapper
      {...wrapperProps}
      className={`${styles.card_header}`}
      onClick={() => openProgInfoPopUp(cardData)}
    >
      <div
        className={`${styles.square_poster} ${cardType}`}
        // onClick={() => openProgInfoPopUp(cardData)}
      >
        <Image
          src={getImagePath(cardData?.display.imageUrl)}
          loader={loaderProp}
          alt={cardData.display.title}
          width={cWidth || 0}
          height={CHeight || 0}
          onError={({ currentTarget }) => {
            currentTarget.onerror = null; // prevents looping
            currentTarget.src = `${ImageConfig.defaultdetails}`;
          }}
        />
        <p className={`${styles.title}`}>{cardData?.display?.title}</p>
        {!!cardData?.display?.badgeMarker && (
          <BadgeText badgeMarker={cardData.display.badgeMarker} />
        )}
      </div>
    </Wrapper>
  );
};

export default SquarePoster;
