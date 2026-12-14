function getData() {
  return window.FactoryTimeData;
}

function getRequiredElement(id) {
  const element = document.getElementById(id);

  if (element === null) {
    throw new Error(`Missing required element: ${id}`);
  }

  return element;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function headingId(prefix, value) {
  const slugify = (text) =>
    String(text)
      .normalize("NFKD")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  return `${slugify(prefix)}-${slugify(value) || "heading"}`;
}

function renderHeadingPermalink(targetId, label) {
  return `
    <a href="#${escapeHtml(targetId)}" data-copy-heading-link class="absolute -left-7 top-1/2 -translate-y-1/2 text-gold-400 opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-400" aria-label="Copy link to ${escapeHtml(label)}">
      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
      <span data-copy-link-tooltip role="tooltip" class="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded bg-void-900 px-2 py-1 text-xs font-medium text-sand-100 opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">Copy link</span>
    </a>
  `;
}

function addSectionPermalinks() {
  const headings = document.querySelectorAll("[data-section-permalink]");

  for (const heading of headings) {
    const sectionId = heading.dataset.sectionPermalink;
    const headingContent = document.createElement("span");
    headingContent.className = "group relative inline-block";
    headingContent.innerHTML =
      renderHeadingPermalink(sectionId, `${sectionId} section`) +
      escapeHtml(heading.textContent.trim());
    heading.replaceChildren(headingContent);
  }
}

async function copyHeadingLink(link) {
  const url = new URL(link.getAttribute("href"), window.location.href).href;
  const tooltip = link.querySelector("[data-copy-link-tooltip]");

  try {
    await navigator.clipboard.writeText(url);
  } catch {
    const temporaryInput = document.createElement("textarea");
    temporaryInput.value = url;
    temporaryInput.setAttribute("readonly", "");
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";
    document.body.append(temporaryInput);
    temporaryInput.select();
    const copied = document.execCommand("copy");
    temporaryInput.remove();

    if (!copied) {
      tooltip.textContent = "Copy failed";
      window.setTimeout(() => {
        tooltip.textContent = "Copy link";
      }, 1400);
      return;
    }
  }

  tooltip.textContent = "Copied!";
  window.setTimeout(() => {
    tooltip.textContent = "Copy link";
  }, 1400);
}

function bindHeadingLinkCopy() {
  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-copy-heading-link]");
    if (!link) {
      return;
    }

    event.preventDefault();
    copyHeadingLink(link);
  });
}

function renderList(items, renderItem) {
  let html = "";

  for (const item of items) {
    html += renderItem(item);
  }

  return html;
}

function renderNavItem(item) {
  const escapedItem = escapeHtml(item);

  return `
    <a
      href="#${escapedItem}"
      class="rounded-sm px-3 py-2 font-heading text-md font-semibold text-sand-300 transition-colors hover:bg-sand-900/20 hover:text-gold-400"
    >
      ${escapedItem.toUpperCase()}
    </a>
  `;
}

function getActionClass(action, location) {
  const baseClass =
    "inline-flex items-center justify-center gap-2 rounded-sm border font-heading font-bold transition-colors focus:outline-none focus:ring-2";
  const sizeClass =
    location === "hero"
      ? "px-8 py-4 text-base lg:text-2xl"
      : "px-4 py-2 text-sm";

  if (action.variant === "secondary") {
    return `${baseClass} ${sizeClass} border-purple-800/50 bg-purple-900/50 text-sand-100 hover:border-gold-600/50 hover:bg-sand-800/60 hover:text-gold-300 focus:ring-gold-500/50`;
  }

  if (action.variant === "primary") {
    return `${baseClass} ${sizeClass} border-green-500/70 bg-green-700/70 text-sand-50 hover:border-gold-400 hover:bg-sand-600/80 focus:ring-gold-500/70`;
  }

  // tertiary
  return `${baseClass} ${sizeClass} border-orange-800/50 bg-orange-900/50 text-sand-100 hover:border-gold-600/50 hover:bg-sand-800/60 hover:text-gold-300 focus:ring-gold-500/50`;
}

function renderAction(action, location) {
  const label =
    location === "hero"
      ? action.heroLabel || action.label
      : action.shortLabel || action.label;
  const textClass = location === "header" ? "hidden sm:inline" : "";
  const iconClass =
    location === "hero"
      ? "h-5 w-5 transition-transform group-hover:scale-110"
      : "h-4 w-4";

  return `
    <a
      href="${escapeHtml(action.href)}"
      target="_blank"
      rel="noopener noreferrer"
      class="group ${getActionClass(action, location)}"
    >
      <img src="${escapeHtml(action.icon)}" alt="${escapeHtml(action.alt)}" class="${iconClass}" />
      <span class="${textClass}">${escapeHtml(label)}</span>
    </a>
  `;
}

