(function () {
  "use strict";

  const storageKey = document.body.dataset.cartStorage || "ticuy_cart";
  const fallbackImage = "/static/clientes/img/imagendelogin.png";
  const money = new Intl.NumberFormat("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function safeImage(value) {
    const source = String(value || "");
    return /^(https?:\/\/|\/)/.test(source) ? source : fallbackImage;
  }

  function normalizeItem(item) {
    const price = Number.parseFloat(item && (item.precio ?? item.precio_actual));
    const quantity = Number.parseInt(item && item.cantidad, 10);
    if (!item || item.id === undefined || !String(item.nombre || "").trim() || !Number.isFinite(price)) return null;
    return {
      id: String(item.id),
      nombre: String(item.nombre).trim().slice(0, 140),
      precio: Math.max(0, price),
      imagen: safeImage(item.imagen || item.imagen_url),
      cantidad: Math.min(50, Math.max(1, Number.isFinite(quantity) ? quantity : 1)),
    };
  }

  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey) || "[]");
      return Array.isArray(value) ? value.map(normalizeItem).filter(Boolean) : [];
    } catch (_error) {
      return [];
    }
  }

  function write(items) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
    } catch (_error) {
      if (window.ticuyNotify) window.ticuyNotify("No fue posible guardar el carrito en este navegador.");
    }
    document.dispatchEvent(new CustomEvent("ticuy:cart-changed", { detail: items }));
  }

  function count(items) {
    return items.reduce(function (sum, item) { return sum + item.cantidad; }, 0);
  }

  function total(items) {
    return items.reduce(function (sum, item) { return sum + (item.precio * item.cantidad); }, 0);
  }

  const api = {
    getItems: read,
    getCount: function () { return count(read()); },
    getTotal: function () { return total(read()); },
    add: function (rawItem) {
      const item = normalizeItem(rawItem);
      if (!item) return;
      const items = read();
      const current = items.find(function (candidate) { return candidate.id === item.id; });
      if (current) current.cantidad = Math.min(50, current.cantidad + 1);
      else items.push(item);
      write(items);
      if (window.ticuyNotify) window.ticuyNotify(item.nombre + " se añadió al carrito.");
    },
    update: function (id, quantity) {
      const items = read();
      const item = items.find(function (candidate) { return candidate.id === String(id); });
      if (!item) return;
      if (quantity < 1) return api.remove(id);
      item.cantidad = Math.min(50, Number.parseInt(quantity, 10) || 1);
      write(items);
    },
    remove: function (id) {
      write(read().filter(function (item) { return item.id !== String(id); }));
    },
    clear: function () { write([]); },
  };
  window.TicuyCart = api;

  function renderCounts(items) {
    document.querySelectorAll("[data-cart-count]").forEach(function (node) {
      node.textContent = String(count(items));
    });
  }

  function makeButton(label, text, handler) {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", label);
    button.textContent = text;
    button.addEventListener("click", handler);
    return button;
  }

  function renderCartPage(items) {
    const page = document.querySelector("[data-cart-page]");
    if (!page) return;
    const empty = page.querySelector("[data-cart-empty]");
    const content = page.querySelector("[data-cart-content]");
    const lines = page.querySelector("[data-cart-lines]");
    const isEmpty = items.length === 0;
    empty.hidden = !isEmpty;
    content.hidden = isEmpty;
    if (isEmpty) return;

    lines.replaceChildren();
    items.forEach(function (item) {
      const article = document.createElement("article");
      article.className = "cart-line";

      const imageBox = document.createElement("div");
      imageBox.className = "cart-line__image";
      const image = document.createElement("img");
      image.src = safeImage(item.imagen);
      image.alt = "";
      image.loading = "lazy";
      image.onerror = function () { image.src = fallbackImage; };
      imageBox.appendChild(image);

      const body = document.createElement("div");
      body.className = "cart-line__body";
      const info = document.createElement("div");
      const title = document.createElement("h3");
      title.textContent = item.nombre;
      const unitPrice = document.createElement("p");
      unitPrice.textContent = "S/ " + money.format(item.precio) + " por unidad";
      const controls = document.createElement("div");
      controls.className = "quantity-control";
      controls.appendChild(makeButton("Reducir " + item.nombre, "−", function () { api.update(item.id, item.cantidad - 1); }));
      const quantity = document.createElement("span");
      quantity.textContent = String(item.cantidad);
      controls.appendChild(quantity);
      controls.appendChild(makeButton("Aumentar " + item.nombre, "+", function () { api.update(item.id, item.cantidad + 1); }));
      info.append(title, unitPrice, controls);

      const amount = document.createElement("div");
      amount.className = "cart-line__amount";
      const subtotal = document.createElement("strong");
      subtotal.textContent = "S/ " + money.format(item.precio * item.cantidad);
      const remove = makeButton("Quitar " + item.nombre, "Quitar", function () { api.remove(item.id); });
      remove.className = "cart-line__remove";
      amount.append(subtotal, remove);
      body.append(info, amount);
      article.append(imageBox, body);
      lines.appendChild(article);
    });

    page.querySelectorAll("[data-cart-page-count], [data-cart-summary-count]").forEach(function (node) {
      node.textContent = String(count(items));
    });
    page.querySelectorAll("[data-cart-summary-total]").forEach(function (node) {
      node.textContent = money.format(total(items));
    });
  }

  function render(items) {
    renderCounts(items);
    renderCartPage(items);
  }

  document.querySelectorAll("[data-cart-clear]").forEach(function (button) {
    button.addEventListener("click", function () { api.clear(); });
  });
  document.addEventListener("ticuy:cart-changed", function (event) { render(event.detail || read()); });
  window.addEventListener("storage", function (event) { if (event.key === storageKey) render(read()); });
  render(read());
})();
