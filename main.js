/* =====================================================================
   Across Campus — js/main.js
   Shared code used by EVERY page: header/footer, storage, bookmarks,
   RSVP modal, form validation, toasts, calendar export.
   Owner: Member 1 (Project Lead)
   ===================================================================== */
"use strict";

const AC = (function () {
  /* ---------------- Navigation ---------------- */
  const NAV = [
    { href: "index.html", label: "Home" },
    { href: "events.html", label: "Events" },
    { href: "news.html", label: "News" },
    { href: "job-fairs.html", label: "Job Fairs" },
    { href: "sports.html", label: "Sports" },
    { href: "esports.html", label: "E-Sports" },
    { href: "blogs.html", label: "Blogs" },
    { href: "schedule.html", label: "My Schedule" },
    { href: "organizers.html", label: "Organizers" },
    { href: "about.html", label: "About" }
  ];

  const KEYS = {
    bookmarks: "ac_bookmarks",
    rsvps: "ac_rsvps",
    teams: "ac_team_signups",
    esports: "ac_esports_regs",
    checklist: "ac_jobfair_checklist",
    messages: "ac_messages",
    submissions: "ac_event_submissions",
    blogFont: "ac_blog_font",
    theme: "ac_theme"
  };

  /* ---------------- Small helpers ---------------- */
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /** localStorage wrapper — never crashes if storage is blocked or full */
  const store = {
    get: function (key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (err) {
        return fallback;
      }
    },
    set: function (key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (err) {
        toast("Your browser blocked saving. Changes will be lost when you leave.");
        return false;
      }
    }
  };

  function currentPage() {
    const file = location.pathname.split("/").pop();
    return file === "" ? "index.html" : file;
  }

  function param(name) {
    return new URLSearchParams(location.search).get(name);
  }

  /* ---------------- Dates ---------------- */
  function fmtDate(iso, options) {
    return new Date(iso).toLocaleDateString("en-GB", options || {
      weekday: "short", day: "numeric", month: "short", year: "numeric"
    });
  }
  function fmtTime(iso) {
    return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }
  function fmtRange(ev) {
    return fmtDate(ev.start) + " · " + fmtTime(ev.start) + " – " + fmtTime(ev.end);
  }
  function isSameDay(a, b) {
    const x = new Date(a), y = new Date(b);
    return x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth() && x.getDate() === y.getDate();
  }
  function isToday(iso) { return isSameDay(iso, new Date()); }
  function daysUntil(iso) {
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const target = new Date(iso); target.setHours(0, 0, 0, 0);
    return Math.round((target - start) / 86400000);
  }
  function relativeDay(iso) {
    const d = daysUntil(iso);
    if (d === 0) return "Today";
    if (d === 1) return "Tomorrow";
    if (d === -1) return "Yesterday";
    if (d > 1) return "In " + d + " days";
    return Math.abs(d) + " days ago";
  }

  /* ---------------- Data lookups ---------------- */
  function getEvent(id) { return EVENTS.find(function (e) { return e.id === id; }); }
  function getCategory(id) { return CATEGORIES.find(function (c) { return c.id === id; }) || { id: id, label: id, icon: "📌" }; }
  function upcomingEvents() {
    const now = Date.now();
    return EVENTS.filter(function (e) { return new Date(e.end).getTime() >= now; })
      .sort(function (a, b) { return new Date(a.start) - new Date(b.start); });
  }

  /* ---------------- Bookmarks ---------------- */
  function getBookmarks() { return store.get(KEYS.bookmarks, []); }
  function isBookmarked(id) { return getBookmarks().indexOf(id) !== -1; }
  function toggleBookmark(id) {
    const list = getBookmarks();
    const index = list.indexOf(id);
    const ev = getEvent(id);
    if (index === -1) {
      list.push(id);
      toast("Saved to My Schedule: " + (ev ? ev.title : "event"));
    } else {
      list.splice(index, 1);
      toast("Removed from My Schedule");
    }
    store.set(KEYS.bookmarks, list);
    syncBookmarkButtons();
    updateNavCount();
    notifyChange();
    return index === -1;
  }
  function bookmarkButton(id, extraClass) {
    const on = isBookmarked(id);
    const ev = getEvent(id);
    return '<button type="button" class="btn btn-ghost js-bookmark ' + (extraClass || "") + '" data-id="' + id +
      '" aria-pressed="' + on + '">' + bookmarkLabel(on) +
      '<span class="sr-only"> ' + escapeHTML(ev ? ev.title : "") + '</span></button>';
  }
  function bookmarkLabel(on) {
    return on ? '<span aria-hidden="true">★</span> Saved' : '<span aria-hidden="true">☆</span> Save';
  }
  function syncBookmarkButtons() {
    document.querySelectorAll(".js-bookmark").forEach(function (btn) {
      const on = isBookmarked(btn.dataset.id);
      const sr = btn.querySelector(".sr-only");
      const srText = sr ? sr.outerHTML : "";
      btn.setAttribute("aria-pressed", String(on));
      btn.innerHTML = bookmarkLabel(on) + srText;
    });
  }

  /* ---------------- RSVPs ---------------- */
  function getRsvps() { return store.get(KEYS.rsvps, []); }
  function isRegistered(id) { return getRsvps().some(function (r) { return r.eventId === id; }); }
  function seatsTaken(ev) { return ev.registered + (isRegistered(ev.id) ? 1 : 0); }
  function isFull(ev) { return seatsTaken(ev) >= ev.seats && !isRegistered(ev.id); }
  function cancelRsvp(id) {
    store.set(KEYS.rsvps, getRsvps().filter(function (r) { return r.eventId !== id; }));
    toast("Registration cancelled");
    notifyChange();
  }

  /** Tell the current page that saved data changed so it can re-render */
  function notifyChange() { document.dispatchEvent(new CustomEvent("ac:change")); }

  /* ---------------- Event card (used on Home, Events, Details) ---------------- */
  function eventCard(ev) {
    const cat = getCategory(ev.category);
    const full = isFull(ev);
    const past = new Date(ev.end) < new Date();
    let flag = "";
    if (isToday(ev.start) && !past) flag = '<span class="tag tag-live">Today</span>';
    else if (past) flag = '<span class="tag">Ended</span>';
    else if (full) flag = '<span class="tag tag-full">Full</span>';
    if (isRegistered(ev.id)) flag += '<span class="tag tag-ok">Registered</span>';
    if (ev.ticket) flag += '<span class="tag tag-ticket">🎟 ' + ev.ticket.price + "</span>";

    return '<article class="card event-card cat-' + ev.category + '">' +
      '<div class="card-band"><span class="cat-pill"><span aria-hidden="true">' + cat.icon + "</span> " + cat.label + "</span>" +
      '<span class="card-flags">' + flag + "</span></div>" +
      '<div class="card-body">' +
      '<p class="card-date"><time datetime="' + ev.start + '">' + fmtDate(ev.start) + " · " + fmtTime(ev.start) + "</time></p>" +
      '<h3 class="card-title"><a href="event-details.html?id=' + ev.id + '">' + escapeHTML(ev.title) + "</a></h3>" +
      '<p class="card-meta"><span aria-hidden="true">📍</span> ' + escapeHTML(ev.venue) + "</p>" +
      "<p>" + escapeHTML(ev.summary) + "</p>" +
      "</div>" +
      '<div class="card-actions">' + bookmarkButton(ev.id, "btn-small") +
      '<a class="btn btn-small" href="event-details.html?id=' + ev.id + '">Details<span class="sr-only"> for ' + escapeHTML(ev.title) + "</span></a>" +
      "</div></article>";
  }

  /* ---------------- Toast notifications ---------------- */
  let toastTimer;
  function toast(message) {
    let box = document.getElementById("toast");
    if (!box) {
      box = document.createElement("div");
      box.id = "toast";
      box.className = "toast";
      box.setAttribute("role", "status");
      box.setAttribute("aria-live", "polite");
      document.body.appendChild(box);
    }
    box.textContent = message;
    box.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.classList.remove("show"); }, 3200);
  }

  /* ---------------- Form validation (used by every form) ----------------
     Uses the browser's built-in rules (required, type="email", pattern,
     minlength, min/max) but shows our own friendly messages under each field.
     Usage: AC.validateForm(formElement, onSuccess, extraCheck)            */
  function fieldLabel(field) {
    const label = field.id ? document.querySelector('label[for="' + field.id + '"]') : null;
    return label ? label.textContent.replace("*", "").trim() : "This field";
  }

  function messageFor(field) {
    const v = field.validity;
    const name = fieldLabel(field);
    if (v.valueMissing) return field.dataset.required || (field.type === "checkbox" ? "Please tick this box to continue." : name + " is required.");
    if (v.typeMismatch && field.type === "email") return "Enter a valid email address, e.g. ali@campus.edu.pk";
    if (v.patternMismatch) return field.dataset.pattern || name + " is not in the right format.";
    if (v.tooShort) return name + " must be at least " + field.minLength + " characters (you typed " + field.value.trim().length + ").";
    if (v.tooLong) return name + " must be at most " + field.maxLength + " characters.";
    if (v.rangeUnderflow) return name + " must be at least " + field.min + ".";
    if (v.rangeOverflow) return name + " must be at most " + field.max + ".";
    if (v.badInput) return "Please enter a valid value.";
    return field.validationMessage;
  }

  function errorElementFor(field) {
    const wrapper = field.closest(".field") || field.parentElement;
    let err = wrapper.querySelector(".field-error");
    if (!err) {
      err = document.createElement("p");
      err.className = "field-error";
      err.id = (field.id || field.name) + "-error";
      wrapper.appendChild(err);
    }
    const describedBy = (field.getAttribute("aria-describedby") || "").split(" ").filter(Boolean);
    if (describedBy.indexOf(err.id) === -1) {
      describedBy.push(err.id);
      field.setAttribute("aria-describedby", describedBy.join(" "));
    }
    return err;
  }

  function validateField(field, extraCheck) {
    if (field.disabled || field.closest("[hidden]")) return true;
    let message = "";
    if (field.required && field.type !== "checkbox" && field.value.trim() === "") {
      message = field.dataset.required || fieldLabel(field) + " is required.";
    } else if (!field.checkValidity()) {
      message = messageFor(field);
    } else if (extraCheck) {
      message = extraCheck(field) || "";
    }
    const err = errorElementFor(field);
    err.textContent = message;
    field.setAttribute("aria-invalid", message ? "true" : "false");
    field.classList.toggle("is-invalid", !!message);
    return !message;
  }

  function validateForm(form, onSuccess, extraCheck) {
    form.setAttribute("novalidate", "");
    const fields = function () {
      return Array.prototype.filter.call(form.elements, function (f) {
        return /^(INPUT|SELECT|TEXTAREA)$/.test(f.tagName) && f.type !== "hidden" && f.type !== "submit" && f.type !== "button";
      });
    };
    fields().forEach(function (f) {
      // Small delay so a message appearing under this field doesn't shift the
      // page while the user is mid-click on the next control.
      f.addEventListener("blur", function () { setTimeout(function () { validateField(f, extraCheck); }, 200); });
      f.addEventListener(f.tagName === "SELECT" || f.type === "checkbox" ? "change" : "input", function () {
        if (f.getAttribute("aria-invalid") === "true") validateField(f, extraCheck);
      });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      let firstInvalid = null;
      fields().forEach(function (f) {
        if (!validateField(f, extraCheck) && !firstInvalid) firstInvalid = f;
      });
      const summary = form.querySelector(".form-summary");
      if (firstInvalid) {
        if (summary) {
          summary.className = "form-summary is-error";
          summary.textContent = "Please fix the highlighted fields and try again.";
        }
        firstInvalid.focus();
        return;
      }
      if (summary) { summary.className = "form-summary"; summary.textContent = ""; }
      const data = {};
      new FormData(form).forEach(function (value, key) { data[key] = typeof value === "string" ? value.trim() : value; });
      onSuccess(data, form);
    });
  }

  function clearFormState(form) {
    form.querySelectorAll(".field-error").forEach(function (e) { e.textContent = ""; });
    form.querySelectorAll("[aria-invalid]").forEach(function (f) { f.setAttribute("aria-invalid", "false"); f.classList.remove("is-invalid"); });
  }

  /* ---------------- RSVP modal ---------------- */
  let lastFocused = null;

  function departmentOptions() {
    return DEPARTMENTS.map(function (d) { return "<option>" + d + "</option>"; }).join("");
  }

  function buildRsvpDialog() {
    const dialog = document.createElement("dialog");
    dialog.id = "rsvp-dialog";
    dialog.className = "dialog";
    dialog.setAttribute("aria-labelledby", "rsvp-title");
    dialog.innerHTML =
      '<div class="dialog-inner">' +
      '<button type="button" class="dialog-close" aria-label="Close registration form">×</button>' +
      '<p class="eyebrow">RSVP</p>' +
      '<h2 id="rsvp-title">Register for this event</h2>' +
      '<p class="muted" id="rsvp-event"></p>' +
      '<form id="rsvp-form" class="form" novalidate>' +
      '<div class="field"><label for="rsvp-name">Full name *</label>' +
      '<input id="rsvp-name" name="name" type="text" autocomplete="name" required minlength="3" pattern="[A-Za-z .\'\\-]+" data-pattern="Use letters and spaces only."></div>' +
      '<div class="form-row">' +
      '<div class="field"><label for="rsvp-id">Student ID *</label>' +
      '<input id="rsvp-id" name="studentId" type="text" required pattern="[A-Za-z]{2,5}-?[0-9]{2}-?[0-9]{3,4}" placeholder="BSCS-23-045" data-pattern="Use the format on your card, e.g. BSCS-23-045."></div>' +
      '<div class="field"><label for="rsvp-dept">Department *</label>' +
      '<select id="rsvp-dept" name="department" required><option value="">Choose…</option>' + departmentOptions() + "</select></div>" +
      "</div>" +
      '<div class="field"><label for="rsvp-email">University email *</label>' +
      '<input id="rsvp-email" name="email" type="email" autocomplete="email" required placeholder="name@campus.edu.pk"></div>' +
      '<div class="field"><label for="rsvp-phone">Phone (optional)</label>' +
      '<input id="rsvp-phone" name="phone" type="tel" autocomplete="tel" pattern="03[0-9]{2}-?[0-9]{7}" placeholder="0300-1234567" data-pattern="Use a mobile number like 0300-1234567."></div>' +
      '<div class="field field-check"><input id="rsvp-agree" name="agree" type="checkbox" required>' +
      '<label for="rsvp-agree">I will attend or cancel my spot so someone else can join.</label></div>' +
      '<p class="form-summary" role="alert"></p>' +
      '<div class="dialog-actions"><button type="button" class="btn btn-ghost js-dialog-cancel">Cancel</button>' +
      '<button type="submit" class="btn btn-primary">Confirm registration</button></div>' +
      "</form>" +
      '<div class="rsvp-success" hidden>' +
      '<div class="success-icon" aria-hidden="true">✓</div>' +
      '<h3 tabindex="-1" id="rsvp-done-title">You\'re registered!</h3>' +
      '<p id="rsvp-done-text"></p>' +
      '<div class="dialog-actions"><a class="btn btn-ghost" href="schedule.html">View My Schedule</a>' +
      '<button type="button" class="btn btn-primary js-dialog-cancel">Done</button></div>' +
      "</div></div>";
    document.body.appendChild(dialog);

    dialog.querySelectorAll(".dialog-close, .js-dialog-cancel").forEach(function (b) {
      b.addEventListener("click", function () { dialog.close(); });
    });
    // Close when clicking the dark backdrop
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("close", function () {
      // Return focus to the button that opened the modal (or the main area if it was redrawn)
      if (lastFocused && document.body.contains(lastFocused)) lastFocused.focus();
      else document.getElementById("main").focus();
    });

    const form = dialog.querySelector("#rsvp-form");
    validateForm(form, function (data) {
      const id = dialog.dataset.eventId;
      const ev = getEvent(id);
      const list = getRsvps().filter(function (r) { return r.eventId !== id; });
      list.push({ eventId: id, name: data.name, studentId: data.studentId.toUpperCase(), email: data.email,
        phone: data.phone, department: data.department, registeredAt: new Date().toISOString() });
      store.set(KEYS.rsvps, list);
      // Registering also bookmarks the event so it shows in My Schedule
      const marks = getBookmarks();
      if (marks.indexOf(id) === -1) { marks.push(id); store.set(KEYS.bookmarks, marks); }
      form.hidden = true;
      const done = dialog.querySelector(".rsvp-success");
      done.hidden = false;
      dialog.querySelector("#rsvp-done-text").textContent =
        "A seat is reserved for " + data.name + " at " + ev.title + " on " + fmtDate(ev.start) + " at " + fmtTime(ev.start) +
        ". Confirmation sent to " + data.email + " (demo — no real email is sent).";
      dialog.querySelector("#rsvp-done-title").focus();
      syncBookmarkButtons();
      updateNavCount();
      notifyChange();
    }, function (field) {
      if (field.name === "email" && !/\.(edu|edu\.pk|ac\.[a-z]{2})$/i.test(field.value.split("@")[1] || "")) {
        return "Please use your university email (ending in .edu or .edu.pk).";
      }
      return "";
    });
    return dialog;
  }

  function openRsvp(id) {
    const ev = getEvent(id);
    if (!ev) return;
    if (isFull(ev)) { toast("Sorry, this event is full."); return; }
    const dialog = document.getElementById("rsvp-dialog") || buildRsvpDialog();
    const form = dialog.querySelector("#rsvp-form");
    dialog.dataset.eventId = id;
    form.reset();
    form.hidden = false;
    clearFormState(form);
    dialog.querySelector(".form-summary").textContent = "";
    dialog.querySelector(".rsvp-success").hidden = true;
    dialog.querySelector("#rsvp-event").textContent = ev.title + " — " + fmtRange(ev) + " · " + ev.venue;
    lastFocused = document.activeElement;
    dialog.showModal();
    dialog.querySelector("#rsvp-name").focus();
  }

  /* ---------------- Calendar (.ics) export ---------------- */
  function icsDate(iso) { return new Date(iso).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z"; }
  function icsText(s) { return String(s).replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\n/g, "\\n"); }
  function downloadICS(events, filename) {
    if (!events.length) { toast("Nothing to export yet."); return; }
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Across Campus//Student Project//EN", "CALSCALE:GREGORIAN"];
    events.forEach(function (ev) {
      lines.push("BEGIN:VEVENT", "UID:" + ev.id + "@acrosscampus", "DTSTAMP:" + icsDate(new Date().toISOString()),
        "DTSTART:" + icsDate(ev.start), "DTEND:" + icsDate(ev.end), "SUMMARY:" + icsText(ev.title),
        "LOCATION:" + icsText(ev.venue), "DESCRIPTION:" + icsText(ev.summary || ""), "END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename || "across-campus.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
    toast("Calendar file downloaded — open it to add to Google or Outlook Calendar.");
  }

  /* ---------------- Header & footer ---------------- */
  function navCountHTML() {
    const n = getBookmarks().length;
    return n ? '<span class="badge" id="nav-count">' + n + '<span class="sr-only"> saved events</span></span>' : '<span id="nav-count"></span>';
  }
  function updateNavCount() {
    const el = document.getElementById("nav-count");
    if (el) el.outerHTML = navCountHTML();
  }

  /* ---------------- Light / dark theme ----------------
     The choice is saved in localStorage. A tiny script in each page's
     <head> applies it before the page draws, so there is no flash.     */
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }
  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    store.set(KEYS.theme, theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) btn.setAttribute("aria-pressed", String(theme === "dark"));
    toast(theme === "dark" ? "Dark mode on 🌙" : "Light mode on ☀️");
  }

  function renderHeader() {
    const header = document.getElementById("site-header");
    if (!header) return;
    const page = currentPage();
    const active = page === "event-details.html" ? "events.html" : page;
    header.innerHTML =
      '<a class="skip-link" href="#main">Skip to main content</a>' +
      '<div class="container nav-bar">' +
      '<a class="brand" href="index.html"><span class="brand-mark" aria-hidden="true">AC</span>' +
      '<span class="brand-text"><strong>Across Campus</strong><small>Connecting the campus</small></span></a>' +
      '<nav id="primary-nav" class="primary-nav" aria-label="Main"><ul>' +
      NAV.map(function (n) {
        return '<li><a href="' + n.href + '"' + (n.href === active ? ' aria-current="page"' : "") + ">" + n.label +
          (n.href === "schedule.html" ? " " + navCountHTML() : "") + "</a></li>";
      }).join("") +
      "</ul></nav>" +
      '<div class="nav-right">' +
      '<button type="button" class="theme-toggle" id="theme-toggle" aria-pressed="' + (currentTheme() === "dark") + '" title="Switch light / dark mode">' +
      '<span class="icon-moon" aria-hidden="true">🌙</span><span class="icon-sun" aria-hidden="true">☀️</span><span class="sr-only">Dark mode</span></button>' +
      '<button type="button" class="nav-toggle" aria-expanded="false" aria-controls="primary-nav">' +
      '<span class="bars" aria-hidden="true"></span><span class="sr-only">Menu</span></button>' +
      "</div></div>";

    header.querySelector("#theme-toggle").addEventListener("click", function () {
      setTheme(currentTheme() === "dark" ? "light" : "dark");
    });

    const toggle = header.querySelector(".nav-toggle");
    const nav = header.querySelector(".primary-nav");
    toggle.addEventListener("click", function () {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("open", !open);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  function renderFooter() {
    const footer = document.getElementById("site-footer");
    if (!footer) return;
    footer.innerHTML =
      '<div class="container footer-grid">' +
      '<div><p class="footer-brand">Across Campus</p><p>Everything happening across our campus — in one place.</p>' +
      "</div>" +
      '<nav aria-label="Footer"><p class="footer-head">Explore</p><ul>' +
      NAV.slice(1, 5).map(function (n) { return '<li><a href="' + n.href + '">' + n.label + "</a></li>"; }).join("") +
      "</ul></nav>" +
      '<nav aria-label="Footer more"><p class="footer-head">More</p><ul>' +
      NAV.slice(5).map(function (n) { return '<li><a href="' + n.href + '">' + n.label + "</a></li>"; }).join("") +
      "</ul></nav>" +
      '<div><p class="footer-head">Organizers</p><p>Running an event?</p><a class="btn btn-small btn-light" href="organizers.html">Submit an event</a></div>' +
      "</div>" +
      '<div class="container footer-bottom"><p>© ' + new Date().getFullYear() + " Across Campus · Connecting the campus</p>" +
      '<a href="#main" class="back-top">Back to top ↑</a></div>';
  }

  /* ---------------- Global click handling (event delegation) ---------------- */
  document.addEventListener("click", function (e) {
    const bm = e.target.closest(".js-bookmark");
    if (bm) { toggleBookmark(bm.dataset.id); return; }
    const rsvp = e.target.closest(".js-rsvp");
    if (rsvp) { openRsvp(rsvp.dataset.id); }
  });

  // Keep bookmarks in sync if the site is open in two tabs
  window.addEventListener("storage", function (e) {
    if (e.key === KEYS.bookmarks || e.key === KEYS.rsvps) { syncBookmarkButtons(); updateNavCount(); notifyChange(); }
  });

  renderHeader();
  renderFooter();

  /* ---------------- Public API ---------------- */
  return {
    KEYS: KEYS, store: store, param: param, escapeHTML: escapeHTML,
    fmtDate: fmtDate, fmtTime: fmtTime, fmtRange: fmtRange, isToday: isToday, isSameDay: isSameDay,
    daysUntil: daysUntil, relativeDay: relativeDay,
    getEvent: getEvent, getCategory: getCategory, upcomingEvents: upcomingEvents,
    getBookmarks: getBookmarks, isBookmarked: isBookmarked, toggleBookmark: toggleBookmark, bookmarkButton: bookmarkButton,
    getRsvps: getRsvps, isRegistered: isRegistered, cancelRsvp: cancelRsvp, seatsTaken: seatsTaken, isFull: isFull,
    openRsvp: openRsvp, eventCard: eventCard, toast: toast,
    validateForm: validateForm, clearFormState: clearFormState, downloadICS: downloadICS,
    departmentOptions: departmentOptions, updateNavCount: updateNavCount, syncBookmarkButtons: syncBookmarkButtons
  };
})();
