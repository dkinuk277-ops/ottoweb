/* Ottoweb — shared behaviour for every page.
   Kept in one file so the nav cannot work on one page and not another. */
(function () {
  'use strict';

  /* ---------- nav dropdowns ---------- */
  function navDropdowns() {
    var dds = Array.prototype.slice.call(document.querySelectorAll('[data-dd]'));
    if (!dds.length) return;
    function closeAll(except) {
      dds.forEach(function (d) {
        if (d === except) return;
        d.classList.remove('open');
        var b = d.querySelector('button');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
    }
    var hoverable = !!(window.matchMedia && matchMedia('(hover:hover)').matches);
    dds.forEach(function (d) {
      var btn = d.querySelector('button');
      if (!btn) return;
      var all = d.querySelector('.dd a.all');
      var dest = all && all.getAttribute('href');
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        // With a mouse the panel is already open from hover, so a click that
        // toggled it would just shut it again and read as a dead tab.
        // Send the visitor to the module page instead - what they expect.
        if (hoverable && dest) { window.location.href = dest; return; }
        var open = d.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(open));
        closeAll(d);
      });
      if (hoverable) {
        d.addEventListener('mouseenter', function () {
          closeAll(d); d.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
        });
        d.addEventListener('mouseleave', function () {
          d.classList.remove('open'); btn.setAttribute('aria-expanded', 'false');
        });
      }
      Array.prototype.forEach.call(d.querySelectorAll('.dd a'), function (a) {
        a.addEventListener('click', function () { closeAll(null); });
      });
    });
    document.addEventListener('click', function () { closeAll(null); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(null); });
  }

  /* ---------- scroll reveals ---------- */
  function reveals() {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) return;   // content stays visible
    document.documentElement.classList.add('rv-on');
    var els = document.querySelectorAll('[data-rv]');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        var d = parseInt(el.getAttribute('data-rv-d') || '0', 10);
        setTimeout(function () { el.classList.add('rv-in'); }, d);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(els, function (el) { io.observe(el); });
    setTimeout(function () {
      Array.prototype.forEach.call(els, function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.92) el.classList.add('rv-in');
      });
    }, 60);
  }


  /* ---------- keep the floating bar off the field being typed in ---------- */
  function railOutOfTheWay() {
    if (!document.querySelector('.rail')) return;
    var on = function () { document.body.classList.add('typing'); };
    var off = function () { document.body.classList.remove('typing'); };
    document.addEventListener('focusin', function (e) {
      if (e.target.matches('input, textarea, select')) on();
    });
    document.addEventListener('focusout', function (e) {
      if (e.target.matches('input, textarea, select')) setTimeout(function () {
        if (!document.activeElement || !document.activeElement.matches('input, textarea, select')) off();
      }, 80);
    });
  }

  function init() { navDropdowns(); reveals(); railOutOfTheWay(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
