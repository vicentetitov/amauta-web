/* ==========================================================================
   admin.js — Shell, sesión y utilidades del panel administrativo
   Requiere: config.js, data.js (y qrcode.min.js solo en la vista de detalle)
   ========================================================================== */
(function () {
  'use strict';

  var C = window.CONFIG;
  var A = window.AMD;
  var Admin = window.Admin = {};

  if (!C || !A) {
    document.body.innerHTML = '<div style="padding:2rem;font-family:system-ui"><h1>Error de configuración</h1><p>No se pudieron cargar los módulos del panel.</p></div>';
    return;
  }

  Admin.demo = !!A.demo;
  Admin.sesion = null;
  Admin.esc = A.esc;
  Admin.fecha = A.fecha;
  Admin.fechaCorta = A.fechaCorta;
  Admin.fechaHora = A.fechaHora;
  Admin.hoyISO = A.hoyISO;
  Admin.mensajeError = A.mensajeError;
  Admin.rolTexto = A.rolTexto;
  Admin.urlVerificacion = A.urlVerificacion;

  /* ------------------------------------------------------------------ */
  /* Toast                                                               */
  /* ------------------------------------------------------------------ */
  var cajaToast = null;
  Admin.toast = function (msg, tipo) {
    if (!cajaToast) {
      cajaToast = document.createElement('div');
      cajaToast.className = 'toast';
      cajaToast.setAttribute('role', 'status');
      cajaToast.setAttribute('aria-live', 'polite');
      document.body.appendChild(cajaToast);
    }
    cajaToast.textContent = msg;
    cajaToast.classList.toggle('toast--error', tipo === 'error');
    cajaToast.classList.add('es-visible');
    clearTimeout(cajaToast._t);
    cajaToast._t = setTimeout(function () {
      cajaToast.classList.remove('es-visible');
    }, 4600);
  };
  window.toast = Admin.toast;

  Admin.error = function (err) {
    Admin.toast(A.mensajeError(err), 'error');
  };

  /* ------------------------------------------------------------------ */
  /* Utilidades                                                          */
  /* ------------------------------------------------------------------ */
  Admin.iniciales = function (nombres) {
    var partes = String(nombres || '').trim().split(/\s+/).filter(Boolean);
    if (!partes.length) return 'AD';
    return (partes[0].charAt(0) + (partes[1] ? partes[1].charAt(0) : '')).toUpperCase();
  };

  Admin.persona = function (c) {
    var ap = String((c && c.apellidos) || '').trim();
    var no = String((c && c.nombres) || '').trim();
    return [ap, no].filter(Boolean).join(', ') || '—';
  };

  Admin.estadoChip = function (estado) {
    var anulado = String(estado).toLowerCase() === 'anulado';
    return '<span class="estado estado--' + (anulado ? 'anulado' : 'vigente') + '">' +
      (anulado ? 'Anulado' : 'Vigente') + '</span>';
  };

  Admin.rolChip = function (rol) {
    var admin = String(rol).toLowerCase() === 'administrador';
    return '<span class="rol-chip' + (admin ? ' rol-chip--admin' : '') + '">' +
      A.esc(admin ? 'Administrador' : 'Personal') + '</span>';
  };

  Admin.paraInputFecha = function (v) {
    if (!v) return '';
    var m = /^(\d{4}-\d{2}-\d{2})/.exec(String(v));
    return m ? m[1] : '';
  };

  Admin.etiquetaAccion = function (accion) {
    var mapa = { creado: 'Certificado registrado', actualizado: 'Datos actualizados', anulado: 'Certificado anulado' };
    return mapa[String(accion)] || String(accion || '');
  };

  Admin.parametros = function () {
    try { return new URLSearchParams(location.search); } catch (e) { return null; }
  };

  Admin.enlaceVerificacion = function (codigo) {
    return A.urlVerificacion(codigo);
  };

  Admin.irLogin = function (motivo) {
    var actual = location.pathname.split('/').pop() || 'index.html';
    var next = encodeURIComponent(actual + location.search);
    location.replace('login.html?next=' + next + (motivo ? '&motivo=' + encodeURIComponent(motivo) : ''));
  };

  /* ------------------------------------------------------------------ */
  /* Sesión y shell                                                      */
  /* ------------------------------------------------------------------ */
  Admin.iniciar = async function (pagina, titulo, opciones) {
    opciones = opciones || {};
    var sesion = null;

    try {
      sesion = await A.sesion();
    } catch (err) {
      Admin.irLogin('sesion');
      return null;
    }

    if (!sesion || !sesion.perfil) {
      Admin.irLogin('sesion');
      return null;
    }
    if (sesion.perfil.sinPerfil) {
      try { await A.logout(); } catch (e) { /* ignore */ }
      Admin.irLogin('perfil');
      return null;
    }
    if (sesion.perfil.activo === false) {
      try { await A.logout(); } catch (e) { /* ignore */ }
      Admin.irLogin('inactivo');
      return null;
    }
    if (opciones.admin && sesion.perfil.rol !== 'administrador') {
      location.replace('index.html?denegado=1');
      return null;
    }

    Admin.sesion = sesion;
    montarShell(pagina, titulo || 'Panel');
    return sesion;
  };

  function montarShell(pagina, titulo) {
    var perfil = Admin.sesion.perfil;
    var admin = perfil.rol === 'administrador';
    var sidebar = document.getElementById('admin-sidebar');
    var topbar = document.getElementById('admin-topbar');
    var main = document.getElementById('admin-main');

    document.title = titulo + ' | Panel administrativo ADM';

    if (sidebar) {
      var item = function (clave, href, texto, extra) {
        return '<a href="' + href + '" class="' + (pagina === clave ? 'es-activo' : '') + '"' +
          (pagina === clave ? ' aria-current="page"' : '') + '>' +
          '<span class="admin-nav__punto" aria-hidden="true"></span>' + A.esc(texto) + (extra || '') + '</a>';
      };
      sidebar.innerHTML =
        '<a class="admin-marca" href="../index.html" title="Ir al sitio institucional">' +
          '<img src="../' + A.esc((C.institucion && C.institucion.logo) || 'assets/img/logo.svg') + '" alt="Logo institucional" ' +
            'onerror="this.onerror=null;this.src=\'../assets/img/favicon.svg\'">' +
          '<span><strong>' + A.esc((C.institucion && C.institucion.nombre) || 'Amauta') + '</strong>' +
          '<small>Panel de certificados</small></span>' +
        '</a>' +
        '<nav class="admin-nav" aria-label="Navegación del panel">' +
          '<div class="admin-nav__grupo">Principal</div>' +
          item('inicio', 'index.html', 'Resumen') +
          item('certificados', 'certificados.html', 'Certificados') +
          item('certificado', 'certificado.html', 'Nuevo certificado') +
          (admin ? '<div class="admin-nav__grupo">Administración</div>' + item('usuarios', 'usuarios.html', 'Usuarios y permisos') : '') +
          '<div class="admin-nav__grupo">Sitio público</div>' +
          '<a href="../verificar.html" target="_blank" rel="noopener"><span class="admin-nav__punto" aria-hidden="true"></span>Verificar certificado</a>' +
          '<a href="../index.html"><span class="admin-nav__punto" aria-hidden="true"></span>Ir al sitio web</a>' +
        '</nav>' +
        '<div class="admin-sidebar__pie">' +
          '<button type="button" id="admin-salir">Cerrar sesión</button>' +
          '<div class="admin-sidebar__version">' + A.esc((C.institucion && C.institucion.resolucion) || '') + '<br>' +
            (A.demo ? 'Modo demostración local' : 'Conectado a Supabase') + '</div>' +
        '</div>';

      var salir = sidebar.querySelector('#admin-salir');
      if (salir) salir.addEventListener('click', cerrarSesion);
    }

    if (topbar) {
      topbar.innerHTML =
        '<div class="admin-topbar__izq">' +
          '<button class="admin-menu-btn" type="button" id="admin-menu-btn" aria-label="Abrir menú" aria-controls="admin-sidebar" aria-expanded="false">☰</button>' +
          '<div style="min-width:0">' +
            '<div class="admin-topbar__titulo">' + A.esc(titulo) + '</div>' +
            '<div class="admin-topbar__sub">Panel administrativo · ' + A.esc((C.institucion && C.institucion.siglas) || 'ADM') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="admin-topbar__der">' +
          (A.demo ? '<span class="admin-chip-demo">DEMO</span>' : '') +
          '<div class="admin-usuario" title="' + A.esc(perfil.nombres || '') + ' · ' + A.esc(A.rolTexto(perfil.rol)) + '">' +
            '<div class="admin-avatar">' + A.esc(Admin.iniciales(perfil.nombres)) + '</div>' +
            '<div class="admin-usuario__txt"><strong>' + A.esc(perfil.nombres || 'Usuario') + '</strong>' +
            '<small>' + A.esc(A.rolTexto(perfil.rol)) + '</small></div>' +
          '</div>' +
        '</div>';

      var btnMenu = topbar.querySelector('#admin-menu-btn');
      if (btnMenu) btnMenu.addEventListener('click', abrirMenu);
    }

    if (main && A.demo) {
      main.insertAdjacentHTML('afterbegin',
        '<div class="admin-aviso-demo"><div><strong>Modo demostración.</strong> Los datos se almacenan únicamente en este navegador ' +
        '(localStorage) y no corresponden a certificados reales. Configure Supabase en <code>assets/js/config.js</code> para operar en producción.</div></div>');
    }

    var velo = document.getElementById('admin-velo');
    if (velo) velo.addEventListener('click', cerrarMenu);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') cerrarMenu();
    });
  }

  function abrirMenu() {
    var sidebar = document.getElementById('admin-sidebar');
    var velo = document.getElementById('admin-velo');
    var btn = document.getElementById('admin-menu-btn');
    if (!sidebar) return;
    sidebar.classList.add('es-abierto');
    if (velo) velo.classList.add('es-visible');
    if (btn) btn.setAttribute('aria-expanded', 'true');
  }

  function cerrarMenu() {
    var sidebar = document.getElementById('admin-sidebar');
    var velo = document.getElementById('admin-velo');
    var btn = document.getElementById('admin-menu-btn');
    if (!sidebar) return;
    sidebar.classList.remove('es-abierto');
    if (velo) velo.classList.remove('es-visible');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  async function cerrarSesion() {
    try {
      await A.logout();
    } catch (e) { /* ignore */ }
    location.replace('login.html');
  }
  Admin.cerrarSesion = cerrarSesion;

  /* ------------------------------------------------------------------ */
  /* QR                                                                  */
  /* ------------------------------------------------------------------ */
  Admin.qr = function (contenedor, texto, tamano) {
    if (!contenedor) return null;
    var size = tamano || 200;
    contenedor.innerHTML = '';
    if (typeof window.QRCode === 'undefined') {
      contenedor.innerHTML = '<span style="font-size:.68rem;color:#A32626;text-align:center">QR no disponible</span>';
      return null;
    }
    try {
      return new window.QRCode(contenedor, {
        text: String(texto || ''),
        width: size,
        height: size,
        colorDark: '#1B1214',
        colorLight: '#FFFFFF',
        correctLevel: window.QRCode.CorrectLevel.H
      });
    } catch (e) {
      contenedor.innerHTML = '<span style="font-size:.68rem;color:#A32626;text-align:center">No se pudo generar el QR</span>';
      return null;
    }
  };

  Admin.qrDataURL = function (contenedor) {
    if (!contenedor) return null;
    var canvas = contenedor.querySelector('canvas');
    if (canvas) {
      try { return canvas.toDataURL('image/png'); } catch (e) { /* canvas contaminado */ }
    }
    var img = contenedor.querySelector('img');
    if (img && img.src && /^data:image\//.test(img.src)) return img.src;
    return null;
  };

  Admin.descargarQR = function (contenedor, codigo) {
    var data = Admin.qrDataURL(contenedor);
    if (!data) {
      Admin.toast('El código QR aún no está listo. Inténtelo nuevamente.', 'error');
      return;
    }
    var a = document.createElement('a');
    a.href = data;
    a.download = 'QR-' + (codigo || 'certificado') + '.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  Admin.copiar = function (texto) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(texto);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = texto;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        ta.remove();
        ok ? resolve() : reject(new Error('copy'));
      } catch (e) { reject(e); }
    });
  };
})();
