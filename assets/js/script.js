const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
const navToggleLabel = navToggle?.querySelector(".sr-only");
const stories = window.BSI_STORIES || [];

function setMenu(open) {
  if (!navToggle || !navLinks) return;
  navLinks.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  if (navToggleLabel) navToggleLabel.textContent = open ? "Close navigation" : "Open navigation";
}

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    setMenu(!navLinks.classList.contains("open"));
  });

  navLinks.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  document.addEventListener("click", (event) => {
    if (!navLinks.classList.contains("open")) return;
    if (event.target.closest(".nav")) return;
    setMenu(false);
  });

  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 861px)").matches) setMenu(false);
  });
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function makeTags(tags) {
  return (tags || [])
    .map((tag) => `<span class="story-tag">${escapeHtml(tag)}</span>`)
    .join("");
}

function makeArchiveCard(story) {
  const imageClass = story.imageClass ? ` ${story.imageClass}` : "";
  const imageWidth = story.imageWidth || 1024;
  const imageHeight = story.imageHeight || 715;
  const imageCredit = story.imageCredit
    ? `<small><a class="image-credit" href="${escapeHtml(story.url)}#photo-credit">${escapeHtml(story.imageCredit)}</a></small>`
    : "";
  return `
    <article class="blog-entry" id="${escapeHtml(story.slug)}" data-story-card data-category="${escapeHtml(story.category)}" data-tags="${escapeHtml((story.tags || []).join("|"))}">
      <img class="${escapeHtml(imageClass.trim())}" src="${escapeHtml(story.image)}" alt="${escapeHtml(story.imageAlt)}" width="${imageWidth}" height="${imageHeight}" loading="lazy" decoding="async" />
      <div class="blog-content">
        <p class="eyebrow">${escapeHtml(story.category)}</p>
        <h2>${escapeHtml(story.title)}</h2>
        <p class="story-meta"><span>${escapeHtml(story.date)}</span><span>${escapeHtml(story.readTime)}</span><span>${escapeHtml(story.author)}</span></p>
        <div class="story-tags" aria-label="Story categories">${makeTags(story.tags)}</div>
        <p>${escapeHtml(story.excerpt)}</p>
        ${imageCredit}
        <a class="button secondary read-more" href="${escapeHtml(story.url)}">Read More</a>
      </div>
    </article>
  `;
}

function renderStoryArchive() {
  const archive = document.querySelector("[data-story-archive]");
  const filters = document.querySelector("[data-story-filters]");
  if (!archive) return;

  const collection = archive.dataset.storyArchive || "community";
  const collectionStories = stories.filter((story) => (story.collection || "community") === collection);

  if (!collectionStories.length) {
    const emptyTitle = archive.dataset.emptyTitle || "More stories are coming soon.";
    const emptyMessage = archive.dataset.emptyMessage || "This collection is still growing.";
    archive.innerHTML = `
      <div class="story-empty-state" role="status">
        <p class="eyebrow">Growing Collection</p>
        <h2>${escapeHtml(emptyTitle)}</h2>
        <p>${escapeHtml(emptyMessage)}</p>
      </div>
    `;
    document.querySelector("[data-story-filter-region]")?.setAttribute("hidden", "");
    return;
  }

  archive.innerHTML = collectionStories.map(makeArchiveCard).join("");

  if (!filters) return;
  document.querySelector("[data-story-filter-region]")?.removeAttribute("hidden");
  const tagsWithStories = [...new Set(collectionStories.flatMap((story) => story.tags || []).filter(Boolean))];
  const filterButton = (tag) =>
    `<button class="tag-filter" type="button" data-filter="${escapeHtml(tag)}" aria-pressed="false">${escapeHtml(tag)}</button>`;
  const primaryTags = tagsWithStories.slice(0, 8);
  const moreTags = tagsWithStories.slice(8);
  filters.innerHTML = [
    '<button class="tag-filter active" type="button" data-filter="all" aria-pressed="true">All Stories</button>',
    ...primaryTags.map(filterButton),
    ...(moreTags.length
      ? [`<details class="filter-more"><summary>More topics (${moreTags.length})</summary><div class="filter-more-list">${moreTags.map(filterButton).join("")}</div></details>`]
      : []),
  ].join("");

  filters.addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    const filter = button.dataset.filter;
    filters.querySelectorAll(".tag-filter").forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    archive.querySelectorAll("[data-story-card]").forEach((card) => {
      const tags = (card.dataset.tags || "").split("|");
      const matches = filter === "all" || tags.includes(filter);
      card.hidden = !matches;
      card.classList.toggle("is-hidden", !matches);
    });
  });
}

function renderLatestStories() {
  const latest = document.querySelector("[data-latest-stories]");
  if (!latest || !stories.length) return;

  latest.innerHTML = stories
    .filter((story) => (story.collection || "community") === "community")
    .slice(0, 3)
    .map(
      (story) => `
        <a class="post-row" href="${escapeHtml(story.url)}">
          <span>${escapeHtml(story.category)}</span>
          <strong>${escapeHtml(story.title)}</strong>
          <em>${escapeHtml(story.author)}</em>
          <span class="post-row-tags">${makeTags(story.tags.slice(0, 2))}</span>
        </a>
      `
    )
    .join("");
}

function renderStoryDetailTags() {
  const slug = document.body.dataset.storySlug;
  if (!slug || !stories.length) return;
  const story = stories.find((item) => item.slug === slug);
  const meta = document.querySelector(".page-hero .story-meta");
  if (!story || !meta || document.querySelector(".page-hero .story-tags")) return;
  meta.insertAdjacentHTML("afterend", `<div class="story-tags" aria-label="Story categories">${makeTags(story.tags)}</div>`);
}

