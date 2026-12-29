/* =====================================================================
   Across Campus — js/jobs.js  (Job Fairs page)
   Fair cards with company tables, company search, saved checklist.
   Owner: Eman Aslam
   ===================================================================== */
"use strict";

(function () {
  const fairsBox = document.getElementById("fairs");
  const search = document.getElementById("company-search");
  const sector = document.getElementById("sector");
  const countText = document.getElementById("company-count");

  /* Sector dropdown built from the data */
  const sectors = [];
  JOB_FAIRS.forEach(function (f) {
    f.companies.forEach(function (c) { if (sectors.indexOf(c.sector) === -1) sectors.push(c.sector); });
  });
  sectors.sort().forEach(function (s) {
    const opt = document.createElement("option");
    opt.textContent = s;
    sector.appendChild(opt);
  });

  function renderFairs() {
    const q = search.value.trim().toLowerCase();
    const s = sector.value;
    let total = 0;

    fairsBox.innerHTML = JOB_FAIRS.map(function (fair) {
      const ev = AC.getEvent(fair.eventId);
      const companies = fair.companies.filter(function (c) {
        return (!s || c.sector === s) && (!q || (c.name + " " + c.sector + " " + c.roles).toLowerCase().indexOf(q) !== -1);
      });
      total += companies.length;
      const days = AC.daysUntil(ev.start);
      const pill = days > 0 ? days + " days to go" : days === 0 ? "Today!" : "Ended";

      return '<article class="card fair" aria-labelledby="' + fair.id + '-title">' +
        '<div class="fair-head"><div><h2 id="' + fair.id + '-title">' + AC.escapeHTML(fair.title) + "</h2>" +
        "<p>📅 " + AC.fmtDate(ev.start, { weekday: "long", day: "numeric", month: "long" }) + " · " + AC.fmtTime(ev.start) + " – " + AC.fmtTime(ev.end) +
        " &nbsp;·&nbsp; 📍 " + AC.escapeHTML(ev.venue) + "</p></div>" +
        '<span class="countdown-pill">' + pill + "</span></div>" +
        '<div class="fair-body">' +
        (companies.length
          ? '<div class="table-wrap"><table><caption>' + companies.length + " of " + fair.companies.length + " participating companies</caption>" +
            '<thead><tr><th scope="col">Company</th><th scope="col">Sector</th><th scope="col">Hiring for</th></tr></thead><tbody>' +
            companies.map(function (c) {
              return "<tr><th scope=\"row\" style=\"background:none;text-transform:none;letter-spacing:0;font-size:.94rem;color:var(--ink)\">" + AC.escapeHTML(c.name) + "</th><td>" + c.sector + "</td><td>" + AC.escapeHTML(c.roles) + "</td></tr>";
            }).join("") + "</tbody></table></div>"
          : '<p class="muted">No companies at this fair match your search.</p>') +
        '<div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1.2rem">' +
        '<a class="btn btn-primary" href="event-details.html?id=' + ev.id + '">Details &amp; RSVP</a>' +
        AC.bookmarkButton(ev.id) + "</div>" +
        "</div></article>";
    }).join("");

    countText.textContent = (q || s) ? total + " matching compan" + (total === 1 ? "y" : "ies") + " found" : "";
  }

  /* Checklist saved in localStorage */
  const checklist = document.getElementById("checklist");
  const progress = document.getElementById("check-progress");
  const checkText = document.getElementById("check-text");

  function renderChecklist() {
    const done = AC.store.get(AC.KEYS.checklist, []);
    checklist.innerHTML = JOB_FAIR_CHECKLIST.map(function (item, i) {
      return '<li><label><input type="checkbox" data-index="' + i + '"' + (done.indexOf(i) !== -1 ? " checked" : "") + "><span>" + item + "</span></label></li>";
    }).join("");
    updateProgress();
  }
  function updateProgress() {
    const done = AC.store.get(AC.KEYS.checklist, []);
    const pct = Math.round((done.length / JOB_FAIR_CHECKLIST.length) * 100);
    progress.querySelector("span").style.width = pct + "%";
    progress.setAttribute("aria-valuenow", pct);
    checkText.textContent = done.length === JOB_FAIR_CHECKLIST.length
      ? "All packed — you're ready! 🎉"
      : done.length + " of " + JOB_FAIR_CHECKLIST.length + " ready";
  }
  checklist.addEventListener("change", function (e) {
    const i = Number(e.target.dataset.index);
    let done = AC.store.get(AC.KEYS.checklist, []);
    done = e.target.checked ? done.concat(i) : done.filter(function (x) { return x !== i; });
    AC.store.set(AC.KEYS.checklist, done);
    updateProgress();
  });

  search.addEventListener("input", renderFairs);
  sector.addEventListener("change", renderFairs);
  renderFairs();
  renderChecklist();
})();
