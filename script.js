// ===== PRODUCT DATA =====
const PRODUCTS = [
  { id: "PC-CH-001", name: "Charming Bloom", category: "keychains", price: 59, img: "charming.jpeg" },
  { id: "PC-DN-001", name: "Sweet Donut", category: "keychains", price: 59, img: "donut.jpeg" },
  { id: "PC-PK-001", name: "Pookie Bear", category: "keychains", price: 59, img: "pookie.jpeg" },
  { id: "PC-SF-001", name: "Sunflower Sunshine", category: "keychains", price: 59, img: "sunflower.jpeg.jpeg" },
  { id: "PC-MT-001", name: "Mini Tulip", category: "keychains", price: 59, img: "mini tulip.jpeg" },
  { id: "PC-C1-001", name: "Tree of Life", category: "name-plates", price: 59, img: "tree.jpeg" },
  { id: "PC-C2-001", name: "Flower Pot Plate", category: "pot-plates", price: 59, img: "pot.jpeg" },
  { id: "PC-C3-001", name: "Fragrant Bouquet", category: "bouquets", price: 59, img: "bouquet.jpeg" },
  { id: "PC-C4-001", name: "Rose Garland", category: "name-plates", price: 59, img: "rose.jpeg" },
];

// ===== CONFIGURATION =====
const WHATSAPP_NUMBER = "+918293637962"; // Your WhatsApp number with country code (no + or spaces in URL)

// ===== STATE =====
let cart = JSON.parse(localStorage.getItem("pipeCleanerCart")) || [];
let currentFilter = "all";
let searchQuery = "";

// ===== DOM ELEMENTS =====
const productsGrid = document.getElementById("productsGrid");
const productSearch = document.getElementById("productSearch");
const filterBtns = document.querySelectorAll(".filter-btn");
const productModal = document.getElementById("productModal");
const modalProductImg = document.getElementById("modalProductImg");
const modalProductName = document.getElementById("modalProductName");
const modalProductPrice = document.getElementById("modalProductPrice");
const modalProductId = document.getElementById("modalProductId");
const modalProductDiscount = document.getElementById("modalProductDiscount");
const modalBuyBtn = document.getElementById("modalBuyBtn");
const modalCancelBtn = document.getElementById("modalCancelBtn");
const modalCloseBtn = document.querySelector(".modal-close");
const themeToggle = document.querySelector(".theme-toggle");
const cartItems = document.getElementById("cartItems");
const cartSection = document.querySelector(".cart-section");
const checkoutBtn = document.getElementById("checkoutBtn");

// Floating cart popup elements (created dynamically if not in HTML)
let cartPopup = document.getElementById("cartPopup");

// Initialize snow animation on DOM load
let cartPopupItems = null;
let cartPopupTotal = null;
let cartPopupCheckout = null;

// ===== THEME =====
function initTheme() {
  const savedTheme = localStorage.getItem("theme") || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);
  themeToggle.textContent = savedTheme === "dark" ? "☀️" : "🌙";
  themeToggle.setAttribute("aria-pressed", savedTheme === "dark");
}

// Initialize snow animation
initSnowAnimation();

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", newTheme);
  localStorage.setItem("theme", newTheme);
  themeToggle.textContent = newTheme === "dark" ? "☀️" : "🌙";
  themeToggle.setAttribute("aria-pressed", newTheme === "dark");
}

