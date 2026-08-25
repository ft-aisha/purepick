// PurePick content script
// Fires on product pages, not just any page mentioning a brand — a badge on a random article
// or news page would be noise, not help. Phase 1 uses cheap, retailer-agnostic signals to guess
// "is this a product page"; real per-retailer detection (Amazon, Shein, etc.) can replace this later.

(function () {
  const BADGE_ID = "purepick-badge";

  function looksLikeProductPage() {
    // Cheap, generic signals most product pages share, regardless of retailer:
    // an "Add to cart / Buy now" style control, a price on the page, and/or product schema markup.
    const bodyText = document.body ? document.body.innerText.toLowerCase() : "";
    const hasBuyLanguage = /add to cart|add to bag|buy now|add to basket/.test(bodyText);
    const hasPriceLike = /[$£€]\s?\d/.test(bodyText);
    const hasProductSchema = !!document.querySelector('[itemtype*="Product"], meta[property="og:type"][content="product"]');
    return hasProductSchema || (hasBuyLanguage && hasPriceLike);
  }

  function getPageText() {
    // Cap how much we scan for performance; page titles/headings/product names are usually near the top.
    return document.body ? document.body.innerText.slice(0, 20000) : "";
  }

  function findMatch(brands, pageText) {
    const lowerText = pageText.toLowerCase();
    return brands.find((b) => lowerText.includes(b.name.toLowerCase()));
  }

  function renderBadge(brand) {
    if (document.getElementById(BADGE_ID)) return; // already shown

    const isFlagged = brand.status === "flagged";
    const badge = document.createElement("div");
    badge.id = BADGE_ID;
    badge.setAttribute("role", "status");
    badge.style.cssText = `
      position: fixed; bottom: 20px; right: 20px; z-index: 2147483647;
      background: ${isFlagged ? "#F7CFC1" : "#DCD6F7"};
      color: #5B4B66; font-family: sans-serif; font-size: 13px;
      padding: 10px 14px; border-radius: 10px; max-width: 260px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.12); cursor: pointer; line-height: 1.4;
    `;
    badge.textContent = isFlagged
      ? `PurePick: ${brand.name} has a sourced report worth reading before you buy.`
      : `PurePick: we don't know yet about ${brand.name}.`;
    badge.addEventListener("click", () => {
      chrome.runtime.sendMessage({ type: "PUREPICK_OPEN_POPUP" });
    });
    document.body.appendChild(badge);
  }

  if (!looksLikeProductPage()) return; // don't fire on articles, homepages, search results, etc.

  chrome.runtime.sendMessage({ type: "PUREPICK_GET_DATA" }, (response) => {
    const brands = response?.data?.brands;
    if (!brands || !brands.length) return;
    const pageText = getPageText();
    const match = findMatch(brands, pageText);
    if (match) renderBadge(match);
  });
})();
