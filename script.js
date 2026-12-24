/* Pierre Moreau — site CV : surligne dans la barre du haut la section en cours de lecture.
   Le contenu est généré par build.js ; la page fonctionne sans JavaScript. */
(function () {
  "use strict";
  if (!("IntersectionObserver" in window)) return;
  var links = document.querySelectorAll("[data-nav]");
  if (!links.length) return;
  var byId = {};
  Array.prototype.forEach.call(links, function (a) { byId[a.getAttribute("data-nav")] = a; });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting || !byId[e.target.id]) return;
      Array.prototype.forEach.call(links, function (a) { a.classList.remove("is-active"); });
      byId[e.target.id].classList.add("is-active");
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  Object.keys(byId).forEach(function (id) {
    var el = document.getElementById(id);
    if (el) io.observe(el);
  });
})();
