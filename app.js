const productList = document.querySelector("#product-list");

async function showProducts() {
  try {
    const response = await fetch("./products.json");
    if (!response.ok) {
      throw new Error(`상품 목록을 불러오지 못했습니다: ${response.status}`);
    }

    const products = await response.json();
    productList.replaceChildren();

    for (const product of products) {
      const card = document.createElement("article");
      card.className = "product-card";

      const art = document.createElement("div");
      art.className = "product-art";
      art.setAttribute("aria-hidden", "true");
      art.textContent = "✳";

      const info = document.createElement("div");
      info.className = "product-info";

      const name = document.createElement("h3");
      name.textContent = product.name;

      const price = document.createElement("p");
      price.textContent = `${product.price.toLocaleString("ko-KR")}원`;

      info.append(name, price);
      card.append(art, info);
      productList.append(card);
    }
  } catch (error) {
    productList.replaceChildren();
    const message = document.createElement("p");
    message.className = "status-message";
    message.textContent = "상품을 불러오지 못했어요. 로컬 서버에서 다시 열어 주세요.";
    productList.append(message);
    console.error(error);
  }
}

showProducts();
