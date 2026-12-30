/* =====================================================================
   Across Campus — js/schedule.js  (My Schedule page)
   Bookmarked + registered events, clash warnings, .ics export, print.
   Owner: Neeraj Kumar
   ===================================================================== */
"use strict";

(function () {
  const list = document.getElementById("schedule-list");
  const pastWrap = document.getElementById("past-wrap");
  const pastList = document.getElementById("past-list");
  const clashArea = document.getElementById("clash-area");
  const summary = document.getElementById("sched-summary");

  document.getElementById("print-date").textContent = "Printed on " + AC.fmtDate(new Date().toISOString());

  /** All events the student saved OR registered for */
  function myEvents() {
    const ids = AC.getBookmarks().concat(AC.getRsvps().map(function (r) { return r.eventId; }));
    const unique = ids.filter(function (id, i) { return ids.indexOf(id) === i; });
    return unique.map(AC.getEvent).filter(Boolean)
      .sort(function (a, b) { return new Date(a.start) - new Date(b.start); });
  }

  /** Two events clash if one starts before the other ends */
  function findClashes(events) {
    const pairs = [];
    for (let i = 0; i < events.length; i++) {
      for (let j = i + 1; j < events.length; j++) {
        const a = events[i], b = events[j];
        if (new Date(a.start) < new Date(b.end) && new Date(b.start) < new Date(a.end)) pairs.push([a, b]);
      }
    }
    return pairs;
  }

  function itemHTML(ev, clashIds) {
    const cat = AC.getCategory(ev.category);
    const saved = AC.isBookmarked(ev.id);
    const reg = AC.isRegistered(ev.id);
    const clash = clashIds.indexOf(ev.id) !== -1;
    return '<article class="sched-item cat-' + ev.category + (clash ? " has-clash" : "") + '">' +
      '<div class="sched-time">' + AC.fmtTime(ev.start) + "<br><span class=\"muted\" style=\"font-weight:500\">to " + AC.fmtTime(ev.end) + "</span></div>" +
      "<div><h3><a href=\"event-details.html?id=" + ev.id + "\">" + AC.escapeHTML(ev.title) + "</a></h3>" +
      "<p>📍 " + AC.escapeHTML(ev.venue) + " · " + cat.label + "</p>" +
      '<div class="sched-badges">' + (reg ? '<span class="tag tag-ok">Registered</span>' : "") +
      (saved ? '<span class="tag">★ Saved</span>' : "") + (clash ? '<span class="tag" style="background:#e8a13a;color:#3d2600">⚠ Time clash</span>' : "") + "</div></div>" +
      '<div class="sched-actions no-print">' +
      (reg ? '<button type="button" class="btn btn-small btn-danger" data-cancel="' + ev.id + '">Cancel RSVP</button>'
        : (new Date(ev.end) > new Date() && !AC.isFull(ev) ? '<button type="button" class="btn btn-small btn-primary js-rsvp" data-id="' + ev.id + '">Register</button>' : "")) +
      (saved ? '<button type="button" class="btn btn-small btn-ghost" data-unsave="' + ev.id + '">Remove<span class="sr-only"> ' + AC.escapeHTML(ev.title) + "</span></button>" : "") +
      "</div></article>";
  }

  function groupByDay(events, clashIds) {
    const groups = {};
    const order = [];
    events.forEach(function (ev) {
      const key = new Date(ev.start).toDateString();
      if (!groups[key]) { groups[key] = []; order.push(key); }
      groups[key].push(ev);
    });
    return order.map(function (key) {
      const first = groups[key][0];
      return '<section class="day-group"><h2 class="day-heading">' +
        AC.fmtDate(first.start, { weekday: "long", day: "numeric", month: "long" }) + " · " + AC.relativeDay(first.start) + "</h2>" +
        groups[key].map(function (ev) { return itemHTML(ev, clashIds); }).join("") + "</section>";
    }).join("");
  }

  function render() {
    const all = myEvents();
    const now = new Date();
    const upcoming = all.filter(function (e) { return new Date(e.end) >= now; });
    const past = all.filter(function (e) { return new Date(e.end) < now; });
    const regCount = AC.getRsvps().length;

    summary.textContent = upcoming.length + " upcoming · " + regCount + " registered";

    // Clash warnings
    const clashes = findClashes(upcoming);
    const clashIds = [];
    clashes.forEach(function (p) { clashIds.push(p[0].id, p[1].id); });
    clashArea.innerHTML = clashes.length
      ? '<div class="clash-box" role="alert"><h2>⚠ ' + clashes.length + " time clash" + (clashes.length > 1 ? "es" : "") + " in your schedule</h2><ul>" +
        clashes.map(function (p) {
          return "<li><strong>" + AC.escapeHTML(p[0].title) + "</strong> (" + AC.fmtTime(p[0].start) + "–" + AC.fmtTime(p[0].end) +
            ") overlaps <strong>" + AC.escapeHTML(p[1].title) + "</strong> (" + AC.fmtTime(p[1].start) + "–" + AC.fmtTime(p[1].end) + ") on " + AC.fmtDate(p[0].start) + ".</li>";
        }).join("") + "</ul></div>"
      : "";

    list.innerHTML = upcoming.length ? groupByDay(upcoming, clashIds)
      : '<div class="empty"><div class="empty-icon" aria-hidden="true">🗓️</div><h3>Your schedule is empty</h3>' +
        '<p>Tap “☆ Save” on any event and it will appear here.</p><a class="btn btn-primary" href="events.html">Browse events</a></div>';

    pastWrap.hidden = !past.length;
    pastList.innerHTML = past.map(function (ev) { return itemHTML(ev, []); }).join("");

    renderOther();
  }

  /* Sports team + e-sports registrations made on other pages */
  function renderOther() {
    const box = document.getElementById("other-regs");
    const teams = AC.store.get(AC.KEYS.teams, []);
    const gamers = AC.store.get(AC.KEYS.esports, []);
    const items = teams.map(function (t) {
      return "<li><div><strong>🏅 " + AC.escapeHTML(t.teamName) + "</strong><p>" + AC.escapeHTML(t.tournamentName) + " · captain " + AC.escapeHTML(t.captain) + "</p></div>" +
        '<a class="btn btn-small btn-ghost" href="sports.html#signup">Manage</a></li>';
    }).concat(gamers.map(function (g) {
      return "<li><div><strong>🎮 " + AC.escapeHTML(g.gamerTag) + "</strong><p>" + AC.escapeHTML(g.tournamentName) + " · " + AC.fmtDate(g.date) + "</p></div>" +
        '<a class="btn btn-small btn-ghost" href="esports.html#register">Manage</a></li>';
    }));
    box.innerHTML = items.length ? items.join("") : '<li><p>None yet. Visit <a href="sports.html">Sports</a> or <a href="esports.html">E-Sports</a> to sign up.</p></li>';
  }

  /* ---------- Buttons ---------- */
  document.addEventListener("click", function (e) {
    const unsave = e.target.closest("[data-unsave]");
    if (unsave) { AC.toggleBookmark(unsave.dataset.unsave); return; }
    const cancel = e.target.closest("[data-cancel]");
    if (cancel) {
      const ev = AC.getEvent(cancel.dataset.cancel);
      if (confirm("Cancel your registration for " + ev.title + "?")) AC.cancelRsvp(ev.id);
    }
  });
  document.getElementById("export-ics").addEventListener("click", function () {
    AC.downloadICS(myEvents().filter(function (e) { return new Date(e.end) >= new Date(); }), "my-campus-schedule.ics");
  });
  document.getElementById("print").addEventListener("click", function () { window.print(); });
  document.getElementById("clear").addEventListener("click", function () {
    if (!AC.getBookmarks().length) { AC.toast("Nothing saved to clear."); return; }
    if (confirm("Remove all saved events? Your registrations are kept.")) {
      AC.store.set(AC.KEYS.bookmarks, []);
      AC.updateNavCount();
      AC.toast("Saved events cleared");
      render();
    }
  });

  document.addEventListener("ac:change", render);
  render();
})();
