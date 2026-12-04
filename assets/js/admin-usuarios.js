/* ==========================================================================
   admin-usuarios.js — Gestión de usuarios y permisos (solo administrador)
   ========================================================================== */
(function () {
  'use strict';

  var A = window.AMD;
  var Admin = window.Admin;

  var sesion = null;
  var perfiles = [];
  var editando = null;

  var creando = false;
  var guardando = false;
  var modalActivo = null;
  var elementoAnterior = null;

  var tbody = document.getElementById('tabla-usuarios');
  var alerta = document.getElementById('usuarios-alerta');
  var modalNuevo = document.getElementById('modal-usuario');
  var modalEditar = document.getElementById('modal-editar');
  var formNuevo = document.getElementById('form-usuario');
  var formEditar = document.getElementById('form-editar');

  (async function () {
    sesion = await Admin.iniciar(
      'usuarios',
      'Usuarios y permisos',
      { admin: true }
    );

    if (!sesion) return;

    enlazar();
    await cargar();
  })();

  /* ------------------------------------------------------------------ */
  /* Eventos                                                             */
  /* ------------------------------------------------------------------ */

  function enlazar() {
    var abrir = document.getElementById('btn-nuevo');

    if (abrir) {
      abrir.addEventListener('click', abrirNuevo);
    }

    document.querySelectorAll('[data-cerrar-usuario]').forEach(function (b) {
      b.addEventListener('click', cerrarNuevo);
    });

    document.querySelectorAll('[data-cerrar-editar]').forEach(function (b) {
      b.addEventListener('click', cerrarEditar);
    });

    if (modalNuevo) {
      modalNuevo.addEventListener('click', function (e) {
        if (e.target === modalNuevo) cerrarNuevo();
      });
    }

    if (modalEditar) {
      modalEditar.addEventListener('click', function (e) {
        if (e.target === modalEditar) cerrarEditar();
      });
    }

    if (formNuevo) {
      formNuevo.addEventListener('submit', crearUsuario);
    }

    if (formEditar) {
      formEditar.addEventListener('submit', guardarUsuario);
    }

    if (tbody) {
      tbody.addEventListener('click', function (e) {
        var b = e.target.closest
          ? e.target.closest('[data-editar]')
          : null;

        if (!b) return;

        abrirEditar(b.getAttribute('data-editar'));
      });
    }

    [
      'nuevo-nombres',
      'nuevo-email',
      'nuevo-password',
      'nuevo-rol'
    ].forEach(function (id) {
      var el = document.getElementById(id);

      if (el) {
        el.addEventListener('input', function () {
          limpiarCampo(el);
          ocultarAlerta('usuario-error');
        });

        el.addEventListener('change', function () {
          limpiarCampo(el);
          ocultarAlerta('usuario-error');
        });
      }
    });

    [
      'editar-nombres',
      'editar-rol',
      'editar-activo'
    ].forEach(function (id) {
      var el = document.getElementById(id);

      if (el) {
        el.addEventListener('input', function () {
          limpiarCampo(el);
          ocultarAlerta('editar-error');
        });

        el.addEventListener('change', function () {
          limpiarCampo(el);
          ocultarAlerta('editar-error');
        });
      }
    });

    document.addEventListener('keydown', manejarTeclado);
  }

  /* ------------------------------------------------------------------ */
  /* Carga de usuarios                                                   */
  /* ------------------------------------------------------------------ */

  async function cargar() {
    try {
      perfiles = await A.perfiles();

      if (!Array.isArray(perfiles)) {
        perfiles = [];
      }

    } catch (err) {
      mostrarAlerta('usuarios-alerta', A.mensajeError(err));

      if (tbody) {
        tbody.innerHTML =
          '<tr><td colspan="5" style="text-align:center;' +
          'color:#A32626;padding:1.5rem">' +
          'No se pudieron cargar los usuarios.</td></tr>';
      }

      return;
    }

    ocultarAlerta('usuarios-alerta');
    pintar();
  }

  function pintar() {
    if (!tbody) return;

    if (!perfiles.length) {
      tbody.innerHTML =
        '<tr><td colspan="5" style="text-align:center;' +
        'color:var(--ink-4);padding:1.5rem">' +
        'No hay usuarios registrados.</td></tr>';

    } else {
      tbody.innerHTML = perfiles.map(function (p) {
        var propio = sesion &&
          sesion.perfil.id === p.id;

        return '<tr>' +

          '<td><div class="user-chip">' +
            '<span class="user-chip__avatar">' +
              A.esc(Admin.iniciales(p.nombres)) +
            '</span>' +

            '<div><strong>' +
              A.esc(p.nombres || 'Sin nombre') +
              (propio
                ? ' <span style="font-weight:500;color:var(--ink-4)">(usted)</span>'
                : '') +
            '</strong>' +

            '<div style="font-size:.68rem;color:var(--ink-4);font-weight:400">' +
              A.esc(p.email) +
            '</div></div>' +
          '</div></td>' +

          '<td>' + Admin.rolChip(p.rol) + '</td>' +

          '<td>' + estadoCuenta(p.activo) + '</td>' +

          '<td style="white-space:nowrap;font-size:.72rem;color:var(--ink-3)">' +
            A.esc(A.fechaCorta(p.creado_en)) +
          '</td>' +

          '<td><button class="btn btn--linea btn--sm" ' +
            'type="button" data-editar="' + A.esc(p.id) + '">' +
            'Editar</button></td>' +

        '</tr>';
      }).join('');
    }

    var activos = perfiles.filter(function (p) {
      return p.activo !== false;
    }).length;

    var resumen = document.getElementById('usuarios-resumen');

    if (resumen) {
      resumen.textContent =
        perfiles.length + ' cuentas · ' + activos + ' activas';
    }
  }

  function estadoCuenta(activo) {
    var on = activo !== false;

    return '<span class="estado estado--' +
      (on ? 'vigente' : 'anulado') +
      '">' +
      (on ? 'Activa' : 'Inactiva') +
      '</span>';
  }

  /* ------------------------------------------------------------------ */
  /* Gestión de modales                                                  */
  /* ------------------------------------------------------------------ */

  function abrirModal(modal, elementoInicial) {
    if (!modal || modalActivo) return;

    elementoAnterior = document.activeElement;
    modalActivo = modal;

    modal.hidden = false;
    document.body.style.overflow = 'hidden';

    var destino = elementoInicial || modal.querySelector(
      'input:not([disabled]), select:not([disabled]), button:not([disabled])'
    );

    if (destino) {
      setTimeout(function () {
        if (!modal.hidden) destino.focus();
      }, 50);
    }
  }

  function cerrarModal(modal) {
    if (!modal || modal.hidden || modalActivo !== modal) return;

    if (creando || guardando) return;

    modal.hidden = true;
    modalActivo = null;
    document.body.style.overflow = '';

    if (
      elementoAnterior &&
      typeof elementoAnterior.focus === 'function'
    ) {
      elementoAnterior.focus();
    }

    elementoAnterior = null;
  }

  function manejarTeclado(e) {
    if (!modalActivo || modalActivo.hidden) return;

    if (e.key === 'Escape') {
      e.preventDefault();

      if (modalActivo === modalNuevo) {
        cerrarNuevo();
      } else if (modalActivo === modalEditar) {
        cerrarEditar();
      }

      return;
    }

    if (e.key !== 'Tab') return;

    var selector =
      'button:not([disabled]),' +
      'a[href],' +
      'input:not([disabled]),' +
      'select:not([disabled]),' +
      'textarea:not([disabled]),' +
      '[tabindex]:not([tabindex="-1"])';

    var elementos = Array.prototype.slice.call(
      modalActivo.querySelectorAll(selector)
    ).filter(function (el) {
      return el.offsetWidth > 0 || el.offsetHeight > 0;
    });

    if (!elementos.length) {
      e.preventDefault();
      return;
    }

    var primero = elementos[0];
    var ultimo = elementos[elementos.length - 1];

    if (
      e.shiftKey &&
      document.activeElement === primero
    ) {
      e.preventDefault();
      ultimo.focus();

    } else if (
      !e.shiftKey &&
      document.activeElement === ultimo
    ) {
      e.preventDefault();
      primero.focus();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Alta de usuarios                                                    */
  /* ------------------------------------------------------------------ */

  function abrirNuevo() {
    if (!modalNuevo || modalActivo) return;

    if (formNuevo) {
      formNuevo.reset();
      limpiarErrores(formNuevo);
    }

    ocultarAlerta('usuario-error');

    var rol = document.getElementById('nuevo-rol');

    if (rol) {
      rol.value = 'personal';
    }

    abrirModal(
      modalNuevo,
      document.getElementById('nuevo-nombres')
    );
  }

  function cerrarNuevo() {
    cerrarModal(modalNuevo);
  }

  async function crearUsuario(e) {
    e.preventDefault();

    if (creando) return;

    limpiarErrores(formNuevo);
    ocultarAlerta('usuario-error');

    var nombres = valor('nuevo-nombres');
    var email = valor('nuevo-email').toLowerCase();

    var passwordEl = document.getElementById('nuevo-password');
    var password = passwordEl ? passwordEl.value : '';

    var rol = valor('nuevo-rol') || 'personal';

    var primero = null;
    var el;

    if (!nombres || nombres.length > 120) {
      el = marcar('campo-nuevo-nombres');
      primero = primero || el;
    }

    if (
      email.length > 160 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
    ) {
      el = marcar('campo-nuevo-email');
      primero = primero || el;
    }

    if (password.length < 8 || password.length > 72) {
      el = marcar('campo-nuevo-password');
      primero = primero || el;
    }

    if (
      rol !== 'administrador' &&
      rol !== 'personal'
    ) {
      el = marcar('campo-nuevo-rol');
      primero = primero || el;
    }

    if (primero) {
      primero.focus();
      return;
    }

    var btn = document.getElementById('usuario-crear');

    creando = true;
    ocupado(btn, true, 'Creando cuenta…');

    try {
      await A.crearUsuario({
        nombres: nombres,
        email: email,
        password: password,
        rol: rol
      });

      modalNuevo.hidden = true;
      modalActivo = null;
      document.body.style.overflow = '';

      elementoAnterior = null;

      var botonNuevo = document.getElementById('btn-nuevo');

      if (botonNuevo) botonNuevo.focus();

      Admin.toast(
        'Cuenta creada. Comparta la contraseña inicial por un canal seguro.'
      );

      await cargar();

    } catch (err) {
      mostrarAlerta(
        'usuario-error',
        A.mensajeError(err)
      );

    } finally {
      creando = false;
      ocupado(btn, false, 'Crear cuenta');
    }
  }

  /* ------------------------------------------------------------------ */
  /* Edición de usuarios                                                 */
  /* ------------------------------------------------------------------ */

  function abrirEditar(id) {
    if (modalActivo) return;

    var p = perfiles.find(function (x) {
      return x.id === id;
    });

    if (!p || !modalEditar) return;

    editando = p;

    limpiarErrores(formEditar);
    ocultarAlerta('editar-error');

    document.getElementById('editar-persona').textContent =
      (p.nombres || 'Usuario') + ' · ' + p.email;

    document.getElementById('editar-nombres').value =
      p.nombres || '';

    document.getElementById('editar-rol').value =
      p.rol === 'administrador'
        ? 'administrador'
        : 'personal';

    document.getElementById('editar-activo').value =
      p.activo === false
        ? 'inactivo'
        : 'activo';

    var propio = sesion &&
      sesion.perfil.id === p.id;

    var admins = perfiles.filter(function (x) {
      return x.rol === 'administrador' &&
        x.activo !== false;
    }).length;

    var ultimoAdmin =
      p.rol === 'administrador' &&
      p.activo !== false &&
      admins <= 1;

    var selActivo = document.getElementById('editar-activo');

    if (selActivo) {
      selActivo.disabled = propio;
    }

    var nota = document.getElementById('editar-nota');
    var avisos = [];

    if (propio) {
      avisos.push('No puede desactivar su propia cuenta.');
    }

    if (ultimoAdmin) {
      avisos.push(
        'Es el único administrador activo: debe existir al menos uno.'
      );
    }

    if (nota) {
      nota.textContent = avisos.join(' ');
    }

    abrirModal(
      modalEditar,
      document.getElementById('editar-nombres')
    );
  }

  function cerrarEditar() {
    cerrarModal(modalEditar);
  }

  async function guardarUsuario(e) {
    e.preventDefault();

    if (!editando || guardando) return;

    limpiarErrores(formEditar);
    ocultarAlerta('editar-error');

    var nombres = valor('editar-nombres');

    if (!nombres || nombres.length > 120) {
      var campo = marcar('campo-editar-nombres');

      if (campo) campo.focus();

      return;
    }

    var rol = valor('editar-rol');

    if (
      rol !== 'administrador' &&
      rol !== 'personal'
    ) {
      mostrarAlerta(
        'editar-error',
        'Seleccione un rol válido.'
      );
      return;
    }

    var activoEl = document.getElementById('editar-activo');

    var activo = activoEl
      ? activoEl.value !== 'inactivo'
      : true;

    var propio = sesion &&
      sesion.perfil.id === editando.id;

    if (propio && !activo) {
      mostrarAlerta(
        'editar-error',
        'No puede desactivar su propia cuenta.'
      );
      return;
    }

    var admins = perfiles.filter(function (x) {
      return x.rol === 'administrador' &&
        x.activo !== false;
    }).length;

    if (
      editando.rol === 'administrador' &&
      editando.activo !== false &&
      admins <= 1 &&
      (rol !== 'administrador' || !activo)
    ) {
      mostrarAlerta(
        'editar-error',
        'Debe existir al menos un administrador activo.'
      );
      return;
    }

    var btn = document.getElementById('editar-guardar');

    guardando = true;
    ocupado(btn, true, 'Guardando…');

    try {
      await A.actualizarPerfil(editando.id, {
        nombres: nombres,
        rol: rol,
        activo: activo
      });

      var cambioPropioRol =
        propio &&
        rol !== sesion.perfil.rol;

      modalEditar.hidden = true;
      modalActivo = null;
      document.body.style.overflow = '';

      elementoAnterior = null;
      editando = null;

      Admin.toast('Usuario actualizado correctamente.');

      if (cambioPropioRol) {
        location.reload();
        return;
      }

      var botonNuevo = document.getElementById('btn-nuevo');

      if (botonNuevo) {
        botonNuevo.focus();
      }

      await cargar();

    } catch (err) {
      mostrarAlerta(
        'editar-error',
        A.mensajeError(err)
      );

    } finally {
      guardando = false;
      ocupado(btn, false, 'Guardar cambios');
    }
  }

  /* ------------------------------------------------------------------ */
  /* Utilidades                                                          */
  /* ------------------------------------------------------------------ */

  function valor(id) {
    var el = document.getElementById(id);

    return el
      ? String(el.value || '').trim()
      : '';
  }

  function marcar(id) {
    var campo = document.getElementById(id);

    if (campo) {
      campo.classList.add('es-error');
    }

    return campo
      ? campo.querySelector('input, select, textarea')
      : null;
  }

  function limpiarCampo(el) {
    if (!el) return;

    var campo = el.closest('.campo');

    if (campo) {
      campo.classList.remove('es-error');
    }
  }

  function limpiarErrores(form) {
    if (!form) return;

    form.querySelectorAll('.campo').forEach(function (c) {
      c.classList.remove('es-error');
    });
  }

  function mostrarAlerta(id, msg) {
    var el = document.getElementById(id);

    if (!el) return;

    el.textContent = msg;
    el.classList.add('es-visible');
  }

  function ocultarAlerta(id) {
    var el = document.getElementById(id);

    if (!el) return;

    el.classList.remove('es-visible');
    el.textContent = '';
  }

  function ocupado(btn, estado, texto) {
    if (!btn) return;

    if (estado) {
      btn.dataset.texto = btn.textContent;
      btn.textContent = texto;
      btn.disabled = true;

    } else {
      btn.textContent = btn.dataset.texto || texto;
      btn.disabled = false;
    }
  }

})();