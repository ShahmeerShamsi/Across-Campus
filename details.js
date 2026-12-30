/* =====================================================================
   Across Campus — js/details.js  (Event Details page)
   Reads ?id= from the URL and shows one event with RSVP + bookmark.
   Owner: Neeraj Kumar
   ===================================================================== */
"use strict";

(function () {
  const root = document.getElementById("detail-root");
  const ev = AC.getEvent(AC.param("id"));

  if (!ev) {
    root.innerHTML =
      '<section class="page-hero"><div class="container"><h1>Event not found</h1>' +
      '<p class="lead">This event may have been removed or the link is incorrect.</p>' +
      '<a class="btn btn-light" href="events.html">Back to all events</a></div></section>';
    return;
  }

  const cat = AC.getCategory(ev.category);
  document.title = ev.title + " · Across Campus";

  function sidebarHTML() {
    const taken = AC.seatsTaken(ev);
    const left = Math.max(0, ev.seats - taken);
    const pct = Math.min(100, Math.round((taken / ev.seats) * 100));
    const ended = new Date(ev.end) < new Date();
    let action;
    if (ended) {
      action = '<p class="registered-box" style="background:#eceae4;color:var(--ink-2)">This event has ended.</p>';
    } else if (ev.link) {
      // E-sports tournaments register on their own page
      action = '<a class="btn btn-primary btn-block" href="' + ev.link.href + '">' + AC.escapeHTML(ev.link.label) + "</a>";
    } else if (AC.isRegistered(ev.id)) {
      action = '<p class="registered-box">✓ You are registered for this event.</p>' +
        '<button type="button" class="btn btn-danger btn-block" id="cancel-rsvp">Cancel my registration</button>';
    } else if (AC.isFull(ev)) {
      action = '<button type="button" class="btn btn-primary btn-block" disabled>Event full</button>';
    } else {
      action = '<button type="button" class="btn btn-primary btn-block js-rsvp" data-id="' + ev.id + '">' + (ev.ticket ? "Reserve my spot" : "RSVP / Register") + "</button>";
    }
    const ticket = ev.ticket
      ? '<div class="ticket-box"><span class="ticket-ico" aria-hidden="true">🎟️</span><div><strong>Tickets: ' + AC.escapeHTML(ev.ticket.price) +
        ' only</strong><p>Buy your ticket from <b>' + AC.escapeHTML(ev.ticket.where) + "</b>. Bring your student card.</p></div></div>"
      : "";
    return ticket + '<div><p class="label" style="margin-bottom:.3rem">Seats</p>' +
      '<div class="seats-bar" role="progressbar" aria-label="Seats filled" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div>' +
      '<p class="seats-text"><span>' + taken + " registered</span><span>" + left + " left</span></p></div>" +
      action +
      AC.bookmarkButton(ev.id, "btn-block") +
      '<button type="button" class="btn btn-ghost btn-block" id="add-cal">📅 Add to calendar</button>' +
      '<button type="button" class="btn btn-ghost btn-block" id="share">🔗 Copy link</button>';
  }

  root.innerHTML =
    '<section class="page-hero detail-hero cat-' + ev.category + '">' +
    '<div class="container">' +
    '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a> / <a href="events.html">Events</a> / <span aria-current="page">' + AC.escapeHTML(ev.title) + "</span></nav>" +
    '<span class="cat-pill"><span aria-hidden="true">' + cat.icon + "</span> " + cat.label + "</span>" +
    "<h1>" + AC.escapeHTML(ev.title) + "</h1>" +
    '<p class="lead">' + AC.escapeHTML(ev.summary) + "</p>" +
    "</div></section>" +
    '<div class="container detail-grid">' +
    '<article class="card detail-main">' +
    '<ul class="info-list" style="margin-bottom:1.5rem">' +
    '<li><span class="ico" aria-hidden="true">📅</span><span><strong>Date</strong>' + AC.fmtDate(ev.start, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + " (" + AC.relativeDay(ev.start).toLowerCase() + ")</span></li>" +
    '<li><span class="ico" aria-hidden="true">⏰</span><span><strong>Time</strong>' + AC.fmtTime(ev.start) + " – " + AC.fmtTime(ev.end) + "</span></li>" +
    '<li><span class="ico" aria-hidden="true">📍</span><span><strong>Venue</strong>' + AC.escapeHTML(ev.venue) + "</span></li>" +
    '<li><span class="ico" aria-hidden="true">👥</span><span><strong>Organizer</strong>' + AC.escapeHTML(ev.organizer) +
    ' · <a href="mailto:' + ev.email + '">' + ev.email + "</a></span></li>" +
    "</ul>" +
    "<h2>About this event</h2>" + ev.description.map(function (p) { return "<p>" + AC.escapeHTML(p) + "</p>"; }).join("") +
    (ev.agenda.length ? "<h2>Agenda</h2><ul class=\"agenda\">" + ev.agenda.map(function (a) { return "<li>" + AC.escapeHTML(a) + "</li>"; }).join("") + "</ul>" : "") +
    '<h2>Tags</h2><ul class="tag-list">' + ev.tags.map(function (t) { return '<li><a class="tag" href="events.html?q=' + encodeURIComponent(t) + '">#' + t + "</a></li>"; }).join("") + "</ul>" +
    "</article>" +
    '<aside class="card side-card" id="sidebar" aria-label="Register and save">' + sidebarHTML() + "</aside>" +
    "</div>";

  function bindSidebar() {
    const cancel = document.getElementById("cancel-rsvp");
    if (cancel) cancel.addEventListener("click", function () {
      if (confirm("Cancel your registration for " + ev.title + "?")) AC.cancelRsvp(ev.id);
    });
    document.getElementById("add-cal").addEventListener("click", function () {
      AC.downloadICS([ev], ev.id + ".ics");
    });
    document.getElementById("share").addEventListener("click", function () {
      const url = location.href;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(function () { AC.toast("Link copied — share it with friends!"); },
          function () { prompt("Copy this link:", url); });
      } else {
        prompt("Copy this link:", url);
      }
    });
  }
  bindSidebar();

  // Re-draw the sidebar after RSVP or cancel (but not for a plain bookmark,
  // so keyboard focus stays on the Save button)
  let registered = AC.isRegistered(ev.id);
  document.addEventListener("ac:change", function () {
    if (AC.isRegistered(ev.id) === registered) return;
    registered = AC.isRegistered(ev.id);
    document.getElementById("sidebar").innerHTML = sidebarHTML();
    bindSidebar();
  });

  /* Related events: same category first, then anything upcoming */
  const related = AC.upcomingEvents().filter(function (e) { return e.id !== ev.id; })
    .sort(function (a, b) { return (b.category === ev.category) - (a.category === ev.category); })
    .slice(0, 3);
  if (related.length) {
    document.getElementById("related-section").hidden = false;
    document.getElementById("related-grid").innerHTML = related.map(AC.eventCard).join("");
  }
})();
