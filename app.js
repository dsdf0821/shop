import { addItem, removeItem, setQuantity, summarize } from "./cart.js";
import { filterProducts } from "./search.js";
import { loadCart, saveCart } from "./storage.js";

const productList = document.querySelector("#products");
const message = document.querySelector("#message");
const count = document.querySelector("#count");
const searchInput = document.querySelector("#search");
const resetButton = document.querySelector("#reset");
const cartList = document.querySelector("#cart");
const summary = document.querySelector("#summary");

const state = { cart: [] };
let products = [];
let productsLoaded = false;

function renderProducts(productsToShow) {
  productList.replaceChildren();
  count.textContent = `상품 ${productsToShow.length}개`;

  for (const product of productsToShow) {
    const productName = typeof product.name === "string" ? product.name : String(product.name ?? "");
    const item = document.createElement("li");
    item.className = "product-card";

    if (typeof product.image === "string") {
      const image = document.createElement("img");
      image.className = "product-image";
      image.src = product.image;
      image.alt = productName;
      item.append(image);
    }

    const info = document.createElement("div");
    info.className = "product-info";

    const name = document.createElement("h3");
    name.textContent = productName;

    const price = document.createElement("p");
    price.textContent = `${product.price.toLocaleString("ko-KR")}원`;

    const addButton = document.createElement("button");
    addButton.className = "add-button";
    addButton.type = "button";
    addButton.textContent = `${productName} 담기`;
    addButton.addEventListener("click", () => {
      update(() => addItem(state.cart, product.id));
    });

    info.append(name, price, addButton);
    item.append(info);
    productList.append(item);
  }
}

function renderCart() {
  cartList.replaceChildren();
  const totals = summarize(state.cart, products);
  summary.textContent = `소계 ${totals.subtotal.toLocaleString("ko-KR")}원 · 배송비 ${totals.shipping.toLocaleString("ko-KR")}원 · 합계 ${totals.payable.toLocaleString("ko-KR")}원`;

  if (state.cart.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.className = "cart-empty";
    emptyMessage.textContent = "장바구니가 비어 있습니다.";
    cartList.append(emptyMessage);
    return;
  }

  for (const cartItem of state.cart) {
    const product = products.find((item) => item.id === cartItem.productId);
    if (!product) {
      continue;
    }

    const productName = product.name;
    const item = document.createElement("li");
    item.className = "cart-item";

    const productInfo = document.createElement("div");
    productInfo.className = "cart-product-info";

    const name = document.createElement("h3");
    name.textContent = productName;

    const price = document.createElement("p");
    price.textContent = `${product.price.toLocaleString("ko-KR")}원`;
    productInfo.append(name, price);

    const controls = document.createElement("div");
    controls.className = "cart-controls";

    const quantityControl = document.createElement("div");
    quantityControl.className = "cart-quantity-control";

    const quantityId = `cart-quantity-${product.id}`;
    const quantityLabel = document.createElement("label");
    quantityLabel.htmlFor = quantityId;
    quantityLabel.textContent = `${productName} 수량`;

    const quantityInput = document.createElement("input");
    quantityInput.id = quantityId;
    quantityInput.type = "number";
    quantityInput.min = "1";
    quantityInput.max = "99";
    quantityInput.step = "1";
    quantityInput.value = String(cartItem.quantity);
    quantityInput.addEventListener("change", () => {
      update(() => {
        const qty = parseInt(quantityInput.value, 10);
        const item = state.cart.find((i) => i.productId === product.id);
        if (item) {
          item.quantity = qty;
        }
        return state.cart;
      });
    });
    quantityControl.append(quantityLabel, quantityInput);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = `${productName} 삭제`;
    deleteButton.addEventListener("click", () => {
      update(() => removeItem(state.cart, product.id));
    });

    controls.append(quantityControl, deleteButton);
    item.append(productInfo, controls);
    cartList.append(item);
  }
}

function update(change) {
  try {
    state.cart = change();
  } catch (error) {
    if (!(error instanceof RangeError)) {
      throw error;
    }

    message.textContent = `${error.message} (1~99 사이의 정수만 입력할 수 있습니다)`;
    renderCart();
    return;
  }

  saveCart(localStorage, state.cart);
  message.textContent = "";
  renderCart();
}

function updateProductList() {
  if (!productsLoaded) {
    return;
  }

  const scrollX = window.scrollX;
  const scrollY = window.scrollY;
  const filteredProducts = filterProducts(products, searchInput.value);
  renderProducts(filteredProducts);

  if (filteredProducts.length === 0) {
    message.textContent = products.length === 0
      ? "등록된 상품이 없습니다."
      : "검색 결과가 없습니다. 검색 초기화를 눌러 전체 상품을 보세요.";
  } else {
    message.textContent = "";
  }

  window.scrollTo(scrollX, scrollY);
}

searchInput.addEventListener("input", () => {
  updateProductList();
});

resetButton.addEventListener("click", () => {
  searchInput.value = "";
  updateProductList();
});

async function initializeProducts() {
  try {
    const response = await fetch("./products.json");
    if (!response.ok) {
      productList.replaceChildren();
      message.textContent = `상품 데이터를 불러오지 못했습니다. (HTTP ${response.status})`;
      return;
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      productList.replaceChildren();
      message.textContent = "상품 데이터 형식이 올바르지 않습니다.";
      return;
    }

    products = data.filter((product) =>
      product !== null
      && typeof product === "object"
      && Number.isInteger(product.price)
      && product.price >= 0,
    );
    productsLoaded = true;
    updateProductList();
    const { cart, warning } = loadCart(localStorage, products);
    state.cart = cart;
    renderCart();
    if (warning) {
      message.textContent = warning;
    }
  } catch (error) {
    productList.replaceChildren();
    message.textContent = "상품 데이터를 불러오지 못했습니다.";
    console.error(error);
  }
}

renderCart();
initializeProducts();