function renderAboutPoint(point) {
  return `
    <div class="flex items-start gap-4">
      <div class="flex-shrink-0">
        <img src="${escapeHtml(point.icon)}" alt="${escapeHtml(point.alt)}" class="h-6 w-6" loading="lazy" />
      </div>
      <div>
        <h3 id="${headingId("about-point", point.title)}" class="mb-1 font-heading font-bold text-sand-100">${escapeHtml(point.title)}</h3>
        <p class="text-sm text-sand-400">${escapeHtml(point.description)}</p>
      </div>
    </div>
  `;
}

function getFeatureAccentClass(feature) {
  if (feature.accent === "energy") {
    return "border-energy-600/30 hover:border-energy-500/50";
  }

  if (feature.accent === "tech") {
    return "border-tech-500/30 hover:border-tech-400/50";
  }

  if (feature.accent === "emerald") {
    return "border-emerald-700/30 hover:border-emerald-500/50";
  }

  return "border-amber-600/30 hover:border-amber-400/50";
}

function getFeatureIconClass(feature) {
  if (feature.accent === "energy") {
    return "border-energy-500/30 bg-energy-500/15";
  }

  if (feature.accent === "tech") {
    return "border-tech-400/30 bg-tech-500/15";
  }

  if (feature.accent === "emerald") {
    return "border-emerald-500/30 bg-emerald-600/15";
  }

  return "border-amber-500/30 bg-amber-500/15";
}

function renderFeatureTag(tag) {
  return `
    <span class="rounded-sm border border-amber-500/30 bg-amber-500/15 px-2 py-1 text-amber-200">
      ${escapeHtml(tag)}
    </span>
  `;
}

function renderFeature(feature) {
  return `
    <div class="flex h-full flex-col overflow-hidden rounded-md  ${getFeatureAccentClass(feature)} p-6 transition-colors duration-200">
      <div class="flex items-center gap-4">
        <div class="inline-flex h-12 w-12 items-center justify-center rounded-md border ${getFeatureIconClass(feature)}">
          <img src="${escapeHtml(feature.icon)}" alt="${escapeHtml(feature.alt)}" class="h-6 w-6" loading="lazy" />
        </div>
          <h3 id="${headingId("feature-detail", feature.title)}" class="font-heading text-2xl font-bold text-sand-100">${escapeHtml(feature.title)}</h3>
      </div>

      <div class="flex h-full flex-col gap-5">
        <p class="leading-relaxed text-sand-400">${escapeHtml(feature.description)}</p>
          <img src="${escapeHtml(feature.image)}" alt="${escapeHtml(feature.imageAlt)}" class="w-auto object-contain" loading="lazy" />
      </div>
    </div>
  `;
}

function renderGalleryImage(item, index) {
  return `
    <button
      type="button"
      class="gallery-card group rounded-md border border-sand-700/30 bg-black/20 p-2 text-left shadow-solid transition-colors hover:border-gold-600/50"
      data-lightbox
      data-lightbox-index="${index}"
      data-title="${escapeHtml(item.title)}"
      aria-label="Open fullscreen image of the ${escapeHtml(item.title)} screen"
    >
      <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.alt)}" class="rounded-sm" loading="lazy" />
      <span class="mt-3 flex items-center justify-between gap-3 px-1 pb-1 font-heading text-sm uppercase tracking-[0.18em] text-sand-300">
        ${escapeHtml(item.title)}
      </span>
    </button>
  `;
}

function renderGalleryImages(items) {
  let html = "";

  for (let index = 0; index < items.length; index += 1) {
    html += renderGalleryImage(items[index], index);
  }

  return html;
}

