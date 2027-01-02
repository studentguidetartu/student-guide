const shopListEl = document.getElementById("shop-list");
const filterEl = document.getElementById("category-filters");
const modalEl = document.getElementById("shop-modal");
const modalContentEl = document.getElementById("modal-content");
const modalCloseBtn = document.getElementById("modal-close");

let allShops = [];

const hasValue = (val) => (typeof val === "string" ? val.trim().length > 0 : Boolean(val));

const mapIconSvg = `
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M11.875 3.875L5.875 0.875L0.875 3.875V16.875L5.875 13.875M5.875 0.875V13.875M5.875 13.875L11.875 16.875L16.875 13.875V0.875L11.875 3.875M11.875 3.875V16.875" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" stroke="white"/>
  </svg>
`;

const tagIconSvg = `
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
    <line x1="7" y1="7" x2="7.01" y2="7"></line>
  </svg>
`;

const fallbackTagIconSvg = `
  <svg class="modal-tag-icon" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
`;

const externalLinkSvg = `
  <svg class="website-card-external" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
    <polyline points="15 3 21 3 21 9"></polyline>
    <line x1="10" y1="14" x2="21" y2="3"></line>
  </svg>
`;

const tagIconMap = {
  "English OK": "assets/icons/engspoken.svg",
  "English Spoken": "assets/icons/engspoken.svg",
  "English Menu": "assets/icons/engmenu.svg",
  "Card OK": "assets/icons/creditcard.svg",
  "Cash OK": "assets/icons/cash.svg",
  "Takeaway": "assets/icons/takeaway.svg",
  "Solo OK": "assets/icons/solo.svg",
  "Vegetarian": "assets/icons/vegetarian.svg",
  "Vegan": "assets/icons/vegan.svg",
  "Wifi": "assets/icons/wifi.svg",
  "Wi-Fi": "assets/icons/wifi.svg",
  "Outlet": "assets/icons/outlet.svg",
  "Study": "assets/icons/study.svg",
  "Sofa": "assets/icons/sofa.svg",
  "Pet OK": "assets/icons/pet.svg",
  "Pet Friendly": "assets/icons/pet.svg",
  "Small Group": "assets/icons/smallgroup.svg",
  "Large Group": "assets/icons/largegroup.svg",
  "Happy Hour": "assets/icons/happyhour.svg",
  "Live Music": "assets/icons/livemusic.svg",
  "Lunch Deal": "assets/icons/lunch.svg",
  "Regular Event": "assets/icons/regularevent.svg"
};

const getTagIconHtml = (tag) => {
  const trimmed = tag.trim();
  let iconPath = tagIconMap[trimmed];
  if (!iconPath && trimmed.toLowerCase().includes("student")) {
    iconPath = "assets/icons/studentdiscount.svg";
  }
  return iconPath
    ? `<img class="modal-tag-icon" src="${iconPath}" alt="" aria-hidden="true" />`
    : fallbackTagIconSvg;
};

const getDomain = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

