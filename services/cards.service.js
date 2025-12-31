export function NoOfCardsToRender(cardType, cardData) {
  // console.log(cardType , cardData?.metadata?.size?.value == "big");
  const isBigSize = cardData?.metadata?.size?.value === "big";
  if (cardType == "square_poster") {
    return {
      1650: {
        slidesPerView: isBigSize ? 10 : 10,
        slidesPerGroup: isBigSize ? 10 : 10,
        cardsPerGridRow: isBigSize ? 10 : 10,
        cardPaddingGrid: isBigSize ? 6 : 6,
        gridPadding: isBigSize ? 51 : 51,
      },
      1440: {
        slidesPerView: isBigSize ? 9 : 9,
        slidesPerGroup: isBigSize ? 9 : 9,
        cardsPerGridRow: isBigSize ? 9 : 9,
        cardPaddingGrid: isBigSize ? 6 : 6,
        gridPadding: isBigSize ? 51 : 51,
      },
      1300: {
        slidesPerView: isBigSize ? 8 : 8,
        slidesPerGroup: isBigSize ? 8 : 8,
        cardsPerGridRow: isBigSize ? 8 : 8,
        cardPaddingGrid: isBigSize ? 6 : 6,
        gridPadding: isBigSize ? 48 : 48,
      },
      1024: {
        slidesPerView: isBigSize ? 7 : 7,
        slidesPerGroup: isBigSize ? 7 : 7,
        cardsPerGridRow: isBigSize ? 7 : 7,
        cardPaddingGrid: isBigSize ? 6 : 6,
        gridPadding: isBigSize ? 20 : 20,
      },
      920: {
        slidesPerView: isBigSize ? 6 : 6,
        slidesPerGroup: isBigSize ? 6 : 6,
        cardsPerGridRow: isBigSize ? 6 : 6,
        cardPaddingGrid: isBigSize ? 6 : 6,
        gridPadding: isBigSize ? 20 : 20,
      },
      767: {
        slidesPerView: isBigSize ? 5 : 5,
        slidesPerGroup: isBigSize ? 5 : 5,
        cardsPerGridRow: isBigSize ? 5 : 5,
        cardPaddingGrid: isBigSize ? 6 : 6,
        gridPadding: isBigSize ? 30 : 30,
      },
      576: {
        slidesPerView: isBigSize ? 4 : 4,
        slidesPerGroup: isBigSize ? 4 : 4,
        cardsPerGridRow: isBigSize ? 4 : 4,
        cardPaddingGrid: isBigSize ? 7 : 7,
        gridPadding: isBigSize ? 20 : 20,
      },
      480: {
        slidesPerView: isBigSize ? 4 : 4,
        slidesPerGroup: isBigSize ? 4 : 4,
        cardsPerGridRow: isBigSize ? 4 : 4,
        cardPaddingGrid: isBigSize ? 3 : 3,
        gridPadding: isBigSize ? 12 : 12,
      },
      320: {
        slidesPerView: isBigSize ? 3 : 3,
        slidesPerGroup: isBigSize ? 3 : 3,
        cardsPerGridRow: isBigSize ? 3 : 3,
        cardPaddingGrid: isBigSize ? 3 : 3,
        gridPadding: isBigSize ? 12 : 12,
      },
    };
  }
  switch (cardType) {
    case "sheet_poster":
    case "overlay_poster":
    case "overlayIcon_poster":
    case "network_poster":
    case "content_poster":
    case "expands_poster":
    case "expands_preview_poster":
    case "large_poster":
    case "live_poster":
      return {
        1650: {
          slidesPerView: isBigSize ? 5 : 6,
          slidesPerGroup: isBigSize ? 5 : 6,
          cardsPerGridRow: isBigSize ? 5 : 6,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 51,
        },
        1300: {
          slidesPerView: isBigSize ? 4 : 5,
          slidesPerGroup: isBigSize ? 4 : 5,
          cardsPerGridRow: isBigSize ? 4 : 5,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 48,
        },
        1199: {
          slidesPerView: isBigSize ? 3 : 4,
          slidesPerGroup: isBigSize ? 3 : 4,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 48,
        },
        1024: {
          slidesPerView: isBigSize ? 3 : 4,
          slidesPerGroup: isBigSize ? 3 : 4,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 23,
        },
        767: {
          slidesPerView: isBigSize ? 3 : 4,
          slidesPerGroup: isBigSize ? 3 : 4,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 3 : 4,
          gridPadding: 16,
        },
        576: {
          slidesPerView: isBigSize ? 2 : 3,
          slidesPerGroup: isBigSize ? 2 : 3,
          cardsPerGridRow: isBigSize ? 2 : 3,
          cardPaddingGrid: isBigSize ? 3 : 4,
          gridPadding: 20,
        },
        200: {
          slidesPerView: 2.1,
          slidesPerGroup: 2.1,
          cardsPerGridRow: 2,
          cardPaddingGrid: 4,
          gridPadding: 12,
        },
      };
    case "expand_poster":
      return {
        1650: {
          slidesPerView: isBigSize ? 5 : 6,
          slidesPerGroup: isBigSize ? 5 : 6,
          cardsPerGridRow: isBigSize ? 5 : 6,
          cardPaddingGrid: isBigSize ? 5 : 7,
          gridPadding: 51,
        },
        1300: {
          slidesPerView: isBigSize ? 4 : 5,
          slidesPerGroup: isBigSize ? 4 : 5,
          cardsPerGridRow: isBigSize ? 4 : 5,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 48,
        },
        1199: {
          slidesPerView: isBigSize ? 3 : 4,
          slidesPerGroup: isBigSize ? 3 : 4,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 23,
        },
        1024: {
          slidesPerView: isBigSize ? 2 : 3,
          slidesPerGroup: isBigSize ? 2 : 3,
          cardsPerGridRow: isBigSize ? 2 : 3,
          cardPaddingGrid: isBigSize ? 3 : 4,
          gridPadding: 20,
        },
        767: {
          slidesPerView: isBigSize ? 2 : 3,
          slidesPerGroup: isBigSize ? 2 : 3,
          cardsPerGridRow: isBigSize ? 2 : 3,
          cardPaddingGrid: isBigSize ? 3 : 4,
          gridPadding: 16,
        },
        576: {
          slidesPerView: isBigSize ? 1 : 2,
          slidesPerGroup: isBigSize ? 1 : 2,
          cardsPerGridRow: isBigSize ? 1 : 3,
          cardPaddingGrid: isBigSize ? 3 : 4,
          gridPadding: 20,
        },
        200: {
          slidesPerView: isBigSize ? 1 : 2,
          slidesPerGroup: isBigSize ? 1 : 2,
          cardsPerGridRow: isBigSize ? 1 : 2,
          cardPaddingGrid: isBigSize ? 3 : 4,
          gridPadding: 12,
        },
      };
    case "expand_action_poster":
    case "roller_poster":
      return {
        1650: {
          slidesPerView: isBigSize ? 7 : 8,
          slidesPerGroup: isBigSize ? 7 : 8,
          cardsPerGridRow: isBigSize ? 7 : 8,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 51,
        },
        1440: {
          slidesPerView: isBigSize ? 6 : 7,
          slidesPerGroup: isBigSize ? 6 : 7,
          cardsPerGridRow: isBigSize ? 6 : 7,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 51,
        },
        1300: {
          slidesPerView: isBigSize ? 6 : 7,
          slidesPerGroup: isBigSize ? 6 : 7,
          cardsPerGridRow: isBigSize ? 6 : 7,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 48,
        },
        1024: {
          slidesPerView: isBigSize ? 5 : 6,
          slidesPerGroup: isBigSize ? 5 : 6,
          cardsPerGridRow: isBigSize ? 5 : 6,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 20,
        },
        920: {
          slidesPerView: isBigSize ? 4 : 5,
          slidesPerGroup: isBigSize ? 4 : 5,
          cardsPerGridRow: isBigSize ? 4 : 5,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 20,
        },
        767: {
          slidesPerView: isBigSize ? 4 : 5,
          slidesPerGroup: isBigSize ? 4 : 5,
          cardsPerGridRow: isBigSize ? 4 : 5,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 30,
        },
        576: {
          slidesPerView: isBigSize ? 3 : 4,
          slidesPerGroup: isBigSize ? 3 : 4,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 20,
        },
        480: {
          slidesPerView: isBigSize ? 3 : 4,
          slidesPerGroup: isBigSize ? 3 : 4,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 3 : 4,
          gridPadding: 12,
        },
        320: {
          slidesPerView: isBigSize ? 2 : 3,
          slidesPerGroup: isBigSize ? 2 : 3,
          cardsPerGridRow: isBigSize ? 2 : 3,
          cardPaddingGrid: isBigSize ? 3 : 4,
          gridPadding: 12,
        },
      };
    case "roller_poster_big":
      return {
        1650: {
          slidesPerView: isBigSize ? 6 : 6,
          slidesPerGroup: isBigSize ? 6 : 6,
          cardsPerGridRow: isBigSize ? 6 : 6,
          cardPaddingGrid: isBigSize ? 5 : 7,
          gridPadding: 51,
        },
        1440: {
          slidesPerView: isBigSize ? 5 : 5,
          slidesPerGroup: isBigSize ? 5 : 5,
          cardsPerGridRow: isBigSize ? 5 : 5,
          cardPaddingGrid: isBigSize ? 5 : 5,
          gridPadding: 48,
        },
        1300: {
          slidesPerView: isBigSize ? 5 : 5,
          slidesPerGroup: isBigSize ? 5 : 5,
          cardsPerGridRow: isBigSize ? 5 : 5,
          cardPaddingGrid: isBigSize ? 5 : 5,
          gridPadding: 20,
        },
        1024: {
          slidesPerView: isBigSize ? 4 : 5,
          slidesPerGroup: isBigSize ? 4 : 5,
          cardsPerGridRow: isBigSize ? 4 : 5,
          cardPaddingGrid: isBigSize ? 5 : 10,
          gridPadding: 20,
        },
        920: {
          slidesPerView: isBigSize ? 3 : 4,
          slidesPerGroup: isBigSize ? 3 : 4,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 5 : 6,
          gridPadding: 20,
        },
        767: {
          slidesPerView: isBigSize ? 3 : 4,
          slidesPerGroup: isBigSize ? 3 : 4,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 5 : 6,
          gridPadding: 50,
        },
        576: {
          slidesPerView: isBigSize ? 3 : 3,
          slidesPerGroup: isBigSize ? 3 : 3,
          cardsPerGridRow: isBigSize ? 3 : 3,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 40,
        },
        480: {
          slidesPerView: isBigSize ? 3 : 3,
          slidesPerGroup: isBigSize ? 3 : 3,
          cardsPerGridRow: isBigSize ? 3 : 3,
          cardPaddingGrid: isBigSize ? 3 : 5,
          gridPadding: 20,
        },
        320: {
          slidesPerView: isBigSize ? 2 : 2,
          slidesPerGroup: isBigSize ? 2 : 2,
          cardsPerGridRow: isBigSize ? 2 : 2,
          cardPaddingGrid: isBigSize ? 3 : 4,
          gridPadding: 20,
        },
      };
      
    case "icon_poster":
      return {
        1650: {
          slidesPerView: isBigSize ? 8 : 9,
          slidesPerGroup: isBigSize ? 7 : 8,
          cardsPerGridRow: isBigSize ? 7 : 8,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 51,
        },
        1440: {
          slidesPerView: isBigSize ? 8 : 9,
          slidesPerGroup: isBigSize ? 6 : 7,
          cardsPerGridRow: isBigSize ? 6 : 7,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 51,
        },
        1300: {
          slidesPerView: isBigSize ? 9 : 11,
          slidesPerGroup: isBigSize ? 8 : 9,
          cardsPerGridRow: isBigSize ? 8 : 9,
          cardPaddingGrid: isBigSize ? 8 : 9,
          gridPadding: 50,
        },
        1024: {
          slidesPerView: isBigSize ? 7 : 8,
          slidesPerGroup: isBigSize ? 5 : 6,
          cardsPerGridRow: isBigSize ? 5 : 6,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 20,
        },
        920: {
          slidesPerView: isBigSize ? 6 : 7,
          slidesPerGroup: isBigSize ? 4 : 5,
          cardsPerGridRow: isBigSize ? 4 : 5,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 20,
        },
        767: {
          slidesPerView: isBigSize ? 5.3 : 6.3,
          slidesPerGroup: isBigSize ? 4 : 5,
          cardsPerGridRow: isBigSize ? 4 : 5,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 30,
        },
        576: {
          slidesPerView: isBigSize ? 3.3 : 4.3,
          slidesPerGroup: isBigSize ? 3 : 4,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 20,
        },
        480: {
          slidesPerView: isBigSize ? 2.3 : 3.3,
          slidesPerGroup: isBigSize ? 2 : 3,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 3 : 4,
          gridPadding: 12,
        },
        320: {
          slidesPerView: isBigSize ? 2 : 3,
          slidesPerGroup: isBigSize ? 2 : 3,
          cardsPerGridRow: isBigSize ? 2 : 3,
          cardPaddingGrid: isBigSize ? 3 : 4,
          gridPadding: 12,
        },
      };
    case "edge_poster":
      return {
        1650: {
          slidesPerView: isBigSize ? 6 : 7,
          slidesPerGroup: isBigSize ? 7 : 8,
          cardsPerGridRow: isBigSize ? 7 : 8,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 51,
        },
        1440: {
          slidesPerView: isBigSize ? 5 : 6,
          slidesPerGroup: isBigSize ? 6 : 7,
          cardsPerGridRow: isBigSize ? 6 : 7,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 51,
        },
        1300: {
          slidesPerView: isBigSize ? 5 : 6,
          slidesPerGroup: isBigSize ? 8 : 9,
          cardsPerGridRow: isBigSize ? 8 : 9,
          cardPaddingGrid: isBigSize ? 8 : 9,
          gridPadding: 50,
        },
        1024: {
          slidesPerView: isBigSize ? 5 : 6,
          slidesPerGroup: isBigSize ? 5 : 6,
          cardsPerGridRow: isBigSize ? 5 : 6,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 20,
        },
        920: {
          slidesPerView: isBigSize ? 4 : 5,
          slidesPerGroup: isBigSize ? 4 : 5,
          cardsPerGridRow: isBigSize ? 4 : 5,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 8,
        },
        767: {
          slidesPerView: isBigSize ? 4.4 : 5.4,
          slidesPerGroup: isBigSize ? 4 : 5,
          cardsPerGridRow: isBigSize ? 4 : 5,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 4,
        },
        576: {
          slidesPerView: isBigSize ? 3.3 : 4.3,
          slidesPerGroup: isBigSize ? 3 : 4,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 20,
        },
        480: {
          slidesPerView: isBigSize ? 3.3 : 4.3,
          slidesPerGroup: isBigSize ? 2 : 3,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 3 : 4,
          gridPadding: 12,
        },
        320: {
          slidesPerView: isBigSize ? 1.1 : 2.2,
          slidesPerGroup: isBigSize ? 1 : 2,
          cardsPerGridRow: isBigSize ? 1 : 2,
          cardPaddingGrid: isBigSize ? 3 : 4,
          gridPadding: 12,
        },
      };
    case "circle_poster":
      return {
        1650: {
          slidesPerView: isBigSize ? 10 : 12,
          slidesPerGroup: isBigSize ? 10 : 12,
          cardsPerGridRow: isBigSize ? 10 : 12,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 51,
        },
        1440: {
          slidesPerView: isBigSize ? 9 : 11,
          slidesPerGroup: isBigSize ? 9 : 11,
          cardsPerGridRow: isBigSize ? 9 : 11,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 51,
        },
        1300: {
          slidesPerView: isBigSize ? 9 : 11,
          slidesPerGroup: isBigSize ? 9 : 11,
          cardsPerGridRow: isBigSize ? 9 : 11,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 48,
        },
        1199: {
          slidesPerView: isBigSize ? 8 : 10,
          slidesPerGroup: isBigSize ? 8 : 10,
          cardsPerGridRow: isBigSize ? 7 : 8,
          cardPaddingGrid: isBigSize ? 8 : 10,
          gridPadding: 23,
        },
        1024: {
          slidesPerView: isBigSize ? 4 : 5,
          slidesPerGroup: isBigSize ? 4 : 5,
          cardsPerGridRow: isBigSize ? 4 : 5,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 20,
        },
        991: {
          slidesPerView: isBigSize ? 3 : 4,
          slidesPerGroup: isBigSize ? 3 : 4,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 30,
        },
        767: {
          slidesPerView: isBigSize ? 3 : 4,
          slidesPerGroup: isBigSize ? 3 : 4,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 30,
        },
        576: {
          slidesPerView: isBigSize ? 2 : 3,
          slidesPerGroup: isBigSize ? 2 : 3,
          cardsPerGridRow: isBigSize ? 2 : 3,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 20,
        },
        480: {
          slidesPerView: isBigSize ? 2 : 3,
          slidesPerGroup: isBigSize ? 2 : 3,
          cardsPerGridRow: isBigSize ? 2 : 3,
          cardPaddingGrid: isBigSize ? 3 : 4,
          gridPadding: 12,
        },
        200: {
          slidesPerView: isBigSize ? 2 : 3,
          slidesPerGroup: isBigSize ? 2 : 3,
          cardsPerGridRow: isBigSize ? 2 : 3,
          cardPaddingGrid: isBigSize ? 3 : 4,
          gridPadding: 12,
        },
      };
    case "expand_roller_poster":
      return {
        1650: {
          slidesPerView: isBigSize ? 7 : 8,
          slidesPerGroup: isBigSize ? 7 : 8,
          cardsPerGridRow: isBigSize ? 7 : 8,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 51,
        },
        1440: {
          slidesPerView: isBigSize ? 6 : 7,
          slidesPerGroup: isBigSize ? 6 : 7,
          cardsPerGridRow: isBigSize ? 6 : 7,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 51,
        },
        1300: {
          slidesPerView: isBigSize ? 6 : 7,
          slidesPerGroup: isBigSize ? 6 : 7,
          cardsPerGridRow: isBigSize ? 6 : 7,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 48,
        },
        1199: {
          slidesPerView: isBigSize ? 6 : 7,
          slidesPerGroup: isBigSize ? 6 : 7,
          cardsPerGridRow: isBigSize ? 6 : 7,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 23,
        },
        1024: {
          slidesPerView: isBigSize ? 4 : 5,
          slidesPerGroup: isBigSize ? 4 : 5,
          cardsPerGridRow: isBigSize ? 4 : 5,
          cardPaddingGrid: isBigSize ? 4 : 7,
          gridPadding: 20,
        },
        991: {
          slidesPerView: isBigSize ? 3 : 5,
          slidesPerGroup: isBigSize ? 3 : 5,
          cardsPerGridRow: isBigSize ? 3 : 5,
          cardPaddingGrid: isBigSize ? 3 : 7,
          gridPadding: 30,
        },
        767: {
          slidesPerView: isBigSize ? 3 : 4,
          slidesPerGroup: isBigSize ? 3 : 4,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 30,
        },
        576: {
          slidesPerView: isBigSize ? 3 : 4,
          slidesPerGroup: isBigSize ? 3 : 4,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 20,
        },
        480: {
          slidesPerView: isBigSize ? 2 : 3,
          slidesPerGroup: isBigSize ? 2 : 3,
          cardsPerGridRow: isBigSize ? 2 : 3,
          cardPaddingGrid: isBigSize ? 3 : 4,
          gridPadding: 12,
        },
        200: {
          slidesPerView: isBigSize ? 2 : 3,
          slidesPerGroup: isBigSize ? 2 : 3,
          cardsPerGridRow: isBigSize ? 2 : 3,
          cardPaddingGrid: isBigSize ? 3 : 4,
          gridPadding: 12,
        },
      };
      case "shorts_roller_poster":
        return {
          1650: {
            slidesPerView: isBigSize ? 7 : 8,
            slidesPerGroup: isBigSize ? 7 : 8,
            cardsPerGridRow: isBigSize ? 7 : 8,
            cardPaddingGrid: isBigSize ? 6 : 7,
            gridPadding: 51,
          },
          1440: {
            slidesPerView: isBigSize ? 6 : 7,
            slidesPerGroup: isBigSize ? 6 : 7,
            cardsPerGridRow: isBigSize ? 6 : 7,
            cardPaddingGrid: isBigSize ? 6 : 7,
            gridPadding: 51,
          },
          1300: {
            slidesPerView: isBigSize ? 6 : 7,
            slidesPerGroup: isBigSize ? 6 : 7,
            cardsPerGridRow: isBigSize ? 6 : 7,
            cardPaddingGrid: isBigSize ? 6 : 7,
            gridPadding: 48,
          },
          1199: {
            slidesPerView: isBigSize ? 6 : 7,
            slidesPerGroup: isBigSize ? 6 : 7,
            cardsPerGridRow: isBigSize ? 6 : 7,
            cardPaddingGrid: isBigSize ? 6 : 7,
            gridPadding: 23,
          },
          1024: {
            slidesPerView: isBigSize ? 4 : 5,
            slidesPerGroup: isBigSize ? 4 : 5,
            cardsPerGridRow: isBigSize ? 4 : 5,
            cardPaddingGrid: isBigSize ? 4 : 7,
            gridPadding: 20,
          },
          991: {
            slidesPerView: isBigSize ? 3 : 5,
            slidesPerGroup: isBigSize ? 3 : 5,
            cardsPerGridRow: isBigSize ? 3 : 5,
            cardPaddingGrid: isBigSize ? 3 : 7,
            gridPadding: 30,
          },
          767: {
            slidesPerView: isBigSize ? 3 : 4,
            slidesPerGroup: isBigSize ? 3 : 4,
            cardsPerGridRow: isBigSize ? 3 : 4,
            cardPaddingGrid: isBigSize ? 6 : 7,
            gridPadding: 30,
          },
          576: {
            slidesPerView: isBigSize ? 3 : 4,
            slidesPerGroup: isBigSize ? 3 : 4,
            cardsPerGridRow: isBigSize ? 3 : 4,
            cardPaddingGrid: isBigSize ? 6 : 7,
            gridPadding: 20,
          },
          480: {
            slidesPerView: isBigSize ? 2 : 3,
            slidesPerGroup: isBigSize ? 2 : 3,
            cardsPerGridRow: isBigSize ? 2 : 3,
            cardPaddingGrid: isBigSize ? 3 : 4,
            gridPadding: 12,
          },
          200: {
            slidesPerView: isBigSize ? 2 : 3,
            slidesPerGroup: isBigSize ? 2 : 3,
            cardsPerGridRow: isBigSize ? 2 : 3,
            cardPaddingGrid: isBigSize ? 3 : 4,
            gridPadding: 12,
          },
        };
    case "promo_poster":
      return {
        1650: {
          slidesPerView: isBigSize ? 1 : 1,
          slidesPerGroup: isBigSize ? 1 : 1,
          cardsPerGridRow: isBigSize ? 1 : 1,
          cardPaddingGrid: isBigSize ? 7 : 7,
          gridPadding: 51,
        },
        1440: {
          slidesPerView: isBigSize ? 1 : 1,
          slidesPerGroup: isBigSize ? 1 : 1,
          cardsPerGridRow: isBigSize ? 1 : 1,
          cardPaddingGrid: isBigSize ? 7 : 7,
          gridPadding: 51,
        },
        1300: {
          slidesPerView: isBigSize ? 1 : 1,
          slidesPerGroup: isBigSize ? 1 : 1,
          cardsPerGridRow: isBigSize ? 1 : 1,
          cardPaddingGrid: isBigSize ? 7 : 7,
          gridPadding: 48,
        },
        1199: {
          slidesPerView: isBigSize ? 1 : 1,
          slidesPerGroup: isBigSize ? 1 : 1,
          cardsPerGridRow: isBigSize ? 1 : 1,
          cardPaddingGrid: isBigSize ? 5 : 10,
          gridPadding: 23,
        },
        1024: {
          slidesPerView: isBigSize ? 1 : 1,
          slidesPerGroup: isBigSize ? 1 : 1,
          cardsPerGridRow: isBigSize ? 1 : 1,
          cardPaddingGrid: isBigSize ? 7 : 7,
          gridPadding: 20,
        },
        991: {
          slidesPerView: isBigSize ? 1 : 1,
          slidesPerGroup: isBigSize ? 1 : 1,
          cardsPerGridRow: isBigSize ? 1 : 1,
          cardPaddingGrid: isBigSize ? 1 : 1,
          gridPadding: 30,
        },
        767: {
          slidesPerView: isBigSize ? 1 : 1,
          slidesPerGroup: isBigSize ? 1 : 1,
          cardsPerGridRow: isBigSize ? 1 : 1,
          cardPaddingGrid: isBigSize ? 7 : 7,
          gridPadding: 30,
        },
        576: {
          slidesPerView: isBigSize ? 1 : 1,
          slidesPerGroup: isBigSize ? 1 : 1,
          cardsPerGridRow: isBigSize ? 1 : 1,
          cardPaddingGrid: isBigSize ? 7 : 7,
          gridPadding: 20,
        },
        480: {
          slidesPerView: isBigSize ? 1 : 1,
          slidesPerGroup: isBigSize ? 1 : 1,
          cardsPerGridRow: isBigSize ? 1 : 1,
          cardPaddingGrid: isBigSize ? 4 : 4,
          gridPadding: 12,
        },
        200: {
          slidesPerView: isBigSize ? 1 : 1,
          slidesPerGroup: isBigSize ? 1 : 1,
          cardsPerGridRow: isBigSize ? 1 : 1,
          cardPaddingGrid: isBigSize ? 4 : 4,
          gridPadding: 12,
        },
      };
    case "top10_portrait_poster":
      return {
        1900: {
          slidesPerView: 6,
          slidesPerGroup: 6,
          cardsPerGridRow: 6,
          cardPaddingGrid: 7,
          gridPadding: 51,
          spaceBetween: 120
        },
        1650: {
          slidesPerView: 6,
          slidesPerGroup: 6,
          cardsPerGridRow: 6,
          cardPaddingGrid: 7,
          gridPadding: 51,
          spaceBetween: 100
        },
        1440: {
          slidesPerView: 5,
          slidesPerGroup: 5,
          cardsPerGridRow: 5,
          cardPaddingGrid: 7,
          gridPadding: 51,
          spaceBetween: 100
        },
        1300: {
          slidesPerView: isBigSize ? 5 : 5,
          slidesPerGroup: isBigSize ? 5 : 5,
          cardsPerGridRow: isBigSize ? 5 : 5,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 48,
          spaceBetween: 100
        },
        1024: {
          slidesPerView: isBigSize ? 4 : 5,
          slidesPerGroup: isBigSize ? 4 : 5,
          cardsPerGridRow: isBigSize ? 4 : 5,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 20,
          spaceBetween: 85
        },
        920: {
          slidesPerView: isBigSize ? 3 : 4,
          slidesPerGroup: isBigSize ? 3 : 4,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 20,
          spaceBetween: 80
        },
        767: {
          slidesPerView: isBigSize ? 3 : 4,
          slidesPerGroup: isBigSize ? 3 : 4,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 30,
          spaceBetween: 70
        },
        576: {
          slidesPerView: isBigSize ? 2 : 3,
          slidesPerGroup: isBigSize ? 2 : 3,
          cardsPerGridRow: isBigSize ? 2 : 3,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 20,
          spaceBetween: 70
        },
        480: {
          slidesPerView: 2,
          slidesPerGroup: 2,
          cardsPerGridRow: 2,
          cardPaddingGrid: 4,
          gridPadding: 12,
          spaceBetween: 75
        },
        320: {
          slidesPerView: 2,
          slidesPerGroup: 2,
          cardsPerGridRow: 2,
          cardPaddingGrid: 4,
          gridPadding: 12,
          spaceBetween: 75
        },
      };

      case "top10_landscape_poster":
      return {
        1920: {
          slidesPerView: 4,
          slidesPerGroup: 4,
          cardsPerGridRow: 4,
          cardPaddingGrid: 7,
          gridPadding: 51,
          spaceBetween: 100
        },
        1650: {
          slidesPerView: 4,
          slidesPerGroup: 4,
          cardsPerGridRow: 4,
          cardPaddingGrid: 7,
          gridPadding: 51,
          spaceBetween: 80
        },
        1300: {
          slidesPerView: 4,
          slidesPerGroup: 4,
          cardsPerGridRow: 4,
          cardPaddingGrid: 7,
          gridPadding: 48,
          spaceBetween: 70
        },
        1199: {
          slidesPerView: 4,
          slidesPerGroup: 4,
          cardsPerGridRow: 4,
          cardPaddingGrid: 7,
          gridPadding: 23,
          spaceBetween: 60
        },
        1024: {
          slidesPerView: 3,
          slidesPerGroup: 3,
          cardsPerGridRow: 3,
          cardPaddingGrid: 7,
          gridPadding: 20,
          spaceBetween: 80
        },
        767: {
          slidesPerView: 3,
          slidesPerGroup: 3,
          cardsPerGridRow: 3,
          cardPaddingGrid: 4,
          gridPadding: 16,
          spaceBetween: 60
        },
        576: {
          slidesPerView: 2.2,
          slidesPerGroup: 2.2,
          cardsPerGridRow: 3,
          cardPaddingGrid: 4,
          gridPadding: 20,
          spaceBetween: 50
        },
        200: {
          slidesPerView: 1.5,
          slidesPerGroup: 1.5,
          cardsPerGridRow: 2,
          cardPaddingGrid: 4,
          gridPadding: 12,
          spaceBetween: 50
        },
      };
      
    default:
      return {
        1650: {
          slidesPerView: isBigSize ? 5 : 6,
          slidesPerGroup: isBigSize ? 5 : 6,
          cardsPerGridRow: isBigSize ? 5 : 6,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 51,
        },
        1300: {
          slidesPerView: isBigSize ? 4 : 5,
          slidesPerGroup: isBigSize ? 4 : 5,
          cardsPerGridRow: isBigSize ? 4 : 5,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 48,
        },
        1199: {
          slidesPerView: isBigSize ? 3 : 4,
          slidesPerGroup: isBigSize ? 3 : 4,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 23,
        },
        1024: {
          slidesPerView: isBigSize ? 3 : 4,
          slidesPerGroup: isBigSize ? 3 : 4,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 6 : 7,
          gridPadding: 20,
        },
        767: {
          slidesPerView: isBigSize ? 3 : 4,
          slidesPerGroup: isBigSize ? 3 : 4,
          cardsPerGridRow: isBigSize ? 3 : 4,
          cardPaddingGrid: isBigSize ? 3 : 4,
          gridPadding: 16,
        },
        576: {
          slidesPerView: isBigSize ? 2 : 3,
          slidesPerGroup: isBigSize ? 2 : 3,
          cardsPerGridRow: isBigSize ? 2 : 3,
          cardPaddingGrid: isBigSize ? 3 : 4,
          gridPadding: 20,
        },
        200: {
          slidesPerView: isBigSize ? 1.1 : 2.1,
          slidesPerGroup: isBigSize ? 1.1 : 2.1,
          cardsPerGridRow: isBigSize ? 1 : 2,
          cardPaddingGrid: isBigSize ? 3 : 4,
          gridPadding: 12,
        },
      };
  }
}

