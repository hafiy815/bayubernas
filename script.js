"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const navbar = document.getElementById("mainNav");
  const navCollapseElement = document.getElementById("navbarMenu");
  const navLinks = [...document.querySelectorAll(".navbar .nav-link")];
  const sections = [...document.querySelectorAll("main section[id]")];

  const updateNavbar = () => {
    navbar.classList.toggle("scrolled", window.scrollY > 40);
  };

  updateNavbar();
  window.addEventListener("scroll", updateNavbar, { passive: true });

  if (navCollapseElement) {
    navCollapseElement.addEventListener("show.bs.collapse", () => document.body.classList.add("nav-open"));
    navCollapseElement.addEventListener("hidden.bs.collapse", () => document.body.classList.remove("nav-open"));
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (window.innerWidth < 992 && navCollapseElement.classList.contains("show")) {
        bootstrap.Collapse.getOrCreateInstance(navCollapseElement).hide();
      }
    });
  });

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: "-38% 0px -55%", threshold: 0 });

  sections.forEach((section) => sectionObserver.observe(section));

  const revealItems = document.querySelectorAll(".reveal-up");
  const revealTimers = new WeakMap();
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const pendingTimer = revealTimers.get(entry.target);
      if (pendingTimer) {
        window.clearTimeout(pendingTimer);
        revealTimers.delete(entry.target);
      }

      if (entry.isIntersecting) {
        const delay = Number(entry.target.dataset.delay || 0);
        const timer = window.setTimeout(() => {
          entry.target.classList.add("is-visible");
          revealTimers.delete(entry.target);
        }, delay);
        revealTimers.set(entry.target, timer);
      } else {
        entry.target.classList.remove("is-visible");
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -4% 0px" });

  revealItems.forEach((item) => revealObserver.observe(item));

  const counters = document.querySelectorAll(".counter");
  const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const element = entry.target;
      const target = Number(element.dataset.target);
      const duration = 1450;
      const start = performance.now();

      const animate = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = Math.round(target * eased).toLocaleString("en-US");
        if (progress < 1) requestAnimationFrame(animate);
      };

      requestAnimationFrame(animate);
      observer.unobserve(element);
    });
  }, { threshold: 0.7 });

  counters.forEach((counter) => counterObserver.observe(counter));

  document.querySelectorAll(".ripple-btn").forEach((button) => {
    button.addEventListener("pointerdown", (event) => {
      const oldRipple = button.querySelector(".ripple");
      if (oldRipple) oldRipple.remove();

      const ripple = document.createElement("span");
      const rect = button.getBoundingClientRect();
      ripple.className = "ripple";
      ripple.style.left = `${event.clientX - rect.left}px`;
      ripple.style.top = `${event.clientY - rect.top}px`;
      button.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
    });
  });

  const track = document.getElementById("galleryTrack");
  const cards = track ? [...track.querySelectorAll(".gallery-card")] : [];
  const dotsContainer = document.querySelector(".gallery-dots");
  const previousButton = document.querySelector(".gallery-arrow.prev");
  const nextButton = document.querySelector(".gallery-arrow.next");

  const cardStep = () => {
    const firstCard = cards[0];
    if (!firstCard) return 0;
    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    return firstCard.getBoundingClientRect().width + gap;
  };

  const updateDots = () => {
    if (!track || !cards.length) return;
    const index = Math.round(track.scrollLeft / Math.max(cardStep(), 1));
    dotsContainer.querySelectorAll(".gallery-dot").forEach((dot, dotIndex) => {
      dot.classList.toggle("active", dotIndex === Math.min(index, cards.length - 1));
      dot.setAttribute("aria-current", dotIndex === index ? "true" : "false");
    });
  };

  if (track && dotsContainer) {
    cards.forEach((_, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `gallery-dot${index === 0 ? " active" : ""}`;
      dot.setAttribute("aria-label", `Go to gallery image ${index + 1}`);
      dot.addEventListener("click", () => track.scrollTo({ left: index * cardStep(), behavior: "smooth" }));
      dotsContainer.appendChild(dot);
    });

    previousButton.addEventListener("click", () => track.scrollBy({ left: -cardStep(), behavior: "smooth" }));
    nextButton.addEventListener("click", () => track.scrollBy({ left: cardStep(), behavior: "smooth" }));
    track.addEventListener("scroll", updateDots, { passive: true });
    window.addEventListener("resize", updateDots, { passive: true });

    track.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") track.scrollBy({ left: -cardStep(), behavior: "smooth" });
      if (event.key === "ArrowRight") track.scrollBy({ left: cardStep(), behavior: "smooth" });
    });
  }

  const lightboxElement = document.getElementById("galleryLightbox");
  const lightboxImage = document.getElementById("galleryLightboxImage");
  const lightboxCaption = document.getElementById("galleryLightboxTitle");
  const galleryViewButtons = document.querySelectorAll(".gallery-view");

  if (lightboxElement && lightboxImage && lightboxCaption && galleryViewButtons.length) {
    const lightbox = bootstrap.Modal.getOrCreateInstance(lightboxElement);

    galleryViewButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const cardImage = button.closest(".gallery-card").querySelector("img");
        lightboxImage.src = button.dataset.gallerySrc;
        lightboxImage.alt = cardImage.alt;
        lightboxCaption.textContent = button.dataset.galleryCaption;
        lightbox.show();
      });
    });
  }

  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    event.stopPropagation();
    contactForm.classList.add("was-validated");

    if (!contactForm.checkValidity()) {
      formStatus.textContent = "Please complete the highlighted fields.";
      return;
    }

    const firstName = document.getElementById("name").value.trim().split(" ")[0];
    formStatus.textContent = `Thank you, ${firstName}. Your message is ready to send.`;
    contactForm.reset();
    contactForm.classList.remove("was-validated");
  });

  document.getElementById("currentYear").textContent = new Date().getFullYear();
});
