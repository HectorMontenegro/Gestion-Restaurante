(function () {
  "use strict";

  const app = document.querySelector("[data-menu-app]");
  if (!app) return;

  const endpoint = app.dataset.endpoint;
  const assets = app.dataset.assetsBase || "/static/clientes/img/";
  const status = app.querySelector("[data-menu-status]");
  const sectionsRoot = app.querySelector("[data-menu-sections]");
  const tabsRoot = app.querySelector("[data-category-tabs]");
  const search = app.querySelector("[data-menu-search]");
  let activeCategory = "all";
  let menu = [];

  const sampleMenu = [
    { id: "muestra-entradas", nombre: "Para comenzar", platos: [
      { id: "muestra-tequenos", nombre: "Tequeños de la casa", descripcion: "Masa dorada y relleno cremoso, con salsa de la casa.", precio: 18, imagen: assets + "tequenos.png", tiempo_prep: 12 },
      { id: "muestra-ceviche", nombre: "Ceviche clásico", descripcion: "Pesca del día, limón, ají y guarniciones tradicionales.", precio: 39, imagen: assets + "ceviche.png", tiempo_prep: 18 },
    ] },
    { id: "muestra-fondos", nombre: "Fondos", platos: [
      { id: "muestra-lomo", nombre: "Lomo saltado", descripcion: "Lomo, cebolla y tomate al wok con papas y arroz.", precio: 42, imagen: assets + "lomo_saltado.png", tiempo_prep: 24 },
      { id: "muestra-aji", nombre: "Ají de gallina", descripcion: "Cremoso, suave y servido con arroz, papa y huevo.", precio: 34, imagen: assets + "aji_de_gallina.png", tiempo_prep: 20 },
    ] },
    { id: "muestra-bebidas", nombre: "Bebidas", platos: [
      { id: "muestra-pisco", nombre: "Pisco sour", descripcion: "Pisco peruano, limón y un final aromático.", precio: 24, imagen: assets + "pisco_sour.png", tiempo_prep: 8 },
      { id: "muestra-inca", nombre: "Inca Kola", descripcion: "La bebida que acompaña los sabores del Perú.", precio: 8, imagen: assets + "inca_kola.png", tiempo_prep: 2 },
    ] },
  ];

  function cleanMenu(payload) {
    if (!payload || !Array.isArray(payload.categorias)) return [];
    return payload.categorias.map(function (category) {
      const dishes = Array.isArray(category.platos) ? category.platos : [];
      return {
        id: String(category.id),
        nombre: String(category.nombre || "Categoría").slice(0, 100),
        platos: dishes.map(function (dish) {
          const price = Number.parseFloat(dish.precio ?? dish.precio_actual);
          if (dish.id === undefined || !dish.nombre || !Number.isFinite(price)) return null;
          return {
            id: String(dish.id),
            nombre: String(dish.nombre).slice(0, 140),
            descripcion: String(dish.descripcion || "Preparado al momento con el sabor de la casa.").slice(0, 500),
            precio: price,
            imagen: String(dish.imagen || dish.imagen_url || imageForName(dish.nombre)),
            tiempo_prep: Number.parseInt(dish.tiempo_prep ?? dish.tiempo_preparacion_min, 10) || 0,
          };
        }).filter(Boolean),
      };
    }).filter(function (category) { return category.platos.length; });
  }

  function imageForName(name) {
    const normalized = String(name || "").toLowerCase();
    if (normalized.includes("ceviche")) return assets + "ceviche.png";
    if (normalized.includes("lomo")) return assets + "lomo_saltado.png";
    if (normalized.includes("ají") || normalized.includes("aji")) return assets + "aji_de_gallina.png";
    if (normalized.includes("pisco")) return assets + "pisco_sour.png";
    if (normalized.includes("teque")) return assets + "tequenos.png";
    if (normalized.includes("kola") || normalized.includes("gaseosa")) return assets + "inca_kola.png";
    return assets + "imagendelogin.png";
  }

  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function renderCard(dish, category) {
    const card = node("article", "dish-card");
    card.dataset.category = category.id;
    card.dataset.search = (dish.nombre + " " + dish.descripcion + " " + category.nombre).toLowerCase();

    const imageBox = node("div", "dish-card__image");
    const image = document.createElement("img");
    image.src = dish.imagen || imageForName(dish.nombre);
    image.alt = dish.nombre;
    image.loading = "lazy";
    image.onerror = function () { image.src = imageForName(dish.nombre); };
    imageBox.appendChild(image);

    const body = node("div", "dish-card__body");
    const meta = node("div", "dish-card__meta");
    meta.append(node("span", "", category.nombre), node("span", "", dish.tiempo_prep ? dish.tiempo_prep + " min" : "Al momento"));
    const title = node("h3", "", dish.nombre);
    const description = node("p", "", dish.descripcion);
    const footer = node("div", "dish-card__footer");
    footer.appendChild(node("span", "dish-card__price", "S/ " + dish.precio.toFixed(2)));
    const add = node("button", "dish-card__add", "+");
    add.type = "button";
    add.setAttribute("aria-label", "Añadir " + dish.nombre + " al carrito");
    add.addEventListener("click", function () {
      if (window.TicuyCart) window.TicuyCart.add(dish);
    });
    footer.appendChild(add);
    body.append(meta, title, description, footer);
    card.append(imageBox, body);
    return card;
  }

  function renderMenu() {
    sectionsRoot.replaceChildren();
    tabsRoot.replaceChildren();

    const allTab = node("button", "category-tab", "Toda la carta");
    allTab.type = "button";
    allTab.dataset.category = "all";
    allTab.setAttribute("aria-pressed", "true");
    tabsRoot.appendChild(allTab);

    menu.forEach(function (category) {
      const tab = node("button", "category-tab", category.nombre);
      tab.type = "button";
      tab.dataset.category = category.id;
      tab.setAttribute("aria-pressed", "false");
      tabsRoot.appendChild(tab);

      const section = node("section", "menu-category");
      section.dataset.categorySection = category.id;
      section.id = "categoria-" + category.id.replace(/[^a-zA-Z0-9_-]/g, "-");
      const heading = node("div", "menu-category__heading");
      heading.append(node("h2", "", category.nombre), node("span", "", category.platos.length + (category.platos.length === 1 ? " opción" : " opciones")));
      const grid = node("div", "dish-grid");
      category.platos.forEach(function (dish) { grid.appendChild(renderCard(dish, category)); });
      section.append(heading, grid);
      sectionsRoot.appendChild(section);
    });

    tabsRoot.querySelectorAll("button").forEach(function (tab) {
      tab.addEventListener("click", function () {
        activeCategory = tab.dataset.category;
        tabsRoot.querySelectorAll("button").forEach(function (candidate) {
          candidate.setAttribute("aria-pressed", String(candidate === tab));
        });
        applyFilters();
      });
    });
    applyFilters();
  }

  function applyFilters() {
    const query = String(search.value || "").trim().toLowerCase();
    let visibleCards = 0;
    sectionsRoot.querySelectorAll("[data-category-section]").forEach(function (section) {
      const categoryMatches = activeCategory === "all" || section.dataset.categorySection === activeCategory;
      let sectionCount = 0;
      section.querySelectorAll(".dish-card").forEach(function (card) {
        const matches = categoryMatches && (!query || card.dataset.search.includes(query));
        card.hidden = !matches;
        if (matches) sectionCount += 1;
      });
      section.hidden = sectionCount === 0;
      visibleCards += sectionCount;
    });
    if (visibleCards === 0) {
      status.hidden = false;
      status.replaceChildren(node("p", "", "No encontramos platos con ese criterio."));
    } else {
      status.hidden = true;
    }
  }

  search.addEventListener("input", applyFilters);

  fetch(endpoint, { headers: { Accept: "application/json" }, credentials: "same-origin" })
    .then(function (response) {
      if (!response.ok) throw new Error("Catálogo no disponible");
      return response.json();
    })
    .then(function (payload) {
      menu = cleanMenu(payload);
      if (!menu.length) throw new Error("Catálogo vacío");
      status.hidden = true;
      renderMenu();
    })
    .catch(function () {
      menu = sampleMenu;
      status.hidden = true;
      const note = node("aside", "integration-note menu-sample-note");
      const icon = node("span", "integration-note__icon", "i");
      icon.setAttribute("aria-hidden", "true");
      const copy = node("div");
      copy.append(node("strong", "", "Carta de muestra"), node("p", "", "El catálogo principal no respondió o aún no tiene platos; se muestran los recursos visuales recuperados como respaldo."));
      note.append(icon, copy);
      sectionsRoot.before(note);
      renderMenu();
    });
})();
