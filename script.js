"use strict";
document.addEventListener("DOMContentLoaded", () => {
  // Mobile navigation, including aria state and closing after selection.
  const menuButton = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  function setMenu(open) {
    navLinks.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
  }
  menuButton.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
  navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", event => { if (event.key === "Escape" && navLinks.classList.contains("open")) {setMenu(false); menuButton.focus();} });
  document.getElementById("year").textContent = String(new Date().getFullYear());
  // Scroll reveal only if supported and the user permits motion.
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver((entries, current) => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); current.unobserve(entry.target); }
    }), {threshold: 0.08});
    revealItems.forEach(item => {item.classList.add("will-reveal"); observer.observe(item);});
  }
  // Project filtering preserves all original project cards.
  const cards = [...document.querySelectorAll("#projects .project-card")];
  function filterProjects(category = "all") {
    const selected = String(category).trim().toLowerCase();
    let visible = 0;
    cards.forEach(card => {
      const categories = (card.dataset.category || "").toLowerCase().split(/\s+/);
      card.hidden = selected !== "all" && !categories.includes(selected);
      if (!card.hidden) visible++;
    });
    document.querySelectorAll("[data-filter]").forEach(button => {
      const active = button.dataset.filter === selected;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    document.getElementById("filter-status").textContent = `${visible} projects shown`;
  }
  window.filterProjects = filterProjects;
  document.querySelectorAll("[data-filter]").forEach(button => button.addEventListener("click", () => filterProjects(button.dataset.filter)));
  // Project image lightbox, with focus restoration and Escape support.
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const closeButton = document.getElementById("lightbox-close");
  let lastFocus = null;
  function closeLightbox() {lightbox.hidden = true;lightboxImage.removeAttribute("src");lastFocus?.focus();}
  closeButton.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", event => {if (event.target === lightbox) closeLightbox();});
  document.addEventListener("keydown", event => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "Tab") {event.preventDefault();closeButton.focus();}
  });
  document.querySelectorAll(".image-preview").forEach(button => button.addEventListener("click", () => {
    const image = button.querySelector("img");
    lastFocus = document.activeElement;
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
    lightbox.hidden = false;
    closeButton.focus();
  }));
  // Client-side validation only. This demo never sends or stores messages.
  const form = document.getElementById("contact-form");
  const fields = [{field:form.elements.name,type:"text"},{field:form.elements.email,type:"email"},{field:form.elements.message,type:"text"}];
  function validate(field,type) {
    const value = field.value.trim();
    let message = value ? "" : "This field is required.";
    if (!message && type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) message = "Enter a valid email address.";
    field.setAttribute("aria-invalid",String(Boolean(message)));
    let feedback = field.nextElementSibling;
    if (!feedback || !feedback.classList.contains("form-field-feedback")) {
      feedback = document.createElement("small");feedback.className = "form-field-feedback";
      feedback.setAttribute("aria-live","polite");field.insertAdjacentElement("afterend",feedback);
    }
    feedback.textContent = message;
    return !message;
  }
  fields.forEach(({field,type}) => {field.addEventListener("input",() => validate(field,type));field.addEventListener("blur",() => validate(field,type));});
  form.addEventListener("submit", event => {
    event.preventDefault();
    const results = fields.map(({field,type}) => validate(field,type));
    const valid = results.every(Boolean);
    document.getElementById("form-status").textContent = valid ? "Validation successful. This demonstration does not send messages." : "Please correct the highlighted fields.";
    if (!valid) fields[results.indexOf(false)].field.focus();
  });
});
