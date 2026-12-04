/* ==========================================================================
   main.js — Contadores, barras, acordeones y formularios
   No controla visibilidad (CSS lo hace)
   ========================================================================== */
(function () {
  'use strict';
  var C = window.CONFIG || {};
  var I = C.institucion || {};

  /* CONTADORES */
  function animarContador(el) {
    var fin = parseFloat(el.dataset.contador) || 0;
    var suf = el.dataset.sufijo || '';
    var t0 = performance.now();
    function paso(t) {
      var p = Math.min((t - t0) / 1400, 1);
      var v = Math.floor(fin * (1 - Math.pow(1 - p, 3)));
      el.textContent = v.toLocaleString('es-PE') + suf;
      if (p < 1) requestAnimationFrame(paso);
      else el.textContent = fin.toLocaleString('es-PE') + suf;
    }
    requestAnimationFrame(paso);
  }

  var contadores = document.querySelectorAll('[data-contador]');
  if ('IntersectionObserver' in window) {
    var obsCont = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { animarContador(e.target); obsCont.unobserve(e.target); }
      });
    }, { threshold: .5 });
    contadores.forEach(function (el) { obsCont.observe(el); });
  } else {
    contadores.forEach(animarContador);
  }

  /* BARRAS */
  var barras = document.querySelectorAll('.barra__relleno');
  if ('IntersectionObserver' in window) {
    var obsBar = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.style.width = (e.target.dataset.valor || 0) + '%';
          obsBar.unobserve(e.target);
        }
      });
    }, { threshold: .4 });
    barras.forEach(function (b) { obsBar.observe(b); });
  } else {
    barras.forEach(function (b) { b.style.width = (b.dataset.valor || 0) + '%'; });
  }

  /* ACORDEONES */
  function abrirPanel(item) {
    var panel = item.querySelector('.acordeon__panel');
    var btn = item.querySelector('.acordeon__btn');
    item.classList.add('es-abierto');
    panel.style.maxHeight = panel.scrollHeight + 'px';
    btn.setAttribute('aria-expanded', 'true');
    panel.addEventListener('transitionend', function libre(ev) {
      if (ev.propertyName !== 'max-height') return;
      if (item.classList.contains('es-abierto')) panel.style.maxHeight = 'none';
      panel.removeEventListener('transitionend', libre);
    });
  }
  function cerrarPanel(item) {
    var panel = item.querySelector('.acordeon__panel');
    var btn = item.querySelector('.acordeon__btn');
    if (panel.style.maxHeight === 'none') panel.style.maxHeight = panel.scrollHeight + 'px';
    requestAnimationFrame(function () {
      item.classList.remove('es-abierto');
      panel.style.maxHeight = '0px';
      btn.setAttribute('aria-expanded', 'false');
    });
  }
  document.querySelectorAll('.acordeon').forEach(function (grupo) {
    grupo.querySelectorAll('.acordeon__btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = btn.closest('.acordeon__item');
        var abierto = item.classList.contains('es-abierto');
        grupo.querySelectorAll('.acordeon__item.es-abierto').forEach(cerrarPanel);
        if (!abierto) abrirPanel(item);
      });
    });
  });

  /* TOAST */
  var cajaToast = null;
  window.toast = function (msg) {
    if (!cajaToast) {
      cajaToast = document.createElement('div');
      cajaToast.className = 'toast';
      cajaToast.setAttribute('role', 'status');
      document.body.appendChild(cajaToast);
    }
    cajaToast.textContent = msg;
    cajaToast.classList.add('es-visible');
    clearTimeout(cajaToast._t);
    cajaToast._t = setTimeout(function () { cajaToast.classList.remove('es-visible'); }, 4200);
  };

  /* FORMULARIOS */
  function marcar(campo, malo, mensaje) {
    var caja = campo.closest('.campo');
    if (caja) caja.classList.toggle('es-error', malo);
    campo.setAttribute('aria-invalid', String(malo));
    var errEl = caja && caja.querySelector('.campo__error');
    if (errEl && malo && mensaje) errEl.textContent = mensaje;
  }

  function validar(form) {
    var ok = true, primero = null;
    form.querySelectorAll('[required]').forEach(function (c) {
      var malo = false, mensaje = '';
      var v = String(c.value || '').trim();
      if (!v) { malo = true; mensaje = 'Este campo es obligatorio.'; }
      else if (c.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
        malo = true; mensaje = 'Ingresa un correo válido.';
      }
      else if (c.type === 'tel' && v.replace(/\D/g, '').length < 6) {
        malo = true; mensaje = 'Ingresa un celular válido.';
      }
      else if (c.name === 'DNI' && !/^\d{8}$/.test(v)) {
        malo = true; mensaje = 'El DNI debe tener 8 dígitos.';
      }
      marcar(c, malo, mensaje);
      if (malo) { ok = false; if (!primero) primero = c; }
    });
    if (primero) primero.focus();
    return ok;
  }

  document.querySelectorAll('form[data-form]').forEach(function (form) {
    form.setAttribute('novalidate', 'novalidate');
    form.querySelectorAll('input,textarea,select').forEach(function (c) {
      c.addEventListener('input', function () { marcar(c, false); });
      c.addEventListener('change', function () { marcar(c, false); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.dataset.enviando === '1') return;
      if (!validar(form)) { if (window.toast) window.toast('Revisa los campos marcados en rojo.'); return; }

      var datos = new FormData(form);
      var lineas = [];
      datos.forEach(function (v, k) {
        if (k.charAt(0) === '_') return;
        if (!String(v).trim()) return;
        lineas.push('• ' + k + ': ' + v);
      });
      var titulo = form.dataset.titulo || 'Nueva solicitud';
      var texto = '*' + titulo + '*\n\n' + lineas.join('\n') + '\n\n— Enviado desde ' + (I.nombre || '');
      var url = 'https://wa.me/' + I.whatsapp + '?text=' + encodeURIComponent(texto);
      var btn = form.querySelector('button[type="submit"]');
      var original = btn ? btn.innerHTML : '';
      form.dataset.enviando = '1';
      if (btn) { btn.disabled = true; btn.textContent = 'Abriendo WhatsApp...'; }
      window.open(url, '_blank', 'noopener');
      setTimeout(function () {
        form.dataset.enviando = '0';
        if (btn) { btn.disabled = false; btn.innerHTML = original; }
        if (window.toast) window.toast('¡Listo! Abrimos WhatsApp con tu mensaje.');
        form.reset();
        form.querySelectorAll('.campo').forEach(function (c) { c.classList.remove('es-error'); });
      }, 700);
    });
  });
})();