function getCreatorInitials(creator) {
  return creator
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function renderVideo(video) {
  const videoId = new URL(video.embedUrl).pathname.split("/").filter(Boolean).pop();
  const creator = video.creator || "";
  const creatorInitials = creator
    ? escapeHtml(getCreatorInitials(creator))
    : "";
  const creatorImage = video.creatorIcon
    ? `<img src="${escapeHtml(video.creatorIcon)}" alt="" loading="lazy" decoding="async" onerror="this.remove()" class="absolute inset-0 h-full w-full rounded-full object-cover" />`
    : "";
  const creatorAvatar = creator
    ? `<span class="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gold-500 font-heading text-sm font-bold text-void-950 shadow-solid"><span>${creatorInitials}</span>${creatorImage}</span>`
    : "";
  const creatorLabel = creator
    ? `<span class="mt-0.5 block truncate text-xs font-medium text-white/90 drop-shadow-lg">${escapeHtml(creator)}</span>`
    : "";
  const ariaLabel = creator
    ? `Play ${escapeHtml(video.title)} by ${escapeHtml(creator)}`
    : `Play ${escapeHtml(video.title)}`;

  return `
    <div class="overflow-hidden rounded-lg border border-sand-700/30 bg-black/20 transition-colors hover:border-gold-600/50">
      <button
        type="button"
        data-embed-url="${escapeHtml(video.embedUrl)}"
        data-video-title="${escapeHtml(video.title)}"
        aria-label="${ariaLabel}"
        class="video-placeholder group relative flex aspect-video w-full flex-col justify-between overflow-hidden bg-void-900 p-4 text-left text-sand-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-gold-500"
      >
        <img src="https://i.ytimg.com/vi/${escapeHtml(videoId)}/hqdefault.jpg" alt="" loading="lazy" decoding="async"
          class="absolute inset-0 h-full w-full object-cover" />
        <span class="absolute inset-0 bg-gradient-to-b from-black/75 via-black/10 to-black/65"></span>
        <span class="relative flex min-w-0 items-center gap-2">
          ${creatorAvatar}
          <span class="min-w-0">
            <span class="block line-clamp-2 font-heading text-lg font-bold leading-tight drop-shadow-lg">${escapeHtml(video.title)}</span>
            ${creatorLabel}
          </span>
        </span>
        <span class="absolute left-1/2 top-1/2 flex h-12 w-[68px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl bg-[#ff0033] text-white shadow-solid transition-transform group-hover:scale-105">
          <svg class="ml-1 h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
        <span class="relative flex w-fit items-center gap-1.5 rounded-full bg-black/65 px-3 py-1.5 text-sm font-medium text-white shadow-solid">
          <span>Click to play</span>
        </span>
      </button>
    </div>
  `;
}

function loadVideoPlayer(button) {
  const embedUrl = new URL(button.dataset.embedUrl, window.location.href);
  embedUrl.hostname = "www.youtube-nocookie.com";
  embedUrl.searchParams.set("autoplay", "1");

  const iframe = document.createElement("iframe");
  iframe.src = embedUrl.toString();
  iframe.title = button.dataset.videoTitle;
  iframe.setAttribute("frameborder", "0");
  iframe.setAttribute(
    "allow",
    "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
  );
  iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
  iframe.setAttribute("allowfullscreen", "");
  iframe.className = "aspect-video w-full";
  button.replaceWith(iframe);
}

function renderMediaCategory([category, videos], version) {
  const id = headingId(`media-${version}`, category);

  return `
    <div class="space-y-4">
      <div class="flex items-baseline justify-between gap-4">
        <h4 id="${headingId(`media-${version}`, category)}" class="font-heading text-xl font-semibold uppercase tracking-[0.12em] text-sand-200">
          <span class="group relative inline-block">${renderHeadingPermalink(id, category)}${escapeHtml(category)}</span>
        </h4>
        <span class="text-xs uppercase tracking-[0.14em] text-sand-500">${videos.length} video${videos.length === 1 ? "" : "s"}</span>
      </div>
      <div class="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        ${renderList(videos, renderVideo)}
      </div>
    </div>
  `;
}

function renderMediaVersion(version, videos) {
  const id = headingId("media", version);
  const content = videos.length
    ? renderList(Array.from(groupMediaCategories(videos).entries()), (category) =>
        renderMediaCategory(category, version),
      )
    : `<p class="rounded-lg border border-sand-700/30 bg-black/20 px-5 py-8 text-center text-sand-400">Full game videos coming soon.</p>`;

  return `
    <section class="space-y-5">
      <div class="flex items-baseline justify-between gap-4 border-b border-sand-700/40 pb-3">
        <h3 id="${id}" class="font-heading text-2xl font-bold uppercase tracking-[0.12em] text-sand-100"><span class="group relative inline-block">${renderHeadingPermalink(id, version)}${escapeHtml(version)}</span></h3>
        <span class="text-xs uppercase tracking-[0.14em] text-sand-500">${videos.length} video${videos.length === 1 ? "" : "s"}</span>
      </div>
      <div class="space-y-8">${content}</div>
    </section>
  `;
}

function groupMediaCategories(videos) {
  const groupedVideos = new Map();

  for (const video of videos) {
    const category = video.category || "Other";
    const existing = groupedVideos.get(category);

    if (existing) {
      existing.push(video);
    } else {
      groupedVideos.set(category, [video]);
    }
  }

  return groupedVideos;
}

function renderMediaSections(videos) {
  const videosByVersion = new Map([
    ["Full Game", []],
    ["Demo", []],
  ]);

  for (const video of videos) {
    const version = video.isDemo === true ? "Demo" : "Full Game";
    const existing = videosByVersion.get(version);

    if (existing) {
      existing.push(video);
    } else {
      videosByVersion.set(version, [video]);
    }
  }

  return renderList(Array.from(videosByVersion.entries()), ([version, versionVideos]) =>
    renderMediaVersion(version, versionVideos),
  );
}

function renderPresskitItem(item) {
  return `
    <a
      href="${escapeHtml(item.href)}"
      download
      class="group relative flex min-h-32 items-center justify-center overflow-hidden rounded-lg border border-sand-700/30 bg-sand-900/20 p-4 pt-9 transition-colors hover:border-gold-600/50"
    >
      <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.alt)}" class="max-h-full max-w-full object-contain" loading="lazy" />
      <span class="absolute inset-x-0 top-0 bg-black/70 px-2 py-1 text-center font-heading text-xs uppercase tracking-[0.14em] text-sand-300">${escapeHtml(item.title || item.alt)}</span>
      <span class="absolute inset-x-0 bottom-0 bg-black/70 px-2 py-1 text-center font-heading text-xs uppercase tracking-[0.14em] text-sand-300 opacity-0 transition-opacity group-hover:opacity-100">Download</span>
    </a>
  `;
}

function renderFooterSocialLink(action) {
  return `
    <a href="${escapeHtml(action.href)}" target="_blank" rel="noopener noreferrer" class="group relative inline-flex items-center text-sand-500 transition-colors hover:text-gold-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400">
      <span class="relative h-6 w-6">
        <img src="${escapeHtml(action.icon)}" alt="${escapeHtml(action.alt)}" class="h-full w-full transition duration-200 group-hover:scale-110 group-hover:opacity-0 group-focus-visible:scale-110 group-focus-visible:opacity-0" loading="lazy" />
        <span aria-hidden="true" class="absolute inset-0 bg-[#d8c69e] opacity-0 transition duration-200 group-hover:scale-110 group-hover:opacity-100 group-focus-visible:scale-110 group-focus-visible:opacity-100" style="-webkit-mask: url('${escapeHtml(action.icon)}') center / contain no-repeat; mask: url('${escapeHtml(action.icon)}') center / contain no-repeat;"></span>
      </span>
      <span role="tooltip" class="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded bg-void-900 px-2 py-1 text-xs font-medium text-sand-100 opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">${escapeHtml(action.alt)}</span>
    </a>
  `;
}

function renderStaticSections() {
  const data = getData();

  const navItemsHtml = renderList(data.navItems, renderNavItem);
  getRequiredElement("site-nav").innerHTML = navItemsHtml;
  getRequiredElement("mobile-site-nav").innerHTML = navItemsHtml;

  const headerActionsHtml = renderList(data.actions, renderHeaderAction);
  getRequiredElement("header-actions").innerHTML = headerActionsHtml;
  getRequiredElement("mobile-header-actions").innerHTML = headerActionsHtml;

  const mobileMenu = getRequiredElement("mobile-menu");
  const mobileMenuToggle = getRequiredElement("mobile-menu-toggle");
  const closeMobileMenu = () => {
    mobileMenu.classList.add("hidden");
    mobileMenuToggle.setAttribute("aria-expanded", "false");
    mobileMenuToggle.setAttribute("aria-label", "Open navigation menu");
  };

  mobileMenuToggle.addEventListener("click", () => {
    const isExpanded = mobileMenuToggle.getAttribute("aria-expanded") === "true";
    mobileMenu.classList.toggle("hidden", isExpanded);
    mobileMenuToggle.setAttribute("aria-expanded", String(!isExpanded));
    mobileMenuToggle.setAttribute(
      "aria-label",
      isExpanded ? "Open navigation menu" : "Close navigation menu",
    );
  });
  mobileMenu.querySelectorAll("nav a").forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });
  getRequiredElement("hero-actions").innerHTML = renderList(
    data.actions,
    renderHeroAction,
  );
  getRequiredElement("about-points").innerHTML = renderList(
    data.aboutPoints,
    renderAboutPoint,
  );
  // getRequiredElement("features-grid").innerHTML = renderList(
  //   data.features,
  //   renderFeature,
  // );
  getRequiredElement("gallery-grid").innerHTML = renderGalleryImages(
    data.galleryImages,
  );
  getRequiredElement("media-grid").innerHTML = renderMediaSections(data.videos);
  getRequiredElement("media-grid").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-embed-url]");

    if (button !== null) {
      loadVideoPlayer(button);
    }
  });
  getRequiredElement("presskit-grid").innerHTML = renderList(
    data.presskitItems,
    renderPresskitItem,
  );
  /*
  getRequiredElement("concepts-grid").innerHTML = renderList(
    data.concepts,
    renderPresskitItem,
  );
  */
  getRequiredElement("footer-social-links").innerHTML = renderList(
    data.socialLinks,
    renderFooterSocialLink,
  );
}

