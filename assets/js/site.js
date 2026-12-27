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

  /* ---- Contact form ---- */
  var form = document.querySelector("form[data-contact-form]");
  if (!form) { return; }

  // Pre-select a service when the page is opened as /contact/?interest=diagnostic etc.
  var params = new URLSearchParams(window.location.search);
  var interest = params.get("interest");
  if (interest) {
    var box = form.querySelector('input[name="services"][data-key="' + interest + '"]');
    if (box) { box.checked = true; }
  }

  var status = form.querySelector(".form__status");
  var button = form.querySelector('button[type="submit"]');

  function setStatus(msg, ok) {
    status.textContent = msg;
    status.className = "form__status " + (ok ? "is-ok" : "is-err");
  }

  form.addEventListener("submit", function (e) {
    var action = form.getAttribute("action") || "";
    // Until the Google Apps Script address is added in contact/index.html, open the
    // visitor's email app with their answers filled in, so no inquiry is lost.
    if (action.indexOf("https://script.google.com/") !== 0) {
      e.preventDefault();
      var d = new FormData(form);
      var lines = [
        "Name: " + d.get("first_name") + " " + d.get("last_name"),
        "Email: " + d.get("email"),
        "Phone: " + (d.get("phone") || "-"),
        "Organization: " + d.get("organization"),
        "Role: " + (d.get("role") || "-"),
        "Interested in: " + (d.getAll("services").join("; ") || "-"),
        "Budget: " + (d.get("budget") || "-"),
        "", d.get("message")
      ];
      window.location.href = "mailto:hello@rubrique.co?subject=" + encodeURIComponent("New inquiry from rubrique.co") +
        "&body=" + encodeURIComponent(lines.join("\r\n"));
      setStatus("Your email app should open with your answers filled in. If it does not, please write to hello@rubrique.co.", true);
      return;
    }
    if (!window.fetch || !window.FormData) { return; } // fall back to a normal POST

    e.preventDefault();
    button.disabled = true;
    var original = button.textContent;
    button.textContent = "Sending…";

    var data = new FormData(form);
    var picked = data.getAll("services");
    data.delete("services");
    data.append("services", picked.length ? picked.join("; ") : "(none selected)");

    // URL-encoded and with no custom headers, so the browser sends it straight to Apps Script.
    fetch(action, { method: "POST", body: new URLSearchParams(data) })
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
      button.textContent = "Download report";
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
