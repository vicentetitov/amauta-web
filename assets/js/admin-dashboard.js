/* ==========================================================================
   admin-dashboard.js — Resumen y últimos certificados
   ========================================================================== */
(function () {
  'use strict';
  var A = window.AMD;
  var Admin = window.Admin;

  (async function () {
    var sesion = await Admin.iniciar('inicio', 'Resumen');
    if (!sesion) return;

    var p = Admin.parametros();
    if (p && p.get('denegado') === '1') {
      Admin.toast('No tiene permisos para acceder a esa sección.', 'error');
      try { history.replaceState(null, '', 'index.html'); } catch (e) { /* ignore */ }
    }

    var bienvenida = document.getElementById('admin-bienvenida');
    if (bienvenida) {
      bienvenida.textContent = 'Hola, ' + (sesion.perfil.nombres || 'usuario') +
        '. Este es el estado actual de los certificados institucionales.';
    }

    try {
      var datos = await Promise.all([
        A.estadisticas(),
        A.listar({ limite: 6, offset: 0 })
      ]);
      pintarKpis(datos[0], sesion.perfil.rol);
      pintarRecientes(datos[1].filas || []);
    } catch (err) {
      Admin.error(err);
      var recientes = document.getElementById('admin-recientes');
      if (recientes) recientes.innerHTML = '<div class="tabla-vacia">No se pudieron cargar los datos. ' + A.esc(A.mensajeError(err)) + '</div>';
    }
  })();

  function numero(v) {
    return Number(v || 0).toLocaleString('es-PE');
  }

  function pintarKpis(k, rol) {
    var caja = document.getElementById('admin-kpis');
    if (!caja) return;
    var html =
      '<div class="kpi"><div class="kpi__etq">Total registrados</div><strong>' + numero(k.total) + '</strong><small>Certificados en el sistema</small></div>' +
      '<div class="kpi kpi--ok"><div class="kpi__etq">Vigentes</div><strong>' + numero(k.vigentes) + '</strong><small>Con validez institucional</small></div>' +
      '<div class="kpi kpi--alerta"><div class="kpi__etq">Anulados</div><strong>' + numero(k.anulados) + '</strong><small>Sin validez</small></div>' +
      '<div class="kpi kpi--oro"><div class="kpi__etq">Emitidos este mes</div><strong>' + numero(k.mes) + '</strong><small>Según fecha de emisión</small></div>';

    if (rol === 'administrador') {
      html += '<div class="kpi"><div class="kpi__etq">Usuarios activos</div><strong>' + numero(k.personal) + '</strong><small>Acceso al panel</small></div>';
    }
    caja.innerHTML = html;
  }

  function pintarRecientes(filas) {
    var caja = document.getElementById('admin-recientes');
    if (!caja) return;
    if (!filas.length) {
      caja.innerHTML = '<div class="tabla-vacia">Todavía no se ha registrado ningún certificado. ' +
        '<a href="certificado.html" style="color:var(--brand-700);text-decoration:underline">Registrar el primero</a>.</div>';
      return;
    }
    caja.innerHTML =
      '<div class="tabla-wrap"><table class="tabla-admin"><thead><tr>' +
        '<th>Código</th><th>Titular</th><th>Programa / Curso</th><th>Emisión</th><th>Estado</th><th></th>' +
      '</tr></thead><tbody>' +
      filas.map(function (c) {
        return '<tr>' +
          '<td class="celda-codigo">' + A.esc(c.codigo) + '</td>' +
          '<td><span class="celda-principal">' + A.esc(Admin.persona(c)) + '</span>' +
            '<span class="celda-sub">' + A.esc(c.tipo || '') + '</span></td>' +
          '<td>' + A.esc(c.programa || '—') + '</td>' +
          '<td>' + A.esc(c.fecha_emision ? Admin.fechaCorta(c.fecha_emision) : '—') + '</td>' +
          '<td>' + Admin.estadoChip(c.estado) + '</td>' +
          '<td><a class="btn btn--linea btn--sm" href="detalle.html?id=' + encodeURIComponent(c.id) + '">Ver</a></td>' +
        '</tr>';
      }).join('') +
      '</tbody></table></div>';
  }
})();
