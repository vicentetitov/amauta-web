/* ==========================================================================
   layout.js — Cabecera, menú móvil, pie y flotantes
   v2.1:
   - Navegación padre como enlace.
   - Identificación precisa de enlaces activos, incluyendo anclas.
   - Mejoras de accesibilidad y control del foco del menú móvil.
   - Sin modo oscuro. Siempre claro.
   ========================================================================== */
(function () {
  'use strict';

  // Forzar siempre modo claro.
  document.documentElement.dataset.tema = 'claro';
  document.documentElement.style.colorScheme = 'light';

  var C = window.CONFIG;
  if (!C || !C.institucion) {
    console.error('[layout.js] CONFIG no cargado');
    return;
  }

  var I = C.institucion;

  var rutaActual = location.pathname.split('/').pop() || 'index.html';
  var pagina = rutaActual.toLowerCase();
  var hashActual = location.hash || '';

  /* ============ UTILIDADES ============ */

  function activo(url) {
    var partes = String(url || '').split('#');
    var ruta = (partes[0] || 'index.html').toLowerCase();
    var ancla = partes.length > 1 ? '#' + partes.slice(1).join('#') : '';

    if (ruta !== pagina) return false;

    // Si el enlace tiene ancla, debe coincidir exactamente.
    if (ancla) return hashActual === ancla;

    return true;
  }

  function esc(t) {
    return String(t == null ? '' : t)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function enlaceActivo(url) {
    return activo(url) ? ' es-activo' : '';
  }

  var SVG_CHEV =
    '<svg class="chev" width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true">' +
      '<path d="M1 1L5 5L9 1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  var SVG_FLE =
    '<svg class="cajon__flecha" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' +
      '<polyline points="6 9 12 15 18 9"/>' +
    '</svg>';

  var SVG_WA =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
      '<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>' +
    '</svg>';

  var SVG_SHIELD =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>' +
      '<path d="m9 12 2 2 4-4"/>' +
    '</svg>';

  /* ============ CABECERA ============ */

  var navHTML = (C.nav || []).map(function (it) {
    if (!it.hijos || !it.hijos.length) {
      return '<li class="nav__item">' +
        '<a class="nav__link' + enlaceActivo(it.url) + '"' +
        (activo(it.url) ? ' aria-current="page"' : '') +
        ' href="' + esc(it.url) + '">' +
        esc(it.texto) + '</a></li>';
    }

    var sub = it.hijos.map(function (h) {
      var esActivo = activo(h.url);

      return '<li><a class="nav__sublink' + enlaceActivo(h.url) + '"' +
        (esActivo ? ' aria-current="page"' : '') +
        ' href="' + esc(h.url) + '">' +
        esc(h.texto) + '</a></li>';
    }).join('');

    return '<li class="nav__item nav__item--sub">' +
      '<a class="nav__link' + enlaceActivo(it.url) + '"' +
      (activo(it.url) ? ' aria-current="page"' : '') +
      ' href="' + esc(it.url) + '">' +
      esc(it.texto) + SVG_CHEV +
      '</a>' +
      '<ul class="nav__sub">' + sub + '</ul>' +
      '</li>';
  }).join('');

  var cabecera = document.createElement('header');
  cabecera.className = 'cabecera';
  cabecera.id = 'cabecera';

  cabecera.innerHTML =
    '<div class="cabecera__in">' +
      '<a class="marca" href="index.html" aria-label="' + esc(I.nombre) + ' — inicio">' +
        '<img class="marca__logo" alt="Escudo ' + esc(I.nombre) + '" width="54" height="54">' +
        '<span class="marca__txt">' +
          '<strong>' + esc(I.nombre) + '</strong>' +
          '<small>' + esc(I.subtitulo) + '</small>' +
        '</span>' +
      '</a>' +

      '<nav class="nav" aria-label="Navegación principal">' +
        '<ul class="nav__lista">' + navHTML + '</ul>' +
      '</nav>' +

      '<div class="cabecera__acc">' +
        '<a class="btn btn--linea btn--sm cabecera__verificar' +
          (pagina === 'verificar.html' ? ' es-activo' : '') +
          '" href="verificar.html" title="Verificar certificado">' +
          SVG_SHIELD + '<span>Verificar</span>' +
        '</a>' +

        '<a class="btn btn--acento btn--sm" href="admision.html">Inscríbete</a>' +

        '<button class="hamburguesa" id="btn-menu" type="button"' +
          ' aria-label="Abrir menú" aria-expanded="false" aria-controls="cajon">' +
          '<span></span><span></span><span></span>' +
        '</button>' +
      '</div>' +
    '</div>' +
    '<div class="barra-progreso" aria-hidden="true">' +
      '<span id="progreso"></span>' +
    '</div>';

  var enlaceSalto = document.querySelector('.saltar');

  if (enlaceSalto && enlaceSalto.parentNode === document.body) {
    enlaceSalto.insertAdjacentElement('afterend', cabecera);
  } else {
    document.body.insertBefore(cabecera, document.body.firstChild);
  }

  var logo = cabecera.querySelector('.marca__logo');
  logo.src = I.logo;

  logo.onerror = function () {
    logo.onerror = null;
    logo.src = I.logoRespaldo;
  };

  /* ============ MENÚ MÓVIL ============ */

  var cajonNav = (C.nav || []).map(function (it) {
    if (!it.hijos || !it.hijos.length) {
      return '<li class="cajon__item">' +
        '<a class="cajon__link' + enlaceActivo(it.url) + '"' +
        (activo(it.url) ? ' aria-current="page"' : '') +
        ' href="' + esc(it.url) + '">' +
        esc(it.texto) +
        '</a></li>';
    }

    var sub = it.hijos.map(function (h) {
      var esActivo = activo(h.url);

      return '<li><a class="cajon__sublink' + enlaceActivo(h.url) + '"' +
        (esActivo ? ' aria-current="page"' : '') +
        ' href="' + esc(h.url) + '">' +
        esc(h.texto) +
        '</a></li>';
    }).join('');

    var tieneActivo = it.hijos.some(function (h) {
      return activo(h.url);
    });

    return '<li class="cajon__item">' +
      '<div class="cajon__fila">' +
        '<a class="cajon__link' + enlaceActivo(it.url) + '"' +
          (activo(it.url) ? ' aria-current="page"' : '') +
          ' href="' + esc(it.url) + '">' +
          esc(it.texto) +
        '</a>' +

        '<button class="cajon__toggle" type="button"' +
          ' aria-expanded="' + (tieneActivo ? 'true' : 'false') + '"' +
          ' aria-label="' + (tieneActivo ? 'Contraer ' : 'Expandir ') + esc(it.texto) + '">' +
          SVG_FLE +
        '</button>' +
      '</div>' +

      '<ul class="cajon__sub' + (tieneActivo ? ' es-abierto' : '') + '">' +
        sub +
      '</ul>' +
    '</li>';
  }).join('');

  var velo = document.createElement('div');
  velo.className = 'velo';
  velo.id = 'velo';
  velo.setAttribute('aria-hidden', 'true');

  var cajon = document.createElement('aside');
  cajon.className = 'cajon';
  cajon.id = 'cajon';
  cajon.setAttribute('role', 'dialog');
  cajon.setAttribute('aria-modal', 'true');
  cajon.setAttribute('aria-label', 'Menú de navegación');
  cajon.setAttribute('aria-hidden', 'true');
  cajon.setAttribute('inert', '');

  cajon.innerHTML =
    '<div class="cajon__cab">' +
      '<a class="marca" href="index.html">' +
        '<img class="marca__logo" id="logo-cajon" alt="" width="42" height="42" style="width:42px;height:42px">' +
        '<span class="marca__txt">' +
          '<strong>' + esc(I.nombre) + '</strong>' +
          '<small>' + esc(I.siglas) + '</small>' +
        '</span>' +
      '</a>' +

      '<button class="btn-icono" id="btn-cerrar" type="button" aria-label="Cerrar menú">✕</button>' +
    '</div>' +

    '<nav class="cajon__cuerpo" aria-label="Navegación móvil">' +
      '<ul>' + cajonNav + '</ul>' +
    '</nav>' +

    '<div class="cajon__pie">' +
      '<a class="btn btn--marca btn--bloque btn--sm" href="admision.html">Proceso de admisión</a>' +
      '<a class="btn btn--linea btn--bloque btn--sm" href="verificar.html">Verificar certificado</a>' +
      '<a class="btn btn--acento btn--bloque btn--sm" href="https://wa.me/' +
        esc(I.whatsapp) + '?text=' + encodeURIComponent(C.whatsappMensaje) +
        '" target="_blank" rel="noopener noreferrer">WhatsApp</a>' +
      '<p style="font-size:var(--t-xs);color:var(--ink-4);text-align:center">📞 ' +
        esc(I.telefono) +
      '</p>' +
    '</div>';

  document.body.appendChild(velo);
  document.body.appendChild(cajon);

  var logoCajon = cajon.querySelector('#logo-cajon');
  logoCajon.src = I.logo;

  logoCajon.onerror = function () {
    logoCajon.onerror = null;
    logoCajon.src = I.logoRespaldo;
  };

  var btnMenu = cabecera.querySelector('#btn-menu');
  var btnCerrar = cajon.querySelector('#btn-cerrar');
  var ultimoFoco = null;

  function elementosEnfocables() {
    return Array.prototype.slice.call(
      cajon.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter(function (el) {
      return el.getClientRects().length > 0 &&
        !el.hasAttribute('disabled');
    });
  }

  function abrirMenu() {
    if (cajon.classList.contains('es-abierto')) return;

    ultimoFoco = document.activeElement;

    cajon.removeAttribute('inert');
    cajon.setAttribute('aria-hidden', 'false');
    velo.setAttribute('aria-hidden', 'false');

    cajon.classList.add('es-abierto');
    velo.classList.add('es-visible');
    btnMenu.classList.add('es-activo');

    btnMenu.setAttribute('aria-expanded', 'true');
    btnMenu.setAttribute('aria-label', 'Cerrar menú');

    document.body.style.overflow = 'hidden';

    btnCerrar.focus();
  }

  function cerrarMenu() {
    if (!cajon.classList.contains('es-abierto')) return;

    cajon.classList.remove('es-abierto');
    velo.classList.remove('es-visible');
    btnMenu.classList.remove('es-activo');

    btnMenu.setAttribute('aria-expanded', 'false');
    btnMenu.setAttribute('aria-label', 'Abrir menú');

    cajon.setAttribute('aria-hidden', 'true');
    velo.setAttribute('aria-hidden', 'true');
    cajon.setAttribute('inert', '');

    document.body.style.overflow = '';

    if (ultimoFoco && typeof ultimoFoco.focus === 'function') {
      ultimoFoco.focus();
    }

    ultimoFoco = null;
  }

  btnMenu.addEventListener('click', function () {
    if (cajon.classList.contains('es-abierto')) {
      cerrarMenu();
    } else {
      abrirMenu();
    }
  });

  velo.addEventListener('click', cerrarMenu);
  btnCerrar.addEventListener('click', cerrarMenu);

  // Control de teclado y permanencia del foco dentro del menú.
  document.addEventListener('keydown', function (e) {
    if (!cajon.classList.contains('es-abierto')) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      cerrarMenu();
      return;
    }

    if (e.key !== 'Tab') return;

    var elementos = elementosEnfocables();

    if (!elementos.length) {
      e.preventDefault();
      btnCerrar.focus();
      return;
    }

    var primero = elementos[0];
    var ultimo = elementos[elementos.length - 1];

    if (e.shiftKey && document.activeElement === primero) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primero.focus();
    }
  });

  // Toggle de submenús móviles.
  cajon.querySelectorAll('.cajon__toggle').forEach(function (b) {
    b.addEventListener('click', function () {
      var esAbierto = b.getAttribute('aria-expanded') === 'true';

      cajon.querySelectorAll('.cajon__toggle').forEach(function (o) {
        o.setAttribute('aria-expanded', 'false');

        var sub = o.closest('.cajon__item').querySelector('.cajon__sub');

        if (sub) sub.classList.remove('es-abierto');

        var texto = o.getAttribute('aria-label') || '';
        o.setAttribute('aria-label', texto.replace('Contraer ', 'Expandir '));
      });

      if (!esAbierto) {
        b.setAttribute('aria-expanded', 'true');

        var subAbierto = b.closest('.cajon__item').querySelector('.cajon__sub');

        if (subAbierto) subAbierto.classList.add('es-abierto');

        var etiqueta = b.getAttribute('aria-label') || '';
        b.setAttribute('aria-label', etiqueta.replace('Expandir ', 'Contraer '));
      }
    });
  });

  // Cerrar menú al seleccionar cualquier enlace.
  cajon.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', cerrarMenu);
  });

  /* ============ PIE ============ */

  var carreras = (C.programas || []).map(function (p) {
    return '<li><a href="programas.html#' + esc(p.id) + '">' +
      esc(p.nombre) + '</a></li>';
  }).join('');

  var cursos = (C.cursos || []).map(function (c) {
    return '<li><a href="cursos.html#' + esc(c.id) + '">' +
      esc(c.nombre) + '</a></li>';
  }).join('');

  var redes =
    '<a href="https://wa.me/' + esc(I.whatsapp) +
    '?text=' + encodeURIComponent(C.whatsappMensaje) +
    '" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">' +
    SVG_WA + '</a>';

  if (I.facebook) {
    redes += '<a href="' + esc(I.facebook) +
      '" target="_blank" rel="noopener noreferrer" aria-label="Facebook">f</a>';
  }

  if (I.instagram) {
    redes += '<a href="' + esc(I.instagram) +
      '" target="_blank" rel="noopener noreferrer" aria-label="Instagram">IG</a>';
  }

  if (I.tiktok) {
    redes += '<a href="' + esc(I.tiktok) +
      '" target="_blank" rel="noopener noreferrer" aria-label="TikTok">TikTok</a>';
  }

  if (I.youtube) {
    redes += '<a href="' + esc(I.youtube) +
      '" target="_blank" rel="noopener noreferrer" aria-label="YouTube">YouTube</a>';
  }

  var pie = document.createElement('footer');
  pie.className = 'pie';

  pie.innerHTML =
    '<div class="contenedor">' +
      '<div class="pie__grid">' +

        '<div>' +
          '<a class="marca" href="index.html" style="margin-bottom:1rem">' +
            '<img class="marca__logo" id="logo-pie" alt="" width="70" height="70" style="width:70px;height:70px">' +
            '<span class="marca__txt">' +
              '<strong style="color:#fff">' + esc(I.nombre) + '</strong>' +
              '<small style="color:rgba(255,255,255,.55)">' + esc(I.siglas) + '</small>' +
            '</span>' +
          '</a>' +

          '<p style="font-size:var(--t-sm)">' + esc(I.descripcion) + '</p>' +
          '<div class="pie__social">' + redes + '</div>' +
        '</div>' +

        '<div><h3>Carreras</h3><ul>' + carreras + '</ul></div>' +

        '<div><h3>Educación Continua</h3><ul>' + cursos + '</ul></div>' +

        '<div><h3>Enlaces</h3><ul>' +
          '<li><a href="admision.html">Admisión ' + esc(C.admision.periodo) + '</a></li>' +
          '<li><a href="admision.html#matriculas">Matrículas</a></li>' +
          '<li><a href="admision.html#becas">Becas y Créditos</a></li>' +
          '<li><a href="transparencia.html#licenciamiento">Licenciamiento</a></li>' +
          '<li><a href="servicios.html#tasas">Tasas Educativas</a></li>' +
          '<li><a href="verificar.html">Verificar certificado</a></li>' +
          '<li><a href="contacto.html">Contacto</a></li>' +
          '<li><a href="admin/login.html">Portal administrativo</a></li>' +
        '</ul></div>' +

        '<div><h3>Contacto</h3><ul>' +
          '<li>📍 ' + esc(I.direccion) + '</li>' +
          '<li>' + esc(I.distrito) + ' — ' + esc(I.region) + ' — ' + esc(I.pais) + '</li>' +
          '<li>📞 <a href="tel:+' + esc(I.whatsapp) + '">' + esc(I.telefono) + '</a></li>' +
          '<li>🕐 ' + esc(I.dias) + '</li>' +
        '</ul></div>' +

      '</div>' +
    '</div>' +

    '<div class="pie__bottom">' +
      '<div class="contenedor">' +
        '<p>© <span id="anio-pie"></span> ' + esc(I.nombreLargo) +
        '. Todos los derechos reservados.</p>' +
      '</div>' +
    '</div>';

  document.body.appendChild(pie);

  pie.querySelector('#anio-pie').textContent = new Date().getFullYear();

  var logoPie = pie.querySelector('#logo-pie');
  logoPie.src = I.logo;

  logoPie.onerror = function () {
    logoPie.onerror = null;
    logoPie.src = I.logoRespaldo;
  };

  /* ============ FLOTANTES ============ */

  var flot = document.createElement('div');
  flot.className = 'flotantes';

  if (C.mostrarWhatsappFlotante !== false) {
    flot.insertAdjacentHTML(
      'beforeend',
      '<a class="flotante flotante--wa" target="_blank" rel="noopener noreferrer" ' +
      'aria-label="WhatsApp" href="https://wa.me/' + esc(I.whatsapp) +
      '?text=' + encodeURIComponent(C.whatsappMensaje) + '">' +
      SVG_WA + '</a>'
    );
  }

  if (C.mostrarBotonArriba !== false) {
    flot.insertAdjacentHTML(
      'beforeend',
      '<button class="flotante flotante--arriba" id="btn-arriba" ' +
      'type="button" aria-label="Volver arriba">↑</button>'
    );
  }

  document.body.appendChild(flot);

  /* ============ SCROLL Y PROGRESO ============ */

  var progBar = document.getElementById('progreso');
  var btnArriba = document.getElementById('btn-arriba');
  var ticking = false;

  function alScroll() {
    var y = window.scrollY;

    cabecera.classList.toggle('es-fija', y > 12);

    if (btnArriba) {
      btnArriba.classList.toggle('es-visible', y > 500);
    }

    if (progBar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progBar.style.width =
        (h > 0 ? Math.min(y / h, 1) * 100 : 0) + '%';
    }

    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(alScroll);
    }
  }, { passive: true });

  alScroll();

  if (btnArriba) {
    btnArriba.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  /* ============ ANCLAS SUAVES ============ */

  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    var id = a.getAttribute('href');

    if (!id || id === '#' || a.dataset.elegir) return;

    a.addEventListener('click', function (e) {
      var destino;

      try {
        destino = document.querySelector(id);
      } catch (error) {
        return;
      }

      if (!destino) return;

      e.preventDefault();

      var alto = cabecera.offsetHeight;
      var y = destino.getBoundingClientRect().top +
        window.scrollY - alto - 16;

      window.scrollTo({
        top: y,
        behavior: 'smooth'
      });
    });
  });

  /* ============ ENLACES EXTERNOS ============ */

  document.querySelectorAll('a[href^="http"]').forEach(function (a) {
    if (a.host !== location.host) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
  });

})();