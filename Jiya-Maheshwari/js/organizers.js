/* =====================================================================
   Across Campus — js/organizers.js  (Organizers page)
   "Submit an Event" form with validation + list of your submissions.
   Owner: Jiya Maheshwari
   Note: without a server, submissions are saved in localStorage and
   stay "Pending review" to demonstrate the flow.
   ===================================================================== */
"use strict";

(function () {
  /* ---------- Submit an event ---------- */
  const eventForm = document.getElementById("event-form");
  const dateInput = document.getElementById("s-date");
  const eventOk = document.getElementById("event-success");

  document.getElementById("s-category").insertAdjacentHTML("beforeend",
    CATEGORIES.map(function (c) { return '<option value="' + c.id + '">' + c.label + "</option>"; }).join(""));

  // Events can't be submitted for past dates
  const today = new Date();
  const iso = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
  dateInput.min = iso;

  AC.validateForm(eventForm, function (data) {
    const list = AC.store.get(AC.KEYS.submissions, []);
    list.push({
      id: "sub-" + Date.now(), title: data.title, category: data.category, date: data.date, start: data.start, end: data.end,
      venue: data.venue, organizer: data.organizer, seats: Number(data.seats), email: data.email,
      description: data.description, status: "Pending review", submittedAt: new Date().toISOString()
    });
    AC.store.set(AC.KEYS.submissions, list);
    eventForm.hidden = true;
    eventOk.hidden = false;
    document.getElementById("event-success-text").textContent =
      "“" + data.title + "” has been sent for review. The Student Affairs team will email " + data.email + " once it's approved.";
    eventOk.focus();
    renderSubmissions();
  }, function (field) {
    if (field.name === "date" && field.value && field.value < iso) return "The event date can't be in the past.";
    if (field.name === "end") {
      const start = document.getElementById("s-start").value;
      if (start && field.value && field.value <= start) return "End time must be after the start time.";
    }
    if (field.name === "start" && field.value && field.value < "07:00") return "Campus events can start from 7:00 AM.";
    return "";
  });

  document.getElementById("event-again").addEventListener("click", function () {
    eventForm.reset();
    AC.clearFormState(eventForm);
    eventOk.hidden = true;
    eventForm.hidden = false;
    document.getElementById("s-title").focus();
  });

  function renderSubmissions() {
    const box = document.getElementById("submission-list");
    const list = AC.store.get(AC.KEYS.submissions, []);
    box.innerHTML = list.length ? list.slice().reverse().map(function (s) {
      return "<li><div><strong>" + AC.escapeHTML(s.title) + "</strong><p>" + AC.getCategory(s.category).label + " · " +
        AC.fmtDate(s.date + "T00:00:00", { day: "numeric", month: "short", year: "numeric" }) + " · " + s.start + "–" + s.end + "</p></div>" +
        '<span class="tag status-pending">' + s.status + "</span></li>";
    }).join("") : "<li><p>No submissions yet.</p></li>";
  }
  renderSubmissions();
})();