function renderHeaderAction(action) {
  return renderAction(action, "header");
}

function renderHeroAction(action) {
  return renderAction(action, "hero");
}

function showLightbox(lightbox) {
  lightbox.hidden = false;
  lightbox.classList.remove("hidden");
  lightbox.classList.add("flex");
  document.body.classList.add("lightbox-open");
}

function hideLightbox(lightbox) {
  lightbox.hidden = true;
  lightbox.classList.add("hidden");
  lightbox.classList.remove("flex");
  document.body.classList.remove("lightbox-open");
}

function renderLightbox(index, state) {
  const item = state.galleryItems[index];
  const image = item.querySelector("img");

  if (!(image instanceof HTMLImageElement)) {
    return;
  }

  state.activeGalleryIndex = index;
  state.image.src = image.src;
  state.image.alt = image.alt;
  state.caption.textContent = item.dataset.title || image.alt;
}

function openLightbox(index, state) {
  state.previousFocusedElement = document.activeElement;
  renderLightbox(index, state);
  showLightbox(state.lightbox);
  state.closeButton.focus();
}

function closeLightbox(state) {
  hideLightbox(state.lightbox);

  if (state.previousFocusedElement instanceof HTMLElement) {
    state.previousFocusedElement.focus();
  }
}

function stepLightbox(direction, state) {
  const nextIndex =
    (state.activeGalleryIndex + direction + state.galleryItems.length) %
    state.galleryItems.length;
  renderLightbox(nextIndex, state);
}

