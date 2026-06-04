/**
 * Consciousness journal — dynamic backend integration
 * Connects static HTML pages with Render Node/Express API.
 */

(function () {
  "use strict";

  // Dynamic API detection: local or deployed Render URL
  const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:5000'
    : 'https://consciousness-journal-backend.onrender.com';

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

  /* Community newsletter form connection */
  function initNewsletterForm() {
    const form = document.getElementById("community-form");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = form.querySelector('input[type="email"]');
      const btn = form.querySelector('button[type="submit"]');
      if (!email?.value.trim()) return;

      const original = btn.textContent;
      btn.textContent = "Joining...";
      btn.disabled = true;
      email.disabled = true;

      try {
        const response = await fetch(`${API_BASE_URL}/api/newsletter/subscribe`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.value.trim() })
        });
        const data = await response.json();
        
        if (response.ok || data.success) {
          btn.textContent = "Thank you";
          email.value = "";
          setTimeout(() => {
            btn.textContent = original;
            btn.disabled = false;
            email.disabled = false;
          }, 3200);
        } else {
          alert(data.error || "Failed to subscribe. Please try again.");
          btn.textContent = original;
          btn.disabled = false;
          email.disabled = false;
        }
      } catch (err) {
        console.error("Newsletter error:", err);
        alert("Network error. Please try again later.");
        btn.textContent = original;
        btn.disabled = false;
        email.disabled = false;
      }
    });
  }

  /* Discourse row click listener */
  function initDiscourseRows() {
    document.addEventListener("click", (e) => {
      const row = e.target.closest("[data-discourse-audio-url]");
      if (row) {
        const audioUrl = row.getAttribute("data-discourse-audio-url");
        if (audioUrl) {
          row.setAttribute("aria-pressed", "true");
          setTimeout(() => row.removeAttribute("aria-pressed"), 600);
          window.open(audioUrl, "_blank");
        }
        return;
      }

      // Fallback for pre-rendered static items
      const staticRow = e.target.closest("[data-discourse]");
      if (staticRow) {
        const title = staticRow.querySelector(".discourse-title")?.textContent?.trim();
        if (title) {
          staticRow.setAttribute("aria-pressed", "true");
          setTimeout(() => staticRow.removeAttribute("aria-pressed"), 600);
        }
      }
    });
  }

  /* E-book download buttons listener */
  function initEbookDownloads() {
    document.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-ebook-id]");
      if (btn) {
        e.preventDefault();
        const ebookId = btn.getAttribute("data-ebook-id");
        const title = btn.getAttribute("data-ebook-title") || "E-book";
        const original = btn.textContent;
        
        btn.textContent = "Preparing…";
        btn.disabled = true;
        
        try {
          const response = await fetch(`${API_BASE_URL}/api/ebooks/${ebookId}/download`);
          const result = await response.json();
          if (response.ok && result.success && result.data?.downloadUrl) {
            const a = document.createElement("a");
            a.href = result.data.downloadUrl;
            a.download = "";
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            btn.textContent = "Downloaded";
          } else {
            alert("Failed to download E-book. Please try again later.");
            btn.textContent = original;
          }
        } catch (err) {
          console.error("Download error:", err);
          alert("Network error. Could not download E-book.");
          btn.textContent = original;
        } finally {
          setTimeout(() => {
            btn.textContent = original;
            btn.disabled = false;
          }, 1500);
        }
        return;
      }

      // Fallback for pre-rendered static buttons
      const staticBtn = e.target.closest("[data-ebook]");
      if (staticBtn) {
        const label = staticBtn.getAttribute("data-ebook") || "Essay";
        staticBtn.textContent = "Preparing…";
        setTimeout(() => {
          staticBtn.textContent = "Download →";
          window.alert(
            `${label} — placeholder download.\nConnect a PDF URL when you host this site.`
          );
        }, 400);
      }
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

  /* Fetch Articles dynamically */
  async function loadArticles() {
    const isArticlesPage = window.location.pathname.includes("articles.html");
    const cardContainer = document.querySelector("article[data-article-slug]")?.parentElement;
    const pageContainer = document.querySelector("main.container-prose .grid");

    try {
      const response = await fetch(`${API_BASE_URL}/api/articles`);
      const result = await response.json();
      if (!response.ok || !result.success || !result.data || !result.data.articles.length) return;

      const articles = result.data.articles;

      if (isArticlesPage && pageContainer) {
        pageContainer.innerHTML = articles.map(art => `
          <article id="${art.slug}" class="bg-background p-8 md:p-10 reveal reveal-visible">
            <p class="text-[11px] font-mono uppercase tracking-[0.2em] opacity-60">${art.readTimeMinutes} min read</p>
            <h2 class="mt-6 font-serif text-3xl">${art.title}</h2>
            <div class="mt-4 text-sm opacity-80 leading-relaxed">${art.body || art.summary}</div>
          </article>
        `).join("");
      } else if (cardContainer) {
        cardContainer.innerHTML = articles.map(art => `
          <article class="group bg-background p-8 md:p-10 h-full flex flex-col justify-between transition-colors hover:bg-foreground hover:text-background cursor-pointer reveal reveal-visible" data-article-slug="${art.slug}" tabindex="0" role="link">
            <div>
              <p class="text-[11px] font-mono uppercase tracking-[0.2em] opacity-60">${art.readTimeMinutes} min read</p>
              <h3 class="mt-6 font-serif text-2xl md:text-3xl leading-tight">${art.title}</h3>
              <p class="mt-4 text-sm opacity-80 leading-relaxed max-w-md">${art.summary}</p>
            </div>
            <span class="mt-8 inline-block text-[11px] font-mono uppercase tracking-[0.2em] group-hover:translate-x-1 transition-transform">Read essay →</span>
          </article>
        `).join("");
        initArticleCards();
      }
    } catch (err) {
      console.error("Failed to load articles:", err);
    }
  }

  /* Fetch E-books dynamically */
  async function loadEbooks() {
    const container = document.querySelector("[data-ebook]")?.closest(".grid");
    if (!container) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/ebooks`);
      const result = await response.json();
      if (!response.ok || !result.success || !result.data || !result.data.length) return;

      const ebooks = result.data;
      container.innerHTML = ebooks.map((eb, index) => {
        const delayClass = index > 0 ? `reveal-delay-${Math.min(index, 3)}` : "";
        return `
          <div class="group reveal reveal-visible ${delayClass}">
            <div class="aspect-[3/4] border hairline bg-background flex flex-col justify-between p-5 relative overflow-hidden transition-all duration-500 group-hover:-translate-y-1 group-hover:shadow-[0_20px_40px_-20px_rgba(0,0,0,0.25)]">
              <p class="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">${eb.subtitle || ''}</p>
              <p class="font-serif text-xl leading-tight">${eb.title}</p>
              <div class="absolute inset-x-5 bottom-3 border-t hairline"></div>
            </div>
            <button type="button" class="mt-4 text-[11px] font-mono uppercase tracking-[0.2em] hover:underline underline-offset-4" data-ebook-id="${eb.id}" data-ebook-title="${eb.title}">Download →</button>
          </div>
        `;
      }).join("");
    } catch (err) {
      console.error("Failed to load ebooks:", err);
    }
  }

  /* Fetch Discourses dynamically */
  async function loadDiscourses() {
    const container = document.querySelector("[data-discourse]")?.closest("ul");
    if (!container) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/discourses`);
      const result = await response.json();
      if (!response.ok || !result.success || !result.data || !result.data.length) return;

      const discourses = result.data;
      container.innerHTML = discourses.map((d, index) => {
        const idxStr = String(index + 1).padStart(2, "0");
        const delayClass = index > 0 ? `reveal-delay-${Math.min(index, 3)}` : "";
        return `
          <li class="border-b hairline group reveal reveal-visible ${delayClass}">
            <button type="button" data-discourse-audio-url="${d.audioFileUrl}" class="w-full grid grid-cols-12 items-center gap-4 py-7 text-left transition-colors hover:bg-foreground hover:text-background px-2">
              <span class="col-span-1 font-mono text-[11px] opacity-60">${idxStr}</span>
              <span class="col-span-7 md:col-span-6 font-serif text-2xl discourse-title">${d.title}</span>
              <span class="hidden md:block col-span-2 text-[11px] font-mono uppercase tracking-[0.2em] opacity-70">${d.category}</span>
              <span class="col-span-2 md:col-span-2 text-[11px] font-mono uppercase tracking-[0.2em] opacity-70">${d.durationMinutes} min</span>
              <span class="col-span-2 md:col-span-1 text-[11px] font-mono uppercase tracking-[0.2em] text-right">Listen →</span>
            </button>
          </li>
        `;
      }).join("");
    } catch (err) {
      console.error("Failed to load discourses:", err);
    }
  }

  /* Fetch Quotes dynamically */
  async function loadQuotes() {
    const container = document.querySelector("blockquote")?.parentElement;
    if (!container) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/quotes`);
      const result = await response.json();
      if (!response.ok || !result.success || !result.data || !result.data.length) return;

      const quotes = result.data;
      container.innerHTML = quotes.map((q, index) => {
        const delayClass = index > 0 ? `reveal-delay-${Math.min(index, 3)}` : "";
        return `
          <blockquote class="font-serif italic text-3xl md:text-5xl leading-snug max-w-3xl mx-auto reveal reveal-visible ${delayClass}">
            “${q.text}”
            ${q.author ? `<cite class="block mt-4 text-xs font-mono uppercase tracking-[0.2em] not-italic opacity-60">— ${q.author}</cite>` : ""}
          </blockquote>
        `;
      }).join("");
    } catch (err) {
      console.error("Failed to load quotes:", err);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    // Dynamic loaders from database
    loadArticles();
    loadEbooks();
    loadDiscourses();
    loadQuotes();

    // Event handlers and UI setup
    initReveal();
    initNewsletterForm();
    initDiscourseRows();
    initEbookDownloads();
    initArticleCards();
  });
})();
