
const imageIds = [
  "photo-1523170335258-f5ed11844a49",
  "photo-1524592094714-0f0654e20314",
  "photo-1523275335684-37898b6baf30",
  "photo-1547996160-81dfa63595aa",
  "photo-1524805444758-089113d48a6d",
  "photo-1508685096489-7aacd43bd3b1",
  "photo-1434056886845-dac89ffe9b56",
  "photo-1539874754764-5a96559165b0",
  "photo-1542496658-e33a6d0d50f6",
  "photo-1526045431048-f857369baa09"
];

const categories = ["Мужские", "Женские", "Спортивные", "Классические"];

const styles = [
  "Royal Gold", "Black Edition", "Classic Silver", "Golden Luxury",
  "Ocean Blue", "Prestige", "Diamond Style", "Modern Steel",
  "Elegant Time", "Royal Black"
];

const descriptions = [
  "Стильный дизайн и качественные материалы.",
  "Элегантные часы для особенных моментов.",
  "Современный аксессуар на каждый день.",
  "Премиальный внешний вид и комфорт."
];

const products = Array.from({ length: 100 }, (_, i) => ({
  id: i + 1,
  name: styles[i % styles.length] + " " + (i + 1),
  category: categories[i % categories.length],
  price: 350 + (i % 10) * 125 + Math.floor(i / 10) * 30,
  image: `https://images.unsplash.com/${imageIds[i % imageIds.length]}?auto=format&fit=crop&w=700&q=85`,
  description: descriptions[i % descriptions.length]
}));

const grid = document.getElementById("productsGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");
const resultsCount = document.getElementById("resultsCount");

let cart = JSON.parse(localStorage.getItem("shopixCart")) || [];

function formatPrice(price) {
  return price.toLocaleString("ru-RU") + " сомони";
}

function renderProducts() {
  const search = searchInput.value.toLowerCase().trim();
  const category = categoryFilter.value;
  const sort = sortFilter.value;

  let filtered = products.filter(product => {
    const matchesSearch =
      product.name.toLowerCase().includes(search) ||
      product.category.toLowerCase().includes(search);

    const matchesCategory =
      category === "Все" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  if (sort === "cheap") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sort === "expensive") {
    filtered.sort((a, b) => b.price - a.price);
  }

  resultsCount.textContent = `Найдено товаров: ${filtered.length}`;

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty-message">Ничего не найдено. Попробуйте другой запрос.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(product => `
    <article class="product-card">
      <div class="product-image">
        <img
          src="${product.image}"
          alt="${product.name}"
          loading="lazy"
          onerror="this.src='https://placehold.co/600x600/181816/c9a45c?text=SHOPIX+WATCH'"
        >
        <span class="product-tag">${product.category}</span>
      </div>
      <div class="product-info">
        <span class="product-category">SHOPIX COLLECTION</span>
        <h3>${product.name}</h3>
        <p class="product-description">${product.description}</p>
        <div class="product-bottom">
          <span class="price">${formatPrice(product.price)}</span>
          <button class="add-button" onclick="addToCart(${product.id})">
            + В корзину
          </button>
        </div>
      </div>
    </article>
  `).join("");
}

function saveCart() {
  localStorage.setItem("shopixCart", JSON.stringify(cart));
  updateCart();
}

function addToCart(id) {
  const product = products.find(item => item.id === id);
  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCart();
  document.getElementById("cartOverlay").classList.add("open");
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
}

function updateCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartTotal").textContent = formatPrice(total);

  const cartItems = document.getElementById("cartItems");

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="empty-message">Корзина пока пуста.</p>';
    return;
  }

  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}">
      <div class="cart-item-info">
        <strong>${item.name}</strong>
        <small>${item.quantity} × ${formatPrice(item.price)}</small>
      </div>
      <button class="remove-button" onclick="removeFromCart(${item.id})">
        Удалить
      </button>
    </div>
  `).join("");
}

searchInput.addEventListener("input", renderProducts);
categoryFilter.addEventListener("change", renderProducts);
sortFilter.addEventListener("change", renderProducts);

document.getElementById("cartButton").addEventListener("click", () => {
  document.getElementById("cartOverlay").classList.add("open");
});

document.getElementById("closeCart").addEventListener("click", () => {
  document.getElementById("cartOverlay").classList.remove("open");
});

document.getElementById("cartOverlay").addEventListener("click", event => {
  if (event.target.id === "cartOverlay") {
    event.currentTarget.classList.remove("open");
  }
});

document.getElementById("orderButton").addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Сначала добавьте часы в корзину!");
    return;
  }

  alert("Спасибо за интерес к SHOPIX WATCH! Это демонстрационный заказ. Реальная оплата пока не подключена.");
});

renderProducts();
updateCart();
