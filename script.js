// ===== Warenkorb-Logik mit Mengen, Entfernen, MwSt =====

const VAT_RATE = 0.19; // 19% Mehrwertsteuer

// cart: { [name]: { price: number, qty: number } }
let cart = {};

const CART_KEY = "ts_cart_v1";

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function loadCart() {
  const raw = localStorage.getItem(CART_KEY);
  if (raw) {
    try {
      cart = JSON.parse(raw) || {};
    } catch {
      cart = {};
    }
  }
}


// Wird von den Buttons in index.html aufgerufen:
// addToCart('Produktname', 13.99)
function addToCart(name, price) {
  if (!cart[name]) {
    cart[name] = { price: Number(price), qty: 0 };
  }
  cart[name].qty += 1;

  updateCartCount();
  renderCart();
  saveCart();

}

// Hilfsfunktionen
function updateCartCount() {
  const count = Object.values(cart).reduce((sum, item) => sum + item.qty, 0);
  document.getElementById("cart-count").innerText = count;
}

function increaseQty(name) {
  cart[name].qty += 1;
  updateCartCount();
  renderCart();
  saveCart();

}

function decreaseQty(name) {
  cart[name].qty -= 1;

  if (cart[name].qty <= 0) {
    delete cart[name];
  }

  updateCartCount();
  renderCart();
  saveCart();

}

function removeItem(name) {
  delete cart[name];
  updateCartCount();
  renderCart();
  saveCart();

}

function formatEuro(value) {
  // z.B. 12.3 -> "12,30€"
  return value.toFixed(2).replace(".", ",") + "€";
}

function renderCart() {
  const list = document.getElementById("cart-list");
  const totalEl = document.getElementById("cart-total");

  // Falls der Bereich noch nicht existiert (Sicherheit)
  if (!list || !totalEl) return;

  list.innerHTML = "";

  const items = Object.entries(cart); // [ [name, {price, qty}], ... ]

  let subtotal = 0;

  items.forEach(([name, item]) => {
    const lineTotal = item.price * item.qty;
    subtotal += lineTotal;

    const li = document.createElement("li");
    li.innerHTML = `
      <span>
        <strong>${name}</strong><br>
        <small>${formatEuro(item.price)} / Stück</small>
      </span>

      <span style="display:flex; gap:6px; align-items:center;">
        <button onclick="decreaseQty('${escapeQuotes(name)}')">−</button>
        <strong>${item.qty}</strong>
        <button onclick="increaseQty('${escapeQuotes(name)}')">+</button>
        <button onclick="removeItem('${escapeQuotes(name)}')" title="Entfernen">✖</button>
      </span>
    `;

    list.appendChild(li);
  });

  const vat = subtotal * VAT_RATE;
  const total = subtotal + vat;

  // Wir zeigen jetzt: Zwischensumme, MwSt, Gesamt
  totalEl.innerHTML = `
    <div>Zwischensumme: <strong>${formatEuro(subtotal)}</strong></div>
    <div>MwSt (19%): <strong>${formatEuro(vat)}</strong></div>
    <div>Gesamt: <strong>${formatEuro(total)}</strong></div>
  `;
}

// Damit Produktnamen mit ' (Apostroph) kein HTML/JS kaputt machen:
function escapeQuotes(text) {
  return String(text).replace(/'/g, "\\'");
}

// Diese Funktionen müssen global sein, weil wir onclick="" nutzen:
window.addToCart = addToCart;
window.increaseQty = increaseQty;
window.decreaseQty = decreaseQty;
window.removeItem = removeItem;

// ===== Kategorien-Filter =====
// ===== Kategorien + Suche (kombiniert) =====
const categoryButtons = document.querySelectorAll(".cat-btn");
const productCards = document.querySelectorAll(".product");
const searchInput = document.getElementById("searchInput");

let activeCategory = "alle";

function applyFilters() {
  const query = (searchInput?.value || "").trim().toLowerCase();

  productCards.forEach((card) => {
    const cat = card.dataset.category || "";
    const text = card.innerText.toLowerCase();

    const matchesCategory = (activeCategory === "alle" || cat === activeCategory);
    const matchesSearch = (query === "" || text.includes(query));

    card.style.display = (matchesCategory && matchesSearch) ? "block" : "none";
  });
}

categoryButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    categoryButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    activeCategory = btn.dataset.category;
    applyFilters();
  });
});

if (searchInput) {
  searchInput.addEventListener("input", applyFilters);
}