function handleLightboxButtonClick(event, state) {
  const target = event.currentTarget;
  const index = Number(target.dataset.lightboxIndex || 0);
  openLightbox(index, state);
}

function handleLightboxBackdropClick(event, state) {
  if (
    event.target instanceof HTMLElement &&
    event.target.hasAttribute("data-lightbox-backdrop")
  ) {
    closeLightbox(state);
  }
}

function handleDocumentKeydown(event, state) {
  if (state.lightbox.hidden) {
    return;
  }

  if (event.key === "Escape") {
    closeLightbox(state);
    return;
  }

  if (event.key === "ArrowLeft") {
    stepLightbox(-1, state);
    return;
  }

  if (event.key === "ArrowRight") {
    stepLightbox(1, state);
  }
}

function createLightboxState() {
  return {
    lightbox: getRequiredElement("lightbox"),
    image: getRequiredElement("lightbox-image"),
    caption: getRequiredElement("lightbox-caption"),
    closeButton: getRequiredElement("lightbox-close"),
    previousButton: getRequiredElement("lightbox-prev"),
    nextButton: getRequiredElement("lightbox-next"),
    galleryItems: Array.from(document.querySelectorAll("[data-lightbox]")),
    activeGalleryIndex: 0,
    previousFocusedElement: null,
  };
}

function bindGalleryItem(item, state) {
  item.addEventListener("click", function handleClick(event) {
    handleLightboxButtonClick(event, state);
  });
}

function bindGalleryItems(state) {
  for (const item of state.galleryItems) {
    bindGalleryItem(item, state);
  }
}

function bindLightbox(state) {
  bindGalleryItems(state);

  state.closeButton.addEventListener("click", function handleClick() {
    closeLightbox(state);
  });

  state.previousButton.addEventListener("click", function handleClick() {
    stepLightbox(-1, state);
  });

  state.nextButton.addEventListener("click", function handleClick() {
    stepLightbox(1, state);
  });

  state.lightbox.addEventListener("click", function handleClick(event) {
    handleLightboxBackdropClick(event, state);
  });

  document.addEventListener("keydown", function handleKeydown(event) {
    handleDocumentKeydown(event, state);
  });
}

function initializePage() {
  renderStaticSections();
  addSectionPermalinks();
  bindHeadingLinkCopy();
  bindLightbox(createLightboxState());
}

initializePage();
