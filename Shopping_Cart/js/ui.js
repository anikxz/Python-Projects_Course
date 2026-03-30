function renderProducts() {
  const grid = document.getElementById("product-grid");
  grid.innerHTML = "";

  products.forEach((product) => {
    const card = document.createElement("div");
    card.className =
      "bg-white rounded-2xl shadow hover:shadow-lg transition-shadow duration-300 flex flex-col overflow-hidden";

    card.innerHTML = `
      <img src="${product.image}" alt="${product.name}" class="w-full h-48 object-cover" />
      <div class="p-4 flex flex-col flex-1">
        <h3 class="text-lg font-semibold text-gray-800">${product.name}</h3>
        <p class="text-sm text-gray-500 mt-1 flex-1">${product.description}</p>
        <div class="flex items-center justify-between mt-4">
          <span class="text-xl font-bold text-indigo-600">$${product.price.toFixed(2)}</span>
          <button
            onclick="addToCart(${product.id})"
            class="bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-sm font-medium px-4 py-2 rounded-lg transition-all duration-150"
          >
            Add to Cart
          </button>
        </div>
      </div>
    `;

    grid.appendChild(card);
  });
}

function renderCart() {
  const cartItems = document.getElementById("cart-items");
  const emptyMsg = document.getElementById("cart-empty");
  const cartFooter = document.getElementById("cart-footer");
  const totalEl = document.getElementById("cart-total");

  cartItems.innerHTML = "";

  if (cart.length === 0) {
    emptyMsg.classList.remove("hidden");
    cartFooter.classList.add("hidden");
    return;
  }

  emptyMsg.classList.add("hidden");
  cartFooter.classList.remove("hidden");

  cart.forEach((item) => {
    const row = document.createElement("div");
    row.className = "flex items-center gap-3 py-3 border-b border-gray-100 last:border-0";

    row.innerHTML = `
      <img src="${item.image}" alt="${item.name}" class="w-14 h-14 rounded-lg object-cover flex-shrink-0" />
      <div class="flex-1 min-w-0">
        <p class="text-sm font-semibold text-gray-800 truncate">${item.name}</p>
        <p class="text-sm text-indigo-600 font-medium">$${item.price.toFixed(2)}</p>
        <div class="flex items-center gap-2 mt-1">
          <button
            onclick="updateQuantity(${item.id}, ${item.quantity - 1})"
            class="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold text-sm flex items-center justify-center transition"
          >−</button>
          <input
            type="number"
            value="${item.quantity}"
            min="1"
            max="99"
            onchange="updateQuantity(${item.id}, this.value)"
            class="w-12 text-center text-sm border border-gray-200 rounded-lg py-0.5 focus:outline-none focus:ring-1 focus:ring-indigo-400"
          />
          <button
            onclick="updateQuantity(${item.id}, ${item.quantity + 1})"
            class="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold text-sm flex items-center justify-center transition"
          >+</button>
        </div>
      </div>
      <div class="flex flex-col items-end gap-2">
        <p class="text-sm font-bold text-gray-800">$${(item.price * item.quantity).toFixed(2)}</p>
        <button
          onclick="removeFromCart(${item.id})"
          class="text-red-400 hover:text-red-600 transition"
          title="Remove"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    `;

    cartItems.appendChild(row);
  });

  totalEl.textContent = `$${calculateTotal().toFixed(2)}`;
}

function updateCartCount() {
  const count = getCartCount();
  const badge = document.getElementById("cart-count");
  badge.textContent = count;
  badge.classList.toggle("hidden", count === 0);
}

function toggleCart() {
  const sidebar = document.getElementById("cart-sidebar");
  const overlay = document.getElementById("cart-overlay");
  sidebar.classList.toggle("translate-x-full");
  overlay.classList.toggle("hidden");
}

function openCheckoutModal() {
  if (cart.length === 0) {
    showError("Your cart is empty!");
    return;
  }

  const summaryEl = document.getElementById("checkout-summary");
  summaryEl.innerHTML = "";

  cart.forEach((item) => {
    const row = document.createElement("div");
    row.className = "flex justify-between text-sm text-gray-700";
    row.innerHTML = `
      <span>${item.name} × ${item.quantity}</span>
      <span class="font-medium">$${(item.price * item.quantity).toFixed(2)}</span>
    `;
    summaryEl.appendChild(row);
  });

  document.getElementById("checkout-total").textContent = `$${calculateTotal().toFixed(2)}`;
  document.getElementById("checkout-modal").classList.remove("hidden");
}

function closeCheckoutModal() {
  document.getElementById("checkout-modal").classList.add("hidden");
}

function confirmCheckout() {
  closeCheckoutModal();
  toggleCart();
  clearCart();
  showSuccessToast();
}

function showSuccessToast() {
  const toast = document.getElementById("success-toast");
  toast.classList.remove("translate-y-20", "opacity-0");
  setTimeout(() => {
    toast.classList.add("translate-y-20", "opacity-0");
  }, 3000);
}