// ===== Warenkorb leeren =====
function clearCart() {
  cart = {};
  updateCartCount();
  renderCart();
  saveCart();

}

window.clearCart = clearCart;

const clearBtn = document.getElementById("clear-cart");
if (clearBtn) {
  clearBtn.addEventListener("click", clearCart);
}

// Beim Laden der Seite den Warenkorb wiederherstellen
loadCart();
updateCartCount();
renderCart();

// ===== KATEGORIE-ANSICHT (robust, ohne doppelte Variablen) =====
document.addEventListener("DOMContentLoaded", () => {
  // Produkt-Datenbank
  const tsCatalog = [
    { name: "Gurken (Stück)", price: 0.99, category: "obstgemuese" },
    { name: "Zitronen (1kg)", price: 2.49, category: "obstgemuese" },
    { name: "Tomaten pro Kilo", price: 1.99, category: "obstgemuese" },
    { name: "Spitzpaprika", price: 2.49, category: "obstgemuese" },
    { name: "Medjoul Datteln pro Kilo", price: 11.99, category: "obstgemuese" },

    { name: "Hähnchen pro Kilo", price: 4.99, category: "fleisch" },
    { name: "Lammkotelett pro Kilo", price: 8.99, category: "fleisch" },
    { name: "Rinderhack Halal (1kg)", price: 9.99, category: "fleisch" },

    { name: "Pinar Käse 500g", price: 7.99, category: "milch" },
    { name: "Ayran 250ml", price: 0.69, category: "milch" },
    { name: "Joghurt Natur 1kg", price: 2.79, category: "milch" },

    { name: "Pide Brot", price: 1.49, category: "backwaren" },
    { name: "Baklava (Packung)", price: 6.99, category: "backwaren" },

    { name: "Oliven Gemischt 500g", price: 4.99, category: "feinkost" },
    { name: "Hummus 200g", price: 1.99, category: "feinkost" },

    { name: "Coca Cola 12-er Pack", price: 13.99, category: "getraenke" },
    { name: "Uludağ Gazoz", price: 1.29, category: "getraenke" },
    { name: "Mineralwasser 6x1,5L", price: 3.49, category: "getraenke" },
  ];

  // Elemente holen (andere Namen, damit nichts kollidiert)
  const tsCatTitle = document.getElementById("category-title");
  const tsGrid = document.getElementById("categoryProductGrid");
  const tsCatButtons = document.querySelectorAll(".cat-btn");
  const tsSearch = document.getElementById("searchInput");

  // Wenn HTML noch nicht umgebaut ist, abbrechen ohne Fehler
  if (!tsCatTitle || !tsGrid || tsCatButtons.length === 0) return;

  let tsActiveCategory = "alle";

  const tsCategoryNames = {
    alle: "Alle Produkte",
    obstgemuese: "Obst & Gemüse",
    fleisch: "Halal Fleisch",
    milch: "Milchprodukte",
    backwaren: "Backwaren",
    feinkost: "Feinkost",
    getraenke: "Getränke",
  };

  function tsEscape(text) {
    return String(text).replace(/'/g, "\\'");
  }

  function tsRenderCategoryProducts() {
    const query = (tsSearch ? tsSearch.value : "").trim().toLowerCase();

    const filtered = tsCatalog.filter(p => {
      const matchesCategory = (tsActiveCategory === "alle" || p.category === tsActiveCategory);
      const matchesSearch = (query === "" || p.name.toLowerCase().includes(query));
      return matchesCategory && matchesSearch;
    });

    tsCatTitle.textContent = tsCategoryNames[tsActiveCategory] || "Produkte";
    tsGrid.innerHTML = "";

    if (filtered.length === 0) {
      tsGrid.innerHTML = `<p>Keine Produkte gefunden.</p>`;
      return;
    }

    filtered.forEach(p => {
      const card = document.createElement("div");
      card.className = "product";
      card.innerHTML = `
        <h3>${p.name}</h3>
        <p>${p.price.toFixed(2).replace(".", ",")}€</p>
        <button onclick="addToCart('${tsEscape(p.name)}', ${p.price})">In den Warenkorb</button>
      `;
      tsGrid.appendChild(card);
    });
  }

  // Kategorie-Buttons
  tsCatButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      tsCatButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      tsActiveCategory = btn.dataset.category || "alle";
      tsRenderCategoryProducts();
    });
  });

  // Suche filtert innerhalb der aktuellen Kategorie
  if (tsSearch) {
    tsSearch.addEventListener("input", tsRenderCategoryProducts);
  }

  // Start
  tsRenderCategoryProducts();
});


