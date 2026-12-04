/* ==========================================================================
   home.js — Bloques dinámicos de la página de inicio
   ========================================================================== */
(function () {
  'use strict';
  var C = window.CONFIG;
  if (!C) return;

  function esc(t) {
    return String(t == null ? '' : t)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fecha(v) {
    if (!v) return '';
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));
    var d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(v);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' });
  }

  var wa = 'https://wa.me/' + C.institucion.whatsapp + '?text=' + encodeURIComponent('Hola, deseo información sobre las carreras y cursos de Amauta Divino Maestro');

  /* CARRERAS ---------------------------------------------------------- */
  var contProg = document.getElementById('rejilla-programas');
  if (contProg && C.programas) {
    contProg.innerHTML = C.programas.map(function (p) {
      return '<article class="programa">' +
        '<div class="programa__top"><span class="programa__tag">' + esc(p.modalidad) + '</span><span class="programa__icono" aria-hidden="true">' + esc(p.icono) + '</span></div>' +
        '<div class="programa__cuerpo">' +
          '<h3>' + esc(p.nombre) + '</h3>' +
          '<p>' + esc(p.desc) + '</p>' +
          '<ul class="programa__lista">' +
            '<li><strong>Duración</strong><span>3 años (6 semestres)</span></li>' +
            '<li><strong>Título</strong><span>' + esc(p.titulo) + '</span></li>' +
            '<li><strong>Grado</strong><span>' + esc(p.grado) + '</span></li>' +
          '</ul>' +
          '<div class="programa__acc" style="display:flex;gap:.6rem;flex-wrap:wrap">' +
            '<a class="btn btn--marca btn--sm" href="programas.html#' + esc(p.id) + '">Conocer la carrera</a>' +
            '<a class="btn btn--linea btn--sm" href="' + wa + '" target="_blank" rel="noopener">Consultar</a>' +
          '</div>' +
        '</div></article>';
    }).join('');
  }

  /* CURSOS ------------------------------------------------------------ */
  var contCursos = document.getElementById('rejilla-cursos-home');
  if (contCursos && C.cursos) {
    contCursos.innerHTML = C.cursos.map(function (c) {
      return '<article class="programa" id="home-' + esc(c.id) + '">' +
        '<div class="programa__top"><span class="programa__tag">' + esc(c.duracion || C.educacionContinua.duracion) + '</span><span class="programa__icono" aria-hidden="true">' + esc(c.icono) + '</span></div>' +
        '<div class="programa__cuerpo">' +
          '<h3>' + esc(c.nombre) + '</h3>' +
          '<p>' + esc(c.desc) + '</p>' +
          '<ul class="programa__lista">' +
            '<li><strong>Modalidad</strong><span>' + esc(c.modalidad || C.educacionContinua.modalidad) + '</span></li>' +
            '<li><strong>Horarios</strong><span>' + esc(c.horarios || 'Consultar') + '</span></li>' +
            '<li><strong>Costo</strong><span>' + esc(c.costo || 'Consultar') + '</span></li>' +
          '</ul>' +
          '<div class="programa__acc"><a class="btn btn--acento btn--sm" href="cursos.html#' + esc(c.id) + '">Inscribirme</a></div>' +
        '</div></article>';
    }).join('');
  }

  /* GALERÍA ----------------------------------------------------------- */
  var contGal = document.getElementById('galeria-home');
  if (contGal && C.galeria) {
    contGal.innerHTML = C.galeria.map(function (g, i) {
      return '<figure class="galeria__item' + (i === 0 ? ' galeria__item--grande' : '') + '">' +
        '<img src="' + esc(g.archivo) + '" alt="' + esc(g.titulo || g.etiqueta || 'Galería institucional') + '" loading="' + (i === 0 ? 'eager' : 'lazy') + '" decoding="async" width="1200" height="800">' +
        '<figcaption class="galeria__pie">' +
          (g.etiqueta ? '<span>' + esc(g.etiqueta) + '</span>' : '') +
          (g.titulo ? '<h4>' + esc(g.titulo) + '</h4>' : '') +
        '</figcaption>' +
      '</figure>';
    }).join('');
  }

  /* NOTICIAS ---------------------------------------------------------- */
  var contNot = document.getElementById('noticias-home');
  if (contNot && C.noticias) {
    contNot.innerHTML = C.noticias.map(function (n) {
      return '<article class="noticia">' +
        '<div class="noticia__cab"><span>' + esc(n.etiqueta) + '</span><time datetime="' + esc(n.fecha) + '">' + esc(fecha(n.fecha)) + '</time></div>' +
        '<div class="noticia__cuerpo"><h3>' + esc(n.titulo) + '</h3><p>' + esc(n.desc) + '</p>' +
        '<a class="btn btn--linea btn--sm" href="' + esc(n.url) + '">Leer más</a></div></article>';
    }).join('');
  }

  /* ACCESOS RÁPIDOS --------------------------------------------------- */
  var contAcc = document.getElementById('accesos-home');
  if (contAcc && C.accesosRapidos) {
    contAcc.innerHTML = C.accesosRapidos.map(function (a) {
      return '<a class="acceso" href="' + esc(a.url) + '">' +
        '<span class="acceso__i" aria-hidden="true">' + esc(a.icono) + '</span>' +
        '<span><h4>' + esc(a.titulo) + '</h4><p>' + esc(a.desc) + '</p></span></a>';
    }).join('');
  }
})();
