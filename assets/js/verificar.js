/* ==========================================================================
   verificar.js — Consulta pública de certificados
   Requiere: config.js, data.js, layout.js, main.js, html5-qrcode.min.js
   ========================================================================== */
(function () {
  'use strict';

  var C = window.CONFIG;
  var A = window.AMD;
  if (!C || !A) {
    var panel = document.querySelector('.verificar-panel');
    if (panel) panel.innerHTML = '<h2>No se pudo cargar el verificador</h2><p>Recargue la página o comuníquese con la institución.</p>';
    return;
  }

  var I = C.institucion || {};
  var form = document.getElementById('form-verificar');
  var campo = document.getElementById('campo-codigo');
  var input = document.getElementById('codigo');
  var errorEl = document.getElementById('codigo-error');
  var btn = document.getElementById('btn-consultar');
  var btnEscanear = document.getElementById('btn-escanear');
  var btnLimpiar = document.getElementById('btn-limpiar');
  var resultado = document.getElementById('resultado');
  var avisoDemo = document.getElementById('aviso-demo');

  var modal = document.getElementById('modal-qr');
  var qrEstado = document.getElementById('qr-estado');
  var qrCerrar = document.getElementById('qr-cerrar');
  var lector = null;
  var escaneando = false;
  var cerrando = false;
  var codigoActual = '';
  var focoAnterior = null;

  /* ------------------------------------------------------------------ */
  /* Utilidades                                                          */
  /* ------------------------------------------------------------------ */
  function esc(t) { return A.esc(t); }

  function setError(msg) {
    if (!campo || !errorEl) return;
    campo.classList.add('es-error');
    errorEl.textContent = msg || '';
    if (input) input.setAttribute('aria-invalid', 'true');
  }

  function limpiarError() {
    if (!campo || !errorEl) return;
    campo.classList.remove('es-error');
    errorEl.textContent = '';
    if (input) input.removeAttribute('aria-invalid');
  }

  function persona(r) {
    var ap = String(r.apellidos || '').trim();
    var no = String(r.nombres || '').trim();
    return [ap, no].filter(Boolean).join(', ') || '—';
  }

  function horas(v) {
    if (v === null || v === undefined || v === '') return '—';
    var n = Number(v);
    if (!isFinite(n) || n <= 0) return '—';
    return n.toLocaleString('es-PE') + ' horas académicas';
  }

  function periodo(r) {
    var ini = r.fecha_inicio ? A.fecha(r.fecha_inicio) : '';
    var fin = r.fecha_fin ? A.fecha(r.fecha_fin) : '';
    if (ini && fin) return ini + ' al ' + fin;
    return ini || fin || '—';
  }

  function ahora() { return A.fechaHora(new Date().toISOString()); }

  function encabezadoConstancia() {
    return '<div id="constancia-encabezado">' +
      '<img src="' + esc(I.logo || 'assets/img/logo.svg') + '" alt="' + esc(I.nombre || 'Amauta Divino Maestro') + '">' +
      '<h2>' + esc(I.nombreLargo || I.nombre) + '</h2>' +
      '<p>' + esc(I.resolucion || '') + ' &middot; Verificación oficial de certificados</p>' +
      '<p style="font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#7A1717">Constancia de verificación de certificado</p>' +
    '</div>';
  }

  function sello(estado) {
    if (String(estado).toLowerCase() === 'anulado') {
      return '<span class="sello-anulado">✕ Anulado</span>';
    }
    return '<span class="sello-valido">✓ Vigente</span>';
  }

  function pintar(tipo, html) {
    resultado.className = 'resultado resultado--' + tipo;
    resultado.innerHTML = html;
    resultado.setAttribute('aria-busy', 'false');
    void resultado.offsetWidth;
    resultado.classList.add('es-visible');
  }

  function pie(conImpresion) {
    var botones = '';
    if (conImpresion) {
      botones = '<div class="no-print" style="display:flex;gap:.5rem;flex-wrap:wrap">' +
        '<button class="btn btn--linea btn--sm" type="button" data-copiar>🔗 Copiar enlace</button>' +
        '<button class="btn btn--marca btn--sm" type="button" data-imprimir>🖨 Imprimir constancia</button>' +
      '</div>';
    }
    return '<div class="resultado__pie">' +
      '<small>Consulta realizada: ' + esc(ahora()) + ' · El resultado refleja la información registrada en el sistema al momento de la verificación.</small>' +
      botones +
    '</div>';
  }

  function filas(items) {
    return '<dl class="detalle-cert">' + items.map(function (it) {
      return '<div' + (it[2] ? ' class="ancho"' : '') + '><dt>' + esc(it[0]) + '</dt><dd>' + it[1] + '</dd></div>';
    }).join('') + '</dl>';
  }

  /* ------------------------------------------------------------------ */
  /* Validación de códigos y enlaces de verificación                     */
  /* ------------------------------------------------------------------ */
  function extraerCodigoEntrada(valor) {
    var texto = String(valor == null ? '' : valor).trim();
    if (!texto) return '';

    var patron = /^AMD-\d{4}-\d{6}$/i;

    // Aceptar directamente un código institucional completo.
    if (patron.test(texto)) return texto.toUpperCase();

    // Si no es un código, solo se admiten enlaces HTTP/HTTPS válidos.
    if (!/^https?:\/\//i.test(texto)) return '';

    try {
      var url = new URL(texto);
      var host = url.hostname.toLowerCase();
      var hostActual = window.location.hostname.toLowerCase();

      var hostInstitucional =
        host === 'amautadivinomaestro.edu.pe' ||
        host === 'www.amautadivinomaestro.edu.pe';

      var mismoOrigen = url.origin === window.location.origin;

      // En desarrollo local, aceptar únicamente el mismo equipo y host.
      var hostLocal =
        (host === 'localhost' || host === '127.0.0.1') &&
        host === hostActual;

      if (!hostInstitucional && !mismoOrigen && !hostLocal) return '';

      // El enlace debe dirigir específicamente al verificador.
      if (url.pathname.replace(/\/$/, '') !== '/verificar.html') return '';

      // En el dominio institucional, exigir HTTPS.
      if (hostInstitucional && url.protocol !== 'https:') return '';

      var codigo = url.searchParams.get('codigo') ||
                   url.searchParams.get('code') || '';

      codigo = String(codigo).trim();

      return patron.test(codigo) ? codigo.toUpperCase() : '';
    } catch (e) {
      return '';
    }
  }

  /* ------------------------------------------------------------------ */
  /* Estados del resultado                                               */
  /* ------------------------------------------------------------------ */
  function renderValido(r) {
    if (!r || !r.codigo) { renderNoEncontrado(r && r.codigo); return; }

    var items = [
      ['Código único', esc(r.codigo)],
      ['Titular', esc(persona(r))],
      ['Tipo de certificado', esc(r.tipo || '—')],
      ['Programa / Curso', esc(r.programa || '—')]
    ];

    if (r.descripcion) items.push(['Descripción', esc(r.descripcion), true]);

    items.push(
      ['Fecha de emisión', esc(r.fecha_emision ? A.fecha(r.fecha_emision) : '—')],
      ['Periodo de estudios', esc(periodo(r))],
      ['Horas académicas', esc(horas(r.horas_academicas))],
      ['N.º de registro', esc(r.numero_registro || '—')],
      ['Estado', sello('vigente'), true]
    );

    pintar('valido',
      '<div class="resultado__cab">' +
        '<div class="resultado__icono" aria-hidden="true">✓</div>' +
        '<div><h3>CERTIFICADO VÁLIDO</h3><p>Registro oficial encontrado y vigente</p></div>' +
      '</div>' +
      '<div class="resultado__cuerpo">' +
        encabezadoConstancia() +
        '<div class="resultado__alerta"><span aria-hidden="true">✔</span><div><strong>El certificado es auténtico.</strong> Se encuentra registrado en la base de datos institucional y mantiene plena validez.</div></div>' +
        filas(items) +
        pie(true) +
      '</div>'
    );
  }

  function renderAnulado(r) {
    var motivo = r.motivo_anulacion || r.anulado_motivo || r.motivo || 'No consignado en el registro público.';

    var items = [
      ['Código único', esc(r.codigo)],
      ['Titular', esc(persona(r))],
      ['Tipo de certificado', esc(r.tipo || '—')],
      ['Programa / Curso', esc(r.programa || '—')],
      ['Fecha de emisión', esc(r.fecha_emision ? A.fecha(r.fecha_emision) : '—')],
      ['Fecha de anulación', esc((r.fecha_anulacion || r.anulado_en) ? A.fechaHora(r.fecha_anulacion || r.anulado_en) : '—')],
      ['Motivo de anulación', esc(motivo), true],
      ['Estado', sello('anulado'), true]
    ];

    pintar('anulado',
      '<div class="resultado__cab">' +
        '<div class="resultado__icono" aria-hidden="true">✕</div>' +
        '<div><h3>CERTIFICADO ANULADO</h3><p>Documento sin validez institucional</p></div>' +
      '</div>' +
      '<div class="resultado__cuerpo">' +
        encabezadoConstancia() +
        '<div class="resultado__alerta"><span aria-hidden="true">⚠</span><div><strong>Este certificado fue anulado.</strong> No debe ser aceptado como documento oficial. Si usted recibió una copia impresa, verifique su procedencia antes de utilizarla.</div></div>' +
        filas(items) +
        pie(true) +
      '</div>'
    );
  }

  function renderNoEncontrado(codigo) {
    codigo = A.limpiarCodigo(codigo || '');

    pintar('no',
      '<div class="resultado__cab">' +
        '<div class="resultado__icono" aria-hidden="true">?</div>' +
        '<div><h3>CERTIFICADO NO ENCONTRADO</h3><p>No existe un registro con el código indicado</p></div>' +
      '</div>' +
      '<div class="resultado__cuerpo">' +
        '<div class="resultado__alerta"><span aria-hidden="true">⚠</span><div><strong>No se encontró el código ' + esc(codigo || '—') + '.</strong> Revise que esté escrito correctamente, sin espacios y con el formato completo (AMD-AÑO-NÚMERO).</div></div>' +
        '<ul class="lista-check">' +
          '<li>Confirme el código impreso debajo del QR del certificado.</li>' +
          '<li>Si escaneó el QR, verifique que el enlace corresponda a esta institución.</li>' +
          '<li>Si el problema persiste, comuníquese con la oficina de informes.</li>' +
        '</ul>' +
        '<div class="resultado__pie">' +
          '<small>Consulta realizada: ' + esc(ahora()) + '</small>' +
          '<div class="no-print" style="display:flex;gap:.5rem;flex-wrap:wrap">' +
            '<button class="btn btn--linea btn--sm" type="button" data-corregir>Corregir código</button>' +
            '<a class="btn btn--marca btn--sm" href="contacto.html">Solicitar ayuda</a>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderError(codigo, err) {
    var msg = A.mensajeError(err) || 'No se pudo completar la consulta.';

    pintar('error',
      '<div class="resultado__cab">' +
        '<div class="resultado__icono" aria-hidden="true">!</div>' +
        '<div><h3>NO SE PUDO VERIFICAR</h3><p>Ocurrió un problema al consultar el registro</p></div>' +
      '</div>' +
      '<div class="resultado__cuerpo">' +
        '<div class="resultado__alerta"><span aria-hidden="true">⚠</span><div>' + esc(msg) + '</div></div>' +
        '<p style="font-size:var(--t-sm);color:var(--ink-3);line-height:1.6">El código consultado fue <strong>' + esc(codigo || '—') + '</strong>. Verifique su conexión a internet e inténtelo nuevamente. Si el problema continúa, comuníquese con la institución.</p>' +
        '<div class="resultado__pie">' +
          '<small>Consulta realizada: ' + esc(ahora()) + '</small>' +
          '<div class="no-print" style="display:flex;gap:.5rem;flex-wrap:wrap">' +
            '<button class="btn btn--marca btn--sm" type="button" data-reintentar>Volver a intentar</button>' +
            '<a class="btn btn--linea btn--sm" href="contacto.html">Contactar</a>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------ */
  /* Consulta                                                            */
  /* ------------------------------------------------------------------ */
  function actualizarURL(codigo) {
    try {
      var url = 'verificar.html' + (codigo ? '?codigo=' + encodeURIComponent(codigo) : '');
      history.replaceState(null, '', url);
    } catch (e) { /* algunos navegadores restringen history en file:// */ }
  }

  function enfocarResultado() {
    try {
      resultado.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      resultado.focus({ preventScroll: true });
    } catch (e) {
      resultado.scrollIntoView();
      resultado.focus();
    }
  }

  async function consultar(valor, mover) {
    var codigo = extraerCodigoEntrada(valor);
    limpiarError();

    if (!codigo) {
      setError('Ingrese un código válido (AMD-AÑO-NÚMERO) o un enlace oficial de verificación de Amauta Divino Maestro.');
      if (input) input.focus();
      return;
    }

    codigoActual = codigo;
    if (input) input.value = codigo;

    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    btn.textContent = 'Consultando…';
    resultado.className = 'resultado';
    resultado.innerHTML = '';
    resultado.setAttribute('aria-busy', 'true');

    try {
      var r = await A.verificar(codigo);

      if (!r || r.encontrado === false || !r.codigo) {
        renderNoEncontrado(codigo);
      } else if (String(r.estado || '').toLowerCase() === 'anulado') {
        renderAnulado(r);
      } else {
        renderValido(r);
      }

      actualizarURL(codigo);
      if (mover !== false) setTimeout(enfocarResultado, 80);
    } catch (err) {
      renderError(codigo, err);
      actualizarURL(codigo);
      if (mover !== false) setTimeout(enfocarResultado, 80);
    } finally {
      btn.disabled = false;
      btn.removeAttribute('aria-busy');
      btn.textContent = 'Consultar';
    }
  }

  /* ------------------------------------------------------------------ */
  /* Aviso de modo demostración                                          */
  /* ------------------------------------------------------------------ */
  function mostrarAvisoDemo() {
    if (!A.demo || !avisoDemo) return;

    var ejemplos = [
      ['AMD-2026-000001', 'vigente'],
      ['AMD-2026-000002', 'anulado'],
      ['AMD-2025-000015', 'vigente']
    ];

    avisoDemo.innerHTML =
      '<div class="aviso-demo">' +
        '<span aria-hidden="true">🧪</span>' +
        '<div><strong>Modo demostración.</strong> Los datos son ficticios y se guardan únicamente en este navegador. ' +
        'Códigos de prueba: ' +
        ejemplos.map(function (e) {
          return '<button class="chip" type="button" data-codigo="' + esc(e[0]) + '">' + esc(e[0]) + ' (' + esc(e[1]) + ')</button>';
        }).join(' ') +
        '</div>' +
      '</div>';
  }

  /* ------------------------------------------------------------------ */
  /* Lector de QR                                                        */
  /* ------------------------------------------------------------------ */
  function setQrEstado(msg) {
    if (qrEstado) qrEstado.textContent = msg;
  }

  function detenerLector() {
    var l = lector;
    lector = null;
    escaneando = false;
    if (!l) return;

    try {
      l.stop().catch(function () {
        /* ya detenido */
      }).then(function () {
        try { l.clear(); } catch (e) { /* ignorar */ }
      });
    } catch (e) {
      try { l.clear(); } catch (e2) { /* ignorar */ }
    }
  }

  function cerrarEscaner(restaurarFoco) {
    if (!modal || modal.hidden) return;

    cerrando = true;
    detenerLector();
    modal.hidden = true;
    document.body.style.overflow = '';

    if (restaurarFoco !== false) {
      var foco = focoAnterior || btnEscanear;
      if (foco && typeof foco.focus === 'function') foco.focus();
    }

    setTimeout(function () { cerrando = false; }, 0);
  }

  function errorCamara(err) {
    var texto = (err && (err.message || err.name) || '').toLowerCase();

    if (/notallowed|permission|denied/.test(texto)) {
      setQrEstado('Permiso de cámara denegado. Habilite el acceso a la cámara en su navegador o ingrese el código manualmente.');
    } else if (/notfound|devicesnotfound|no camera|overconstrained/.test(texto)) {
      setQrEstado('No se detectó una cámara disponible en este dispositivo. Ingrese el código manualmente.');
    } else if (/secure|https/.test(texto)) {
      setQrEstado('La cámara requiere una conexión segura (HTTPS). Ingrese el código manualmente o abra el sitio con HTTPS.');
    } else {
      var detalle = err && (err.message || (typeof err === 'string' ? err : '')) || '';
      setQrEstado('No se pudo iniciar la cámara. Verifique que el navegador tenga permiso para usarla e ingrese el código manualmente.' + (detalle ? ' Detalle: ' + detalle : ''));
    }
  }

  function alLeerCodigo(texto) {
    if (cerrando) return;

    var codigo = extraerCodigoEntrada(texto);

    if (!codigo) {
      setQrEstado('El QR no contiene un código válido ni un enlace del verificador oficial de Amauta Divino Maestro.');
      return;
    }

    cerrando = true;
    detenerLector();

    if (modal) modal.hidden = true;
    document.body.style.overflow = '';

    if (input) input.value = codigo;
    consultar(codigo, true);

    setTimeout(function () { cerrando = false; }, 0);
  }

  function iniciarLector() {
    if (!window.Html5Qrcode) {
      setQrEstado('El lector de QR no está disponible. Ingrese el código impreso manualmente.');
      return;
    }

    if (lector) return;

    setQrEstado('Solicitando permiso para usar la cámara…');

    try {
      lector = new window.Html5Qrcode('lector-qr', { verbose: false });

      lector.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: function (vw, vh) {
            var m = Math.floor(Math.min(vw, vh) * 0.72);
            return { width: m, height: m };
          },
          aspectRatio: 1.0
        },
        function (texto) {
          if (!escaneando) return;
          alLeerCodigo(texto);
        },
        function () {
          /* errores de cuadro: se ignoran */
        }
      ).then(function () {
        if (modal && modal.hidden) {
          detenerLector();
          return;
        }

        escaneando = true;
        setQrEstado('Coloque el código QR del certificado dentro del recuadro.');
      }).catch(function (err) {
        detenerLector();
        errorCamara(err);
      });
    } catch (err) {
      detenerLector();
      errorCamara(err);
    }
  }

  function abrirEscaner() {
    if (!modal) return;

    focoAnterior = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';

    if (qrCerrar) qrCerrar.focus();

    if (!window.isSecureContext) {
      setQrEstado('La cámara solo funciona en conexiones seguras (HTTPS) o en localhost. Ingrese el código manualmente o abra el sitio con HTTPS.');
      return;
    }

    iniciarLector();
  }

  /* ------------------------------------------------------------------ */
  /* Eventos                                                             */
  /* ------------------------------------------------------------------ */
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      consultar(input ? input.value : '', true);
    });
  }

  if (input) {
    input.addEventListener('input', limpiarError);

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') limpiarError();
    });
  }

  if (btnLimpiar) {
    btnLimpiar.addEventListener('click', function () {
      if (input) {
        input.value = '';
        input.focus();
      }

      limpiarError();
      resultado.className = 'resultado';
      resultado.innerHTML = '';
      codigoActual = '';
      actualizarURL('');
    });
  }

  if (btnEscanear) {
    btnEscanear.addEventListener('click', abrirEscaner);
  }

  if (qrCerrar) {
    qrCerrar.addEventListener('click', function () {
      cerrarEscaner(true);
    });
  }

  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) cerrarEscaner(true);
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal && !modal.hidden) {
      cerrarEscaner(true);
    }
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && modal && !modal.hidden) {
      cerrarEscaner(false);
    }
  });

  window.addEventListener('pagehide', function () {
    if (lector) detenerLector();
  });

  if (avisoDemo) {
    avisoDemo.addEventListener('click', function (e) {
      var boton = e.target.closest ? e.target.closest('[data-codigo]') : null;
      if (!boton) return;

      var codigo = boton.getAttribute('data-codigo');
      if (input) input.value = codigo;

      consultar(codigo, true);
    });
  }

  if (resultado) {
    resultado.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;

      if (t.closest('[data-imprimir]')) {
        window.print();
        return;
      }

      if (t.closest('[data-reintentar]')) {
        consultar(codigoActual, true);
        return;
      }

      if (t.closest('[data-corregir]')) {
        if (input) {
          input.focus();
          input.select();
        }
        return;
      }

      if (t.closest('[data-copiar]')) {
        var enlace = A.urlVerificacion(codigoActual);

        copiar(enlace).then(function () {
          if (window.toast) window.toast('Enlace de verificación copiado.');
        }).catch(function () {
          if (window.toast) window.toast('No se pudo copiar el enlace. Copie la dirección desde la barra del navegador.');
        });
      }
    });
  }

  function copiar(texto) {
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
        document.body.removeChild(ta);

        ok ? resolve() : reject(new Error('copy'));
      } catch (e) {
        reject(e);
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Inicio                                                              */
  /* ------------------------------------------------------------------ */
  mostrarAvisoDemo();

  try {
    var params = new URLSearchParams(location.search);
    var inicial = params.get('codigo') || params.get('code') || '';

    if (inicial) {
      if (input) input.value = inicial;
      consultar(inicial, true);
    }
  } catch (e) {
    /* URLSearchParams no disponible */
  }
})();