function renderStorySupportNote() {
  const detail = document.querySelector(".story-detail");
  if (!detail || document.querySelector(".global-support-note")) return;
  detail.insertAdjacentHTML(
    "beforeend",
    `
      <aside class="global-support-note" aria-label="Support reminder">
        <p>If you are struggling, you are not alone. Broad Shoulders is not a crisis service. In the United States, call or text 988 for immediate crisis support.</p>
        <div class="support-note-links">
          <a href="../resources.html">Visit Resources</a>
          <a href="https://988lifeline.org/get-help/" target="_blank" rel="noopener">988 Lifeline <span class="sr-only">(external link)</span></a>
        </div>
      </aside>
    `
  );
}

function initReadingProgress() {
  const progress = document.querySelector("[data-reading-progress] span");
  const article = document.querySelector(".story-detail");
  if (!progress || !article) return;

  function updateProgress() {
    const articleTop = article.offsetTop;
    const articleHeight = article.offsetHeight;
    const viewportHeight = window.innerHeight;
    const distance = Math.max(articleHeight - viewportHeight, 1);
    const amount = Math.min(Math.max((window.scrollY - articleTop) / distance, 0), 1);
    progress.style.transform = `scaleX(${amount})`;
  }

  updateProgress();
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
}

function initStoryFadeUps() {
  const items = [...document.querySelectorAll(".fade-up")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!items.length || reduceMotion.matches || !("IntersectionObserver" in window)) return;

  document.body.classList.add("has-motion");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.08 }
  );

  items.forEach((item) => observer.observe(item));
}

function initStoryShare() {
  const copyButton = document.querySelector("[data-copy-story-link]");
  const status = document.querySelector(".story-copy-status");
  if (!copyButton || !status) return;

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      status.textContent = "Link copied.";
    } catch {
      const input = document.createElement("input");
      input.value = window.location.href;
      input.setAttribute("readonly", "");
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
      status.textContent = "Link copied.";
    }
  });
}

function initLeadershipCarousel() {
  const panel = document.querySelector("[data-leadership-carousel]");
  const slides = [...document.querySelectorAll("[data-leadership-slide]")];
  const controls = [...document.querySelectorAll("[data-leadership-control]")];
  if (!panel || slides.length < 2 || controls.length !== slides.length) return;

  let activeIndex = Math.max(0, slides.findIndex((slide) => slide.classList.contains("is-active")));

  function setActiveSlide(index) {
    slides.forEach((slide, slideIndex) => {
      const active = slideIndex === index;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
      slide.querySelectorAll("a, button").forEach((control) => {
        control.tabIndex = active ? 0 : -1;
      });
      if ("inert" in slide) slide.inert = !active;
    });
    controls.forEach((control, controlIndex) => {
      control.setAttribute("aria-pressed", String(controlIndex === index));
    });
  }

  panel.classList.add("is-rotating");
  setActiveSlide(activeIndex);

  controls.forEach((control, index) => {
    control.addEventListener("click", () => {
      activeIndex = index;
      setActiveSlide(activeIndex);
    });
  });
}

function initTikTokCoverPreview() {
  const preview = document.querySelector("[data-tiktok-cover-preview]");
  if (!preview) return;

  const strip = preview.querySelector(".tiktok-cover-strip");
  const covers = [...strip.querySelectorAll("img")];
  const controls = preview.querySelector("[data-tiktok-cover-controls]");
  const count = controls.querySelector("[data-tiktok-cover-count]");
  const status = controls.querySelector("[data-tiktok-cover-status]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeIndex = 0;

  function updateCount() {
    count.textContent = `${activeIndex + 1} / ${covers.length}`;
  }

  strip.addEventListener("scroll", () => {
    const index = Math.max(0, Math.min(covers.length - 1, Math.round(strip.scrollLeft / strip.clientWidth)));
    if (index === activeIndex) return;
    activeIndex = index;
    updateCount();
    status.textContent = `Cover ${index + 1} of ${covers.length}. ${covers[index].alt}`;
  }, { passive: true });

  controls.querySelectorAll("[data-tiktok-cover-step]").forEach((button) => {
    button.addEventListener("click", () => {
      const next = activeIndex + Number(button.dataset.tiktokCoverStep);
      const index = (next + covers.length) % covers.length;
      strip.scrollTo({
        left: index * strip.clientWidth,
        behavior: reducedMotion.matches || next !== index ? "auto" : "smooth",
      });
    });
  });

  updateCount();
  controls.hidden = false;
}

function initCountUp() {
  const numbers = [...document.querySelectorAll("[data-count-target]")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!numbers.length || reduceMotion.matches || !("IntersectionObserver" in window)) return;

  const numberFormatter = new Intl.NumberFormat("en-US");
  const format = (value, compact) =>
    compact ? `${Math.round(value / 1000)}K+` : `${numberFormatter.format(value)}+`;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      const element = entry.target;
      const target = Number(element.dataset.countTarget);
      const compact = element.dataset.countFormat === "compact";
      if (!Number.isFinite(target) || target < 0) return;
      const start = performance.now();
      const duration = 1100;
      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = format(Math.round(target * eased), compact);
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.35 });

  numbers.forEach((number) => observer.observe(number));
}

renderStoryArchive();
renderLatestStories();
renderStoryDetailTags();
renderStorySupportNote();
initReadingProgress();
initStoryFadeUps();
initStoryShare();
initLeadershipCarousel();
initTikTokCoverPreview();
initCountUp();
