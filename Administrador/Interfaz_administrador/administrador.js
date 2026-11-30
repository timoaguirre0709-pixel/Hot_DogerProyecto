/* Interacciones ligeras del panel Hot Dogger. No sustituye un backend. */
(() => {
  "use strict";

  // Pide confirmación antes de salir del panel.
  const logoutForm = document.querySelector(".logout-form");
  logoutForm?.addEventListener("submit", (event) => {
    const confirmed = window.confirm(
      "¿Deseas cerrar la sesión del administrador?",
    );
    if (!confirmed) event.preventDefault();
  });

  // Anuncia el periodo seleccionado a las tecnologías de asistencia.
  const periodInputs = document.querySelectorAll(
    '.periodo-radio[name="periodo"]',
  );
  const periodNames = {
    "p-day": "día",
    "p-week": "semana",
    "p-month": "mes",
    "p-year": "año",
  };
  const periodStatus = document.createElement("span");
  periodStatus.className = "visually-hidden";
  periodStatus.setAttribute("role", "status");
  periodStatus.setAttribute("aria-live", "polite");
  document.querySelector(".sales-head")?.append(periodStatus);

  periodInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      const period = periodNames[input.id] || "seleccionado";
      periodStatus.textContent = `Se muestran las ventas del ${period}.`;
    });
  });

  // Construye un diálogo con las alertas que ya están visibles en el HTML.
  const alertsButton = document.querySelector(".date");
  const alertCards = [...document.querySelectorAll(".alert")];
  if (alertsButton && alertCards.length) {
    const dialog = document.createElement("dialog");
    dialog.className = "alert-dialog";
    dialog.setAttribute("aria-labelledby", "alert-dialog-title");

    const header = document.createElement("div");
    header.className = "alert-dialog__header";
    const title = document.createElement("h2");
    title.id = "alert-dialog-title";
    title.textContent = "Alertas importantes";
    const closeButton = document.createElement("button");
    closeButton.className = "alert-dialog__close";
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Cerrar alertas");
    closeButton.textContent = "×";
    header.append(title, closeButton);

    const list = document.createElement("ul");
    list.className = "alert-dialog__list";
    alertCards.forEach((card) => {
      const item = document.createElement("li");
      item.className = "alert-dialog__item";
      const heading = document.createElement("strong");
      heading.textContent =
        card.querySelector("strong")?.textContent.trim() || "Alerta";
      const text = document.createElement("span");
      text.textContent = card.textContent
        .replace(heading.textContent, "")
        .trim();
      item.append(heading, text);
      list.append(item);
    });
    dialog.append(header, list);
    document.body.append(dialog);

    alertsButton.addEventListener("click", () => {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    });
    closeButton.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  }
})();
