(function () {
  "use strict";

  const navToggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");

  function closeNavigation() {
    if (!navToggle || !nav) return;
    navToggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
    document.body.classList.remove("nav-open");
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      const willOpen = navToggle.getAttribute("aria-expanded") !== "true";
      navToggle.setAttribute("aria-expanded", String(willOpen));
      nav.classList.toggle("is-open", willOpen);
      document.body.classList.toggle("nav-open", willOpen);
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNavigation();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 980) closeNavigation();
    });
  }

  document.querySelectorAll("[data-current-year]").forEach(function (node) {
    node.textContent = String(new Date().getFullYear());
  });

  let toastTimer;
  window.ticuyNotify = function (message) {
    const toast = document.querySelector("[data-toast]");
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 3600);
  };

  document.querySelectorAll("[data-client-auth]").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const action = form.dataset.clientAuth === "register" ? "El registro" : "El acceso";
      window.ticuyNotify(action + " está listo visualmente y pendiente de integración; no se enviaron datos.");
      form.querySelectorAll('input[type="password"]').forEach(function (field) {
        field.value = "";
      });
    });
  });
})();
