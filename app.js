const productList = document.querySelector("#products");
const message = document.querySelector("#message");
const searchInput = document.querySelector("#product-search");

function renderProducts(products, searchTerm = "") {
  productList.replaceChildren();

  const search = searchTerm.trim().toLocaleLowerCase("ko-KR");
  const matchingProducts = products.filter((product) => {
    const name = typeof product.name === "string" ? product.name : String(product.name ?? "");
    return name.toLocaleLowerCase("ko-KR").includes(search);
  });

  if (matchingProducts.length === 0) {
    message.textContent = products.length === 0
      ? "등록된 상품이 없습니다."
      : "검색 결과가 없습니다.";
    return;
  }

  message.textContent = "";

  for (const product of matchingProducts) {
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

    info.append(name, price, addButton);
    item.append(info);
    productList.append(item);
  }
}

let products = [];

searchInput.addEventListener("input", () => {
  renderProducts(products, searchInput.value);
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
    renderProducts(products, searchInput.value);
  } catch (error) {
    productList.replaceChildren();
    message.textContent = "상품 데이터를 불러오지 못했습니다.";
    console.error(error);
  }
}

initializeProducts();
