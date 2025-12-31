/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
import { React, useState } from "react";
import Image from "next/image";
import styles from "@/components/cards/card.module.scss";
import { ImageConfig } from "@/config/ImageConfig";
import { getImagePath } from "@/services/user.service";
import { appConfig } from "@/config/app.config";
import { useStore } from "@/store/store";
import { SheetPosterConstant } from "@/.i18n/locale";
import Link from "next/link";

const SheetPoster = ({
  cardType,
  cardData,
  cWidth,
  CHeight,
  openProgInfoPopUp,
  loaderProp,
  BadgeText,
  sectionInfo,
  removeCard,
  item,
  favEditButton,
}) => {
  const {
    state: { localLang },
  } = useStore();
  const [isDeleted, setIsDeleted] = useState(false);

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
      onClick={(e) => openProgInfoPopUp(cardData,e)}
    >
      <div
        className={`${styles.sheet_poster} ${cardType} ${
          cardData?.display.partnerIcon ? "with_icon" : ""
        }`}
        // onClick={() => {
        //   favEditButton ? () => {} : openProgInfoPopUp(cardData);
        // }}
      >
        <div className={styles.mobile_close_card}>
          {sectionInfo?.sectionData?.sectionInfo?.code == "continue_watching" &&
            appConfig?.carousel?.continue_watching_delete && (
              <>
                <div className={styles.remove_watch_list_gradient} />
                <div className={styles.remove_icon}>
                  <img
                    onClick={(e) =>
                      removeCard(
                        e,
                        item,
                        sectionInfo.index,
                        sectionInfo.curosalData
                      )
                    }
                    src="https://d2ivesio5kogrp.cloudfront.net/static/aastha/images/remove-watchlist.svg"
                    className={styles.remove_watchlist_icon}
                    alt="remove"
                  />
                </div>
              </>
            )}
        </div>
        <div className={`${styles.card_inner}`} style={{ width: cWidth }}>
          <div className={styles.card_header}>
            <Image
              className={styles.main_img}
              loader={loaderProp}
              src={getImagePath(cardData?.display.imageUrl)}
              alt={cardData.display.title}
              width={cWidth || 0}
              height={CHeight || 0}
              onError={({ currentTarget }) => {
                currentTarget.onerror = null; // prevents looping
                currentTarget.srcset = `${ImageConfig.defaultMoviePoster}`;
              }}
            />
            {favEditButton && (
              <>
                <div className={styles.remove_watch_list_gradient} />
                {!isDeleted && (
                  <div className={styles.remove_icon}>
                    <img
                      onClick={(e) => {
                        setIsDeleted(true);
                        removeCard(
                          e,
                          item,
                          sectionInfo.index,
                          sectionInfo.curosalData
                        );
                      }}
                      src="https://d2ivesio5kogrp.cloudfront.net/static/aastha/images/remove-watchlist.svg"
                      className={styles.remove_watchlist_icon}
                      alt="remove"
                    />
                  </div>
                )}

                {!!isDeleted && (
                  <span className={styles.delected_marker}>
                    {SheetPosterConstant[localLang]?.deleted}{" "}
                  </span>
                )}
              </>
            )}
            {!!cardData?.display?.badgeMarker && (
              <BadgeText badgeMarker={cardData.display.badgeMarker} />
            )}
            {!!cardData?.display.partnerIcon && (
              <Image
                loader={loaderProp}
                className={styles.card_epg_image1}
                alt="partner icon"
                height={30}
                width={30}
                src={getImagePath(cardData?.display.partnerIcon)}
                onError={({ currentTarget }) => {
                  currentTarget.onerror = null; // prevents looping
                  currentTarget.srcset = `${ImageConfig.defaultMoviePoster}`;
                }}
              />
            )}
            {!!cardData.display.leftOverTimeMarker && (
              <span
                style={{ color: cardData.display.textLeftColor }}
                className={styles.time}
              >
                {cardData.display.leftOverTimeMarker.value}
              </span>
            )}
            {!!cardData.display.seekMarker &&
              !!cardData.display.seekedValue && (
                <div className={`${styles.seek}`}>
                  <span
                    className={`${styles.status}`}
                    style={{
                      width: `${cardData.display.seekedValue}%`,
                      backgroundColor: cardData.display.bgSeekColor,
                    }}
                  />
                </div>
              )}
          </div>
          <div className={styles.card_footer}>
            <div className={` ${styles.card_in_cont}`}>
              {/* {!!cardData?.display.parentIcon && (
              <span className={` ${styles.cardChannelLogo}`}>
                <Image
                  className={styles.card_channel_image}
                  loader={loaderProp}
                  fill
                  src={getImagePath(cardData?.display.parentIcon)}
                  alt={cardData.display.title}
                  border="0"
                  onError={({ currentTarget }) => {
                    currentTarget.onerror = null; // prevents looping
                    currentTarget.srcset = `${ImageConfig.defaultMoviePoster}`;
                  }}
                />
              </span>
            )} */}
              {cardData?.display?.markers?.filter(
                (item) => item.markerType == "showtitle"
              )[0]?.value == "true" && (
                <div
                  className={` ${styles.card_info} ${styles.has_parent_icon} `}
                >
                  <h3 className={` ${styles.main_title}`}>
                    {cardData?.display.title}{" "}
                  </h3>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Wrapper>
  );
};

export default SheetPoster;
