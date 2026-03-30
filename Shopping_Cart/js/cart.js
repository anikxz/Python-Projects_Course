let cart = [];

function addToCart(productId) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCart();
  renderCart();
  updateCartCount();
  showCartBadgeAnimation();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCart();
  renderCart();
  updateCartCount();
}

function updateQuantity(productId, quantity) {
  const qty = parseInt(quantity);

  if (isNaN(qty) || qty < 1) {
    showError("Quantity must be at least 1.");
    renderCart();
    return;
  }

  if (qty > 99) {
    showError("Maximum quantity is 99.");
    renderCart();
    return;
  }

  const item = cart.find((i) => i.id === productId);
  if (item) {
    item.quantity = qty;
  }

  saveCart();
  renderCart();
  updateCartCount();
}

function clearCart() {
  if (cart.length === 0) return;
  cart = [];
  saveCart();
  renderCart();
  updateCartCount();
}

function calculateTotal() {
  return cart.reduce((total, item) => total + item.price * item.quantity, 0);
}

function getCartCount() {
  return cart.reduce((count, item) => count + item.quantity, 0);
}

function saveCart() {
  localStorage.setItem("shopping_cart", JSON.stringify(cart));
}

function loadCart() {
  const stored = localStorage.getItem("shopping_cart");
  if (stored) {
    try {
      cart = JSON.parse(stored);
    } catch {
      cart = [];
    }
  }
}

function showError(message) {
  const errorBox = document.getElementById("cart-error");
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
  setTimeout(() => errorBox.classList.add("hidden"), 3000);
}

function showCartBadgeAnimation() {
  const badge = document.getElementById("cart-count");
  badge.classList.add("scale-150");
  setTimeout(() => badge.classList.remove("scale-150"), 200);
}
