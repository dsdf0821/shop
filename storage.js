import { isValidQuantity } from "./cart.js";

export const STORAGE_KEY = "baram-cart";

export function saveCart(storage, cart) {
  storage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

export function loadCart(storage, products) {
  let parsed;

  try {
    parsed = JSON.parse(storage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return {
      cart: [],
      warning: "저장된 장바구니를 읽지 못해 비웠습니다.",
    };
  }

  if (!Array.isArray(parsed)) {
    return {
      cart: [],
      warning: "저장된 장바구니 형식이 달라 비웠습니다.",
    };
  }

  const validProductIds = new Set(products.map((product) => product.id));
  const cart = [];
  let hasInvalidItem = false;

  for (const item of parsed) {
    const isValidItem = item !== null
      && typeof item === "object"
      && validProductIds.has(item.productId)
      && isValidQuantity(item.quantity);

    if (isValidItem) {
      cart.push({ productId: item.productId, quantity: item.quantity });
    } else {
      hasInvalidItem = true;
    }
  }

  return {
    cart,
    warning: hasInvalidItem ? "일부 항목이 올바르지 않아 제외했습니다." : null,
  };
}
