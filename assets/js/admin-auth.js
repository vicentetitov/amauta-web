/* ==========================================================================
   admin-auth.js — Ingreso, recuperación y restablecimiento de contraseña
   ========================================================================== */
(function () {
  'use strict';

  var C = window.CONFIG;
  var A = window.AMD;
  var pagina = document.body.getAttribute('data-auth-pagina');

  if (!C || !A) {
    var card = document.querySelector('.auth-card');
    if (card) card.innerHTML = '<h1>Error de configuración</h1><p>No se pudieron cargar los módulos de acceso.</p>';
    return;
  }

  function alerta(msg, tipo) {
    var box = document.getElementById('auth-alerta');
    if (!box) return;
    box.className = 'auth-alerta es-visible auth-alerta--' + (tipo || 'error');
    box.textContent = msg;
    box.setAttribute('role', tipo === 'ok' ? 'status' : 'alert');
  }

  function limpiarAlerta() {
    var box = document.getElementById('auth-alerta');
    if (!box) return;
    box.className = 'auth-alerta';
    box.textContent = '';
  }

  function busy(btn, activo, texto) {
    if (!btn) return;
    if (activo) {
      btn.dataset.texto = btn.textContent;
      btn.textContent = texto || 'Procesando…';
      btn.disabled = true;
      btn.setAttribute('aria-busy', 'true');
    } else {
      btn.textContent = btn.dataset.texto || btn.textContent;
      btn.disabled = false;
      btn.removeAttribute('aria-busy');
    }
  }

  function params() {
    try { return new URLSearchParams(location.search); } catch (e) { return null; }
  }

  function nextSeguro(valor) {
    return /^(index|certificados|certificado|detalle|usuarios)\.html(\?[^#]*)?$/.test(String(valor || ''));
  }

  function destino() {
    var p = params();
    var next = p ? p.get('next') : '';
    return nextSeguro(next) ? next : 'index.html';
  }

  async function sesionActiva() {
    try {
      var s = await A.sesion();
      if (s && s.user && s.perfil && s.perfil.activo !== false && !s.perfil.sinPerfil) return s;
    } catch (e) { /* sin sesión */ }
    return null;
  }

  /* ------------------------------------------------------------------ */
  /* DEMO                                                               */
  /* ------------------------------------------------------------------ */
  function pintarDemo() {
    var caja = document.getElementById('auth-demo');
    if (!caja || !A.demo) return;
    var cred = C.demoCredenciales || {};
    var filas = [
      ['Administrador', cred.administrador],
      ['Personal autorizado', cred.personal]
    ].filter(function (f) { return f[1] && f[1].email; });

    if (!filas.length) return;
    caja.hidden = false;
    caja.innerHTML = '<h2>Credenciales de demostración</h2>' + filas.map(function (f) {
      return '<div class="auth-demo__fila"><div><strong>' + A.esc(f[0]) + '</strong>' +
        '<code>' + A.esc(f[1].email) + ' · ' + A.esc(f[1].password) + '</code></div>' +
        '<button type="button" data-demo-email="' + A.esc(f[1].email) + '" data-demo-pass="' + A.esc(f[1].password) + '">Usar</button></div>';
    }).join('');
    caja.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-demo-email]') : null;
      if (!b) return;
      var email = document.getElementById('email');
      var pass = document.getElementById('password');
      if (email) email.value = b.getAttribute('data-demo-email');
      if (pass) pass.value = b.getAttribute('data-demo-pass');
      if (pass) pass.focus();
    });
  }

  /* ------------------------------------------------------------------ */
  /* LOGIN                                                              */
  /* ------------------------------------------------------------------ */
  async function iniciarLogin() {
    var activa = await sesionActiva();
    if (activa) {
      location.replace(destino());
      return;
    }

    var p = params();
    var motivo = p ? p.get('motivo') : '';
    if (motivo === 'sesion') alerta('Su sesión expiró. Ingrese nuevamente para continuar.', 'error');
    if (motivo === 'inactivo') alerta('La cuenta está desactivada. Comuníquese con el administrador.', 'error');
    if (motivo === 'perfil') alerta('El usuario no tiene un perfil configurado. Comuníquese con el administrador.', 'error');

    pintarDemo();

    var form = document.getElementById('form-login');
    if (!form) return;
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      limpiarAlerta();
      var email = String((document.getElementById('email') || {}).value || '').trim();
      var pass = String((document.getElementById('password') || {}).value || '');
      var btn = form.querySelector('button[type="submit"]');

      if (!email) { alerta('Ingrese su correo electrónico.'); document.getElementById('email').focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { alerta('El correo electrónico no es válido.'); return; }
      if (!pass) { alerta('Ingrese su contraseña.'); document.getElementById('password').focus(); return; }

      busy(btn, true, 'Ingresando…');
      try {
        await A.login(email, pass);
        var destinoFinal = destino();
        location.replace(destinoFinal);
      } catch (err) {
        alerta(A.mensajeError(err), 'error');
        busy(btn, false);
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* RECUPERACIÓN                                                       */
  /* ------------------------------------------------------------------ */
  function iniciarRecuperacion() {
    var form = document.getElementById('form-recuperar');
    if (!form) return;
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      limpiarAlerta();
      var email = String((document.getElementById('email') || {}).value || '').trim();
      var btn = form.querySelector('button[type="submit"]');
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        alerta('Ingrese un correo electrónico válido.');
        return;
      }
      busy(btn, true, 'Enviando…');
      try {
        await A.recuperar(email);
        alerta('Si el correo está registrado, recibirá un enlace para restablecer su contraseña. Revise también la carpeta de correo no deseado.', 'ok');
        form.reset();
      } catch (err) {
        alerta(A.mensajeError(err), 'error');
      } finally {
        busy(btn, false);
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* RESTABLECER                                                        */
  /* ------------------------------------------------------------------ */
  async function iniciarRestablecer() {
    var form = document.getElementById('form-restablecer');
    if (!form) return;

    var tieneSesion = false;
    if (A.demo) {
      tieneSesion = true;
    } else {
      for (var i = 0; i < 8 && !tieneSesion; i++) {
        if (await sesionActiva()) tieneSesion = true;
        else await new Promise(function (r) { setTimeout(r, 350); });
      }
    }

    if (!tieneSesion) {
      alerta('El enlace de recuperación no es válido o expiró. Solicite uno nuevo desde la página de recuperación.', 'error');
      form.querySelectorAll('input, button').forEach(function (el) { el.disabled = true; });
      var enlace = document.getElementById('auth-recuperar');
      if (enlace) enlace.hidden = false;
      return;
    }

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      limpiarAlerta();
      var p1 = String((document.getElementById('password') || {}).value || '');
      var p2 = String((document.getElementById('password2') || {}).value || '');
      var btn = form.querySelector('button[type="submit"]');

      if (p1.length < 8) { alerta('La contraseña debe tener al menos 8 caracteres.'); return; }
      if (p1 !== p2) { alerta('Las contraseñas no coinciden.'); return; }

      busy(btn, true, 'Guardando…');
      try {
        var msg = await A.actualizarPassword(p1);
        if (A.demo) {
          alerta(msg || 'En modo demostración la contraseña no se modifica.', 'ok');
          busy(btn, false);
          form.reset();
          return;
        }
        alerta('Contraseña actualizada correctamente. Redirigiendo al ingreso…', 'ok');
        setTimeout(async function () {
          try { await A.logout(); } catch (e) { /* ignore */ }
          location.replace('login.html');
        }, 1400);
      } catch (err) {
        alerta(A.mensajeError(err), 'error');
        busy(btn, false);
      }
    });
  }

  /* ------------------------------------------------------------------ */
  if (pagina === 'login') iniciarLogin();
  else if (pagina === 'recuperar') iniciarRecuperacion();
  else if (pagina === 'restablecer') iniciarRestablecer();
})();