// ===== RENDER PRODUCTS =====
function renderProducts() {
  const filteredProducts = PRODUCTS.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = currentFilter === "all" || p.category === currentFilter;
    return matchesSearch && matchesFilter;
  });

  productsGrid.innerHTML = "";

  if (filteredProducts.length === 0) {
    productsGrid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">
        <p style="font-size: 1.1rem;">No products found matching your search.</p>
      </div>
    `;
    return;
  }

  filteredProducts.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.dataset.id = product.id;
    card.innerHTML = `
      <div class="product-img">
        <img src="${product.img}" alt="${product.name}" loading="lazy">
      </div>
      <div class="product-info">
        <h3 class="product-name">${product.name}</h3>
        <span class="product-price">₹${product.price}</span>
        <span class="product-id">ID: ${product.id}</span>
        ${product.discount ? `<div class="product-discount">🎁 <span>${product.discount}</span></div>` : ""}
        <div style="display: flex; gap: 8px; margin-top: 12px;">
          <button class="btn-buy add-to-cart-btn" style="flex: 1; background: var(--bg-secondary); color: var(--text); border: 1px solid var(--border);" data-id="${product.id}">Add to Cart</button>
          <button class="btn-buy buy-now-btn" data-id="${product.id}">Buy on WhatsApp</button>
        </div>
      </div>
    `;
    productsGrid.appendChild(card);
  });

  // Add click listeners for product cards (open modal)
  document.querySelectorAll(".product-card").forEach(card => {
    card.addEventListener("click", (e) => {
      if (!e.target.closest("button")) {
        openModal(card.dataset.id);
      }
    });
  });

  // Add to cart buttons
  document.querySelectorAll(".add-to-cart-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      addToCart(btn.dataset.id);
    });
  });

  // Buy now buttons
  document.querySelectorAll(".buy-now-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      buyOnWhatsApp(btn.dataset.id);
    });
  });
}

// ===== MODAL =====
function openModal(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  modalProductImg.src = product.img;
  modalProductImg.alt = product.name;
  modalProductName.textContent = product.name;
  modalProductPrice.textContent = `₹${product.price}`;
  modalProductId.textContent = `Product ID: ${product.id}`;
  modalProductDiscount.innerHTML = product.discount
    ? `<strong>Offer:</strong> <span>${product.discount}</span>`
    : "";

  modalBuyBtn.onclick = () => buyOnWhatsApp(productId);
  productModal.style.display = "flex";
  document.body.style.overflow = "hidden";
}

function closeModal() {
  productModal.style.display = "none";
  document.body.style.overflow = "";
}

modalCloseBtn.addEventListener("click", closeModal);
modalCancelBtn.addEventListener("click", closeModal);
productModal.addEventListener("click", (e) => {
  if (e.target === productModal) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && productModal.style.display === "flex") closeModal();
});

// ===== WHATSAPP =====
function buildWhatsAppMessage(productId, productName, price, discount, quantity = 1) {
  let message = `Hello! I'd like to order:\n\n`;
  message += `*Product Name:* ${productName}\n`;
  message += `*Product ID:* ${productId}\n`;
  message += `*Price:* ₹${price}\n`;
  if (discount) message += `*Discount:* ${discount}\n`;
  message += `*Quantity:* ${quantity}\n`;
  message += `*Total:* ₹${price * quantity}\n\n`;
  message += `Please confirm availability and delivery details. Thank you!`;
  return encodeURIComponent(message);
}

function buildCartWhatsAppMessage() {
  if (cart.length === 0) return "";

  let message = `Hello! I'd like to order the following items:\n\n`;
  let total = 0;

  cart.forEach((item, index) => {
    const product = PRODUCTS.find(p => p.id === item.id);
    if (!product) return;
    const itemTotal = product.price * item.qty;
    total += itemTotal;
    message += `${index + 1}. *${product.name}*\n`;
    message += `   ID: ${product.id}\n`;
    message += `   Price: ₹${product.price} x ${item.qty} = ₹${itemTotal}\n`;
    if (product.discount) message += `   Discount: ${product.discount}\n`;
    message += `\n`;
  });

  message += `*Grand Total: ₹${total}*\n\n`;
  message += `Please confirm availability and delivery details. Thank you!`;
  return encodeURIComponent(message);
}

function openWhatsApp(message) {
  const url = `https://wa.me/${WHATSAPP_NUMBER.replace("+", "")}?text=${message}`;
  window.open(url, "_blank");
}

function buyOnWhatsApp(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  const message = buildWhatsAppMessage(product.id, product.name, product.price, product.discount);
  openWhatsApp(message);
  closeModal();
}

