const DATA_URL = "https://raw.githubusercontent.com/ft-aisha/purepick/refs/heads/main/purepick/purepick/data/brands.json";

const searchInput = document.getElementById("search");
const resultsEl = document.getElementById("results");
let allBrands = [];

async function loadData() {
  try {
    const res = await fetch(DATA_URL, { cache: "no-store" });
    const json = await res.json();
    allBrands = json.brands || [];
    renderUpdatedNote(json.last_updated);
    render(allBrands.slice(0, 6));
    resultsEl.insertAdjacentHTML("afterbegin", `<p class="results-hint">Recently reviewed — search above for a specific brand.</p>`);
  } catch (err) {
    resultsEl.innerHTML = `<p class="brand-note">Couldn't load brand data right now. Try again shortly.</p>`;
    console.warn("PurePick: failed to load data", err);
  }
}

function renderUpdatedNote(lastUpdated) {
  if (!lastUpdated) return;
  const note = document.getElementById("updated-note");
  if (note) note.textContent = `Data last updated ${lastUpdated}`;
}

function renderBrand(b) {
  const sourcesHtml = (b.sources || [])
    .map((s) => `<a href="${s.url}" target="_blank" rel="noopener">${s.title}</a>`)
    .join(" · ");

  const altHtml = (b.alternatives || []).length
    ? `<div class="brand-alts">
         <span class="alts-label">Alternatives:</span>
         ${b.alternatives.map((a) => `<span class="alt-pill">${a.name}</span>`).join(" ")}
       </div>`
    : "";

  const donationHtml = (!b.alternatives || !b.alternatives.length) && b.donation_fallback?.causes?.length
    ? `<div class="brand-donation">
         <span class="donation-label">No verified alternative yet — if you'd still like this money to do good:</span>
         ${b.donation_fallback.causes.map((c) => `<a href="${c.url}" target="_blank" rel="noopener" class="donation-link">${c.name}</a>`).join(" ")}
       </div>`
    : "";

  const reviewedHtml = b.last_reviewed
    ? `<div class="brand-reviewed">Last reviewed ${b.last_reviewed}</div>`
    : "";

  return `
    <div class="brand-row ${b.status === "flagged" ? "flagged" : "unknown"}">
      <div class="brand-name">${b.name}</div>
      <div class="brand-note">${b.status_note || "We don't know yet."}</div>
      ${sourcesHtml ? `<div class="brand-sources">${sourcesHtml}</div>` : ""}
      ${altHtml}
      ${donationHtml}
      ${reviewedHtml}
    </div>
  `;
}

function render(brands) {
  if (!brands.length) {
    resultsEl.innerHTML = `<p class="brand-note">No match yet — we don't know about this one. Try another spelling.</p>`;
    return;
  }
  resultsEl.innerHTML = brands.slice(0, 20).map(renderBrand).join("");
}

searchInput.addEventListener("input", () => {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) {
    render(allBrands.slice(0, 6));
    return;
  }
  render(allBrands.filter((b) => b.name.toLowerCase().includes(q)));
});

loadData();
