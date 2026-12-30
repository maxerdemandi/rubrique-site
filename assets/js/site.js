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

  /* ---- Footer year ---- */
  var year = document.querySelector("[data-year]");
  if (year) { year.textContent = new Date().getFullYear(); }

  /* ---- Back to top: shown once the visitor has scrolled ---- */
  var top = document.querySelector(".to-top");
  if (top) {
    var showTop = function () { top.classList.toggle("is-hidden", window.scrollY < 200); };
    window.addEventListener("scroll", showTop, { passive: true });
    showTop();
    top.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo(0, 0);
      var brand = document.querySelector(".brand");
      if (brand) { brand.focus({ preventScroll: true }); }
    });
  }

  /* ---- Links into an expandable phase or question open it ---- */
  function openFromHash() {
    var id = window.location.hash.slice(1);
    if (id === "contact") { window.location.replace("/contact/"); return; } // old pop-up address
    var el = id && document.getElementById(id);
    var d = el && (el.matches("details") ? el : el.querySelector("details"));
    if (d) { d.open = true; el.scrollIntoView(); }
  }
  window.addEventListener("hashchange", openFromHash);
  openFromHash();

  /* ---- Contact form (contact/index.html): answers go to the Google Sheet ---- */
  var form = document.querySelector("form[data-contact-form]");
  if (!form || !window.fetch) { return; }
  var status = form.querySelector(".form__status");
  var button = form.querySelector('button[type="submit"]');
  function setStatus(msg, ok) {
    status.textContent = msg;
    status.className = "form__status " + (ok ? "is-ok" : "is-err");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    button.disabled = true;
    var original = button.textContent;
    button.textContent = "Sending\u2026";

    var data = new FormData(form);
    // The Sheet has separate first- and last-name columns, so split the full name.
    var name = String(data.get("full_name") || "").trim().replace(/\s+/g, " ");
    var cut = name.lastIndexOf(" ");
    data.delete("full_name");
    data.append("first_name", cut > 0 ? name.slice(0, cut) : name);
    data.append("last_name", cut > 0 ? name.slice(cut + 1) : "-");
    data.append("services", "Contact form");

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
   Download buttons scroll to a short form. On submit, the answers go to the same Google Sheet
   as the contact form (marked "Report download"), then the PDF downloads. The download never
   waits on the sheet for more than a few seconds. */
(function () {
  var forms = document.querySelectorAll("form[data-report-form]");
  if (!forms.length) { return; }

  Array.prototype.forEach.call(forms, function (form) {
    var box = form.closest(".report-dl");
    var openers = document.querySelectorAll('a[href="#' + box.id + '"]');
    var status = form.querySelector(".form__status");
    var button = form.querySelector('button[type="submit"]');
    var file = form.getAttribute("data-file");
    var report = form.getAttribute("data-report") || "Case study report";

    Array.prototype.forEach.call(openers, function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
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
      button.textContent = "Get the report";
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
