const products = [
  {
    id: 1,
    name: "Earrings",
    price: 800,
    image: "earrings.jgp"
  },
  {
    id: 2,
    name: "Necklace",
    price: 375,
    image: "necklace.jpg"
  },
  {
    id: 3,
    name: "Ring",
    price: 750,
    image: "ring.jpg"
  },
  {
    id: 4,
    name: "Plate",
    price: 150,
    image: "plate.jpg"
  }
];

let cart = [];

// COOKIE FUNCTIONS 
function setCookie(name, value, days) {
  const date = new Date();
  date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
  const expires = "expires=" + date.toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)};${expires};path=/`;
}

function getCookie(name) {
  const cookieName = name + "=";
  const decodedCookie = decodeURIComponent(document.cookie);
  const cookieArray = decodedCookie.split(";");

  for (let i = 0; i < cookieArray.length; i++) {
    let cookie = cookieArray[i].trim();
    if (cookie.indexOf(cookieName) === 0) {
      return cookie.substring(cookieName.length);
    }
  }

  return "";
}

function deleteCookie(name) {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
}

// PRICE FORMAT 
function formatPrice(price) {
  return `€${price.toFixed(2)}`;
}

// LOCAL STORAGE: CART 
function saveCartToLocalStorage() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function loadCartFromLocalStorage() {
  const savedCart = localStorage.getItem("cart");

  if (savedCart) {
    cart = JSON.parse(savedCart);
  } else {
    cart = [];
  }
}

// SESSION STORAGE: FONT 
function saveFontPreference() {
  const selectedFont = document.getElementById("fontSelect").value;
  sessionStorage.setItem("fontPreference", selectedFont);
  applyFontPreference();
}

function applyFontPreference() {
  const savedFont = sessionStorage.getItem("fontPreference");

  if (savedFont) {
    document.body.style.fontFamily = savedFont;
    document.getElementById("fontSelect").value = savedFont;
  }
}

// USER NAME IN COOKIES
function saveUserName() {
  const usernameInput = document.getElementById("username");
  const username = usernameInput.value.trim();

  if (username === "") {
    alert("Please enter your name.");
    return;
  }

  setCookie("username", username, 7);
  updateGreeting();
  usernameInput.value = "";
}

function updateGreeting() {
  const username = getCookie("username");
  const greeting = document.getElementById("greeting");

  if (username) {
    greeting.textContent = `Welcome back to Jane's Shop, ${username}!`;
  } else {
    greeting.textContent = "Welcome to the Jane's Shop";
  }
}

// PRODUCT DISPLAY 
function renderProducts() {
  const productCatalog = document.getElementById("productCatalog");
  productCatalog.innerHTML = "";

  for (let i = 0; i < products.length; i++) {
    const product = products[i];

    const card = document.createElement("div");
    card.className = "product-card";

    card.innerHTML = `
      <img src="${product.image}" alt="${product.name}">
      <h3>${product.name}</h3>
      <p>${formatPrice(product.price)}</p>
      <button onclick="addToCart(${product.id})">Add to Cart</button>
    `;

    productCatalog.appendChild(card);
  }
}

// CART FUNCTIONS 
function addToCart(productId) {
  const product = products.find((item) => item.id === productId);

  if (!product) {
    return;
  }

  const existingItem = cart.find((item) => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1
    });
  }

  saveCartToLocalStorage();
  renderCart();
}

function removeFromCart(productId) {
  const itemIndex = cart.findIndex((item) => item.id === productId);

  if (itemIndex === -1) {
    return;
  }

  if (cart[itemIndex].quantity > 1) {
    cart[itemIndex].quantity -= 1;
  } else {
    cart.splice(itemIndex, 1);
  }

  saveCartToLocalStorage();
  renderCart();
}

function clearCart() {
  cart = [];
  localStorage.removeItem("cart");
  renderCart();
}

function resetPreferences() {
  sessionStorage.removeItem("fontPreference");
  deleteCookie("username");

  document.body.style.fontFamily = "Arial, sans-serif";
  document.getElementById("fontSelect").value = "Arial";
  document.getElementById("greeting").textContent = "Welcome to the Shop";

  alert("Cart and preferences have been reset.");
  clearCart();
}

function calculateTotal() {
  let total = 0;

  for (let i = 0; i < cart.length; i++) {
    total += cart[i].price * cart[i].quantity;
  }

  return total;
}

function renderCart() {
  const cartItems = document.getElementById("cartItems");
  const emptyCartMessage = document.getElementById("emptyCartMessage");
  const totalPrice = document.getElementById("totalPrice");

  cartItems.innerHTML = "";

  if (cart.length === 0) {
    emptyCartMessage.style.display = "block";
    totalPrice.textContent = formatPrice(0);
    return;
  }

  emptyCartMessage.style.display = "none";

  for (let i = 0; i < cart.length; i++) {
    const item = cart[i];
    const li = document.createElement("li");

    li.innerHTML = `
      ${item.name} - ${formatPrice(item.price)} x ${item.quantity}
      <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
    `;

    cartItems.appendChild(li);
  }

  totalPrice.textContent = formatPrice(calculateTotal());
}

// CACHE / SERVICE WORKER 
async function registerServiceWorker() {
  const cacheMessage = document.getElementById("cacheMessage");

  if ("serviceWorker" in navigator) {
    try {
      await navigator.serviceWorker.register("service-worker.js");
      cacheMessage.textContent =
        "This page uses cached resources to improve loading speed.";
    } catch (error) {
      cacheMessage.textContent =
        "Caching could not be enabled in this browser session.";
    }
  } else {
    cacheMessage.textContent =
      "This browser does not support service workers.";
  }
}

// EVENT LISTENERS 
document.getElementById("saveNameBtn").addEventListener("click", saveUserName);
document.getElementById("saveFontBtn").addEventListener("click", saveFontPreference);
document.getElementById("clearCartBtn").addEventListener("click", clearCart);
document.getElementById("resetPrefsBtn").addEventListener("click", resetPreferences);

// STARTUP
loadCartFromLocalStorage();
applyFontPreference();
updateGreeting();
renderProducts();
renderCart();
registerServiceWorker();