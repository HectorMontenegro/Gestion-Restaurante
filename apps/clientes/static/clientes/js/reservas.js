(function () {
  "use strict";

  const storageKey = document.body.dataset.reservationStorage || "ticuy_reservation_drafts";
  const money = new Intl.NumberFormat("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function readDrafts() {
    try {
      const drafts = JSON.parse(localStorage.getItem(storageKey) || "[]");
      return Array.isArray(drafts) ? drafts : [];
    } catch (_error) {
      return [];
    }
  }

  function writeDrafts(drafts) {
    localStorage.setItem(storageKey, JSON.stringify(drafts.slice(0, 10)));
  }

  function localIsoDate(date) {
    const offset = date.getTimezoneOffset();
    return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10);
  }

  function renderReservationCart(container, totalNode) {
    if (!container || !window.TicuyCart) return;
    const items = window.TicuyCart.getItems();
    container.replaceChildren();
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "reservation-cart-empty";
      empty.textContent = "No añadiste platos. Puedes solicitar solo la mesa o regresar a la carta.";
      container.appendChild(empty);
    } else {
      items.forEach(function (item) {
        const row = document.createElement("div");
        row.className = "reservation-dish";
        const name = document.createElement("strong");
        name.textContent = item.cantidad + " × " + item.nombre;
        const amount = document.createElement("span");
        amount.textContent = "S/ " + money.format(item.precio * item.cantidad);
        row.append(name, amount);
        container.appendChild(row);
      });
    }
    totalNode.textContent = money.format(window.TicuyCart.getTotal());
  }

  const form = document.querySelector("[data-reservation-form]");
  if (form) {
    const dateField = form.querySelector("[data-reservation-date]");
    const cartContainer = form.querySelector("[data-reservation-cart]");
    const totalNode = form.querySelector("[data-reservation-total]");
    dateField.min = localIsoDate(new Date());
    renderReservationCart(cartContainer, totalNode);
    document.addEventListener("ticuy:cart-changed", function () { renderReservationCart(cartContainer, totalNode); });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = new FormData(form);
      const now = new Date();
      const cart = window.TicuyCart ? window.TicuyCart.getItems() : [];
      const draft = {
        id: "LOCAL-" + now.getTime(),
        fecha: String(values.get("fecha") || ""),
        hora: String(values.get("hora") || ""),
        personas: Math.min(20, Math.max(1, Number.parseInt(values.get("personas"), 10) || 1)),
        zona: String(values.get("zona") || "Por asignar").slice(0, 60),
        platos: cart.reduce(function (sum, item) { return sum + item.cantidad; }, 0),
        total: cart.reduce(function (sum, item) { return sum + item.precio * item.cantidad; }, 0),
        creado: now.toISOString(),
        estado: "BORRADOR_LOCAL",
      };
      const drafts = readDrafts();
      drafts.unshift(draft);
      try {
        writeDrafts(drafts);
        window.location.assign(form.dataset.successUrl);
      } catch (_error) {
        if (window.ticuyNotify) window.ticuyNotify("No fue posible guardar el comprobante local.");
      }
    });
  }

  const list = document.querySelector("[data-reservation-list]");
  if (list) renderDraftList();

  function renderDraftList() {
    const itemsRoot = list.querySelector("[data-reservation-items]");
    const empty = list.querySelector("[data-reservation-empty]");
    const drafts = readDrafts();
    itemsRoot.replaceChildren();
    empty.hidden = drafts.length > 0;

    drafts.forEach(function (draft) {
      const card = document.createElement("article");
      card.className = "request-card";
      const dateBox = document.createElement("div");
      dateBox.className = "request-card__date";
      const date = new Date(draft.fecha + "T12:00:00");
      const day = document.createElement("strong");
      day.textContent = Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("es-PE", { day: "2-digit", month: "short" }).format(date);
      const year = document.createElement("span");
      year.textContent = Number.isNaN(date.getTime()) ? "Fecha pendiente" : String(date.getFullYear());
      dateBox.append(day, year);

      const detail = document.createElement("div");
      const title = document.createElement("h3");
      title.textContent = draft.hora + " · " + draft.personas + (draft.personas === 1 ? " persona" : " personas");
      const zone = document.createElement("p");
      zone.textContent = "Zona: " + draft.zona;
      const dishes = document.createElement("p");
      dishes.textContent = draft.platos ? draft.platos + " platos · S/ " + money.format(draft.total) : "Sin platos añadidos";
      detail.append(title, zone, dishes);

      const actions = document.createElement("div");
      const status = document.createElement("span");
      status.className = "request-card__status";
      status.textContent = "No enviada";
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "request-card__remove";
      remove.textContent = "Eliminar borrador";
      remove.addEventListener("click", function () {
        writeDrafts(readDrafts().filter(function (item) { return item.id !== draft.id; }));
        renderDraftList();
      });
      actions.append(status, remove);
      card.append(dateBox, detail, actions);
      itemsRoot.appendChild(card);
    });
  }
})();