// ===== CART =====
function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const existingItem = cart.find(item => item.id === productId);
  if (existingItem) {
    existingItem.qty += 1;
  } else {
    cart.push({ id: productId, qty: 1 });
  }
  saveCart();
  updateCartUI();
  showCartPopup();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartUI();
}

function updateCartQty(productId, delta) {
  const item = cart.find(item => item.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== productId);
  }
  saveCart();
  updateCartUI();
}

function saveCart() {
  localStorage.setItem("pipeCleanerCart", JSON.stringify(cart));
}

function updateCartUI() {
  // Main cart section
  if (cartItems) {
    if (cart.length === 0) {
      cartItems.innerHTML = `<p style="text-align: center; color: var(--text-muted); padding: 20px;">Your cart is empty</p>`;
      if (checkoutBtn) checkoutBtn.disabled = true;
    } else {
      cartItems.innerHTML = cart.map(item => {
        const product = PRODUCTS.find(p => p.id === item.id);
        if (!product) return "";
        return `
          <div class="cart-item" data-id="${product.id}">
            <div class="cart-item-img">
              <img src="${product.img}" alt="${product.name}">
            </div>
            <div class="cart-item-details">
              <span class="cart-item-name">${product.name}</span>
              <span class="cart-item-price">₹${product.price} × ${item.qty} = ₹${product.price * item.qty}</span>
            </div>
            <div style="display: flex; flex-direction: column; gap: 4px; align-items: flex-end;">
              <button class="cart-qty-btn" data-id="${product.id}" data-delta="-1" aria-label="Decrease quantity">−</button>
              <span style="font-weight: 600; min-width: 24px; text-align: center;">${item.qty}</span>
              <button class="cart-qty-btn" data-id="${product.id}" data-delta="1" aria-label="Increase quantity">+</button>
              <button class="cart-item-remove" data-id="${product.id}" aria-label="Remove item">🗑️</button>
            </div>
          </div>
        `;
      }).join("");

      // Add event listeners for qty buttons and remove
      document.querySelectorAll(".cart-qty-btn").forEach(btn => {
        btn.addEventListener("click", () => updateCartQty(btn.dataset.id, parseInt(btn.dataset.delta)));
      });
      document.querySelectorAll(".cart-item-remove").forEach(btn => {
        btn.addEventListener("click", () => removeFromCart(btn.dataset.id));
      });

      if (checkoutBtn) checkoutBtn.disabled = false;
    }
  }

  // Update cart summary totals
  const subtotal = cart.reduce((sum, item) => {
    const product = PRODUCTS.find(p => p.id === item.id);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);

  document.querySelectorAll(".cart-summary-row.total .cart-summary-value").forEach(el => {
    el.textContent = `₹${subtotal}`;
  });
  document.querySelectorAll("#cartTotal").forEach(el => {
    el.textContent = `₹${subtotal}`;
  });

  // Floating cart popup
  updateCartPopup();
}

function updateCartPopup() {
  if (!cartPopup) return;

  const cartPopupItemsEl = cartPopup.querySelector("#cartPopupItems");
  const cartPopupTotalEl = cartPopup.querySelector("#cartPopupTotal");

  if (cart.length === 0) {
    cartPopup.classList.add("modal-cart-hidden");
    return;
  }

  cartPopup.classList.remove("modal-cart-hidden");

  if (cartPopupItemsEl) {
    cartPopupItemsEl.innerHTML = cart.map(item => {
      const product = PRODUCTS.find(p => p.id === item.id);
      if (!product) return "";
      return `
        <div class="modal-cart-item" data-id="${product.id}">
          <span>${product.name} × ${item.qty}</span>
          <span>₹${product.price * item.qty}</span>
        </div>
      `;
    }).join("");
  }

  const total = cart.reduce((sum, item) => {
    const product = PRODUCTS.find(p => p.id === item.id);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);

  if (cartPopupTotalEl) {
    cartPopupTotalEl.innerHTML = `<span>Total</span><span>₹${total}</span>`;
  }
}

function showCartPopup() {
  if (!cartPopup) createCartPopup();
  updateCartPopup();
}

function createCartPopup() {
  // Create floating cart popup if not in HTML
  cartPopup = document.createElement("div");
  cartPopup.id = "cartPopup";
  cartPopup.className = "modal-cart modal-cart-hidden";
  cartPopup.innerHTML = `
    <h3 class="modal-cart-title">🛒 Your Cart</h3>
    <div id="cartPopupItems" style="max-height: 200px; overflow-y: auto;"></div>
    <div class="modal-cart-total" id="cartPopupTotal"></div>
    <button class="modal-cart-checkout" id="cartPopupCheckout">Checkout on WhatsApp</button>
  `;
  document.body.appendChild(cartPopup);

  cartPopupItems = cartPopup.querySelector("#cartPopupItems");
  cartPopupTotal = cartPopup.querySelector("#cartPopupTotal");
  cartPopupCheckout = cartPopup.querySelector("#cartPopupCheckout");

  cartPopupCheckout.addEventListener("click", checkoutCart);
}

function checkoutCart() {
  if (cart.length === 0) return;
  const message = buildCartWhatsAppMessage();
  openWhatsApp(message);
}

// ===== EVENT LISTENERS =====
function setupEventListeners() {
  // Theme toggle
  themeToggle.addEventListener("click", toggleTheme);

  // Search
  productSearch.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim();
    renderProducts();
  });

  // Filter buttons
  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      renderProducts();
    });
  });

  // Checkout button (main cart section)
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", checkoutCart);
  }

  // Close cart popup when clicking outside (optional)
  document.addEventListener("click", (e) => {
    if (cartPopup && !cartPopup.contains(e.target) && !e.target.closest(".add-to-cart-btn") && !e.target.closest(".btn-buy")) {
      // Keep popup visible for a bit, don't auto-hide immediately
    }
  });
}

