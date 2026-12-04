/* ==========================================================================
   admin-detalle.js — Detalle, QR, impresión y anulación de certificados
   Requiere: config.js, data.js, admin.js, qrcode.min.js
   ========================================================================== */
(function () {
  'use strict';

  var A = window.AMD;
  var Admin = window.Admin;
  var C = window.CONFIG;

  var sesion = null;
  var cert = null;
  var esAdmin = false;
  var urlVerif = '';
  var firmas = [];

  var vista = document.getElementById('plantilla-vista');
  var impresion = document.getElementById('plantilla-impresion');
  var marco = document.getElementById('preview-marco');
  var lienzo = document.getElementById('preview-lienzo');
  var papel = document.getElementById('papel');
  var orientacion = document.getElementById('orientacion');
  var estiloPagina = document.getElementById('estilo-pagina');
  var btnImprimir = document.getElementById('btn-imprimir');
  var modal = document.getElementById('modal-anular');
  var formAnular = document.getElementById('form-anular');
  var motivo = document.getElementById('anular-motivo');
  var campoMotivo = document.getElementById('campo-anular-motivo');
  var btnAbrirAnular = document.getElementById('btn-abrir-anular');

  (async function () {
    var p = Admin.parametros();
    var id = p ? (p.get('id') || '') : '';

    sesion = await Admin.iniciar('certificados', 'Detalle del certificado');

    if (!sesion) return;

    esAdmin = sesion.perfil.rol === 'administrador';
    firmas = firmasValidas();

    enlazarEventos();

    if (!id) {
      mostrarError('No se indicó el certificado que desea consultar. Vuelva al listado y seleccione un registro.');
      return;
    }

    await cargar(id);
  })();

  function firmasValidas() {
    var lista = (C.certificados && Array.isArray(C.certificados.firmas))
      ? C.certificados.firmas
      : [];

    return lista.filter(function (f) {
      if (typeof f === 'string') return f.trim().length > 0;

      return f && String(f.nombre || '').trim().length > 0;
    });
  }

  function enlazarEventos() {
    if (papel) papel.addEventListener('change', actualizarPagina);
    if (orientacion) orientacion.addEventListener('change', actualizarPagina);

    if (btnImprimir) {
      btnImprimir.addEventListener('click', imprimir);
    }

    if (btnAbrirAnular) {
      btnAbrirAnular.addEventListener('click', abrirAnular);
    }

    if (document.getElementById('btn-descargar-qr')) {
      document.getElementById('btn-descargar-qr').addEventListener('click', function () {
        if (!cert) return;

        Admin.descargarQR(
          document.getElementById('qr-certificado'),
          cert.codigo
        );
      });
    }

    if (document.getElementById('btn-copiar-enlace')) {
      document.getElementById('btn-copiar-enlace').addEventListener('click', function () {
        if (!urlVerif) return;

        Admin.copiar(urlVerif).then(function () {
          Admin.toast('Enlace de verificación copiado al portapapeles.');
        }).catch(function () {
          Admin.toast('No se pudo copiar el enlace. Selecciónelo manualmente.', 'error');
        });
      });
    }

    if (formAnular) {
      formAnular.addEventListener('submit', confirmarAnulacion);
    }

    if (document.getElementById('anular-cerrar')) {
      document.getElementById('anular-cerrar').addEventListener('click', cerrarAnular);
    }

    if (document.getElementById('anular-cancelar')) {
      document.getElementById('anular-cancelar').addEventListener('click', cerrarAnular);
    }

    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === modal) cerrarAnular();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal && !modal.hidden) {
        cerrarAnular();
      }
    });

    var t = null;

    window.addEventListener('resize', function () {
      clearTimeout(t);
      t = setTimeout(ajustarVista, 150);
    });
  }

  async function cargar(id) {
    try {
      cert = await A.obtener(id);
    } catch (err) {
      mostrarError(A.mensajeError(err));
      return;
    }

    urlVerif = A.urlVerificacion(cert.codigo);

    pintar();
    cargarHistorial();
  }

  function pintar() {
    var alerta = document.getElementById('detalle-alerta');

    if (alerta) alerta.classList.remove('es-visible');

    document.getElementById('detalle-contenido').hidden = false;

    if (btnImprimir) btnImprimir.disabled = false;

    var titulo = document.getElementById('detalle-titulo');
    var sub = document.getElementById('detalle-sub');

    if (titulo) titulo.textContent = 'Certificado ' + cert.codigo;

    if (sub) {
      sub.textContent = Admin.persona(cert) + ' · ' + (cert.tipo || 'Sin tipo');
    }

    document.title = cert.codigo + ' | Panel administrativo ADM';

    var editar = document.getElementById('link-editar');

    if (editar) {
      editar.href = 'certificado.html?id=' + encodeURIComponent(cert.id);
      editar.hidden = cert.estado === 'anulado';
    }

    pintarResumen();
    pintarDatos();
    pintarQr();
    pintarPlantilla();

    var panelAnular = document.getElementById('panel-anular');

    if (panelAnular) {
      panelAnular.hidden = !(esAdmin && cert.estado !== 'anulado');
    }

    var avisoFirmas = document.getElementById('aviso-firmas');

    if (avisoFirmas) {
      avisoFirmas.hidden = firmas.length > 0;
    }

    setTimeout(actualizarPagina, 30);
  }

  function pintarResumen() {
    var chip = document.getElementById('chip-estado');

    if (chip) {
      chip.innerHTML = Admin.estadoChip(cert.estado);
    }

    texto('info-creado-por', cert.creado_por_nombre || '—');
    texto('info-creado-en', A.fechaHora(cert.creado_en));
    texto('info-actualizado', A.fechaHora(cert.actualizado_en || cert.creado_en));

    var bloque = document.getElementById('bloque-anulado');

    if (bloque) {
      bloque.hidden = cert.estado !== 'anulado';
    }

    texto('info-anulado-por', cert.anulado_por_nombre || '—');
    texto('info-anulado-en', A.fechaHora(cert.anulado_en));
    texto('info-motivo', cert.anulado_motivo || '—');
  }

  function pintarDatos() {
    var caja = document.getElementById('detalle-datos');

    if (!caja) return;

    var filas = [
      ['Código único', '<span class="celda-codigo">' + A.esc(cert.codigo) + '</span>'],
      ['Estado', Admin.estadoChip(cert.estado)],
      ['Tipo de certificado', A.esc(cert.tipo || '—')],
      ['Apellidos y nombres', A.esc(Admin.persona(cert))],
      ['DNI <em style="font-style:normal;font-weight:400;color:var(--ink-4)">(uso interno)</em>', A.esc(cert.dni || 'No registrado')],
      ['Programa, curso o capacitación', A.esc(cert.programa || '—')],
      ['Fecha de inicio', A.fecha(cert.fecha_inicio)],
      ['Fecha de fin', A.fecha(cert.fecha_fin)],
      ['Fecha de emisión', A.fecha(cert.fecha_emision)],
      ['Horas académicas', cert.horas_academicas ? A.esc(cert.horas_academicas) + ' horas' : 'No registradas'],
      ['N.º de registro', A.esc(cert.numero_registro || 'No registrado')],
      ['Registrado por', A.esc(cert.creado_por_nombre || '—')]
    ];

    var html = filas.map(function (f) {
      return '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>';
    }).join('');

    if (cert.descripcion) {
      html += '<div class="ancho"><dt>Descripción</dt><dd>' +
        A.esc(cert.descripcion) + '</dd></div>';
    }

    if (cert.estado === 'anulado') {
      html += '<div class="ancho"><dt>Motivo de anulación</dt><dd style="color:#A32626">' +
        A.esc(cert.anulado_motivo || '—') + '</dd></div>';
    }

    caja.innerHTML = html;
  }

  function pintarQr() {
    texto('qr-codigo', cert.codigo);

    var enlace = document.getElementById('link-verificar');

    if (enlace) {
      enlace.href = urlVerif;
    }

    Admin.qr(
      document.getElementById('qr-certificado'),
      urlVerif,
      176
    );
  }

  function pintarPlantilla() {
    if (!vista) return;

    vista.innerHTML = contenidoPlantilla();

    Admin.qr(
      vista.querySelector('.qr-destino'),
      urlVerif,
      126
    );
  }

  function contenidoPlantilla() {
    var inst = C.institucion || {};

    var nombreLargo = inst.nombreLargo || inst.nombre ||
      'Instituto de Alta Formación Técnica Superior';

    var resolucion = inst.resolucion || '';
    var tipo = cert.tipo || 'Certificado';

    var titular = [cert.apellidos, cert.nombres]
      .filter(Boolean)
      .join(' ')
      .toUpperCase();

    var anulado = cert.estado === 'anulado';

    var textoCertificado = String(cert.descripcion || '').trim() ||
      'Por haber concluido satisfactoriamente el programa académico detallado a continuación.';

    var meta = '';

    meta += '<div><span>Fecha de emisión</span><strong>' +
      A.esc(A.fecha(cert.fecha_emision)) + '</strong></div>';

    if (cert.fecha_inicio && cert.fecha_fin) {
      meta += '<div><span>Periodo</span><strong>' +
        A.esc(A.fecha(cert.fecha_inicio)) + ' – ' +
        A.esc(A.fecha(cert.fecha_fin)) + '</strong></div>';
    }

    if (cert.horas_academicas) {
      meta += '<div><span>Horas académicas</span><strong>' +
        A.esc(cert.horas_academicas) + '</strong></div>';
    }

    if (cert.numero_registro) {
      meta += '<div><span>N.º de registro</span><strong>' +
        A.esc(cert.numero_registro) + '</strong></div>';
    }

    var firmasHtml = firmas.map(function (f) {
      var nombre = typeof f === 'string' ? f : f.nombre;
      var cargo = typeof f === 'string' ? '' : (f.cargo || '');

      return '<div class="plantilla__firma"><strong>' +
        A.esc(nombre) + '</strong>' +
        (cargo ? '<span>' + A.esc(cargo) + '</span>' : '') +
        '</div>';
    }).join('');

    if (!firmasHtml) {
      firmasHtml = '<div class="plantilla__firma"><strong>Firma autorizada</strong>' +
        '<span>Pendiente de configuración institucional</span></div>';
    }

    return '' +
      '<div class="plantilla__marca">' +
        '<img src="../assets/img/logo.svg" alt="Logo institucional">' +
        '<div>' +
          '<strong>' + A.esc(nombreLargo) + '</strong>' +
          '<span>' +
            A.esc([
              inst.direccion,
              inst.distrito,
              inst.provincia,
              inst.region
            ].filter(Boolean).join(' · ')) +
          '</span>' +
          (resolucion ? '<small>' + A.esc(resolucion) + '</small>' : '') +
        '</div>' +
      '</div>' +
      (anulado
        ? '<div class="plantilla__aviso">DOCUMENTO ANULADO — SIN VALIDEZ INSTITUCIONAL</div>'
        : '') +
      '<div class="plantilla__cuerpo">' +
        '<div class="plantilla__tipo">' + A.esc(tipo) + '</div>' +
        '<h1 class="plantilla__titulo">Certificado</h1>' +
        '<p class="plantilla__otorga">Se otorga el presente certificado a</p>' +
        '<h2 class="plantilla__nombre">' +
          A.esc(titular || 'Titular no registrado') +
        '</h2>' +
        '<div class="plantilla__linea"></div>' +
        '<p class="plantilla__texto">' + A.esc(textoCertificado) + '</p>' +
        '<p class="plantilla__programa">' + A.esc(cert.programa || '') + '</p>' +
        '<div class="plantilla__meta">' + meta + '</div>' +
      '</div>' +
      '<div class="plantilla__pie">' +
        '<div class="plantilla__qr">' +
          '<div class="qr-destino"></div>' +
          '<small>Escanee para verificar la autenticidad</small>' +
          '<strong>' + A.esc(cert.codigo) + '</strong>' +
        '</div>' +
        '<div class="plantilla__firmas">' + firmasHtml + '</div>' +
      '</div>' +
      '<div class="plantilla__legal">' +
        '<span>' + A.esc(nombreLargo) +
          (resolucion ? ' · ' + A.esc(resolucion) : '') +
        '</span>' +
        '<span>Autenticidad verificable en el portal institucional con el código ' +
          A.esc(cert.codigo) + '.</span>' +
      '</div>';
  }

  function clasesPlantilla() {
    var carta = papel && papel.value === 'carta';
    var horiz = orientacion && orientacion.value === 'horizontal';
    var anulado = cert && cert.estado === 'anulado';

    return 'plantilla' +
      (carta ? ' plantilla--carta' : '') +
      (horiz ? ' plantilla--horizontal' : '') +
      (anulado ? ' plantilla--anulado' : '');
  }

  function actualizarPagina() {
    if (!vista) return;

    var clase = clasesPlantilla();

    vista.className = clase;

    var carta = clase.indexOf('plantilla--carta') !== -1;
    var horiz = clase.indexOf('plantilla--horizontal') !== -1;

    var anchoMm = carta ? 216 : 210;
    var altoMm = carta ? 279 : 297;

    if (horiz) {
      var tmp = anchoMm;
      anchoMm = altoMm;
      altoMm = tmp;
    }

    texto(
      'preview-dim',
      (carta ? 'Carta' : 'A4') +
      ' · ' +
      (horiz ? 'horizontal' : 'vertical') +
      ' · ' +
      anchoMm +
      ' × ' +
      altoMm +
      ' mm'
    );

    if (estiloPagina) {
      estiloPagina.textContent =
        '@page{size:' + anchoMm + 'mm ' + altoMm + 'mm;margin:0}';
    }

    ajustarVista();
  }

  function ajustarVista() {
    if (!vista || !marco || !lienzo || !cert) return;

    var carta = vista.classList.contains('plantilla--carta');
    var horiz = vista.classList.contains('plantilla--horizontal');

    var anchoMm = carta ? 216 : 210;
    var altoMm = carta ? 279 : 297;

    if (horiz) {
      var tmp = anchoMm;
      anchoMm = altoMm;
      altoMm = tmp;
    }

    var pxAncho = anchoMm * 96 / 25.4;
    var pxAlto = altoMm * 96 / 25.4;

    var disponible = lienzo.clientWidth -
      (window.innerWidth <= 520 ? 22 : 42);

    var escala = disponible > 120
      ? Math.min(1, disponible / pxAncho)
      : 1;

    marco.style.width = Math.round(pxAncho * escala) + 'px';
    marco.style.height = Math.round(pxAlto * escala) + 'px';

    vista.style.transform = 'scale(' + escala + ')';
    vista.style.transformOrigin = 'top left';
  }

  function imprimir() {
    if (!cert) return;

    if (!firmas.length) {
      Admin.toast(
        'No hay firmas autorizadas configuradas. Complete config.js antes de imprimir documentos oficiales.',
        'error'
      );
    }

    impresion.className = clasesPlantilla();
    impresion.innerHTML = contenidoPlantilla();
    impresion.style.transform = 'none';

    Admin.qr(
      impresion.querySelector('.qr-destino'),
      urlVerif,
      126
    );

    actualizarPagina();

    setTimeout(function () {
      window.print();
    }, 180);
  }

  /* ------------------------------------------------------------------ */
  /* Historial de auditoría                                              */
  /* ------------------------------------------------------------------ */

  async function cargarHistorial() {
    var caja = document.getElementById('detalle-historial');

    if (!caja) return;

    caja.innerHTML = '<li><strong>Cargando historial…</strong></li>';

    try {
      var filas = await A.historial(cert.id);
      pintarHistorial(filas || []);
    } catch (err) {
      caja.innerHTML =
        '<li><strong>No se pudo cargar el historial</strong><p>' +
        A.esc(A.mensajeError(err)) +
        '</p></li>';
    }
  }

  function pintarHistorial(filas) {
    var caja = document.getElementById('detalle-historial');

    if (!caja) return;

    if (!filas.length) {
      caja.innerHTML =
        '<li><strong>Sin movimientos registrados</strong>' +
        '<p>No se encontraron eventos de auditoría.</p></li>';

      return;
    }

    caja.innerHTML = filas.map(function (h) {
      var detalleHtml = '';

      var d = h.detalle || {};

      if (h.accion === 'anulado' && d.motivo) {
        detalleHtml = '<p>Motivo: ' + A.esc(d.motivo) + '</p>';
      } else if (h.accion === 'actualizado') {
        detalleHtml = detalleActualizacion(d);
      } else if (h.accion === 'creado') {
        var textoCreacion = d.codigo
          ? 'Código asignado: ' + d.codigo + '.'
          : 'Registro inicial del certificado.';

        detalleHtml = '<p>' + A.esc(textoCreacion) + '</p>';
      }

      return '<li class="historial__item">' +
        '<strong>' + A.esc(Admin.etiquetaAccion(h.accion)) + '</strong>' +
        '<time datetime="' + A.esc(h.realizado_en || '') + '">' +
          A.esc(A.fechaHora(h.realizado_en)) +
          ' · ' +
          A.esc(h.realizado_por_nombre || 'Usuario no identificado') +
        '</time>' +
        detalleHtml +
        '</li>';
    }).join('');
  }

  function detalleActualizacion(detalle) {
    var anterior = detalle.anterior || {};
    var nuevo = detalle.nuevo || {};
    var campos = Array.isArray(detalle.campos) ? detalle.campos : [];

    // Compatibilidad con registros históricos anteriores.
    if (!campos.length || !detalle.anterior || !detalle.nuevo) {
      return '<p>' +
        (campos.length
          ? 'Campos modificados: ' + A.esc(campos.join(', ')) + '.'
          : 'Se actualizaron los datos del certificado.') +
        '</p>';
    }

    var html = '<div class="historial__cambios">';

    html += '<p class="historial__resumen">Campos modificados:</p>';
    html += '<ul class="historial__lista-cambios">';

    campos.forEach(function (campo) {
      var etiqueta = etiquetaCampo(campo);
      var valorAnterior = formatearValor(campo, anterior[campo]);
      var valorNuevo = formatearValor(campo, nuevo[campo]);

      html += '<li>' +
        '<strong>' + A.esc(etiqueta) + ':</strong> ' +
        '<span class="historial__valor-anterior">' +
          A.esc(valorAnterior) +
        '</span>' +
        '<span class="historial__flecha" aria-hidden="true"> → </span>' +
        '<span class="historial__valor-nuevo">' +
          A.esc(valorNuevo) +
        '</span>' +
        '</li>';
    });

    html += '</ul>';
    html += '</div>';

    return html;
  }

  function etiquetaCampo(campo) {
    var etiquetas = {
      tipo_id: 'Tipo de certificado',
      dni: 'DNI',
      apellidos: 'Apellidos',
      nombres: 'Nombres',
      programa: 'Programa, curso o capacitación',
      descripcion: 'Descripción',
      fecha_inicio: 'Fecha de inicio',
      fecha_fin: 'Fecha de finalización',
      fecha_emision: 'Fecha de emisión',
      horas_academicas: 'Horas académicas',
      numero_registro: 'Número de registro'
    };

    return etiquetas[campo] || campo;
  }

  function formatearValor(campo, valor) {
    if (valor === null || valor === undefined || valor === '') {
      return 'Sin dato';
    }

    if (
      campo === 'fecha_inicio' ||
      campo === 'fecha_fin' ||
      campo === 'fecha_emision'
    ) {
      return A.fecha(valor);
    }

    if (campo === 'horas_academicas') {
      return String(valor) + ' horas';
    }

    if (campo === 'tipo_id') {
      return String(valor);
    }

    return String(valor);
  }

  /* ------------------------------------------------------------------ */
  /* Anulación                                                           */
  /* ------------------------------------------------------------------ */

  function abrirAnular() {
    if (!modal || !cert) return;

    texto('anular-codigo', cert.codigo);

    motivo.value = '';

    campoMotivo.classList.remove('es-error');

    modal.hidden = false;

    setTimeout(function () {
      motivo.focus();
    }, 60);
  }

  function cerrarAnular() {
    if (!modal) return;

    modal.hidden = true;

    if (btnAbrirAnular) {
      btnAbrirAnular.focus();
    }
  }

  async function confirmarAnulacion(e) {
    e.preventDefault();

    var textoMotivo = String(motivo.value || '').trim();

    if (textoMotivo.length < 5) {
      campoMotivo.classList.add('es-error');
      motivo.focus();
      return;
    }

    campoMotivo.classList.remove('es-error');

    var btn = document.getElementById('anular-confirmar');

    if (btn) {
      btn.dataset.texto = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Anulando…';
    }

    try {
      await A.anular(cert.id, textoMotivo);

      modal.hidden = true;

      Admin.toast(
        'Certificado anulado. La consulta pública mostrará el estado ANULADO.'
      );

      cert = await A.obtener(cert.id);

      pintar();
      cargarHistorial();

    } catch (err) {
      Admin.toast(A.mensajeError(err), 'error');

      if (btn) {
        btn.disabled = false;
        btn.textContent = btn.dataset.texto || 'Confirmar anulación';
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Utilidades                                                          */
  /* ------------------------------------------------------------------ */

  function texto(id, valor) {
    var el = document.getElementById(id);

    if (el) {
      el.textContent = valor == null ? '—' : String(valor);
    }
  }

  function mostrarError(msg) {
    var alerta = document.getElementById('detalle-alerta');

    if (alerta) {
      alerta.textContent = msg;
      alerta.classList.add('es-visible');
    }

    var contenido = document.getElementById('detalle-contenido');

    if (contenido) {
      contenido.hidden = true;
    }

    if (btnImprimir) {
      btnImprimir.disabled = true;
    }
  }

})();