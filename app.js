const shopListEl = document.getElementById("shop-list");
const filterEl = document.getElementById("category-filters");
const modalEl = document.getElementById("shop-modal");
const modalContentEl = document.getElementById("modal-content");
const modalCloseBtn = document.getElementById("modal-close");

let allShops = [];

// render shop cards
const renderShops = (shops) => {
  if (shops.length === 0) {
    shopListEl.innerHTML = `<p style="color:#475569;font-size:0.9rem;">No venues in this category yet.</p>`;
    return;
  }

  shopListEl.innerHTML = shops
    .map(
      (shop) => `
      <article class="shop-card">
        <div class="shop-card-body">
          <div class="shop-card-top">
            <h2 class="shop-name">${shop.name}</h2>
            <span class="shop-price">${shop.priceRange}</span>
          </div>
          <p class="shop-meta">${shop.categoryLabel}</p>
          <p class="shop-intro">${shop.shortIntro}</p>
          <div class="shop-actions">
            <a class="btn btn-primary" href="${shop.mapsUrl}" target="_blank" rel="noopener noreferrer">Open in Maps</a>
            <button class="btn btn-outline" data-detail-id="${shop.id}">Details</button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
};

// open modal with shop details
const openModal = (shop) => {
  const tagsHtml = shop.tags.map((t) => `<span class="tag">${t}</span>`).join("");
  const hoursHtml = Object.entries(shop.hours)
    .map(([day, time]) => `<li><span>${day}</span><span>${time}</span></li>`)
    .join("");
  const picksHtml = shop.topPicks
    .map((p) => `<li><span>${p.item}</span><span>${p.price}</span></li>`)
    .join("");

  const websiteBtn = shop.websiteUrl
    ? `<a class="btn btn-outline" href="${shop.websiteUrl}" target="_blank" rel="noopener noreferrer">Website</a>`
    : "";
  const instaBtn = shop.instagramUrl
    ? `<a class="btn btn-outline" href="${shop.instagramUrl}" target="_blank" rel="noopener noreferrer">Instagram</a>`
    : "";

  modalContentEl.innerHTML = `
    <h2 id="modal-title" class="shop-name">${shop.name}</h2>
    <p class="shop-meta">${shop.categoryLabel} · ${shop.priceRange}</p>
    <p class="shop-intro">${shop.shortIntro}</p>
    <div class="tags">${tagsHtml}</div>

    <div class="detail-section">
      <h3>Hours</h3>
      <ul class="detail-list">${hoursHtml}</ul>
    </div>

    <div class="detail-section">
      <h3>Top Picks</h3>
      <ul class="detail-list">${picksHtml}</ul>
    </div>

    <div class="shop-actions" style="margin-top:16px;">
      <a class="btn btn-primary" href="${shop.mapsUrl}" target="_blank" rel="noopener noreferrer">Open in Maps</a>
      ${websiteBtn}
      ${instaBtn}
    </div>
  `;

  modalEl.hidden = false;
};

// category filter
filterEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".cat-btn");
  if (!btn) return;

  filterEl.querySelectorAll(".cat-btn").forEach((b) => b.classList.remove("is-active"));
  btn.classList.add("is-active");

  const cat = btn.dataset.category;
  const filtered = cat === "all" ? allShops : allShops.filter((s) => s.category === cat);
  renderShops(filtered);
});

// detail button
shopListEl.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-detail-id]");
  if (!btn) return;
  const shop = allShops.find((s) => s.id === btn.dataset.detailId);
  if (shop) openModal(shop);
});

// close modal
modalCloseBtn.addEventListener("click", () => (modalEl.hidden = true));
modalEl.addEventListener("click", (e) => {
  if (e.target === modalEl) modalEl.hidden = true;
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