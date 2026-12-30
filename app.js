const shopListEl = document.getElementById("shop-list");
const filterEl = document.getElementById("category-filters");

let allShops = [];

const hasValue = (val) => typeof val === "string" ? val.trim().length > 0 : Boolean(val);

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

      const websiteBtn = hasValue(shop.websiteUrl)
        ? `<a class="btn btn-outline" href="${shop.websiteUrl}" target="_blank" rel="noopener noreferrer">Website</a>`
        : "";

      const instaBtn = hasValue(shop.instagramUrl)
        ? `<a class="btn btn-outline" href="${shop.instagramUrl}" target="_blank" rel="noopener noreferrer">Instagram</a>`
        : "";

      const subActionsHtml =
        websiteBtn || instaBtn
          ? `<div class="shop-sub-actions">${websiteBtn}${instaBtn}</div>`
          : "";

      const metaParts = [shop.priceRange, shop.categoryLabel].filter(hasValue).join(" · ");

      return `
        <article class="shop-card">
          ${imageHtml}
          <div class="shop-card-body">
            ${dealHtml}
            <div class="shop-card-top">
              <h2 class="shop-name">${shop.name}</h2>
            </div>
            ${metaParts ? `<p class="shop-meta">${metaParts}</p>` : ""}
            ${hasValue(shop.shortIntro) ? `<p class="shop-intro">${shop.shortIntro}</p>` : ""}
            <div class="shop-actions">
              <a class="btn btn-primary" href="${shop.mapsUrl}" target="_blank" rel="noopener noreferrer">${mapIconSvg}<span>Open in Maps</span></a>
              ${subActionsHtml}
            </div>
          </div>
        </article>
      `;
    })
    .join("");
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
