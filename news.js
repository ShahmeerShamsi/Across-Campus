/* =====================================================================
   Across Campus — js/news.js  (News & Notices page)
   Pinned first, then urgent, then newest. Search + category + urgent filter.
   Owner: Eman Aslam
   ===================================================================== */
"use strict";

(function () {
  const listBox = document.getElementById("news-list");
  const chipsBox = document.getElementById("news-chips");
  const search = document.getElementById("news-search");
  const urgentOnly = document.getElementById("urgent-only");
  const count = document.getElementById("news-count");

  const categories = ["All"].concat(NEWS.map(function (n) { return n.category; })
    .filter(function (c, i, arr) { return arr.indexOf(c) === i; }));
  let activeCat = "All";

  chipsBox.innerHTML = categories.map(function (c) {
    return '<button type="button" class="chip" data-cat="' + c + '" aria-pressed="' + (c === activeCat) + '">' + c + "</button>";
  }).join("");
  chipsBox.addEventListener("click", function (e) {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    activeCat = chip.dataset.cat;
    chipsBox.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", String(c === chip)); });
    render();
  });

  function sortNotices(a, b) {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (a.urgent !== b.urgent) return a.urgent ? -1 : 1;
    return new Date(b.date) - new Date(a.date);
  }

  function render() {
    const q = search.value.trim().toLowerCase();
    const items = NEWS.filter(function (n) {
      return (activeCat === "All" || n.category === activeCat) &&
        (!urgentOnly.checked || n.urgent) &&
        (!q || (n.title + " " + n.body + " " + n.category).toLowerCase().indexOf(q) !== -1);
    }).sort(sortNotices);

    count.textContent = items.length + " notice" + (items.length === 1 ? "" : "s");

    listBox.innerHTML = items.length ? items.map(function (n) {
      return '<article class="notice' + (n.pinned ? " is-pinned" : "") + (n.urgent ? " is-urgent" : "") + '" id="' + n.id + '">' +
        '<div class="notice-top">' +
        (n.pinned ? '<span class="tag tag-pin">📌 Pinned</span>' : "") +
        (n.urgent ? '<span class="tag tag-urgent">⚠ Urgent</span>' : "") +
        '<span class="tag">' + n.category + "</span>" +
        '<time datetime="' + n.date + '">' + AC.fmtDate(n.date) + " · " + AC.relativeDay(n.date) + "</time></div>" +
        "<h2>" + AC.escapeHTML(n.title) + "</h2>" +
        "<details" + (location.hash === "#" + n.id ? " open" : "") + "><summary>Read notice</summary><p>" + AC.escapeHTML(n.body) + "</p></details>" +
        "</article>";
    }).join("") : '<div class="empty"><div class="empty-icon" aria-hidden="true">📭</div><h3>No notices found</h3><p>Try another search or category.</p></div>';
  }

  search.addEventListener("input", render);
  urgentOnly.addEventListener("change", render);
  render();

  // If we arrived from the Home page with #n1 etc., scroll to that notice
  if (location.hash) {
    const target = document.querySelector(location.hash);
    if (target) target.scrollIntoView({ block: "center" });
  }
})();
