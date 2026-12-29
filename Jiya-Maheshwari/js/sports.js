/* =====================================================================
   Across Campus — js/sports.js  (Sports page)
   Fixtures table, tournament cards, team sign-up form with validation.
   Owner: Jiya Maheshwari
   ===================================================================== */
"use strict";

(function () {
  /* ---------- Fixtures ---------- */
  const filter = document.getElementById("sport-filter");
  const body = document.getElementById("fixtures-body");
  const caption = document.getElementById("fixture-caption");

  const sports = SPORTS_FIXTURES.map(function (f) { return f.sport; })
    .filter(function (s, i, a) { return a.indexOf(s) === i; });
  sports.forEach(function (s) {
    const o = document.createElement("option");
    o.textContent = s;
    filter.appendChild(o);
  });

  function renderFixtures() {
    const s = filter.value;
    const rows = SPORTS_FIXTURES.filter(function (f) { return !s || f.sport === s; })
      .sort(function (a, b) { return new Date(a.date) - new Date(b.date); });
    caption.textContent = (s || "All") + " fixtures (" + rows.length + ")";
    body.innerHTML = rows.map(function (f) {
      const played = new Date(f.date) < new Date();
      return "<tr><td><time datetime=\"" + f.date + "\">" + AC.fmtDate(f.date, { weekday: "short", day: "numeric", month: "short" }) + "<br><span class=\"muted\">" + AC.fmtTime(f.date) + "</span></time></td>" +
        "<td>" + f.sport + "<br><span class=\"muted\">" + f.round + "</span></td>" +
        "<td><strong>" + AC.escapeHTML(f.home) + "</strong> vs <strong>" + AC.escapeHTML(f.away) + "</strong></td>" +
        "<td>" + AC.escapeHTML(f.venue) + "</td>" +
        "<td>" + (played ? (f.score ? '<span class="result">' + AC.escapeHTML(f.score) + "</span>" : "Played") : '<span class="tag">' + AC.relativeDay(f.date) + "</span>") + "</td></tr>";
    }).join("");
  }
  filter.addEventListener("change", renderFixtures);
  renderFixtures();

  /* ---------- Tournaments ---------- */
  document.getElementById("tournaments").innerHTML = SPORTS_TOURNAMENTS.map(function (t) {
    const open = new Date(t.deadline) > new Date();
    return '<article class="card tour-card"><h3>' + t.name + "</h3>" +
      '<p class="muted" style="margin:0">' + t.format + "</p>" +
      "<p style=\"margin:0\">🗓️ Starts " + AC.fmtDate(t.start, { day: "numeric", month: "short" }) + "</p>" +
      (open ? '<p class="deadline" style="margin:0">Register by ' + AC.fmtDate(t.deadline, { day: "numeric", month: "short" }) + " (" + AC.relativeDay(t.deadline).toLowerCase() + ")</p>" +
          '<a class="btn btn-small" href="#signup" data-pick="' + t.id + '">Sign up a team</a>'
        : '<p class="closed">Registration closed</p>') +
      "</article>";
  }).join("");

  /* ---------- Team sign-up form ---------- */
  const form = document.getElementById("team-form");
  const select = document.getElementById("t-tournament");
  const players = document.getElementById("t-players");
  const hint = document.getElementById("players-hint");
  const success = document.getElementById("team-success");

  SPORTS_TOURNAMENTS.filter(function (t) { return new Date(t.deadline) > new Date(); }).forEach(function (t) {
    const o = document.createElement("option");
    o.value = t.id;
    o.textContent = t.name + " (" + t.sport + ")";
    select.appendChild(o);
  });

  function current() { return SPORTS_TOURNAMENTS.find(function (t) { return t.id === select.value; }); }

  select.addEventListener("change", function () {
    const t = current();
    if (t) {
      players.min = t.minPlayers;
      players.max = t.maxPlayers;
      hint.textContent = t.sport + " squads need " + t.minPlayers + "–" + t.maxPlayers + " players.";
    } else {
      hint.textContent = "Choose a tournament to see the squad size.";
    }
  });

  // "Sign up a team" buttons on tournament cards pre-select the tournament
  document.getElementById("tournaments").addEventListener("click", function (e) {
    const link = e.target.closest("[data-pick]");
    if (!link) return;
    select.value = link.dataset.pick;
    select.dispatchEvent(new Event("change"));
    setTimeout(function () { document.getElementById("t-team").focus(); }, 300);
  });

  AC.validateForm(form, function (data) {
    const t = current();
    const teams = AC.store.get(AC.KEYS.teams, []);
    teams.push({
      id: "team-" + Date.now(), tournament: t.id, tournamentName: t.name, teamName: data.teamName,
      captain: data.captain, studentId: data.studentId.toUpperCase(), email: data.email, phone: data.phone,
      department: data.department, players: Number(data.players), registeredAt: new Date().toISOString()
    });
    AC.store.set(AC.KEYS.teams, teams);
    form.hidden = true;
    success.hidden = false;
    document.getElementById("team-success-text").textContent =
      data.teamName + " is registered for the " + t.name + " with " + data.players + " players. The sports office will contact " +
      data.captain + " at " + data.email + " with the match schedule.";
    success.focus();
    renderTeams();
  }, function (field) {
    // Extra checks that HTML attributes alone can't do
    if (field.name === "teamName" && select.value) {
      const taken = AC.store.get(AC.KEYS.teams, []).some(function (t) {
        return t.tournament === select.value && t.teamName.toLowerCase() === field.value.trim().toLowerCase();
      });
      if (taken) return "A team with this name is already registered for this tournament.";
    }
    if (field.name === "players" && !select.value) return "Choose a tournament first.";
    return "";
  });

  document.getElementById("team-another").addEventListener("click", function () {
    form.reset();
    AC.clearFormState(form);
    hint.textContent = "Choose a tournament to see the squad size.";
    success.hidden = true;
    form.hidden = false;
    select.focus();
  });

  /* ---------- Registered teams list ---------- */
  function renderTeams() {
    const box = document.getElementById("team-list");
    const teams = AC.store.get(AC.KEYS.teams, []);
    box.innerHTML = teams.length ? teams.map(function (t) {
      return "<li><div><strong>" + AC.escapeHTML(t.teamName) + "</strong><p>" + AC.escapeHTML(t.tournamentName) + " · " + t.players +
        " players · captain " + AC.escapeHTML(t.captain) + "</p></div>" +
        '<button type="button" class="btn btn-small btn-danger" data-withdraw="' + t.id + '">Withdraw<span class="sr-only"> ' + AC.escapeHTML(t.teamName) + "</span></button></li>";
    }).join("") : '<li><p>No teams registered yet.</p></li>';
  }
  document.getElementById("team-list").addEventListener("click", function (e) {
    const btn = e.target.closest("[data-withdraw]");
    if (!btn) return;
    if (!confirm("Withdraw this team from the tournament?")) return;
    AC.store.set(AC.KEYS.teams, AC.store.get(AC.KEYS.teams, []).filter(function (t) { return t.id !== btn.dataset.withdraw; }));
    AC.toast("Team withdrawn");
    renderTeams();
  });
  renderTeams();
})();
