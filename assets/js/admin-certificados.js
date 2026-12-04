/* ==========================================================================
   admin-certificados.js — Listado, búsqueda, filtros y anulación
   ========================================================================== */
(function () {
  'use strict';

  var A = window.AMD;
  var Admin = window.Admin;

  var estado = {
    buscar: '',
    estado: '',
    tipo: '',
    limite: 20,
    offset: 0
  };

  var total = 0;
  var peticion = 0;
  var sesion = null;
  var anularId = '';
  var anularCodigo = '';
  var elementoAnterior = null;
  var overflowAnterior = '';
  var anulando = false;

  var form = document.getElementById('form-filtros');
  var inpBuscar = document.getElementById('f-buscar');
  var selEstado = document.getElementById('f-estado');
  var selTipo = document.getElementById('f-tipo');
  var selLimite = document.getElementById('f-limite');

  var cont = document.getElementById('admin-tabla');
  var resumen = document.getElementById('f-resumen');
  var paginacion = document.getElementById('admin-paginacion');
  var pagInfo = document.getElementById('pag-info');
  var pagPrev = document.getElementById('pag-anterior');
  var pagNext = document.getElementById('pag-siguiente');

  var modal = document.getElementById('modal-anular');
  var anularCodigoEl = document.getElementById('anular-codigo');
  var anularMotivo = document.getElementById('anular-motivo');
  var formAnular = document.getElementById('form-anular');
  var btnConfirmar = document.getElementById('anular-confirmar');
  var btnCerrar = document.getElementById('anular-cerrar');
  var btnCancelar = document.getElementById('anular-cancelar');

  (async function () {
    sesion = await Admin.iniciar('certificados', 'Certificados');
    if (!sesion) return;

    leerURL();
    pintarControles();
    enlazar();

    try {
      var tipos = await A.tipos();

      if (selTipo) {
        selTipo.innerHTML = '<option value="">Todos</option>' +
          tipos.map(function (t) {
            return '<option value="' + A.esc(t.id) + '">' +
              A.esc(t.nombre) +
              '</option>';
          }).join('');

        selTipo.value = estado.tipo;
      }
    } catch (err) {
      Admin.error(err);
    }

    cargar();
  })();

  /* ------------------------------------------------------------------ */
  /* Filtros y URL                                                       */
  /* ------------------------------------------------------------------ */

  function leerURL() {
    var p = Admin.parametros();
    if (!p) return;

    estado.buscar = p.get('buscar') || '';

    var e = p.get('estado');
    if (e === 'vigente' || e === 'anulado') {
      estado.estado = e;
    }

    estado.tipo = p.get('tipo') || '';

    var l = parseInt(p.get('limite'), 10);
    if ([10, 20, 50].indexOf(l) >= 0) {
      estado.limite = l;
    }
  }

  function pintarControles() {
    if (inpBuscar) inpBuscar.value = estado.buscar;
    if (selEstado) selEstado.value = estado.estado;
    if (selLimite) selLimite.value = String(estado.limite);
  }

  function actualizarDesdeControles() {
    estado.buscar = inpBuscar ? inpBuscar.value.trim() : '';
    estado.estado = selEstado ? selEstado.value : '';
    estado.tipo = selTipo ? selTipo.value : '';
    estado.limite = parseInt(selLimite && selLimite.value, 10) || 20;
    estado.offset = 0;
  }

  function sincronizarURL() {
    var q = new URLSearchParams();

    if (estado.buscar) q.set('buscar', estado.buscar);
    if (estado.estado) q.set('estado', estado.estado);
    if (estado.tipo) q.set('tipo', estado.tipo);

    if (estado.limite !== 20) {
      q.set('limite', String(estado.limite));
    }

    try {
      history.replaceState(
        null,
        '',
        'certificados.html' + (q.toString() ? '?' + q.toString() : '')
      );
    } catch (e) {
      /* No interrumpir el listado si falla la URL. */
    }
  }

  /* ------------------------------------------------------------------ */
  /* Eventos                                                             */
  /* ------------------------------------------------------------------ */

  function enlazar() {
    var temporizador = null;

    if (inpBuscar) {
      inpBuscar.addEventListener('input', function () {
        clearTimeout(temporizador);

        estado.buscar = inpBuscar.value.trim();
        estado.offset = 0;

        temporizador = setTimeout(cargar, 350);
      });
    }

    if (selEstado) {
      selEstado.addEventListener('change', function () {
        actualizarDesdeControles();
        cargar();
      });
    }

    if (selTipo) {
      selTipo.addEventListener('change', function () {
        actualizarDesdeControles();
        cargar();
      });
    }

    if (selLimite) {
      selLimite.addEventListener('change', function () {
        actualizarDesdeControles();
        cargar();
      });
    }

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        actualizarDesdeControles();
        cargar();
      });

      form.addEventListener('reset', function () {
        setTimeout(function () {
          actualizarDesdeControles();
          cargar();
        }, 0);
      });
    }

    if (pagPrev) {
      pagPrev.addEventListener('click', function () {
        estado.offset = Math.max(0, estado.offset - estado.limite);
        cargar();
      });
    }

    if (pagNext) {
      pagNext.addEventListener('click', function () {
        if (estado.offset + estado.limite < total) {
          estado.offset += estado.limite;
          cargar();
        }
      });
    }

    if (cont) {
      cont.addEventListener('click', function (e) {
        var b = e.target.closest
          ? e.target.closest('[data-anular]')
          : null;

        if (!b) return;

        abrirAnular(
          b.getAttribute('data-id'),
          b.getAttribute('data-codigo')
        );
      });
    }

    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === modal) {
          cerrarAnular();
        }
      });
    }

    if (btnCerrar) {
      btnCerrar.addEventListener('click', cerrarAnular);
    }

    if (btnCancelar) {
      btnCancelar.addEventListener('click', cerrarAnular);
    }

    document.addEventListener('keydown', manejarTeclado);

    if (formAnular) {
      formAnular.addEventListener('submit', confirmarAnulacion);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Carga y paginación                                                  */
  /* ------------------------------------------------------------------ */

  async function cargar(ajustarPagina) {
    var token = ++peticion;

    if (cont) {
      cont.innerHTML =
        '<div class="tabla-vacia">Cargando certificados…</div>';
    }

    if (resumen) {
      resumen.textContent = 'Consultando registros…';
    }

    try {
      var r = await A.listar({
        buscar: estado.buscar,
        estado: estado.estado,
        tipo: estado.tipo || null,
        limite: estado.limite,
        offset: estado.offset
      });

      if (token !== peticion) return;

      total = Number(r.total || 0);

      /*
       * Si una anulación deja vacía la página actual,
       * retroceder automáticamente a la última página disponible.
       */
      if (
        ajustarPagina &&
        estado.offset > 0 &&
        estado.offset >= total
      ) {
        estado.offset = total > 0
          ? Math.floor((total - 1) / estado.limite) * estado.limite
          : 0;

        cargar(false);
        return;
      }

      pintar(r.filas || []);
      sincronizarURL();

    } catch (err) {
      if (token !== peticion) return;

      Admin.error(err);

      if (cont) {
        cont.innerHTML =
          '<div class="tabla-vacia">No se pudieron cargar los certificados. ' +
          A.esc(A.mensajeError(err)) +
          '</div>';
      }

      if (resumen) {
        resumen.textContent = 'Error de consulta';
      }

      if (paginacion) {
        paginacion.hidden = true;
      }
    }
  }

  function pintar(filas) {
    if (resumen) {
      resumen.textContent = total === 1
        ? '1 certificado encontrado'
        : total + ' certificados encontrados';
    }

    if (!filas.length) {
      if (cont) {
        cont.innerHTML =
          '<div class="tabla-vacia">' +
          'No se encontraron certificados con los filtros seleccionados.<br>' +
          '<a href="certificado.html" ' +
          'style="color:var(--brand-700);text-decoration:underline">' +
          'Registrar un certificado</a></div>';
      }

      if (paginacion) {
        paginacion.hidden = true;
      }

      return;
    }

    var admin = sesion &&
      sesion.perfil &&
      sesion.perfil.rol === 'administrador';

    var html =
      '<div class="tabla-wrap"><table class="tabla-admin">' +
      '<thead><tr>' +
      '<th>Código</th>' +
      '<th>Titular</th>' +
      '<th>Programa / Curso</th>' +
      '<th>Emisión</th>' +
      '<th>Estado</th>' +
      '<th>Acciones</th>' +
      '</tr></thead><tbody>';

    html += filas.map(function (c) {
      var acciones =
        '<a class="btn btn--linea btn--sm" href="detalle.html?id=' +
        encodeURIComponent(c.id) +
        '">Ver</a>' +

        (c.estado !== 'anulado'
          ? '<a class="btn btn--linea btn--sm" href="certificado.html?id=' +
            encodeURIComponent(c.id) +
            '">Editar</a>'
          : '') +

        (admin && c.estado !== 'anulado'
          ? '<button class="btn btn--sm" type="button" ' +
            'style="background:#FBEAEA;color:#A32626" ' +
            'data-anular data-id="' + A.esc(c.id) +
            '" data-codigo="' + A.esc(c.codigo) +
            '">Anular</button>'
          : '');

      return '<tr>' +
        '<td class="celda-codigo">' + A.esc(c.codigo) + '</td>' +

        '<td><span class="celda-principal">' +
        A.esc(Admin.persona(c)) +
        '</span><span class="celda-sub">' +
        A.esc(c.tipo || '') +
        '</span></td>' +

        '<td>' + A.esc(c.programa || '—') + '</td>' +

        '<td>' +
        A.esc(c.fecha_emision ? Admin.fechaCorta(c.fecha_emision) : '—') +
        '</td>' +

        '<td>' + Admin.estadoChip(c.estado) + '</td>' +

        '<td><div class="acciones">' + acciones + '</div></td>' +
        '</tr>';
    }).join('');

    html += '</tbody></table></div>';

    if (cont) {
      cont.innerHTML = html;
    }

    if (paginacion) {
      paginacion.hidden = false;

      var desde = estado.offset + 1;
      var hasta = Math.min(estado.offset + estado.limite, total);

      if (pagInfo) {
        pagInfo.textContent =
          'Mostrando ' + desde + '–' + hasta + ' de ' + total;
      }

      if (pagPrev) {
        pagPrev.disabled = estado.offset <= 0;
      }

      if (pagNext) {
        pagNext.disabled =
          estado.offset + estado.limite >= total;
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Modal de anulación                                                  */
  /* ------------------------------------------------------------------ */

  function esAdministrador() {
    return !!(
      sesion &&
      sesion.perfil &&
      sesion.perfil.rol === 'administrador'
    );
  }

  function abrirAnular(id, codigo) {
    if (!modal || !esAdministrador() || !id) {
      return;
    }

    anularId = id;
    anularCodigo = codigo || '';
    anulando = false;

    elementoAnterior = document.activeElement;
    overflowAnterior = document.body.style.overflow;

    if (anularCodigoEl) {
      anularCodigoEl.textContent = anularCodigo;
    }

    if (anularMotivo) {
      anularMotivo.value = '';

      var campo = anularMotivo.closest('.campo');
      if (campo) {
        campo.classList.remove('es-error');
      }
    }

    if (btnConfirmar) {
      btnConfirmar.disabled = false;
      btnConfirmar.textContent = 'Confirmar anulación';
    }

    modal.hidden = false;
    document.body.style.overflow = 'hidden';

    if (anularMotivo) {
      anularMotivo.focus();
    } else if (btnCerrar) {
      btnCerrar.focus();
    }
  }

  function cerrarAnular() {
    if (!modal || modal.hidden || anulando) {
      return;
    }

    modal.hidden = true;
    document.body.style.overflow = overflowAnterior;

    anularId = '';
    anularCodigo = '';

    if (
      elementoAnterior &&
      typeof elementoAnterior.focus === 'function'
    ) {
      elementoAnterior.focus();
    }

    elementoAnterior = null;
  }

  function manejarTeclado(e) {
    if (!modal || modal.hidden) {
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      cerrarAnular();
      return;
    }

    if (e.key !== 'Tab') {
      return;
    }

    var selector =
      'button:not([disabled]), ' +
      'a[href], ' +
      'input:not([disabled]), ' +
      'select:not([disabled]), ' +
      'textarea:not([disabled]), ' +
      '[tabindex]:not([tabindex="-1"])';

    var elementos = Array.prototype.slice.call(
      modal.querySelectorAll(selector)
    ).filter(function (el) {
      return el.offsetWidth > 0 || el.offsetHeight > 0;
    });

    if (!elementos.length) {
      e.preventDefault();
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
  }

  /* ------------------------------------------------------------------ */
  /* Confirmación de anulación                                           */
  /* ------------------------------------------------------------------ */

  async function confirmarAnulacion(e) {
    e.preventDefault();

    if (anulando) return;

    if (!esAdministrador() || !anularId) {
      return;
    }

    var motivo = anularMotivo
      ? anularMotivo.value.trim()
      : '';

    var campo = anularMotivo
      ? anularMotivo.closest('.campo')
      : null;

    if (motivo.length < 5) {
      if (campo) {
        campo.classList.add('es-error');
      }

      if (anularMotivo) {
        anularMotivo.focus();
      }

      return;
    }

    if (campo) {
      campo.classList.remove('es-error');
    }

    anulando = true;

    if (btnConfirmar) {
      btnConfirmar.disabled = true;
      btnConfirmar.textContent = 'Anulando…';
    }

    try {
      await A.anular(anularId, motivo);

      /*
       * Se cierra el modal y se actualiza el listado.
       * La paginación se ajusta si la página quedó vacía.
       */
      modal.hidden = true;
      document.body.style.overflow = overflowAnterior;

      anularId = '';
      anularCodigo = '';

      if (
        elementoAnterior &&
        typeof elementoAnterior.focus === 'function'
      ) {
        elementoAnterior.focus();
      }

      elementoAnterior = null;

      Admin.toast(
        'Certificado anulado. La consulta pública ya muestra el nuevo estado.'
      );

      cargar(true);

    } catch (err) {
      Admin.error(err);

    } finally {
      anulando = false;

      if (btnConfirmar) {
        btnConfirmar.disabled = false;
        btnConfirmar.textContent = 'Confirmar anulación';
      }
    }
  }

})();