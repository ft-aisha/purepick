const searchInput = document.getElementById("search");
const resultsEl = document.getElementById("results");
let allBrands = [];

function render(brands) {
  resultsEl.innerHTML = "";
  if (!brands.length) {
    resultsEl.innerHTML = `<div class="note">No match. We don't know yet — try another spelling, or check back later.</div>`;
    return;
  }
  brands.slice(0, 25).forEach((b) => {
    const row = document.createElement("div");
    row.className = `brand-row ${b.status === "flagged" ? "flagged" : "unknown"}`;
    row.innerHTML = `
      <div class="brand-name">${b.name}</div>
      <div class="note">${b.status_note || "We don't know yet."}</div>
    `;
    resultsEl.appendChild(row);
  });
}

chrome.runtime.sendMessage({ type: "PUREPICK_GET_DATA" }, (response) => {
  allBrands = response?.data?.brands || [];
  render(allBrands.slice(0, 10));
});

searchInput.addEventListener("input", () => {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) {
    render(allBrands.slice(0, 10));
    return;
  }
  render(allBrands.filter((b) => b.name.toLowerCase().includes(q)));
});
