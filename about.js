/* =====================================================================
   Across Campus — js/about.js  (About / Contact page)
   Contact form with validation.
   Owner: Member 1 (Project Lead)
   Note: without a server, messages are saved in localStorage
   to demonstrate the flow.
   ===================================================================== */
"use strict";

(function () {
  /* ---------- Contact form ---------- */
  const contact = document.getElementById("contact-form");
  const message = document.getElementById("c-message");
  const counter = document.getElementById("c-count");
  const contactOk = document.getElementById("contact-success");

  message.addEventListener("input", function () {
    counter.textContent = message.value.length + " / 500";
  });

  AC.validateForm(contact, function (data) {
    const all = AC.store.get(AC.KEYS.messages, []);
    all.push({ name: data.name, email: data.email, subject: data.subject, message: data.message, sentAt: new Date().toISOString() });
    AC.store.set(AC.KEYS.messages, all);
    contact.hidden = true;
    contactOk.hidden = false;
    document.getElementById("contact-success-text").textContent =
      "Thanks, " + data.name.split(" ")[0] + "! We'll reply to " + data.email + " within two working days.";
    contactOk.focus();
  });

  document.getElementById("contact-again").addEventListener("click", function () {
    contact.reset();
    AC.clearFormState(contact);
    counter.textContent = "0 / 500";
    contactOk.hidden = true;
    contact.hidden = false;
    document.getElementById("c-name").focus();
  });
})();
