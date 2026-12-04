/* ==========================================================================
   carrusel.js — Galería del hero
   ========================================================================== */
(function () {
  'use strict';
  var C = window.CONFIG;
  if (!C || !C.galeria || !C.galeria.length) return;
  var I = C.institucion || {};

  var pista = document.getElementById('carrusel');
  var marco = pista ? pista.closest('.carrusel__marco') : null;
  var puntos = document.getElementById('carrusel-puntos');
  if (!pista || !marco) return;

  var reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DURACION = Math.max(2500, C.galeria_intervalo || 5500);

  C.galeria.forEach(function (s, i) {
    var esEnlace = !!s.enlace;
    var el = document.createElement(esEnlace ? 'a' : 'div');
    el.className = 'diapositiva' + (s.ajuste === 'contain' ? ' diapositiva--contener' : '');
    if (esEnlace) { el.href = s.enlace; }
    el.setAttribute('aria-hidden', 'true');
    el.setAttribute('aria-roledescription', 'diapositiva');
    el.setAttribute('aria-label', (i + 1) + ' de ' + C.galeria.length);

    var img = document.createElement('img');
    img.alt = s.titulo || s.etiqueta || 'Galería';
    img.decoding = 'async';
    img.loading = i === 0 ? 'eager' : 'lazy';
    el.appendChild(img);

    if (s.etiqueta || s.titulo) {
      var pie = document.createElement('div');
      pie.className = 'diapositiva__pie';
      if (s.etiqueta) {
        var tag = document.createElement('span');
        tag.className = 'diapositiva__etiqueta';
        tag.textContent = s.etiqueta;
        pie.appendChild(tag);
      }
      if (s.titulo) {
        var h = document.createElement('h3');
        h.textContent = s.titulo;
        pie.appendChild(h);
      }
      el.appendChild(pie);
    }

    var cola = [];
    if (s.archivo) cola.push({ src: s.archivo, logo: false });
    if (s.respaldo) cola.push({ src: s.respaldo, logo: false });
    if (I.logo) cola.push({ src: I.logo, logo: true });
    if (I.logoRespaldo) cola.push({ src: I.logoRespaldo, logo: true });

    var k = 0;
    function probar() {
      if (k >= cola.length) { img.onerror = null; return; }
      var item = cola[k++];
      if (item.logo) el.classList.add('diapositiva--logo');
      img.src = item.src;
    }
    img.onerror = probar;
    if (cola.length) probar();

    pista.appendChild(el);
  });

  var lista = Array.prototype.slice.call(pista.children);
  var total = lista.length;

  if (total < 2) {
    marco.querySelectorAll('.carrusel__flecha, .carrusel__puntos').forEach(function (n) {
      n.style.display = 'none';
    });
  }

  var botones = [];
  if (puntos && total > 1) {
    lista.forEach(function (_, i) {
      var b = document.createElement('button');
      b.className = 'carrusel__punto';
      b.type = 'button';
      b.setAttribute('aria-label', 'Ir a la diapositiva ' + (i + 1));
      b.addEventListener('click', function () { ir(i, true); });
      puntos.appendChild(b);
      botones.push(b);
    });
  }

  var actual = 0;
  function ir(n, manual) {
    actual = ((n % total) + total) % total;
    lista.forEach(function (d, i) {
      d.classList.toggle('es-activa', i === actual);
      d.setAttribute('aria-hidden', String(i !== actual));
    });
    botones.forEach(function (b, i) { b.classList.toggle('es-activo', i === actual); });
    if (manual) reiniciar();
  }

  var flechaIzq = marco.querySelector('.carrusel__flecha--izq');
  var flechaDer = marco.querySelector('.carrusel__flecha--der');
  if (flechaIzq) flechaIzq.addEventListener('click', function () { ir(actual - 1, true); });
  if (flechaDer) flechaDer.addEventListener('click', function () { ir(actual + 1, true); });

  var timer = null;
  function arrancar() {
    if (reducido || total < 2) return;
    parar();
    timer = setInterval(function () { ir(actual + 1); }, DURACION);
  }
  function parar() { if (timer) { clearInterval(timer); timer = null; } }
  function reiniciar() { parar(); arrancar(); }

  marco.addEventListener('mouseenter', parar);
  marco.addEventListener('mouseleave', arrancar);
  document.addEventListener('visibilitychange', function () {
    document.hidden ? parar() : arrancar();
  });

  ir(0);
  arrancar();
})();