export function cardsRatio(cardType) {
  switch (cardType) {
    case "sheet_poster":
    case "top10_landscape_poster":
    case "large_poster":
    case "overlay_poster":
    case "network_poster":
    case "expands_poster":
    case "overlayIcon_poster":
    case "content_poster":
    case "live_poster":
      return 0.5625;
    case "roller_poster":
    case "expand_roller_poster":
    case "shorts_roller_poster":
    case "expand_action_poster":
    case "top10_portrait_poster":
    case "roller_poster_big":
      return 1.5;
    case "icon_poster":
    case "square_poster":
    case "circle_poster":
    case "edge_poster":
      return 1;
    case "promo_poster":
      return 0.15625;
    default:
      return 0.5625;
  }
}

export const getAvaliableCardTypes = () => [
  "sheet_poster",
  "overlay_poster",
  "expand_poster",
  "overlayIcon_poster",
  "network_poster",
  "content_poster",
  "expands_preview_poster",
  "expands_poster",
  "large_poster",
  "icon_poster",
  "circle_poster",
  "square_poster",
  "edge_poster",
  "expand_roller_poster",
  "shorts_roller_poster",
  "roller_poster",
  "promo_poster",
  "expand_action_poster",
  "live_poster",
  "top10_landscape_poster",
  "top10_portrait_poster",
  "roller_poster_big",
];
