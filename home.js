/* =====================================================================
   Across Campus — js/home.js  (Home page)
   Owner: Member 1 (Project Lead)
   ===================================================================== */
"use strict";

(function () {
  const upcoming = AC.upcomingEvents();

  /* Stats */
  function renderStats() {
    document.getElementById("stat-upcoming").textContent = upcoming.length;
    document.getElementById("stat-week").textContent =
      upcoming.filter(function (e) { return AC.daysUntil(e.start) <= 7; }).length;
    document.getElementById("stat-saved").textContent = AC.getBookmarks().length;
  }

  /* Coming up next (3 events) */
  document.getElementById("next-up").innerHTML = upcoming.slice(0, 3).map(function (ev) {
    const d = new Date(ev.start);
    return '<li><a href="event-details.html?id=' + ev.id + '">' +
      '<span class="mini-date" aria-hidden="true"><b>' + d.getDate() + "</b><small>" +
      d.toLocaleDateString("en-GB", { month: "short" }) + "</small></span>" +
      '<span><span class="mini-title">' + AC.escapeHTML(ev.title) + "</span>" +
      '<span class="mini-sub">' + AC.relativeDay(ev.start) + " · " + AC.fmtTime(ev.start) + " · " + AC.escapeHTML(ev.venue) + "</span></span></a></li>";
  }).join("");

  /* Happening today banner */
  const today = upcoming.filter(function (e) { return AC.isToday(e.start); });
  const banner = document.getElementById("today-banner");
  if (today.length) {
    banner.innerHTML =
      '<div class="today-icon" aria-hidden="true">📣</div>' +
      '<div><h2 id="today-title">Happening today — ' + today.length + " event" + (today.length > 1 ? "s" : "") + "</h2><ul>" +
      today.map(function (e) {
        return '<li><a href="event-details.html?id=' + e.id + '">' + AC.escapeHTML(e.title) + "</a> · " +
          AC.fmtTime(e.start) + " – " + AC.fmtTime(e.end) + ", " + AC.escapeHTML(e.venue) + "</li>";
      }).join("") + "</ul></div>" +
      '<a class="btn btn-primary" href="events.html?date=today">See today\'s events</a>';
  } else if (upcoming.length) {
    const next = upcoming[0];
    banner.innerHTML =
      '<div class="today-icon" aria-hidden="true">🗓️</div>' +
      '<div><h2 id="today-title">Nothing scheduled for today</h2><p class="muted" style="margin:0">Next up: <a href="event-details.html?id=' +
      next.id + '">' + AC.escapeHTML(next.title) + "</a> — " + AC.relativeDay(next.start).toLowerCase() + " at " + AC.fmtTime(next.start) + "</p></div>" +
      '<a class="btn btn-primary" href="events.html">Browse events</a>';
  }

  /* Featured events */
  const featured = upcoming.filter(function (e) { return e.featured; }).slice(0, 4);
  document.getElementById("featured-grid").innerHTML = featured.map(AC.eventCard).join("");

  /* Category quick links */
  document.getElementById("cat-grid").innerHTML = CATEGORIES.map(function (c) {
    const count = upcoming.filter(function (e) { return e.category === c.id; }).length;
    return '<a class="cat-tile cat-' + c.id + '" href="events.html?category=' + c.id + '">' +
      '<span class="cat-ico" aria-hidden="true">' + c.icon + "</span>" +
      "<strong>" + c.label + "</strong>" +
      "<span>" + c.blurb + " · " + count + " upcoming</span></a>";
  }).join("");

  /* Latest notices (pinned & urgent first) */
  const notices = NEWS.slice().sort(function (a, b) {
    return (b.pinned - a.pinned) || (b.urgent - a.urgent) || (new Date(b.date) - new Date(a.date));
  }).slice(0, 3);
  document.getElementById("notice-mini").innerHTML = notices.map(function (n) {
    return "<article><div>" + (n.pinned ? '<span class="tag tag-pin">📌 Pinned</span> ' : "") +
      (n.urgent ? '<span class="tag tag-urgent">Urgent</span> ' : "") + '<span class="tag">' + n.category + "</span></div>" +
      '<h3><a href="news.html#' + n.id + '">' + AC.escapeHTML(n.title) + "</a></h3><p>" + AC.relativeDay(n.date) + "</p></article>";
  }).join("");

  /* E-Sports promo */
  const gta = ESPORTS_TOURNAMENTS[0];
  const days = Math.max(0, Math.ceil((new Date(gta.date) - new Date()) / 86400000));
  document.getElementById("promo-days").textContent = days;

  renderStats();
  document.addEventListener("ac:change", renderStats);
})();
