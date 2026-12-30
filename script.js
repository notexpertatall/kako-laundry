(function () {
  "use strict";

  const WA_NUMBER = "6289659858100";

  // Enable progressive reveal animations
  document.documentElement.classList.add("js-ready");

  // 1. Sticky Navbar Elevation on Scroll
  const navbar = document.getElementById("navbar");
  if (navbar) {
    const updateNavbar = () => {
      navbar.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    updateNavbar();
    window.addEventListener("scroll", updateNavbar, { passive: true });
  }

  // 2. Mobile Navigation Drawer
  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navBackdrop = document.getElementById("nav-backdrop");
  const navLinks = document.querySelectorAll(".nav-link");

  const setMenuOpen = (open) => {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Tutup menu navigasi" : "Buka menu navigasi");
    navMenu.classList.toggle("is-open", open);

    if (navBackdrop) {
      if (open) {
        navBackdrop.hidden = false;
        requestAnimationFrame(() => navBackdrop.classList.add("is-visible"));
      } else {
        navBackdrop.classList.remove("is-visible");
        setTimeout(() => {
          if (!navMenu.classList.contains("is-open")) {
            navBackdrop.hidden = true;
          }
        }, 220);
      }
    }
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    const navCta = navMenu.querySelector(".nav-cta");
    if (navCta) {
      navCta.addEventListener("click", () => setMenuOpen(false));
    }

    if (navBackdrop) {
      navBackdrop.addEventListener("click", () => setMenuOpen(false));
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 820) {
        setMenuOpen(false);
      }
    });
  }

  // 3. Active Section Highlight in Navbar
  const sections = document.querySelectorAll("main section[id]");
  if (sections.length && navLinks.length && "IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((section) => navObserver.observe(section));
  }

  // 4. Interactive Price Estimator & WhatsApp Order Builder
  const estimatorForm = document.getElementById("order-estimator");
  const serviceSelect = document.getElementById("service-select");
  const qtyInput = document.getElementById("qty-input");
  const qtyMinus = document.getElementById("qty-minus");
  const qtyPlus = document.getElementById("qty-plus");
  const unitLabel = document.getElementById("unit-label");
  const estimateDetail = document.getElementById("estimate-detail");
  const estimateTotal = document.getElementById("estimate-total");
  const customerName = document.getElementById("customer-name");
  const customerNote = document.getElementById("customer-note");

  const formatRupiah = (amount) =>
    "Rp " + Number(amount).toLocaleString("id-ID");

  const getEstimatorState = () => {
    const option = serviceSelect.options[serviceSelect.selectedIndex];
    const price = Number(option.dataset.price || 0);
    const unit = option.dataset.unit || "load";
    const label = option.dataset.label || option.textContent;
    let qty = parseInt(qtyInput.value, 10);
    if (Number.isNaN(qty) || qty < 1) qty = 1;
    if (qty > 50) qty = 50;
    return { price, unit, label, qty, total: price * qty };
  };

  const updateEstimate = () => {
    if (!serviceSelect || !qtyInput) return;
    const state = getEstimatorState();
    if (unitLabel) unitLabel.textContent = state.unit;
    if (estimateDetail) {
      estimateDetail.textContent = `${state.label} × ${state.qty} ${state.unit}`;
    }
    if (estimateTotal) {
      estimateTotal.textContent = formatRupiah(state.total);
    }
  };

  if (estimatorForm && serviceSelect && qtyInput) {
    updateEstimate();

    serviceSelect.addEventListener("change", updateEstimate);
    qtyInput.addEventListener("input", updateEstimate);
    qtyInput.addEventListener("blur", () => {
      const state = getEstimatorState();
      qtyInput.value = String(state.qty);
      updateEstimate();
    });

    if (qtyMinus) {
      qtyMinus.addEventListener("click", () => {
        const current = parseInt(qtyInput.value, 10) || 1;
        qtyInput.value = String(Math.max(1, current - 1));
        updateEstimate();
      });
    }

    if (qtyPlus) {
      qtyPlus.addEventListener("click", () => {
        const current = parseInt(qtyInput.value, 10) || 1;
        qtyInput.value = String(Math.min(50, current + 1));
        updateEstimate();
      });
    }

    // Service card quick-select buttons
    document.querySelectorAll(".choose-service").forEach((btn) => {
      btn.addEventListener("click", () => {
        const serviceValue = btn.dataset.service;
        if (serviceValue) {
          serviceSelect.value = serviceValue;
          updateEstimate();
        }
        const pricingSection = document.getElementById("pricing");
        if (pricingSection) {
          pricingSection.scrollIntoView({ behavior: "smooth" });
        }
        serviceSelect.focus({ preventScroll: true });
      });
    });

    estimatorForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const state = getEstimatorState();
      const nameVal = customerName ? customerName.value.trim() : "";
      const noteVal = customerNote ? customerNote.value.trim() : "";

      const lines = [
        "Halo Kako Laundry, saya ingin memesan layanan laundry:",
        `- Layanan: ${state.label}`,
        `- Jumlah: ${state.qty} ${state.unit}`,
        `- Estimasi Biaya: ${formatRupiah(state.total)}`
      ];

      if (nameVal) lines.push(`- Nama: ${nameVal}`);
      if (noteVal) lines.push(`- Catatan: ${noteVal}`);

      const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  // 5. Copy Phone Number Helper
  const copyBtn = document.getElementById("copy-phone");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const phone = copyBtn.dataset.phone || "+6289659858100";
      try {
        await navigator.clipboard.writeText(phone);
        copyBtn.textContent = "Tersalin!";
        setTimeout(() => {
          copyBtn.textContent = "Salin Nomor";
        }, 2000);
      } catch (_err) {
        copyBtn.textContent = phone;
      }
    });
  }

  // 6. Scroll Reveal Animation
  const revealItems = document.querySelectorAll(".reveal");
  if (revealItems.length && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }
})();
