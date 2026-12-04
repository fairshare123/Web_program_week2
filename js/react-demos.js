// Shared helper for my weekly task pages.
// React and htm are loaded from a CDN with <script> tags, so React runs
// directly inside my personal page (no build step).
// htm lets me write JSX-like markup in normal JavaScript:  html`<p>Hi ${name}</p>`

var html = window.htm && window.React ? htm.bind(React.createElement) : null;

// Each page calls mountDemos({ name: { component, show: [functions to print] } }).
// For every <div data-demo="name"> it renders the component there, and it fills
// <code data-source="name"> with the real source code of that component.
function mountDemos(demos) {
  document.querySelectorAll("[data-demo]").forEach(function (box) {
    var demo = demos[box.dataset.demo];
    if (!demo) return;
    if (!html) {
      box.innerHTML = '<p class="demo-fallback">This live demo needs JavaScript and an internet connection to load React.</p>';
      return;
    }
    ReactDOM.createRoot(box).render(React.createElement(demo.component));
  });

  document.querySelectorAll("[data-source]").forEach(function (codeEl) {
    var demo = demos[codeEl.dataset.source];
    if (!demo) return;
    var functions = (demo.show || []).concat([demo.component]);
    codeEl.textContent = functions.map(function (fn) { return fn.toString(); }).join("\n\n");
  });
}

// Light / dark switch (remembers the same choice as my homepage)
document.addEventListener("DOMContentLoaded", function () {
  var button = document.querySelector(".theme-toggle");
  if (!button) return;
  function label() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    button.textContent = dark ? "☀ Light" : "☾ Dark";
    button.setAttribute("aria-pressed", String(dark));
  }
  label();
  button.addEventListener("click", function () {
    var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    label();
  });
});
