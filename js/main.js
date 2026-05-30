/**
 * Consciousness journal — static interactions
 * Replaces React scroll-reveal and form handling from the Lovable preview.
 */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* Scroll reveal */
  function initReveal() {
    const targets = document.querySelectorAll(".reveal");
    if (!targets.length) return;

    if (prefersReducedMotion) {
      targets.forEach((el) => el.classList.add("reveal-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* Community newsletter form */
  function initNewsletterForm() {
    const form = document.getElementById("community-form");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = form.querySelector('input[type="email"]');
      const btn = form.querySelector('button[type="submit"]');
      if (!email?.value.trim()) return;

      const original = btn.textContent;
      btn.textContent = "Thank you";
      btn.disabled = true;
      email.disabled = true;

      setTimeout(() => {
        btn.textContent = original;
        btn.disabled = false;
        email.disabled = false;
        email.value = "";
      }, 3200);
    });
  }

  /* Discourse row click feedback */
  function initDiscourseRows() {
    document.querySelectorAll("[data-discourse]").forEach((row) => {
      row.addEventListener("click", () => {
        const title = row.querySelector(".discourse-title")?.textContent?.trim();
        if (title) {
          row.setAttribute("aria-pressed", "true");
          setTimeout(() => row.removeAttribute("aria-pressed"), 600);
        }
      });
    });
  }

  /* E-book download buttons */
  function initEbookDownloads() {
    document.querySelectorAll("[data-ebook]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const label = btn.getAttribute("data-ebook") || "Essay";
        btn.textContent = "Preparing…";
        setTimeout(() => {
          btn.textContent = "Download →";
          window.alert(
            `${label} — placeholder download.\nConnect a PDF URL when you host this site.`
          );
        }, 400);
      });
    });
  }

  /* Article cards navigate to articles page */
  function initArticleCards() {
    document.querySelectorAll("[data-article-slug]").forEach((card) => {
      card.addEventListener("click", () => {
        const slug = card.getAttribute("data-article-slug");
        if (slug) window.location.href = `articles.html#${slug}`;
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          card.click();
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initReveal();
    initNewsletterForm();
    initDiscourseRows();
    initEbookDownloads();
    initArticleCards();
  });
})();
