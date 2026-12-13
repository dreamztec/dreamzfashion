export const ORIGIN_BOOT_SKU = "DFK-FTW-001";
export const ORIGIN_ORDER_NAME = "Boot of Many Colours — Origin six-piece collection";
export const ORIGIN_ITEMS = [
  {
    "name": "Boot of Many Colours",
    "detail": "One pair · Signature multicolour lace-up boots",
    "image": "/img/origin-many-colours/boot.webp"
  },
  {
    "name": "Slide of Many Colours",
    "detail": "One pair · Coordinated open-toe leather slides",
    "image": "/img/origin-many-colours/slide.jpeg"
  },
  {
    "name": "Belt of Many Colours",
    "detail": "One · Matching leather belt",
    "image": "/img/origin-many-colours/belt.jpeg"
  },
  {
    "name": "Bracelet of Many Colours",
    "detail": "One · Matching leather wrist accessory",
    "image": "/img/origin-many-colours/bracelet.jpeg"
  },
  {
    "name": "Purse of Many Colours",
    "detail": "One · Men's zip wristlet",
    "image": "/img/origin-many-colours/purse.jpeg"
  },
  {
    "name": "Wallet of Many Colours",
    "detail": "One · Matching bifold wallet",
    "image": "/img/origin-many-colours/wallet.jpeg"
  }
] as const;
export const ORIGIN_CONTENTS = ORIGIN_ITEMS.map(item => item.name);
export const ORIGIN_DESCRIPTION = "The signature Boot of Many Colours is offered as the six-piece DREAMZ Origin collection: one pair of boots, one pair of slides, one belt, one bracelet, one men's purse and one wallet. Coordinated in the house's Many Colours palette. All six products are included in one collection price; no separate accessory charge. This is a presale collection; confirm fit, accessory measurements and production and delivery arrangements with DREAMZ before payment.";
export const ORIGIN_DELIVERY = "Presale collection: production and delivery dates, footwear sizes, belt and bracelet measurements and destination charges are confirmed with DREAMZ before payment. International delivery requires a separate quotation.";