// render shop cards
const renderShops = (shops) => {
  if (shops.length === 0) {
    shopListEl.innerHTML = `<p class="empty-state">No venues in this category yet.</p>`;
    return;
  }

  shopListEl.innerHTML = shops
    .map((shop) => {
      const imageHtml = hasValue(shop.image)
        ? `<div class="shop-card-media"><img class="shop-card-image" src="${shop.image}" alt="${shop.name}" loading="lazy" /></div>`
        : "";

      const dealHtml = hasValue(shop.deal)
        ? `<div class="deal-badge">${tagIconSvg}<span>${shop.deal}</span></div>`
        : "";

      const categoryLabel = hasValue(shop.categoryLabel) ? shop.categoryLabel : "";

      return `
        <article class="shop-card" data-shop-id="${shop.id}">
          ${imageHtml}
          <div class="shop-card-body">
            ${dealHtml}
            <div class="shop-card-top">
              <h2 class="shop-name">${shop.name}</h2>
            </div>
            ${categoryLabel ? `<p class="shop-meta">${categoryLabel}</p>` : ""}
            ${hasValue(shop.shortIntro) ? `<p class="shop-intro">${shop.shortIntro}</p>` : ""}
            <div class="shop-actions">
              <a class="btn btn-primary" href="${shop.mapsUrl}" target="_blank" rel="noopener noreferrer">${mapIconSvg}<span>Open in Maps</span></a>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
};

// open Store Detail modal
const openModal = (shop) => {
  const hasImage = hasValue(shop.image);
  const heroHtml = hasImage
    ? `<img class="modal-hero" src="${shop.image}" alt="${shop.name}" />`
    : "";

  const hoursEntries = shop.hours && typeof shop.hours === "object" ? Object.entries(shop.hours) : [];
  const hoursHtml =
    hoursEntries.length > 0
      ? `<ul class="modal-hours">${hoursEntries
          .map(([day, time]) => `<li>${day}: ${time}</li>`)
          .join("")}</ul>`
      : "";

  const dealHtml = hasValue(shop.deal)
    ? `<div class="deal-badge">${tagIconSvg}<span>${shop.deal}</span></div>`
    : "";

  const tags = Array.isArray(shop.tags) ? shop.tags.filter(hasValue) : [];
  const tagsHtml =
    tags.length > 0
      ? `<div class="modal-tags-grid">${tags
          .map(
            (t) => `
              <div class="modal-tag-card">
                ${getTagIconHtml(t)}
                <span class="modal-tag-label">${t}</span>
              </div>
            `
          )
          .join("")}</div>`
      : "";

  const topPicks = Array.isArray(shop.topPicks) ? shop.topPicks : [];
  const topPicksHtml =
    topPicks.length > 0
      ? `
        <div class="modal-section">
          <h3 class="modal-section-title">Top Picks</h3>
          <div class="top-picks-list">
            ${topPicks
              .map((p) => `<span class="top-pick-pill">${p.item}${hasValue(p.price) ? ` ${p.price}` : ""}</span>`)
              .join("")}
          </div>
        </div>
      `
      : "";

  const websiteHtml = hasValue(shop.websiteUrl)
    ? `
      <div class="modal-section">
        <h3 class="modal-section-title">Website</h3>
        <a class="website-card" href="${shop.websiteUrl}" target="_blank" rel="noopener noreferrer">
          <img class="website-card-icon" src="assets/icons/web.svg" alt="" aria-hidden="true" />
          <span class="website-card-text">
            <span class="website-card-title">Visit Website</span>
            <span class="website-card-domain">${getDomain(shop.websiteUrl)}</span>
          </span>
          ${externalLinkSvg}
        </a>
      </div>
    `
    : "";

  const instaHtml = hasValue(shop.instagramUrl)
    ? `<a class="btn btn-icon-square" href="${shop.instagramUrl}" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><img src="assets/icons/instagram.svg" alt="" aria-hidden="true" /></a>`
    : "";

  modalContentEl.innerHTML = `
    ${heroHtml}
    <div class="modal-body ${hasImage ? "" : "no-image"}">
      <div class="modal-header">
        <div class="modal-title-group">
          <h2 id="modal-title" class="shop-name">${shop.name}</h2>
          ${hasValue(shop.categoryLabel) ? `<p class="shop-meta">${shop.categoryLabel}</p>` : ""}
        </div>
        ${hoursHtml}
      </div>
      ${dealHtml}
      ${hasValue(shop.shortIntro) ? `<p class="shop-intro">${shop.shortIntro}</p>` : ""}
      ${tagsHtml}
      ${topPicksHtml}
      ${websiteHtml}
      <div class="modal-actions">
        <a class="btn btn-primary" href="${shop.mapsUrl}" target="_blank" rel="noopener noreferrer">${mapIconSvg}<span>Open in Maps</span></a>
        ${instaHtml}
      </div>
    </div>
  `;

  modalEl.hidden = false;
  document.body.classList.add("modal-open");
};

const closeModal = () => {
  modalEl.hidden = true;
  document.body.classList.remove("modal-open");
};

// category filter
filterEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".cat-btn");
  if (!btn) return;

  filterEl.querySelectorAll(".cat-btn").forEach((b) => b.classList.remove("is-active"));
  btn.classList.add("is-active");

  const cat = btn.dataset.category;
  let filtered = allShops;
  if (cat === "deals") {
    filtered = allShops.filter((s) => hasValue(s.deal));
  } else if (cat !== "all") {
    filtered = allShops.filter((s) => s.category === cat);
  }
  renderShops(filtered);
});

// open modal on card click (excluding links/buttons)
shopListEl.addEventListener("click", (e) => {
  if (e.target.closest("a, button")) return;
  const card = e.target.closest(".shop-card[data-shop-id]");
  if (!card) return;
  const shop = allShops.find((s) => s.id === card.dataset.shopId);
  if (shop) openModal(shop);
});

// close modal
modalCloseBtn.addEventListener("click", closeModal);
modalEl.addEventListener("click", (e) => {
  if (e.target === modalEl) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modalEl.hidden) closeModal();
});

// call init function to fetch data and render shops
const init = async () => {
  try {
    const res = await fetch("data/shops.json");
    allShops = await res.json();
    renderShops(allShops);
  } catch (err) {
    shopListEl.innerHTML = `<p style="color:#b91c1c;">Failed to load shop data. Please open via Live Server.</p>`;
    console.error(err);
  }
};

init();
