// ==========================================================================
// Techora Storefront — Cart, Filtering, Search & WhatsApp Checkout
// ==========================================================================

const WHATSAPP_NUMBER = "201000000000"; // استبدل الرقم برقم الواتساب الخاص بمتجرك
const STORAGE_KEY = "techora_cart_v1";

let cart = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

const cartCountEl = document.getElementById("cartCount");
const cartItemsContainer = document.getElementById("cartItemsContainer");
const cartTotalEl = document.getElementById("cartTotal");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const toastEl = document.getElementById("toast");

function saveCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  renderCart();
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2500);
}

function openCart() {
  cartDrawer.hidden = false;
  cartOverlay.hidden = false;
}

function closeCart() {
  cartDrawer.hidden = true;
  cartOverlay.hidden = true;
}

function addToCart(product) {
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart();
  showToast(`Added "${product.name}" to cart`);
}

function updateQty(id, delta) {
  const index = cart.findIndex((item) => item.id === id);
  if (index === -1) return;
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  saveCart();
}

function renderCart() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCountEl.textContent = totalItems;
  cartTotalEl.textContent = `$${totalPrice}`;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `<p class="empty-cart-msg">Your cart is currently empty.</p>`;
    return;
  }

  cartItemsContainer.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <div>
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-sub">$${item.price} &times; ${item.qty}</div>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" onclick="updateQty('${item.id}', -1)">-</button>
          <span>${item.qty}</span>
          <button class="qty-btn" onclick="updateQty('${item.id}', 1)">+</button>
        </div>
      </div>
    `
    )
    .join("");
}

// Event Listeners: Add to Cart
document.querySelectorAll(".add-to-cart-btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    const card = e.target.closest(".product-card");
    addToCart({
      id: card.dataset.id,
      name: card.dataset.name,
      price: Number(card.dataset.price),
    });
  });
});

// Cart Drawer Controls
document.getElementById("cartOpenBtn").addEventListener("click", openCart);
document.getElementById("cartCloseBtn").addEventListener("click", closeCart);
document.getElementById("footerCheckoutLink").addEventListener("click", (e) => {
  e.preventDefault();
  openCart();
});
cartOverlay.addEventListener("click", closeCart);

// Category Filter
const filterBtns = document.querySelectorAll(".filter-btn");
const productCards = document.querySelectorAll(".product-card");

function filterProducts(category) {
  filterBtns.forEach((b) => b.classList.toggle("active", b.dataset.category === category));
  productCards.forEach((card) => {
    const match = category === "All" || card.dataset.category === category;
    card.hidden = !match;
  });
}

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => filterProducts(btn.dataset.category));
});

document.querySelectorAll("[data-filter]").forEach((link) => {
  link.addEventListener("click", () => filterProducts(link.dataset.filter));
});

// Search Toggle & Live Search
const searchToggleBtn = document.getElementById("searchToggleBtn");
const searchBarWrap = document.getElementById("searchBarWrap");
const searchInput = document.getElementById("searchInput");

searchToggleBtn.addEventListener("click", () => {
  searchBarWrap.hidden = !searchBarWrap.hidden;
  if (!searchBarWrap.hidden) searchInput.focus();
});

searchInput.addEventListener("input", (e) => {
  const q = e.target.value.toLowerCase().trim();
  productCards.forEach((card) => {
    const name = card.dataset.name.toLowerCase();
    const cat = card.dataset.category.toLowerCase();
    card.hidden = !(name.includes(q) || cat.includes(q));
  });
});

// WhatsApp Checkout Submission
document.getElementById("whatsappCheckoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (cart.length === 0) {
    showToast("Add at least one product first!");
    return;
  }

  const customerName = document.getElementById("customerName").value.trim();
  const customerAddress = document.getElementById("customerAddress").value.trim();
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const lines = [
    `*New Order — Techora*`,
    `Name: ${customerName}`,
    `Address: ${customerAddress}`,
    ``,
    `*Items:*`,
    ...cart.map((item) => `- ${item.name} (x${item.qty}) = $${item.price * item.qty}`),
    ``,
    `*Total: $${total}*`,
  ];

  const encodedMessage = encodeURIComponent(lines.join("\n"));
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`, "_blank");
});

// Newsletter Form
document.getElementById("newsletterForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const emailInput = document.getElementById("newsletterEmail");
  showToast(`Subscribed: ${emailInput.value}`);
  emailInput.value = "";
});

// Initial Render
renderCart();
