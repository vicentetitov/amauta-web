/* ==========================================================================
   data.js — Capa de datos de Amauta Divino Maestro
   - Producción: Supabase (Auth + RPC + RLS)
   - Demostración local: solo cuando está expresamente habilitada.
   - Nunca utiliza una clave secreta en el navegador.
   ========================================================================== */
(function () {
  'use strict';

  var C = window.CONFIG || {};
  var SUP = C.supabase || {};

  var cliente = null;
  var esReal = false;

  if (
    SUP.url &&
    SUP.anonKey &&
    window.supabase &&
    typeof window.supabase.createClient === 'function'
  ) {
    try {
      cliente = window.supabase.createClient(SUP.url, SUP.anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      });

      esReal = true;
    } catch (e) {
      console.error('[data.js] No se pudo iniciar Supabase:', e);
    }
  }

  // La demostración solo se activa si está expresamente configurada.
  var esDemo = !esReal && C.demoMode === true;

  function exigirBackendDisponible() {
    if (!esReal && !esDemo) {
      throw new Error(
        'El sistema no está conectado a Supabase. No se utilizarán datos de demostración. Revise la configuración del sistema.'
      );
    }
  }

  /* ------------------------------------------------------------------
     UTILIDADES
  ------------------------------------------------------------------ */

  function esc(t) {
    return String(t == null ? '' : t)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clonar(o) {
    return o == null ? o : JSON.parse(JSON.stringify(o));
  }

  function limpiarCodigo(v) {
    var s = String(v == null ? '' : v).trim();

    if (!s) return '';

    try {
      if (/^https?:\/\//i.test(s)) {
        var u = new URL(s);
        var c = u.searchParams.get('codigo');

        if (c) s = c;
      }
    } catch (e) {
      // Texto libre.
    }

    return s.replace(/\s+/g, '').toUpperCase();
  }

  function urlBase() {
    var base =
      (C.certificados && C.certificados.urlBase) ||
      (C.sitio && C.sitio.url) ||
      location.origin;

    return String(base).replace(/\/+$/, '');
  }

  function urlVerificacion(codigo) {
    return urlBase() +
      '/verificar.html?codigo=' +
      encodeURIComponent(codigo || '');
  }

  function fecha(v, conHora) {
    if (!v) return '—';

    var d;
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));

    if (m && !conHora) {
      d = new Date(+m[1], +m[2] - 1, +m[3]);
    } else {
      d = new Date(v);
    }

    if (isNaN(d.getTime())) return '—';

    if (conHora) {
      return d.toLocaleString('es-PE', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }

    return d.toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  function fechaCorta(v) {
    if (!v) return '—';

    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));

    var d = m
      ? new Date(+m[1], +m[2] - 1, +m[3])
      : new Date(v);

    if (isNaN(d.getTime())) return '—';

    return d.toLocaleDateString('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  function hoyISO() {
    var d = new Date();

    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');

    return d.getFullYear() + '-' + mm + '-' + dd;
  }

  function estadoTexto(e) {
    return String(e) === 'anulado' ? 'Anulado' : 'Vigente';
  }

  function rolTexto(r) {
    return String(r) === 'administrador'
      ? 'Administrador'
      : 'Personal autorizado';
  }

  function mensajeError(err) {
    var m = err && (
      err.message ||
      err.error_description ||
      err.error
    ) || '';

    var mapa = [
      ['Invalid login credentials', 'Correo o contraseña incorrectos.'],
      ['Email not confirmed', 'Debe confirmar su correo antes de ingresar. Revise su bandeja de entrada.'],
      ['User already registered', 'Ya existe una cuenta con ese correo.'],
      ['JWT expired', 'La sesión expiró. Vuelva a iniciar sesión.'],
      ['permission denied', 'No tiene permisos para realizar esta operación.'],
      ['Failed to fetch', 'No se pudo conectar con el servidor. Revise su conexión e inténtelo nuevamente.'],
      ['PGRST202', 'La función de base de datos no existe. Ejecute el script SQL de Supabase.'],
      ['Could not find the function', 'Falta ejecutar el script SQL de Supabase (funciones RPC).'],
      ['Invalid API key', 'La clave pública de Supabase no es válida.'],
      ['Password should be at least', 'La contraseña debe tener al menos 8 caracteres.'],
      ['El sistema no está conectado a Supabase', 'El sistema no está conectado a Supabase. No se pueden realizar operaciones.']
    ];

    for (var i = 0; i < mapa.length; i++) {
      if (
        m.toLowerCase().indexOf(
          mapa[i][0].toLowerCase()
        ) !== -1
      ) {
        return mapa[i][1];
      }
    }

    return m || 'Ocurrió un error inesperado. Inténtelo nuevamente.';
  }

  /* ------------------------------------------------------------------
     MODO DEMOSTRACIÓN LOCAL
  ------------------------------------------------------------------ */

  var CLAVE = 'amd_demo_v1';

  var TIPOS_DEMO = [
    {
      id: 'tipo-curso',
      codigo: 'CUR',
      nombre: 'Curso',
      requiere_horas: true,
      requiere_fechas: true,
      activo: true
    },
    {
      id: 'tipo-capacitacion',
      codigo: 'CAP',
      nombre: 'Capacitación',
      requiere_horas: true,
      requiere_fechas: true,
      activo: true
    },
    {
      id: 'tipo-modulo',
      codigo: 'MOD',
      nombre: 'Módulo',
      requiere_horas: false,
      requiere_fechas: false,
      activo: true
    }
  ];

  function semillaDemo() {
    return {
      version: 1,

      perfiles: [
        {
          id: 'demo-admin',
          email: 'admin@demo.local',
          password: 'Demo2026!',
          nombres: 'Administrador de Demostración',
          rol: 'administrador',
          activo: true,
          creado_en: '2026-01-10T09:00:00-05:00'
        },
        {
          id: 'demo-personal',
          email: 'personal@demo.local',
          password: 'Demo2026!',
          nombres: 'Personal de Demostración',
          rol: 'personal',
          activo: true,
          creado_en: '2026-02-02T09:00:00-05:00'
        }
      ],

      certificados: [
        {
          id: 'demo-cert-1',
          codigo: 'AMD-2026-000001',
          tipo_id: 'tipo-curso',
          tipo: 'Curso',
          dni: '40123456',
          apellidos: 'Quispe Huamán',
          nombres: 'María Fernanda',
          programa: 'Excel Profesional',
          descripcion: 'Curso de extensión en Excel Profesional, modalidad presencial, con una duración de 120 horas académicas.',
          fecha_inicio: '2026-07-06',
          fecha_fin: '2026-10-02',
          fecha_emision: '2026-10-05',
          horas_academicas: 120,
          numero_registro: 'REG-2026-0001',
          estado: 'vigente',
          creado_por: 'demo-admin',
          creado_por_nombre: 'Administrador de Demostración',
          creado_en: '2026-10-05T16:30:00-05:00',
          actualizado_en: '2026-10-05T16:30:00-05:00'
        },
        {
          id: 'demo-cert-2',
          codigo: 'AMD-2026-000002',
          tipo_id: 'tipo-capacitacion',
          tipo: 'Capacitación',
          dni: '45876543',
          apellidos: 'Mamani Ccahuana',
          nombres: 'José Luis',
          programa: 'Primeros Auxilios Básicos',
          descripcion: 'Capacitación en primeros auxilios básicos para personal administrativo.',
          fecha_inicio: '2026-08-10',
          fecha_fin: '2026-09-12',
          fecha_emision: '2026-09-15',
          horas_academicas: 60,
          numero_registro: 'REG-2026-0002',
          estado: 'anulado',
          anulado_motivo: 'Error registral en los datos del titular.',
          anulado_por: 'demo-admin',
          anulado_por_nombre: 'Administrador de Demostración',
          anulado_en: '2026-10-01T10:00:00-05:00',
          creado_por: 'demo-admin',
          creado_por_nombre: 'Administrador de Demostración',
          creado_en: '2026-09-15T11:00:00-05:00',
          actualizado_en: '2026-10-01T10:00:00-05:00'
        },
        {
          id: 'demo-cert-3',
          codigo: 'AMD-2026-000003',
          tipo_id: 'tipo-curso',
          tipo: 'Curso',
          dni: '41234567',
          apellidos: 'Huamaní Torres',
          nombres: 'Carlos Alberto',
          programa: 'Ofimática Profesional',
          descripcion: 'Curso de extensión en Ofimática Profesional, modalidad virtual, con una duración de 120 horas académicas.',
          fecha_inicio: '2026-07-15',
          fecha_fin: '2026-10-15',
          fecha_emision: '2026-11-03',
          horas_academicas: 120,
          numero_registro: 'REG-2026-0003',
          estado: 'vigente',
          creado_por: 'demo-personal',
          creado_por_nombre: 'Personal de Demostración',
          creado_en: '2026-11-03T09:20:00-05:00',
          actualizado_en: '2026-11-03T09:20:00-05:00'
        }
      ],

      historial: [
        {
          id: 'h1',
          certificado_id: 'demo-cert-1',
          accion: 'creado',
          detalle: { codigo: 'AMD-2026-000001' },
          realizado_por: 'demo-admin',
          realizado_por_nombre: 'Administrador de Demostración',
          realizado_en: '2026-10-05T16:30:00-05:00'
        },
        {
          id: 'h2',
          certificado_id: 'demo-cert-2',
          accion: 'creado',
          detalle: { codigo: 'AMD-2026-000002' },
          realizado_por: 'demo-admin',
          realizado_por_nombre: 'Administrador de Demostración',
          realizado_en: '2026-09-15T11:00:00-05:00'
        },
        {
          id: 'h3',
          certificado_id: 'demo-cert-2',
          accion: 'anulado',
          detalle: {
            motivo: 'Error registral en los datos del titular.'
          },
          realizado_por: 'demo-admin',
          realizado_por_nombre: 'Administrador de Demostración',
          realizado_en: '2026-10-01T10:00:00-05:00'
        },
        {
          id: 'h4',
          certificado_id: 'demo-cert-3',
          accion: 'creado',
          detalle: { codigo: 'AMD-2026-000003' },
          realizado_por: 'demo-personal',
          realizado_por_nombre: 'Personal de Demostración',
          realizado_en: '2026-11-03T09:20:00-05:00'
        }
      ],

      sesion: null
    };
  }

  function leerDemo() {
    var db = null;

    try {
      db = JSON.parse(
        localStorage.getItem(CLAVE) || 'null'
      );
    } catch (e) {
      db = null;
    }

    if (!db || !db.perfiles || !db.certificados) {
      db = semillaDemo();
      guardarDemo(db);
    }

    return db;
  }

  function guardarDemo(db) {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(db));
    } catch (e) {
      console.warn('[demo] No se pudo guardar', e);
    }
  }

  function pausa(ms) {
    return new Promise(function (r) {
      setTimeout(r, ms || 120);
    });
  }

  function perfilDemo(db, id) {
    return db.perfiles.find(function (p) {
      return p.id === id;
    }) || null;
  }

  function sesionDemo() {
    var db = leerDemo();

    if (!db.sesion) return null;

    var p = perfilDemo(db, db.sesion.id);

    if (!p || p.activo === false) {
      db.sesion = null;
      guardarDemo(db);
      return null;
    }

    return {
      user: {
        id: p.id,
        email: p.email
      },
      perfil: {
        id: p.id,
        email: p.email,
        nombres: p.nombres,
        rol: p.rol,
        activo: p.activo,
        creado_en: p.creado_en
      }
    };
  }

  function exigirDemoAdmin() {
    var s = sesionDemo();

    if (!s || s.perfil.rol !== 'administrador') {
      var e = new Error(
        'No tiene permisos para realizar esta operación.'
      );

      e.code = 'permiso';
      throw e;
    }

    return s;
  }

  function exigirDemoSesion() {
    var s = sesionDemo();

    if (!s) {
      var e = new Error('Debe iniciar sesión.');
      e.code = 'sesion';
      throw e;
    }

    return s;
  }

  function generarCodigoDemo(db, anio) {
    var y = anio || new Date().getFullYear();
    var max = 0;

    db.certificados.forEach(function (c) {
      var m = new RegExp(
        '^AMD-' + y + '-(\\d+)$'
      ).exec(c.codigo || '');

      if (m) {
        max = Math.max(max, parseInt(m[1], 10));
      }
    });

    return 'AMD-' + y + '-' +
      String(max + 1).padStart(6, '0');
  }

  function agregarHistorialDemo(db, cert, accion, detalle) {
    var s = db.sesion
      ? perfilDemo(db, db.sesion.id)
      : null;

    db.historial.push({
      id: 'h' + Date.now() + '-' +
        Math.random().toString(36).slice(2, 7),

      certificado_id: cert.id,
      accion: accion,
      detalle: detalle || {},
      realizado_por: s ? s.id : null,
      realizado_por_nombre: s ? s.nombres : 'Sistema',
      realizado_en: new Date().toISOString()
    });
  }

  function resultadoPublicoDemo(c) {
    return {
      encontrado: true,
      id: c.id,
      codigo: c.codigo,
      tipo: c.tipo,
      programa: c.programa,
      descripcion: c.descripcion,
      nombres: c.nombres,
      apellidos: c.apellidos,
      fecha_emision: c.fecha_emision,
      fecha_inicio: c.fecha_inicio,
      fecha_fin: c.fecha_fin,
      horas_academicas: c.horas_academicas,
      numero_registro: c.numero_registro,
      estado: c.estado,
      motivo_anulacion: c.estado === 'anulado'
        ? (c.anulado_motivo || '')
        : null,
      fecha_anulacion: c.estado === 'anulado'
        ? (c.anulado_en || null)
        : null
    };
  }

  function ordenarDemo(a, b) {
    var ca = a.creado_en || '';
    var cb = b.creado_en || '';

    return ca < cb ? 1 : ca > cb ? -1 : 0;
  }

  /* ------------------------------------------------------------------
     IMPLEMENTACIÓN SUPABASE
  ------------------------------------------------------------------ */

  async function supSesion() {
    var res = await cliente.auth.getSession();

    if (res.error) throw res.error;

    var session = res.data && res.data.session;

    if (!session) return null;

    var pr = await cliente
      .from('perfiles')
      .select('*')
      .eq('id', session.user.id)
      .maybeSingle();

    // Un error de consulta no significa que la cuenta esté desactivada.
    if (pr.error) {
      throw pr.error;
    }

    // Si no existe el perfil o está desactivado, cerrar la sesión.
    if (!pr.data || pr.data.activo !== true) {
      var salida = await cliente.auth.signOut();

      if (salida.error) {
        console.error(
          '[data.js] No se pudo cerrar la sesión no autorizada:',
          salida.error
        );
      }

      return null;
    }

    return {
      user: session.user,
      perfil: pr.data
    };
  }

  async function supLogin(email, password) {
    var r = await cliente.auth.signInWithPassword({
      email: email,
      password: password
    });

    if (r.error) throw r.error;

    var s = await supSesion();

    if (!s) {
      throw new Error(
        'La cuenta no tiene un perfil autorizado o se encuentra desactivada. Comuníquese con el administrador.'
      );
    }

    return s;
  }

  async function supLogout() {
    var r = await cliente.auth.signOut();

    if (r.error) throw r.error;
  }

  async function supRecuperar(email) {
    var redirect =
      location.origin +
      location.pathname.replace(/[^/]*$/, '') +
      'restablecer.html';

    var r = await cliente.auth.resetPasswordForEmail(
      email,
      { redirectTo: redirect }
    );

    if (r.error) throw r.error;
  }

  async function supActualizarPassword(nueva) {
    var r = await cliente.auth.updateUser({
      password: nueva
    });

    if (r.error) throw r.error;
  }

  async function supTipos() {
    var r = await cliente
      .from('tipos_certificados')
      .select('*')
      .eq('activo', true)
      .order('orden', { ascending: true });

    if (r.error) throw r.error;

    return r.data || [];
  }

  async function supVerificar(codigo) {
    var r = await cliente.rpc(
      'verificar_certificado',
      { p_codigo: codigo }
    );

    if (r.error) throw r.error;

    var fila = (r.data && r.data[0]) || null;

    if (!fila) {
      return {
        encontrado: false,
        codigo: codigo
      };
    }

    return fila;
  }

  async function supEstadisticas() {
    var r = await cliente.rpc(
      'estadisticas_certificados'
    );

    if (r.error) throw r.error;

    var f = (r.data && r.data[0]) || {};

    return {
      total: Number(f.total || 0),
      vigentes: Number(f.vigentes || 0),
      anulados: Number(f.anulados || 0),
      mes: Number(f.mes || 0),
      personal: Number(f.personal || 0)
    };
  }

  async function supListar(f) {
    var r = await cliente.rpc(
      'buscar_certificados',
      {
        p_buscar: f && f.buscar ? f.buscar : null,
        p_estado: f && f.estado ? f.estado : null,
        p_tipo: f && f.tipo ? f.tipo : null,
        p_limite: (f && f.limite) || 25,
        p_offset: (f && f.offset) || 0
      }
    );

    if (r.error) throw r.error;

    var filas = r.data || [];

    return {
      filas: filas,
      total: filas.length
        ? Number(filas[0].total || 0)
        : 0
    };
  }

  async function supObtener(id) {
    var r = await cliente
      .from('certificados')
      .select('*, tipos_certificados(nombre, codigo)')
      .eq('id', id)
      .maybeSingle();

    if (r.error) throw r.error;

    if (!r.data) {
      throw new Error('Certificado no encontrado.');
    }

    var c = r.data;

    c.tipo = c.tipos_certificados
      ? c.tipos_certificados.nombre
      : c.tipo_id;

    return c;
  }

  function datosCertificado(d) {
    return {
      p_tipo_id: d.tipo_id,
      p_dni: String(d.dni || '').replace(/\s+/g, ''),
      p_apellidos: String(d.apellidos || '').trim(),
      p_nombres: String(d.nombres || '').trim(),
      p_programa: String(d.programa || '').trim(),
      p_descripcion: String(d.descripcion || '').trim() || null,
      p_fecha_inicio: d.fecha_inicio || null,
      p_fecha_fin: d.fecha_fin || null,
      p_fecha_emision: d.fecha_emision,
      p_horas_academicas:
        d.horas_academicas === '' ||
        d.horas_academicas == null
          ? null
          : parseInt(d.horas_academicas, 10),
      p_numero_registro:
        String(d.numero_registro || '').trim() || null
    };
  }

  async function supCrear(d) {
    var r = await cliente.rpc(
      'crear_certificado',
      datosCertificado(d)
    );

    if (r.error) throw r.error;

    return r.data;
  }

  async function supActualizar(id, d) {
    var args = datosCertificado(d);

    args.p_id = id;

    var r = await cliente.rpc(
      'actualizar_certificado',
      args
    );

    if (r.error) throw r.error;

    return r.data;
  }

  async function supAnular(id, motivo) {
    var r = await cliente.rpc(
      'anular_certificado',
      {
        p_id: id,
        p_motivo: motivo
      }
    );

    if (r.error) throw r.error;

    return r.data;
  }

  async function supHistorial(id) {
    var r = await cliente
      .from('historial_certificados')
      .select('*')
      .eq('certificado_id', id)
      .order('realizado_en', { ascending: false });

    if (r.error) throw r.error;

    return r.data || [];
  }

  async function supPerfiles() {
    var r = await cliente
      .from('perfiles')
      .select('id,email,nombres,rol,activo,creado_en')
      .order('creado_en', { ascending: true });

    if (r.error) throw r.error;

    return r.data || [];
  }

  async function supActualizarPerfil(id, cambios) {
    var r = await cliente.rpc(
      'actualizar_perfil_usuario',
      {
        p_id: id,
        p_rol: cambios.rol,
        p_activo: cambios.activo,
        p_nombres: cambios.nombres || null
      }
    );

    if (r.error) throw r.error;

    return r.data;
  }

  async function supCrearUsuario(datos) {
    var fn =
      (C.certificados && C.certificados.funcionCrearUsuario) ||
      'admin-crear-usuario';

    var r = await cliente.functions.invoke(fn, {
      body: {
        email: datos.email,
        password: datos.password,
        nombres: datos.nombres,
        rol: datos.rol
      }
    });

    if (r.error) {
      var detalle = null;

      try {
        if (
          r.error.context &&
          r.error.context.json
        ) {
          detalle = await r.error.context.json();
        }
      } catch (e) {
        // Se conserva el error original.
      }

      var e2 = new Error(
        (detalle && (detalle.error || detalle.message)) ||
        r.error.message ||
        'No se pudo crear el usuario.'
      );

      e2.code = 'edge';

      throw e2;
    }

    return r.data;
  }

  /* ------------------------------------------------------------------
     API PÚBLICA
  ------------------------------------------------------------------ */

  var AMD = {

    live: esReal,
    demo: esDemo,
    cliente: cliente,

    tiposDemo: TIPOS_DEMO,

    esc: esc,
    clonar: clonar,
    limpiarCodigo: limpiarCodigo,
    urlBase: urlBase,
    urlVerificacion: urlVerificacion,
    fecha: fecha,
    fechaCorta: fechaCorta,

    fechaHora: function (v) {
      return fecha(v, true);
    },

    hoyISO: hoyISO,
    estadoTexto: estadoTexto,
    rolTexto: rolTexto,
    mensajeError: mensajeError,

    sesion: async function () {
      if (esReal) return supSesion();

      exigirBackendDisponible();

      await pausa(60);

      return sesionDemo();
    },

    login: async function (email, password) {
      email = String(email || '').trim().toLowerCase();

      if (!email || !password) {
        throw new Error('Ingrese su correo y contraseña.');
      }

      if (esReal) {
        return supLogin(email, password);
      }

      exigirBackendDisponible();

      await pausa();

      var db = leerDemo();

      var p = db.perfiles.find(function (x) {
        return String(x.email).toLowerCase() === email;
      });

      if (!p || p.password !== password) {
        throw new Error('Correo o contraseña incorrectos.');
      }

      if (p.activo === false) {
        throw new Error(
          'La cuenta está desactivada. Comuníquese con el administrador.'
        );
      }

      db.sesion = {
        id: p.id,
        iniciada_en: new Date().toISOString()
      };

      guardarDemo(db);

      return {
        user: {
          id: p.id,
          email: p.email
        },
        perfil: {
          id: p.id,
          email: p.email,
          nombres: p.nombres,
          rol: p.rol,
          activo: true,
          creado_en: p.creado_en
        }
      };
    },

    logout: async function () {
      if (esReal) return supLogout();

      exigirBackendDisponible();

      var db = leerDemo();

      db.sesion = null;

      guardarDemo(db);
    },

    recuperar: async function (email) {
      email = String(email || '').trim();

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        throw new Error('Ingrese un correo válido.');
      }

      if (esReal) return supRecuperar(email);

      exigirBackendDisponible();

      await pausa();

      return 'En modo demostración no se envían correos. En producción, Supabase enviará el enlace de recuperación.';
    },

    actualizarPassword: async function (nueva) {
      if (String(nueva || '').length < 8) {
        throw new Error(
          'La contraseña debe tener al menos 8 caracteres.'
        );
      }

      if (esReal) return supActualizarPassword(nueva);

      exigirBackendDisponible();

      await pausa();

      return 'En modo demostración la contraseña no se modifica.';
    },

    tipos: async function () {
      if (esReal) return supTipos();

      exigirBackendDisponible();

      await pausa(40);

      return clonar(TIPOS_DEMO);
    },

    verificar: async function (codigo) {
      codigo = limpiarCodigo(codigo);

      if (!codigo) {
        throw new Error('Ingrese el código del certificado.');
      }

      if (esReal) return supVerificar(codigo);

      exigirBackendDisponible();

      await pausa(180);

      var db = leerDemo();

      var c = db.certificados.find(function (x) {
        return limpiarCodigo(x.codigo) === codigo;
      });

      if (!c) {
        return {
          encontrado: false,
          codigo: codigo
        };
      }

      return resultadoPublicoDemo(c);
    },

    estadisticas: async function () {
      if (esReal) return supEstadisticas();

      exigirBackendDisponible();

      await pausa(40);

      var db = leerDemo();
      var ahora = new Date();

      var mes =
        ahora.getFullYear() +
        '-' +
        String(ahora.getMonth() + 1).padStart(2, '0');

      var r = {
        total: db.certificados.length,
        vigentes: 0,
        anulados: 0,
        mes: 0,
        personal: db.perfiles.length
      };

      db.certificados.forEach(function (c) {
        if (c.estado === 'anulado') {
          r.anulados++;
        } else {
          r.vigentes++;
        }

        if (
          String(c.fecha_emision || '').slice(0, 7) === mes
        ) {
          r.mes++;
        }
      });

      return r;
    },

    listar: async function (f) {
      f = f || {};

      if (esReal) return supListar(f);

      exigirBackendDisponible();

      await pausa(80);

      var db = leerDemo();

      var q = String(f.buscar || '').trim().toLowerCase();

      var filas = db.certificados.slice().sort(ordenarDemo);

      if (f.estado) {
        filas = filas.filter(function (c) {
          return c.estado === f.estado;
        });
      }

      if (f.tipo) {
        filas = filas.filter(function (c) {
          return c.tipo_id === f.tipo;
        });
      }

      if (q) {
        filas = filas.filter(function (c) {
          return [
            c.codigo,
            c.apellidos,
            c.nombres,
            c.programa,
            c.numero_registro,
            c.tipo,
            c.dni
          ].join(' ').toLowerCase().indexOf(q) !== -1;
        });
      }

      var total = filas.length;
      var off = f.offset || 0;
      var lim = f.limite || 25;

      filas = filas.slice(off, off + lim);

      return {
        filas: clonar(filas),
        total: total
      };
    },

    obtener: async function (id) {
      if (esReal) return supObtener(id);

      exigirBackendDisponible();

      await pausa(80);

      var db = leerDemo();

      var c = db.certificados.find(function (x) {
        return x.id === id;
      });

      if (!c) {
        throw new Error('Certificado no encontrado.');
      }

      return clonar(c);
    },

    crear: async function (datos) {
      if (esReal) return supCrear(datos);

      exigirBackendDisponible();

      var s = exigirDemoSesion();

      await pausa(120);

      var db = leerDemo();

      var anio =
        String(datos.fecha_emision || '').slice(0, 4) ||
        String(new Date().getFullYear());

      var codigo = generarCodigoDemo(db, anio);

      var p = perfilDemo(db, s.perfil.id);

      var cert = {
        id: 'c-' + Date.now() + '-' +
          Math.random().toString(36).slice(2, 7),

        codigo: codigo,
        tipo_id: datos.tipo_id,

        tipo: (
          TIPOS_DEMO.find(function (t) {
            return t.id === datos.tipo_id;
          }) || {}
        ).nombre || '',

        dni: String(datos.dni || ''),
        apellidos: String(datos.apellidos || '').trim(),
        nombres: String(datos.nombres || '').trim(),
        programa: String(datos.programa || '').trim(),
        descripcion: String(datos.descripcion || '').trim(),

        fecha_inicio: datos.fecha_inicio || null,
        fecha_fin: datos.fecha_fin || null,
        fecha_emision: datos.fecha_emision,

        horas_academicas:
          datos.horas_academicas === '' ||
          datos.horas_academicas == null
            ? null
            : parseInt(datos.horas_academicas, 10),

        numero_registro:
          String(datos.numero_registro || '').trim() || null,

        estado: 'vigente',

        creado_por: p.id,
        creado_por_nombre: p.nombres,

        creado_en: new Date().toISOString(),
        actualizado_en: new Date().toISOString()
      };

      db.certificados.push(cert);

      agregarHistorialDemo(
        db,
        cert,
        'creado',
        { codigo: codigo }
      );

      guardarDemo(db);

      return clonar(cert);
    },

    actualizar: async function (id, datos) {
      if (esReal) return supActualizar(id, datos);

      exigirBackendDisponible();
      exigirDemoSesion();

      await pausa(120);

      var db = leerDemo();

      var c = db.certificados.find(function (x) {
        return x.id === id;
      });

      if (!c) {
        throw new Error('Certificado no encontrado.');
      }

      if (c.estado === 'anulado') {
        throw new Error(
          'Un certificado anulado no puede modificarse.'
        );
      }

      c.tipo_id = datos.tipo_id;

      c.tipo = (
        TIPOS_DEMO.find(function (t) {
          return t.id === datos.tipo_id;
        }) || {}
      ).nombre || c.tipo;

      c.dni = String(datos.dni || '');
      c.apellidos = String(datos.apellidos || '').trim();
      c.nombres = String(datos.nombres || '').trim();
      c.programa = String(datos.programa || '').trim();
      c.descripcion = String(datos.descripcion || '').trim();

      c.fecha_inicio = datos.fecha_inicio || null;
      c.fecha_fin = datos.fecha_fin || null;
      c.fecha_emision = datos.fecha_emision;

      c.horas_academicas =
        datos.horas_academicas === '' ||
        datos.horas_academicas == null
          ? null
          : parseInt(datos.horas_academicas, 10);

      c.numero_registro =
        String(datos.numero_registro || '').trim() || null;

      c.actualizado_en = new Date().toISOString();

      agregarHistorialDemo(
        db,
        c,
        'actualizado',
        { codigo: c.codigo }
      );

      guardarDemo(db);

      return clonar(c);
    },

    anular: async function (id, motivo) {
      if (esReal) return supAnular(id, motivo);

      exigirBackendDisponible();

      var s = exigirDemoAdmin();

      motivo = String(motivo || '').trim();

      if (motivo.length < 5) {
        throw new Error(
          'Indique el motivo de la anulación (mínimo 5 caracteres).'
        );
      }

      await pausa(120);

      var db = leerDemo();

      var c = db.certificados.find(function (x) {
        return x.id === id;
      });

      if (!c) {
        throw new Error('Certificado no encontrado.');
      }

      if (c.estado === 'anulado') {
        throw new Error('El certificado ya está anulado.');
      }

      c.estado = 'anulado';
      c.anulado_motivo = motivo;
      c.anulado_por = s.perfil.id;
      c.anulado_por_nombre = s.perfil.nombres;
      c.anulado_en = new Date().toISOString();
      c.actualizado_en = c.anulado_en;

      agregarHistorialDemo(
        db,
        c,
        'anulado',
        { motivo: motivo }
      );

      guardarDemo(db);

      return clonar(c);
    },

    historial: async function (id) {
      if (esReal) return supHistorial(id);

      exigirBackendDisponible();

      await pausa(60);

      var db = leerDemo();

      return clonar(
        db.historial
          .filter(function (h) {
            return h.certificado_id === id;
          })
          .sort(function (a, b) {
            return a.realizado_en < b.realizado_en ? 1 : -1;
          })
      );
    },

    perfiles: async function () {
      if (esReal) return supPerfiles();

      exigirBackendDisponible();
      exigirDemoAdmin();

      await pausa(60);

      var db = leerDemo();

      return db.perfiles.map(function (p) {
        return {
          id: p.id,
          email: p.email,
          nombres: p.nombres,
          rol: p.rol,
          activo: p.activo,
          creado_en: p.creado_en
        };
      });
    },

    actualizarPerfil: async function (id, cambios) {
      if (esReal) {
        return supActualizarPerfil(id, cambios);
      }

      exigirBackendDisponible();

      var s = exigirDemoAdmin();

      await pausa(100);

      var db = leerDemo();

      var p = perfilDemo(db, id);

      if (!p) {
        throw new Error('Usuario no encontrado.');
      }

      var admins = db.perfiles.filter(function (x) {
        return x.rol === 'administrador' &&
          x.activo !== false;
      });

      if (
        p.rol === 'administrador' &&
        (
          cambios.rol !== 'administrador' ||
          cambios.activo === false
        ) &&
        admins.length <= 1
      ) {
        throw new Error(
          'Debe existir al menos un administrador activo.'
        );
      }

      if (
        id === s.perfil.id &&
        cambios.activo === false
      ) {
        throw new Error(
          'No puede desactivar su propia cuenta.'
        );
      }

      p.rol = cambios.rol === 'administrador'
        ? 'administrador'
        : 'personal';

      p.activo = cambios.activo !== false;

      if (cambios.nombres) {
        p.nombres = String(cambios.nombres).trim();
      }

      if (db.sesion && db.sesion.id === p.id) {
        if (!p.activo) {
          db.sesion = null;
        }
      }

      guardarDemo(db);

      return {
        id: p.id,
        email: p.email,
        nombres: p.nombres,
        rol: p.rol,
        activo: p.activo,
        creado_en: p.creado_en
      };
    },

    crearUsuario: async function (datos) {
      if (esReal) return supCrearUsuario(datos);

      exigirBackendDisponible();
      exigirDemoAdmin();

      await pausa(120);

      var db = leerDemo();

      var email = String(datos.email || '')
        .trim()
        .toLowerCase();

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        throw new Error('Ingrese un correo válido.');
      }

      if (String(datos.password || '').length < 8) {
        throw new Error(
          'La contraseña debe tener al menos 8 caracteres.'
        );
      }

      if (!String(datos.nombres || '').trim()) {
        throw new Error('Ingrese el nombre del usuario.');
      }

      if (
        db.perfiles.some(function (p) {
          return String(p.email).toLowerCase() === email;
        })
      ) {
        throw new Error(
          'Ya existe un usuario con ese correo.'
        );
      }

      var p = {
        id: 'u-' + Date.now() + '-' +
          Math.random().toString(36).slice(2, 6),

        email: email,
        password: datos.password,
        nombres: String(datos.nombres).trim(),

        rol: datos.rol === 'administrador'
          ? 'administrador'
          : 'personal',

        activo: true,
        creado_en: new Date().toISOString()
      };

      db.perfiles.push(p);

      guardarDemo(db);

      return {
        id: p.id,
        email: p.email,
        nombres: p.nombres,
        rol: p.rol,
        activo: p.activo,
        creado_en: p.creado_en
      };
    }
  };

  window.AMD = AMD;

})();
