/* Rubrique Advisory Co.: small, dependency-free site script. */
(function () {
  "use strict";

  /* ---- Mobile navigation ---- */
  var toggle = document.querySelector(".nav-toggle");
  if (toggle) {
    var close = function () {
      document.body.classList.remove("nav-open");
      toggle.setAttribute("aria-expanded", "false");
    };
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) { close(); toggle.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 820) { close(); } });
  }

  /* ---- Phase carousel arrows ---- */
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  Array.prototype.forEach.call(document.querySelectorAll("[data-carousel]"), function (root) {
    var track = root.querySelector(".carousel__track");
    var card = track && track.querySelector(".phase-card");
    if (!track || !card) { return; }
    var step = function () { return card.getBoundingClientRect().width + 20; };
    Array.prototype.forEach.call(root.querySelectorAll("[data-dir]"), function (btn) {
      btn.addEventListener("click", function () {
        track.scrollBy({ left: Number(btn.getAttribute("data-dir")) * step(), behavior: reduceMotion ? "auto" : "smooth" });
      });
    });
  });

  /* ---- Footer year ---- */
  var year = document.querySelector("[data-year]");
  if (year) { year.textContent = new Date().getFullYear(); }

  /* ---- Contact pop-up ----
     Any link with data-contact-open opens this form in a box over the page. The links point to
     hello@rubrique.co, so they still work without JavaScript. www.rubrique.co/#contact opens it too
     (the old /contact/ address forwards there). Edit the title, subtitle, and fields below. */
  var openers = document.querySelectorAll("[data-contact-open]");
  if (!openers.length || !window.HTMLDialogElement || !window.fetch) { return; }

  var dialog = document.createElement("dialog");
  dialog.className = "contact-box";
  dialog.setAttribute("aria-labelledby", "contact-title");
  dialog.innerHTML = `
<div class="contact-box__inner">
<button class="contact-box__close" type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
<h2 class="h3" id="contact-title" tabindex="-1">Ready to talk about HIPs assessment?</h2>
<p class="contact-box__sub">Let&rsquo;s start with a free consulting session to learn more about your program and assessment goals. We&rsquo;ll reply within 48 hours.</p>
<form class="form" action="https://script.google.com/macros/s/AKfycbzQsUJTilfsJrub3YDHWFQ5FPXSAUxHIm3iTvzjhyCp7G7eztbeyuOO3BUVQibQJ0s6/exec" method="POST">
<div class="hp" aria-hidden="true"><label>Leave this field empty<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
<div class="form__row">
  <div class="field"><label for="f-first">First name <span class="req" aria-hidden="true">*</span></label><input id="f-first" name="first_name" type="text" autocomplete="given-name" required></div>
  <div class="field"><label for="f-last">Last name <span class="req" aria-hidden="true">*</span></label><input id="f-last" name="last_name" type="text" autocomplete="family-name" required></div>
</div>
<div class="form__row">
  <div class="field"><label for="f-email">Work email <span class="req" aria-hidden="true">*</span></label><input id="f-email" name="email" type="email" autocomplete="email" required></div>
  <div class="field"><label for="f-phone">Phone <span class="opt">(optional)</span></label><input id="f-phone" name="phone" type="tel" autocomplete="tel"></div>
</div>
<div class="form__row">
  <div class="field"><label for="f-org">Institution or organization <span class="req" aria-hidden="true">*</span></label><input id="f-org" name="organization" type="text" autocomplete="organization" required></div>
  <div class="field"><label for="f-role">Role or title <span class="opt">(optional)</span></label><input id="f-role" name="role" type="text" autocomplete="organization-title"></div>
</div>
<fieldset class="field"><legend>What are you most interested in?</legend><div class="checks"><label class="check"><input type="checkbox" name="services" value="Assessment Readiness Diagnostic" data-key="diagnostic"><span>Assessment Readiness Diagnostic</span></label><label class="check"><input type="checkbox" name="services" value="Impact Analysis &amp; Data Story" data-key="impact"><span>Impact Analysis &amp; Data Story</span></label><label class="check"><input type="checkbox" name="services" value="Measurement Design" data-key="strategy"><span>Measurement Design</span></label><label class="check"><input type="checkbox" name="services" value="Impact Monitoring" data-key="monitoring"><span>Impact Monitoring</span></label><label class="check"><input type="checkbox" name="services" value="Signature Program Evaluation" data-key="flagship"><span>Signature Program Evaluation</span></label><label class="check"><input type="checkbox" name="services" value="Keynote, webinar, or workshop" data-key="session"><span>Keynote, webinar, or workshop</span></label><label class="check"><input type="checkbox" name="services" value="Custom package" data-key="custom"><span>Custom package</span></label></div></fieldset>
<div class="field">
  <label for="f-budget">Budget range <span class="opt">(optional)</span></label>
  <select id="f-budget" name="budget">
    <option value="">Select one</option><option>Under $1,000</option><option>$1,000 to $10,000</option><option>$10,000 to $20,000</option><option>Above $20,000</option><option>I don&rsquo;t have a set budget</option>
  </select>
</div>
<div class="field"><label for="f-msg">Tell us about your HIPs and goals <span class="req" aria-hidden="true">*</span></label><textarea id="f-msg" name="message" required></textarea></div>
<div><button class="btn" type="submit">Send Message</button></div>
<p class="form__status" role="status" aria-live="polite"></p>
<p class="form__fine">Fields marked * are required. We use your details only to respond to your inquiry.</p>
</form>
</div>`;
  document.body.appendChild(dialog);

  var form = dialog.querySelector("form");
  var status = form.querySelector(".form__status");
  var button = form.querySelector('button[type="submit"]');

  function setStatus(msg, ok) {
    status.textContent = msg;
    status.className = "form__status " + (ok ? "is-ok" : "is-err");
  }
  function openBox() {
    document.body.classList.remove("nav-open");
    if (toggle) { toggle.setAttribute("aria-expanded", "false"); }
    if (!button.disabled) { status.textContent = ""; }
    if (!dialog.open) { dialog.showModal(); }
    dialog.scrollTop = 0;
    dialog.querySelector("#contact-title").focus({ preventScroll: true });
    document.documentElement.classList.add("has-dialog");
  }
  Array.prototype.forEach.call(openers, function (a) {
    a.setAttribute("aria-haspopup", "dialog");
    a.addEventListener("click", function (e) { e.preventDefault(); openBox(); });
  });
  dialog.querySelector(".contact-box__close").addEventListener("click", function () { dialog.close(); });
  // A press on the dimmed page closes the box; answers stay filled in if it is reopened.
  dialog.addEventListener("mousedown", function (e) { if (e.target === dialog) { dialog.close(); } });
  dialog.addEventListener("close", function () {
    document.documentElement.classList.remove("has-dialog");
    if (window.location.hash === "#contact") { history.replaceState(null, "", window.location.pathname + window.location.search); }
  });
  function fromHash() { if (window.location.hash === "#contact") { openBox(); } }
  window.addEventListener("hashchange", fromHash);
  fromHash();

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    button.disabled = true;
    var original = button.textContent;
    button.textContent = "Sending\u2026";

    var data = new FormData(form);
    var picked = data.getAll("services");
    data.delete("services");
    data.append("services", picked.length ? picked.join("; ") : "(none selected)");

    // URL-encoded and with no custom headers, so the browser sends it straight to Apps Script.
    fetch(form.getAttribute("action"), { method: "POST", body: new URLSearchParams(data) })
      .then(function (res) { return res.json(); })
      .then(function (out) {
        if (out && out.ok) {
          form.reset();
          setStatus("Thank you. We received your note and will reply within 48 hours.", true);
        } else {
          setStatus("Something went wrong. Please email hello@rubrique.co.", false);
        }
      })
      .catch(function () {
        setStatus("We could not confirm your note was sent. Please email hello@rubrique.co.", false);
      })
      .then(function () {
        button.disabled = false;
        button.textContent = original;
      });
  });
})();

