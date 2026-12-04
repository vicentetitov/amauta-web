/* ==========================================================================
   admin-certificado.js — Alta y edición de certificados
   ========================================================================== */
(function () {
  'use strict';

  var A = window.AMD;
  var Admin = window.Admin;

  var id = '';
  var sesion = null;
  var cert = null;
  var tiposCargados = false;

  var form = document.getElementById('form-certificado');
  var btn = document.getElementById('btn-guardar');
  var cajaGeneral = document.getElementById('campo-error-general');
  var txtGeneral = document.getElementById('form-error-general');

  var CAMPOS = {
    tipo_id: 'campo-tipo',
    dni: 'campo-dni',
    apellidos: 'campo-apellidos',
    nombres: 'campo-nombres',
    programa: 'campo-programa',
    descripcion: 'campo-descripcion',
    fecha_inicio: 'campo-fecha_inicio',
    fecha_fin: 'campo-fecha_fin',
    fecha_emision: 'campo-fecha_emision',
    horas_academicas: 'campo-horas',
    numero_registro: 'campo-registro'
  };

  (async function () {
    var p = Admin.parametros();
    id = p ? (p.get('id') || '') : '';

    sesion = await Admin.iniciar(
      'certificado',
      id ? 'Editar certificado' : 'Registrar certificado'
    );

    if (!sesion) return;
    if (!form) return;

    enlazar();

    var tiposOK = await cargarTipos();

    if (!tiposOK) {
      bloquearFormulario();
      return;
    }

    if (id) {
      await cargarCertificado();
    } else {
      var fecha = document.getElementById('fecha_emision');
      if (fecha && !fecha.value) fecha.value = A.hoyISO();
    }
  })();

  function enlazar() {
    if (!form) return;

    var dni = document.getElementById('dni');

    if (dni) {
      dni.addEventListener('input', function () {
        dni.value = dni.value.replace(/\D/g, '').slice(0, 8);
      });
    }

    form.addEventListener('input', function (e) {
      var campo = e.target.closest
        ? e.target.closest('.campo')
        : null;

      if (campo) campo.classList.remove('es-error');

      ocultarGeneral();
    });

    form.addEventListener('submit', guardar);
  }

  async function cargarTipos() {
    var sel = document.getElementById('tipo_id');

    if (!sel) {
      mostrarGeneral('No se encontró el campo de tipo de certificado.');
      return false;
    }

    try {
      var tipos = await A.tipos();

      if (!Array.isArray(tipos) || tipos.length === 0) {
        throw new Error('No hay tipos de certificado disponibles.');
      }

      sel.innerHTML =
        '<option value="">Seleccione…</option>' +
        tipos.map(function (t) {
          return '<option value="' + A.esc(t.id) + '">' +
            A.esc(t.nombre) +
            '</option>';
        }).join('');

      tiposCargados = true;
      return true;

    } catch (err) {
      sel.innerHTML =
        '<option value="">No se pudieron cargar los tipos</option>';

      mostrarGeneral(A.mensajeError(err));
      return false;
    }
  }

  async function cargarCertificado() {
    try {
      cert = await A.obtener(id);
    } catch (err) {
      mostrarGeneral(A.mensajeError(err));
      bloquearFormulario();
      return;
    }

    var titulo = document.getElementById('form-titulo');
    var sub = document.getElementById('form-sub');
    var codigo = document.getElementById('form-codigo');

    if (titulo) titulo.textContent = 'Editar certificado';

    if (sub) {
      sub.textContent =
        'Modifique únicamente los datos que requieren corrección. El código único no cambia.';
    }

    if (codigo) codigo.textContent = cert.codigo || '';

    document.title =
      'Editar ' + (cert.codigo || 'certificado') +
      ' | Panel administrativo ADM';

    if (cert.estado === 'anulado') {
      mostrarGeneral(
        'Este certificado está anulado y no puede modificarse. Consulte su detalle e historial.'
      );

      bloquearFormulario();
      return;
    }

    asignar('tipo_id', cert.tipo_id);
    asignar('dni', cert.dni || '');
    asignar('apellidos', cert.apellidos || '');
    asignar('nombres', cert.nombres || '');
    asignar('programa', cert.programa || '');
    asignar('descripcion', cert.descripcion || '');
    asignar('fecha_inicio', Admin.paraInputFecha(cert.fecha_inicio));
    asignar('fecha_fin', Admin.paraInputFecha(cert.fecha_fin));
    asignar(
      'fecha_emision',
      Admin.paraInputFecha(cert.fecha_emision) || A.hoyISO()
    );
    asignar(
      'horas_academicas',
      cert.horas_academicas == null ? '' : cert.horas_academicas
    );
    asignar('numero_registro', cert.numero_registro || '');

    var sel = document.getElementById('tipo_id');

    if (sel && cert.tipo_id && sel.value !== cert.tipo_id) {
      var opt = document.createElement('option');
      opt.value = cert.tipo_id;
      opt.textContent = cert.tipo || 'Tipo actual';

      sel.appendChild(opt);
      sel.value = cert.tipo_id;
    }
  }

  function asignar(nombre, valor) {
    var el = document.getElementById(nombre);

    if (el) {
      el.value = valor == null ? '' : String(valor);
    }
  }

  function bloquearFormulario() {
    if (form) {
      form.querySelectorAll(
        'input, select, textarea, button'
      ).forEach(function (el) {
        el.disabled = true;
      });
    }

    if (btn) {
      btn.disabled = true;
      btn.textContent = 'No disponible';
    }
  }

  function marcar(nombre) {
    var campo = document.getElementById(CAMPOS[nombre]);

    if (campo) campo.classList.add('es-error');

    return document.getElementById(nombre);
  }

  function limpiarErrores() {
    Object.keys(CAMPOS).forEach(function (k) {
      var c = document.getElementById(CAMPOS[k]);

      if (c) c.classList.remove('es-error');
    });

    ocultarGeneral();
  }

  function mostrarGeneral(msg) {
    if (cajaGeneral) cajaGeneral.style.display = 'flex';

    if (txtGeneral) {
      txtGeneral.textContent = msg || 'Ocurrió un error.';
    }
  }

  function ocultarGeneral() {
    if (cajaGeneral) cajaGeneral.style.display = 'none';

    if (txtGeneral) txtGeneral.textContent = '';
  }

  function valor(nombre) {
    var el = document.getElementById(nombre);

    return el ? String(el.value || '').trim() : '';
  }

  function validar() {
    limpiarErrores();

    var primerError = null;

    function fallo(nombre) {
      var el = marcar(nombre);

      if (!primerError) primerError = el;
    }

    if (!tiposCargados || !valor('tipo_id')) {
      fallo('tipo_id');
    }

    if (!valor('apellidos')) {
      fallo('apellidos');
    }

    if (!valor('nombres')) {
      fallo('nombres');
    }

    if (!valor('programa')) {
      fallo('programa');
    }

    if (!valor('fecha_emision')) {
      fallo('fecha_emision');
    }

    var dni = valor('dni');

    if (dni && !/^\d{8}$/.test(dni)) {
      fallo('dni');
    }

    if (valor('apellidos').length > 120) {
      fallo('apellidos');
    }

    if (valor('nombres').length > 120) {
      fallo('nombres');
    }

    if (valor('programa').length > 180) {
      fallo('programa');
    }

    var desde = valor('fecha_inicio');
    var hasta = valor('fecha_fin');

    if (desde && hasta && hasta < desde) {
      fallo('fecha_fin');
    }

    var horas = valor('horas_academicas');

    if (
      horas &&
      (
        !/^\d+$/.test(horas) ||
        parseInt(horas, 10) < 1 ||
        parseInt(horas, 10) > 5000
      )
    ) {
      fallo('horas_academicas');
    }

    if (valor('descripcion').length > 900) {
      fallo('descripcion');
    }

    if (valor('numero_registro').length > 60) {
      fallo('numero_registro');
    }

    if (primerError) {
      primerError.focus();

      Admin.toast(
        'Revise los campos marcados en rojo.',
        'error'
      );

      return false;
    }

    return true;
  }

  async function guardar(e) {
    e.preventDefault();

    if (!validar()) return;

    var datos = {
      tipo_id: valor('tipo_id'),
      dni: valor('dni'),
      apellidos: valor('apellidos'),
      nombres: valor('nombres'),
      programa: valor('programa'),
      descripcion: valor('descripcion'),
      fecha_inicio: valor('fecha_inicio'),
      fecha_fin: valor('fecha_fin'),
      fecha_emision: valor('fecha_emision'),

      horas_academicas:
        valor('horas_academicas') === ''
          ? null
          : parseInt(valor('horas_academicas'), 10),

      numero_registro: valor('numero_registro')
    };

    if (btn) {
      btn.dataset.texto = btn.textContent;
      btn.textContent = 'Guardando…';
      btn.disabled = true;
      btn.setAttribute('aria-busy', 'true');
    }

    try {
      var res = id
        ? await A.actualizar(id, datos)
        : await A.crear(datos);

      var c = Array.isArray(res) ? res[0] : res;

      Admin.toast(
        id
          ? 'Certificado actualizado correctamente.'
          : 'Certificado registrado correctamente.'
      );

      if (c && c.id) {
        location.href =
          'detalle.html?id=' + encodeURIComponent(c.id);
      } else {
        location.href = 'certificados.html';
      }

    } catch (err) {
      mostrarGeneral(A.mensajeError(err));

      Admin.toast(A.mensajeError(err), 'error');

      var campo = document.querySelector(
        '.campo.es-error input, .campo.es-error select'
      );

      if (campo) campo.focus();

      if (btn) {
        btn.disabled = false;
        btn.textContent =
          btn.dataset.texto || 'Guardar certificado';

        btn.removeAttribute('aria-busy');
      }
    }
  }
})();