function toggleMenu() {
  const menu = document.querySelector("#nav-menu, .nav-menu, .menu, nav ul");
  const hamburger = document.querySelector("#hamburger, .hamburger, .menu-toggle");

  if (!menu) return;

  const isVisible = menu.classList.toggle("active") || menu.classList.toggle("open");
  menu.hidden = false;
  hamburger?.setAttribute("aria-expanded", String(isVisible));
}

document.addEventListener("DOMContentLoaded", () => {
  const hamburger = document.querySelector("#hamburger, .hamburger, .menu-toggle");
  hamburger?.setAttribute("aria-expanded", "false");
  hamburger?.addEventListener("click", toggleMenu);

  document.querySelectorAll("nav a[href^='#']").forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
      history.pushState(null, "", link.hash);
    });
  });
});

// Filter project cards by their data-category (or category class).
function filterProjects(category = "all") {
  const selected = String(category).trim().toLowerCase();
  document
    .querySelectorAll("#projects .project, #projects .project-card, .projects .project, .projects .project-card, #projects [data-category], .projects [data-category]")
    .forEach((project) => {
      const cardCategories = `${project.dataset.category || ""} ${project.className || ""}`
        .toLowerCase()
        .split(/[\s,]+/);
      project.hidden = selected !== "all" && !cardCategories.includes(selected);
    });
}

// Keep this available to category buttons using onclick="filterProjects('web')".
window.filterProjects = filterProjects;

document.addEventListener("DOMContentLoaded", () => {
  // Open project images in a modal preview; click the backdrop or press Escape to close.
  const lightbox = document.createElement("div");
  lightbox.id = "project-lightbox";
  lightbox.setAttribute("role", "dialog");
  lightbox.setAttribute("aria-modal", "true");
  lightbox.setAttribute("aria-label", "Project image preview");
  lightbox.hidden = true;
  lightbox.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.85);align-items:center;justify-content:center;padding:2rem;cursor:zoom-out";
  const preview = document.createElement("img");
  preview.style.cssText = "max-width:100%;max-height:100%;object-fit:contain";
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = "×";
  close.setAttribute("aria-label", "Close image preview");
  close.style.cssText = "position:absolute;top:1rem;right:1rem;font-size:2rem;cursor:pointer";
  lightbox.append(preview, close);
  document.body.appendChild(lightbox);

  function closeLightbox() {
    lightbox.hidden = true;
    preview.removeAttribute("src");
  }
  close.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !lightbox.hidden) closeLightbox();
  });
  document.querySelectorAll("#projects .project img, #projects .project-card img, .projects .project img, .projects .project-card img").forEach((image) => {
    image.tabIndex = 0;
    image.style.cursor = "zoom-in";
    const open = () => {
      preview.src = image.currentSrc || image.src;
      preview.alt = image.alt || "Project image preview";
      lightbox.hidden = false;
      lightbox.style.display = "flex";
      close.focus();
    };
    image.addEventListener("click", open);
    image.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    });
  });

  // Validate contact fields as the user types and prevent invalid submissions.
  const form = document.querySelector("#contact form, form#contact-form, form.contact-form");
  if (!form) return;

  const fields = [
    { field: form.querySelector('[name="name"], #name'), type: "text" },
    { field: form.querySelector('[name="email"], #email'), type: "email" },
    { field: form.querySelector('[name="message"], #message, textarea'), type: "text" },
  ].filter(({ field }) => field);

  function validate(field, type) {
    const value = field.value.trim();
    let message = value ? "" : "This field is required.";
    if (!message && type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      message = "Enter a valid email address.";
    }
    field.required = true;
    field.setAttribute("aria-invalid", String(Boolean(message)));
    let feedback = field.nextElementSibling;
    if (!feedback || !feedback.classList.contains("form-field-feedback")) {
      feedback = document.createElement("small");
      feedback.className = "form-field-feedback";
      feedback.setAttribute("aria-live", "polite");
      field.insertAdjacentElement("afterend", feedback);
    }
    feedback.textContent = message;
    return !message;
  }

  fields.forEach(({ field, type }) => {
    field.required = true;
    field.addEventListener("input", () => validate(field, type));
    field.addEventListener("blur", () => validate(field, type));
  });
  form.addEventListener("submit", (event) => {
    const valid = fields.map(({ field, type }) => validate(field, type)).every(Boolean);
    if (!valid) {
      event.preventDefault();
      form.querySelector('[aria-invalid="true"]')?.focus();
    }
  });
});
