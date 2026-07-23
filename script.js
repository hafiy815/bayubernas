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
    link.addEventListener("click", (event) => {
      const targetHash = link.getAttribute("href");
      const targetSection = targetHash?.startsWith("#")
        ? document.getElementById(targetHash.slice(1))
        : null;
      const isOpenMobileMenu = window.innerWidth < 992
        && navCollapseElement?.classList.contains("show");

      if (!isOpenMobileMenu || !targetSection) return;

      event.preventDefault();
      navCollapseElement.addEventListener("hidden.bs.collapse", () => {
        document.body.classList.remove("nav-open");
        targetSection.scrollIntoView({ behavior: "smooth", block: "start" });

        if (window.location.hash !== targetHash) {
          window.history.pushState(null, "", targetHash);
        }
      }, { once: true });

      bootstrap.Collapse.getOrCreateInstance(navCollapseElement).hide();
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
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const autoSlideSpeed = 12;
    let autoSlideFrame;
    let restartTimer;
    let previousFrameTime;
    let autoSlidePosition;

    const currentCardIndex = () => Math.round(track.scrollLeft / Math.max(cardStep(), 1));

    const goToCard = (index) => {
      const lastIndex = cards.length - 1;
      const nextIndex = index > lastIndex ? 0 : index < 0 ? lastIndex : index;
      track.scrollTo({ left: nextIndex * cardStep(), behavior: "smooth" });
    };

    const stopAutoSlide = () => {
      if (autoSlideFrame) window.cancelAnimationFrame(autoSlideFrame);
      autoSlideFrame = undefined;
      previousFrameTime = undefined;
      autoSlidePosition = undefined;
      track.classList.remove("is-auto-scrolling");
    };

    const startAutoSlide = () => {
      if (prefersReducedMotion || cards.length < 2 || autoSlideFrame) return;
      window.clearTimeout(restartTimer);
      restartTimer = undefined;
      track.classList.add("is-auto-scrolling");
      autoSlidePosition = track.scrollLeft;

      const moveGallery = (frameTime) => {
        if (previousFrameTime === undefined) previousFrameTime = frameTime;
        const elapsed = Math.min(frameTime - previousFrameTime, 48);
        const maxScroll = track.scrollWidth - track.clientWidth;
        previousFrameTime = frameTime;

        if (autoSlidePosition >= maxScroll - 1) {
          autoSlidePosition = 0;
        } else {
          autoSlidePosition = Math.min(maxScroll, autoSlidePosition + (autoSlideSpeed * elapsed) / 1000);
        }

        track.scrollLeft = autoSlidePosition;
        updateDots();
        autoSlideFrame = window.requestAnimationFrame(moveGallery);
      };

      autoSlideFrame = window.requestAnimationFrame(moveGallery);
    };

    const restartAutoSlide = () => {
      stopAutoSlide();
      window.clearTimeout(restartTimer);
      restartTimer = window.setTimeout(startAutoSlide, 1800);
    };

    cards.forEach((_, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `gallery-dot${index === 0 ? " active" : ""}`;
      dot.setAttribute("aria-label", `Go to activities and events photo ${index + 1}`);
      dot.addEventListener("click", () => {
        track.scrollTo({ left: index * cardStep(), behavior: "smooth" });
        restartAutoSlide();
      });
      dotsContainer.appendChild(dot);
    });

    previousButton.addEventListener("click", () => {
      goToCard(currentCardIndex() - 1);
      restartAutoSlide();
    });
    nextButton.addEventListener("click", () => {
      goToCard(currentCardIndex() + 1);
      restartAutoSlide();
    });
    track.addEventListener("scroll", updateDots, { passive: true });
    window.addEventListener("resize", updateDots, { passive: true });

    track.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        goToCard(currentCardIndex() - 1);
        restartAutoSlide();
      }
      if (event.key === "ArrowRight") {
        goToCard(currentCardIndex() + 1);
        restartAutoSlide();
      }
    });

    track.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") stopAutoSlide();
    });
    track.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse") startAutoSlide();
    });
    track.addEventListener("pointerdown", stopAutoSlide);
    track.addEventListener("pointerup", restartAutoSlide);
    track.addEventListener("pointercancel", restartAutoSlide);
    track.addEventListener("focusin", stopAutoSlide);
    track.addEventListener("focusout", (event) => {
      if (!track.contains(event.relatedTarget)) startAutoSlide();
    });

    startAutoSlide();
  }

  const lightboxElement = document.getElementById("galleryLightbox");
  const lightboxImage = document.getElementById("galleryLightboxImage");
  const lightboxCaption = document.getElementById("galleryLightboxTitle");
  const galleryViewButtons = document.querySelectorAll(".gallery-view");
  const albumCollections = document.querySelectorAll(".album-collection");

  if (lightboxElement && lightboxImage && lightboxCaption) {
    const lightbox = bootstrap.Modal.getOrCreateInstance(lightboxElement);
    const showLightbox = (source, alt, caption) => {
      lightboxImage.src = source;
      lightboxImage.alt = alt;
      lightboxCaption.textContent = caption;
      lightbox.show();
    };

    galleryViewButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const cardImage = button.closest(".gallery-card").querySelector("img");
        showLightbox(button.dataset.gallerySrc, cardImage.alt, button.dataset.galleryCaption);
      });
    });

  }

  const albumViewerElement = document.getElementById("albumViewer");
  const albumViewerTitle = document.getElementById("albumViewerTitle");
  const albumViewerImage = document.getElementById("albumViewerImage");
  const albumViewerCaption = document.getElementById("albumViewerCaption");
  const albumViewerCounter = document.getElementById("albumViewerCounter");
  const albumViewerDots = document.getElementById("albumViewerDots");
  const albumPrevious = document.getElementById("albumPrevious");
  const albumNext = document.getElementById("albumNext");
  const albumSlider = document.getElementById("albumSlider");
  const albumViewer = albumViewerElement ? bootstrap.Modal.getOrCreateInstance(albumViewerElement) : null;
  let currentAlbumItems = [];
  let currentAlbumIndex = 0;
  let albumTouchStartX = 0;

  const renderAlbumSlide = (animate = true) => {
    if (!currentAlbumItems.length) return;
    const item = currentAlbumItems[currentAlbumIndex];

    const updateSlide = () => {
      albumViewerImage.src = item.source;
      albumViewerImage.alt = item.alt;
      albumViewerCaption.textContent = item.caption;
      albumViewerCounter.textContent = `${currentAlbumIndex + 1} / ${currentAlbumItems.length}`;
      albumViewerDots.querySelectorAll(".album-slide-dot").forEach((dot, index) => {
        dot.classList.toggle("active", index === currentAlbumIndex);
        dot.setAttribute("aria-current", index === currentAlbumIndex ? "true" : "false");
      });
      window.requestAnimationFrame(() => albumViewerImage.classList.remove("is-changing"));
    };

    if (!animate) {
      updateSlide();
      return;
    }

    albumViewerImage.classList.add("is-changing");
    const imageLoader = new Image();
    imageLoader.addEventListener("load", updateSlide, { once: true });
    imageLoader.src = item.source;
  };

  const moveAlbumSlide = (direction) => {
    if (currentAlbumItems.length < 2) return;
    currentAlbumIndex = (currentAlbumIndex + direction + currentAlbumItems.length) % currentAlbumItems.length;
    renderAlbumSlide();
  };

  albumPrevious?.addEventListener("click", () => moveAlbumSlide(-1));
  albumNext?.addEventListener("click", () => moveAlbumSlide(1));

  albumViewerElement?.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") moveAlbumSlide(-1);
    if (event.key === "ArrowRight") moveAlbumSlide(1);
  });

  albumSlider?.addEventListener("touchstart", (event) => {
    albumTouchStartX = event.touches[0].clientX;
  }, { passive: true });

  albumSlider?.addEventListener("touchend", (event) => {
    const distance = event.changedTouches[0].clientX - albumTouchStartX;
    if (Math.abs(distance) > 50) moveAlbumSlide(distance > 0 ? -1 : 1);
  }, { passive: true });

  albumCollections.forEach((collection) => {
    const featuredImage = collection.querySelector(".album-featured-image");
    const thumbnails = collection.querySelectorAll(".album-thumbnail");
    const openButton = collection.querySelector(".album-open");
    const collectionTitle = collection.querySelector(".album-copy h2").textContent;

    thumbnails.forEach((thumbnail) => {
      thumbnail.addEventListener("click", () => {
        if (thumbnail.classList.contains("active")) return;

        featuredImage.classList.add("is-switching");
        const imageLoader = new Image();
        imageLoader.addEventListener("load", () => {
          featuredImage.src = thumbnail.dataset.albumSrc;
          featuredImage.alt = thumbnail.dataset.albumAlt;
          featuredImage.classList.remove("is-switching");
        }, { once: true });
        imageLoader.src = thumbnail.dataset.albumSrc;

        thumbnails.forEach((item) => {
          const isActive = item === thumbnail;
          item.classList.toggle("active", isActive);
          item.setAttribute("aria-pressed", isActive ? "true" : "false");
        });
      });
    });

    openButton.addEventListener("click", () => {
      if (!albumViewer || !albumViewerImage || !albumViewerTitle || !albumViewerDots) return;

      albumViewerTitle.textContent = collectionTitle;
      currentAlbumItems = [...thumbnails].map((thumbnail) => ({
        source: thumbnail.dataset.albumSrc,
        alt: thumbnail.dataset.albumAlt,
        caption: thumbnail.dataset.albumCaption
      }));
      currentAlbumIndex = [...thumbnails].findIndex((thumbnail) => thumbnail.classList.contains("active"));
      if (currentAlbumIndex < 0) currentAlbumIndex = 0;

      const dots = currentAlbumItems.map((_, index) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = `album-slide-dot${index === currentAlbumIndex ? " active" : ""}`;
        dot.setAttribute("aria-label", `Go to album photo ${index + 1}`);
        dot.addEventListener("click", () => {
          currentAlbumIndex = index;
          renderAlbumSlide();
        });
        return dot;
      });

      albumViewerDots.replaceChildren(...dots);
      renderAlbumSlide(false);
      albumViewer.show();
    });
  });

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
