/* =====================================================================
   Across Campus — js/events.js  (Events page)
   Live search + category chips + date filter + sorting.
   Owner: Neeraj Kumar
   ===================================================================== */
"use strict";

(function () {
  const grid = document.getElementById("event-grid");
  const search = document.getElementById("search");
  const dateFilter = document.getElementById("date-filter");
  const customWrap = document.getElementById("custom-date-wrap");
  const customDate = document.getElementById("custom-date");
  const sortSelect = document.getElementById("sort");
  const chipsBox = document.getElementById("category-chips");
  const countText = document.getElementById("result-count");
  const resetBtn = document.getElementById("reset");

  // Read starting filters from the URL, e.g. events.html?category=workshop or ?q=career
  const state = {
    q: AC.param("q") || "",
    category: AC.param("category") || "all",
    date: AC.param("date") || "upcoming",
    custom: "",
    sort: "date-asc"
  };
  search.value = state.q;
  dateFilter.value = state.date;

  /* ---------- Category chips ---------- */
  function renderChips() {
    const base = EVENTS.filter(matchesDate);
    const chips = [{ id: "all", label: "All", icon: "" }].concat(CATEGORIES);
    chipsBox.innerHTML = chips.map(function (c) {
      const n = c.id === "all" ? base.length : base.filter(function (e) { return e.category === c.id; }).length;
      return '<button type="button" class="chip" data-cat="' + c.id + '" aria-pressed="' + (state.category === c.id) + '">' +
        (c.icon ? '<span aria-hidden="true">' + c.icon + "</span> " : "") + c.label + '<span class="count">(' + n + ")</span></button>";
    }).join("");
  }
  chipsBox.addEventListener("click", function (e) {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    state.category = chip.dataset.cat;
    chipsBox.querySelectorAll(".chip").forEach(function (c) {
      c.setAttribute("aria-pressed", String(c === chip));
    });
    render();
  });

  /* ---------- Filters ---------- */
  function matchesDate(ev) {
    const now = new Date();
    const start = new Date(ev.start);
    const days = AC.daysUntil(ev.start);
    const ended = new Date(ev.end) < now;
    switch (state.date) {
      case "today": return AC.isToday(ev.start);
      case "week": return !ended && days <= 7;
      case "month": return !ended && days <= 30;
      case "past": return ended;
      case "custom": return state.custom ? AC.isSameDay(start, state.custom + "T00:00:00") : !ended;
      case "all": return true;
      default: return !ended; // "upcoming"
    }
  }

  function matchesSearch(ev) {
    if (!state.q) return true;
    const cat = AC.getCategory(ev.category).label;
    const haystack = [ev.title, ev.venue, ev.organizer, ev.summary, cat, ev.tags.join(" ")].join(" ").toLowerCase();
    // Every word typed must appear somewhere (so "lab workshop" works)
    return state.q.toLowerCase().split(/\s+/).filter(Boolean).every(function (word) {
      return haystack.indexOf(word) !== -1;
    });
  }

  function sortEvents(list) {
    const byDate = function (a, b) { return new Date(a.start) - new Date(b.start); };
    switch (state.sort) {
      case "date-desc": return list.sort(function (a, b) { return byDate(b, a); });
      case "title": return list.sort(function (a, b) { return a.title.localeCompare(b.title); });
      case "popular": return list.sort(function (a, b) { return AC.seatsTaken(b) / b.seats - AC.seatsTaken(a) / a.seats; });
      case "seats": return list.sort(function (a, b) { return (b.seats - AC.seatsTaken(b)) - (a.seats - AC.seatsTaken(a)); });
      default: return list.sort(byDate);
    }
  }

  /* ---------- Render ---------- */
  function render() {
    renderChips();
    const results = sortEvents(EVENTS.filter(function (ev) {
      return (state.category === "all" || ev.category === state.category) && matchesDate(ev) && matchesSearch(ev);
    }));

    countText.textContent = "Showing " + results.length + " of " + EVENTS.length + " events" +
      (state.q ? " for “" + state.q + "”" : "");

    if (!results.length) {
      grid.innerHTML = '<div class="empty" style="grid-column:1/-1"><div class="empty-icon" aria-hidden="true">🔍</div>' +
        "<h3>No events match your filters</h3><p>Try a different word, another date range or clear the filters.</p></div>";
      return;
    }
    grid.innerHTML = results.map(AC.eventCard).join("");
  }

  /* ---------- Listeners ---------- */
  let timer;
  search.addEventListener("input", function () {
    clearTimeout(timer);
    timer = setTimeout(function () { state.q = search.value.trim(); render(); }, 150); // debounce
  });
  dateFilter.addEventListener("change", function () {
    state.date = dateFilter.value;
    customWrap.hidden = state.date !== "custom";
    if (state.date === "custom") customDate.focus();
    render();
  });
  customDate.addEventListener("change", function () { state.custom = customDate.value; render(); });
  sortSelect.addEventListener("change", function () { state.sort = sortSelect.value; render(); });
  resetBtn.addEventListener("click", function () {
    state.q = ""; state.category = "all"; state.date = "upcoming"; state.custom = ""; state.sort = "date-asc";
    search.value = ""; dateFilter.value = "upcoming"; sortSelect.value = "date-asc"; customDate.value = "";
    customWrap.hidden = true;
    history.replaceState(null, "", "events.html");
    render();
    search.focus();
  });
  // Note: bookmark buttons update themselves (AC.syncBookmarkButtons), so we
  // don't re-render the grid on save — that keeps keyboard focus in place.

  render();
})();