/* ---- Report download form (case studies) ----
   Download buttons reveal a short form. On submit, the answers go to the same Google Sheet
   as the contact form (marked "Report download"), then the PDF downloads. The download never
   waits on the sheet for more than a few seconds. */
(function () {
  var forms = document.querySelectorAll("form[data-report-form]");
  if (!forms.length) { return; }

  Array.prototype.forEach.call(forms, function (form) {
    var box = form.closest(".report-dl");
    var openers = document.querySelectorAll('[data-report-open][href="#' + box.id + '"]');
    var status = form.querySelector(".form__status");
    var button = form.querySelector('button[type="submit"]');
    var file = form.getAttribute("data-file");
    var report = form.getAttribute("data-report") || "Case study report";

    // Hidden until a download button is clicked (stays visible if JavaScript is off).
    box.hidden = true;
    Array.prototype.forEach.call(openers, function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        box.hidden = false;
        box.scrollIntoView({ behavior: "smooth", block: "start" });
        var first = form.querySelector('input[name="full_name"]');
        if (first) { setTimeout(function () { first.focus({ preventScroll: true }); }, 350); }
      });
    });

    function startDownload() {
      var a = document.createElement("a");
      a.href = file; a.setAttribute("download", ""); a.rel = "noopener";
      document.body.appendChild(a); a.click(); a.remove();
      status.className = "form__status is-ok";
      status.innerHTML = 'Thank you. Your download should start now. If it does not, <a href="' + file + '" download>download the report here</a>.';
      form.reset();
      button.disabled = false;
      button.textContent = "Submit";
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) { return; }
      var d = new FormData(form);
      if (d.get("website")) { return; } // honeypot

      var name = String(d.get("full_name") || "").trim().replace(/\s+/g, " ");
      var cut = name.lastIndexOf(" ");
      var data = new URLSearchParams();
      data.append("first_name", cut > 0 ? name.slice(0, cut) : name);
      data.append("last_name", cut > 0 ? name.slice(cut + 1) : "-");
      data.append("email", d.get("email"));
      data.append("organization", d.get("organization"));
      data.append("phone", "");
      data.append("role", "");
      data.append("services", "Report download");
      data.append("budget", "");
      data.append("message", "Report download: " + report);
      data.append("website", "");

      button.disabled = true;
      button.textContent = "Preparing…";
      if (window.gtag) { window.gtag("event", "report_download", { report_name: report }); }

      var done = false;
      function finish() { if (!done) { done = true; startDownload(); } }
      setTimeout(finish, 4000);
      var action = form.getAttribute("action") || "";
      if (window.fetch && action.indexOf("https://script.google.com/") === 0) {
        fetch(action, { method: "POST", body: data }).then(finish, finish);
      } else {
        finish();
      }
    });
  });
})();
