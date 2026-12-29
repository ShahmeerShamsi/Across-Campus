/* =====================================================================
   Across Campus — js/esports.js  (E-Sports page)
   Live countdown timers + online registration with validation.
   Owner: Jiya Maheshwari
   ===================================================================== */
"use strict";

(function () {
  const box = document.getElementById("countdowns");
  const KEY = AC.KEYS.esports;

  function entries() { return AC.store.get(KEY, []); }
  function slotsLeft(t) {
    const mine = entries().filter(function (e) { return e.tournament === t.id; }).length;
    return Math.max(0, t.slots - t.preRegistered - mine);
  }

  /* ---------- Countdown cards ---------- */
  function cardHTML(t) {
    const left = slotsLeft(t);
    const pct = Math.round(((t.slots - left) / t.slots) * 100);
    const when = new Date(t.date);
    return '<article class="cd-card ' + t.accent + '" aria-labelledby="cd-' + t.id + '-title">' +
      // Picture: images/gta6.jpg or images/fifa.jpg if you add them, otherwise an illustration
      '<div class="cd-art" role="img" aria-label="' + AC.escapeHTML(t.game) + ' tournament artwork"><span class="cd-badge">' + AC.escapeHTML(t.game) + "</span></div>" +
      '<div class="cd-body">' +
      '<h2 id="cd-' + t.id + '-title">' + AC.escapeHTML(t.name) + "</h2>" +
      '<p class="cd-meta">📅 ' + AC.fmtDate(when.toISOString(), { weekday: "long", day: "numeric", month: "long", year: "numeric" }) +
      " · " + AC.fmtTime(when.toISOString()) + "<br>📍 " + AC.escapeHTML(t.venue) + " · " + AC.escapeHTML(t.format) + "</p>" +
      '<p class="cd-label">Starts in</p>' +
      // The ticking numbers are hidden from screen readers (they would be announced every second);
      // the sr-only sentence below gives the same information once.
      '<div class="cd-grid" id="cd-' + t.id + '" aria-hidden="true">' +
      ["days", "hours", "minutes", "seconds"].map(function (u) {
        return '<div class="cd-unit"><span class="cd-num" data-unit="' + u + '">00</span><small>' + u + "</small></div>";
      }).join("") + "</div>" +
      '<p class="sr-only" id="cd-' + t.id + '-sr"></p>' +
      '<div class="slots"><strong>' + left + "</strong> of " + t.slots + " slots left" +
      '<div class="seats-bar" aria-hidden="true"><span style="width:' + pct + '%"></span></div></div>' +
      "<p style=\"font-size:.9rem;opacity:.9\">🏆 " + AC.escapeHTML(t.prize) + "</p>" +
      '<a class="btn btn-light" href="#register" data-pick="' + t.id + '">Register for ' + (t.id === "gta" ? "GTA VI" : "FIFA") + "</a>" +
      "</div></article>";
  }

  function renderCards() {
    box.innerHTML = ESPORTS_TOURNAMENTS.map(cardHTML).join("");
    tick();
  }

  function pad(n) { return n < 10 ? "0" + n : String(n); }

  function tick() {
    ESPORTS_TOURNAMENTS.forEach(function (t) {
      const grid = document.getElementById("cd-" + t.id);
      if (!grid || grid.classList.contains("cd-live")) return;
      const diff = new Date(t.date) - new Date();
      if (diff <= 0) {
        // Tournament has started (assume it runs for 8 hours)
        const live = diff > -8 * 3600000;
        grid.outerHTML = '<p class="cd-live" id="cd-' + t.id + '">' + (live ? "🔴 Live now in " + t.venue + "!" : "Tournament finished — thanks for playing!") + "</p>";
        document.getElementById("cd-" + t.id + "-sr").textContent = "";
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor(diff / 3600000) % 24;
      const m = Math.floor(diff / 60000) % 60;
      const s = Math.floor(diff / 1000) % 60;
      grid.querySelector('[data-unit="days"]').textContent = pad(d);
      grid.querySelector('[data-unit="hours"]').textContent = pad(h);
      grid.querySelector('[data-unit="minutes"]').textContent = pad(m);
      grid.querySelector('[data-unit="seconds"]').textContent = pad(s);
      const sr = document.getElementById("cd-" + t.id + "-sr");
      const text = "Starts in " + d + " days and " + h + " hours.";
      if (sr.textContent !== text) sr.textContent = text; // update only when the hour changes
    });
  }

  renderCards();
  setInterval(tick, 1000);

  /* ---------- Registration form ---------- */
  const form = document.getElementById("esports-form");
  const select = document.getElementById("g-tournament");
  const platform = document.getElementById("g-platform");
  const mode = document.getElementById("g-mode");
  const partnerWrap = document.getElementById("partner-wrap");
  const slotHint = document.getElementById("slot-hint");
  const success = document.getElementById("g-success");

  document.getElementById("g-dept").insertAdjacentHTML("beforeend", AC.departmentOptions());

  function fillTournaments() {
    select.innerHTML = ESPORTS_TOURNAMENTS.map(function (t) {
      const closed = new Date(t.date) < new Date() || slotsLeft(t) === 0;
      return '<option value="' + t.id + '"' + (closed ? " disabled" : "") + ">" + t.name + " — " +
        AC.fmtDate(t.date, { day: "numeric", month: "short" }) + (closed ? " (closed)" : "") + "</option>";
    }).join("");
    const wanted = AC.param("t");
    if (wanted) select.value = wanted;
    updateTournament();
  }

  function current() { return ESPORTS_TOURNAMENTS.find(function (t) { return t.id === select.value; }); }

  function updateTournament() {
    const t = current();
    if (!t) return;
    platform.innerHTML = '<option value="">Choose…</option>' + t.platforms.map(function (p) { return "<option>" + p + "</option>"; }).join("");
    slotHint.textContent = slotsLeft(t) + " slots left · " + t.venue;
  }
  select.addEventListener("change", updateTournament);

  mode.addEventListener("change", function () {
    partnerWrap.hidden = mode.value !== "duo";
  });

  box.addEventListener("click", function (e) {
    const link = e.target.closest("[data-pick]");
    if (!link) return;
    select.value = link.dataset.pick;
    updateTournament();
    setTimeout(function () { document.getElementById("g-name").focus(); }, 300);
  });

  AC.validateForm(form, function (data) {
    const t = current();
    const list = entries();
    list.push({
      id: "gm-" + Date.now(), tournament: t.id, tournamentName: t.name, date: new Date(t.date).toISOString(),
      name: data.name, gamerTag: data.gamerTag, studentId: data.studentId.toUpperCase(), email: data.email,
      phone: data.phone, department: data.department, platform: data.platform, mode: data.mode,
      partner: data.mode === "duo" ? data.partner : "", level: data.level, registeredAt: new Date().toISOString()
    });
    AC.store.set(KEY, list);
    form.hidden = true;
    success.hidden = false;
    document.getElementById("g-success-text").textContent =
      data.gamerTag + " is registered for the " + t.name + " (" + data.platform + ", " + data.mode + "). Report to " + t.venue + " by " +
      AC.fmtTime(new Date(new Date(t.date) - 30 * 60000).toISOString()) + " on " + AC.fmtDate(new Date(t.date).toISOString()) + " with your student ID.";
    success.focus();
    renderCards();
    renderList();
  }, function (field) {
    const t = current();
    if (field.name === "studentId" && t) {
      const dup = entries().some(function (e) { return e.tournament === t.id && e.studentId === field.value.trim().toUpperCase(); });
      if (dup) return "This student ID is already registered for " + t.name + ".";
    }
    if (field.name === "gamerTag" && t) {
      const dupTag = entries().some(function (e) { return e.tournament === t.id && e.gamerTag.toLowerCase() === field.value.trim().toLowerCase(); });
      if (dupTag) return "That gamer tag is taken in this tournament.";
    }
    if (field.name === "partner" && field.value.trim().toLowerCase() === document.getElementById("g-tag").value.trim().toLowerCase()) {
      return "Your partner's tag must be different from yours.";
    }
    return "";
  });

  document.getElementById("g-another").addEventListener("click", function () {
    form.reset();
    AC.clearFormState(form);
    partnerWrap.hidden = true;
    fillTournaments();
    success.hidden = true;
    form.hidden = false;
    select.focus();
  });

  /* ---------- My entries ---------- */
  function renderList() {
    const ul = document.getElementById("g-list");
    const list = entries();
    ul.innerHTML = list.length ? list.map(function (e) {
      return "<li><div><strong>🎮 " + AC.escapeHTML(e.gamerTag) + "</strong><p>" + AC.escapeHTML(e.tournamentName) + " · " + e.platform + " · " + e.mode +
        (e.partner ? " with " + AC.escapeHTML(e.partner) : "") + "</p></div>" +
        '<button type="button" class="btn btn-small btn-danger" data-remove="' + e.id + '">Withdraw<span class="sr-only"> ' + AC.escapeHTML(e.gamerTag) + "</span></button></li>";
    }).join("") : "<li><p>No entries yet — pick a tournament and register.</p></li>";
  }
  document.getElementById("g-list").addEventListener("click", function (e) {
    const btn = e.target.closest("[data-remove]");
    if (!btn || !confirm("Withdraw from this tournament? Your slot will be released.")) return;
    AC.store.set(KEY, entries().filter(function (x) { return x.id !== btn.dataset.remove; }));
    AC.toast("Entry withdrawn");
    renderCards();
    renderList();
    updateTournament();
  });

  fillTournaments();
  renderList();
})();