// Snow animation
function initSnowAnimation() {
  const canvas = document.getElementById("snowCanvas");
  const ctx = canvas.getContext("2d");

  // Set canvas to full window size
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  // Snowflakes array
  const snowflakes = [];

  // Create snowflakes
  for (let i = 0; i < 150; i++) {
    snowflakes.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 2 + 1,
      speed: Math.random() * 2 + 1,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: Math.random() * 0.5 - 0.25
    });
  }

  function drawSnowflakes() {
    // Draw background
    ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw snowflakes
    ctx.fillStyle = "white";
    ctx.font = "bold";
    for (const flake of snowflakes) {
      ctx.save();
      ctx.translate(flake.x, flake.y);
      ctx.rotate(flake.rotation);
      ctx.fillText("❄", 0, 0);
      ctx.restore();
    }

    // Update positions
    for (const flake of snowflakes) {
      flake.y += flake.speed;
      flake.x += Math.sin(flake.rotation) * flake.speed * 0.5;
      flake.rotation += flake.rotationSpeed;

      // Reset position if it goes off screen
      if (flake.y > canvas.height + 50) {
        flake.y = -50;
        flake.x = Math.random() * canvas.width;
      }
    }
  }

  function animate() {
    drawSnowflakes();
    requestAnimationFrame(animate);
  }

  animate();
}

// Initialize snow animation
initSnowAnimation();

// Add to cart CSS for quantity buttons
const style = document.createElement("style");
style.textContent = `
  .cart-qty-btn {
    width: 24px;
    height: 24px;
    border: 1px solid var(--border);
    background: var(--card);
    border-radius: 4px;
    cursor: pointer;
    font-size: 0.9rem;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--text);
  }
  .cart-qty-btn:hover {
    background: var(--accent);
    color: white;
    border-color: var(--accent);
  }
  .cart-summary-row {
    display: flex;
    justify-content: space-between;
  }
  .cart-summary-row.total {
    font-weight: 700;
    font-size: 1.1rem;
    padding-top: 8px;
    border-top: 1px solid var(--border);
    margin-top: 8px;
  }
  .cart-summary-value {
    font-weight: 600;
  }
`;
document.head.appendChild(style);