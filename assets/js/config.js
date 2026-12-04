window.CONFIG = {

  institucion: {
    nombre:      'Amauta Divino Maestro',
    nombreLargo: 'Instituto de Alta Formación Técnica Superior Amauta Divino Maestro',
    nombreCorto: 'Amauta Divino Maestro',
    siglas:      'ADM',
    subtitulo:   'EDUCACIÓN SUPERIOR',
    lema:        'Formando profesionales competentes',
    resolucion:  'RD. N° 2481-2018 DRE-CUSCO',
    descripcion: 'Instituto de Alta Formación Técnica Superior comprometido con la excelencia académica, la innovación y el desarrollo de nuestra región.',
    direccion:   'Calle Santa Sora S/N',
    distrito:    'Espinar',
    provincia:   'Espinar',
    region:      'Cusco',
    pais:        'Perú',
    telefono:    '979 314 788',
    celular:     '979 314 788',
    whatsapp:    '51979314788',
    email:       'informes@amautadivinomaestro.edu.pe',
    dias:        'Lunes a Viernes',
    turnos:      'Mañana y Tarde',
    facebook:    '',
    instagram:   '',
    tiktok:      '',
    youtube:     '',
    logo:         'assets/img/logo.svg',
    logoRespaldo: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 140'%3E%3Cpath d='M60 4 L114 22 V74 C114 106 88 128 60 136 C32 128 6 106 6 74 V22 Z' fill='%238E1C1C'/%3E%3Cpath d='M60 16 L104 30 V74 C104 100 84 118 60 126 C36 118 16 100 16 74 V30 Z' fill='%23fff'/%3E%3Ctext x='60' y='80' font-family='Georgia,serif' font-size='30' font-weight='bold' fill='%238E1C1C' text-anchor='middle'%3EADM%3C/text%3E%3C/svg%3E",
    mapa:       'https://maps.google.com/maps?q=-14.7971574,-71.4083615&z=17&output=embed',
    mapaEnlace: 'https://www.google.com/maps/place/AMAUTA+DIVINO+MAESTRO/@-14.7971574,-71.4109364,842m/data=!3m2!1e3!4b1!4m6!3m5!1s0x916911eb4419a45f:0x155552a113f3d0c3!8m2!3d-14.7971574!4d-71.4083615'
  },

  sitio: { url: 'https://www.amautadivinomaestro.edu.pe', moneda: 'S/', anioFundacion: 2018 },

  /* ------------------------------------------------------------------
     SUPABASE
     Pegue aquí la URL del proyecto y la clave pública "anon" (Project
     Settings → API). NUNCA coloque la clave service_role en este archivo:
     este archivo se descarga en el navegador de cualquier visitante.
     Si ambos valores quedan vacíos, el sistema funciona en MODO DEMO
     local (datos de ejemplo guardados en el navegador).
     ------------------------------------------------------------------ */
  supabase: {
    url: 'https://gbpycgfkjqrlxjleutbj.supabase.co',
    anonKey: 'sb_publishable_dkFuFRk1c3CTiXJVsHkfWA_3dMrpCV8'
  },

  demoMode: false,

  certificados: {
    /* Dominio con el que se generan los QR. Si se deja vacío se usa sitio.url.
       Cámbielo por el dominio real ANTES de emitir certificados en producción. */
    urlBase: '',
    funcionCrearUsuario: 'admin-crear-usuario',
    /* Firmas autorizadas. No se inventan nombres: complete esta lista con los
       responsables reales antes de imprimir certificados oficiales. */
    firmas: []
  },

  admision: { periodo: '2026', vacantes: 25 },

  galeria_intervalo: 5500,

  galeria: [
    { archivo: 'assets/img/galeria/01.jpg', etiqueta: 'Vida institucional', titulo: 'Una comunidad que aprende y crece', ajuste: 'cover' },
    { archivo: 'assets/img/galeria/02.jpg', etiqueta: 'Prácticas', titulo: 'Prácticas formativas en instituciones de salud', ajuste: 'cover' },
    { archivo: 'assets/img/galeria/03.jpg', etiqueta: 'Farmacia', titulo: 'Aprendizaje en laboratorio y farmacia', ajuste: 'cover' },
    { archivo: 'assets/img/galeria/04.jpg', etiqueta: 'Gestión', titulo: 'Administración y contabilidad para el mundo laboral', ajuste: 'cover' }
  ],

  nav: [
    { texto: 'Inicio', url: 'index.html' },
    { texto: 'Nosotros', url: 'nosotros.html', hijos: [
        { texto: 'Presentación',               url: 'nosotros.html#presentacion' },
        { texto: 'Reseña y Creación',          url: 'nosotros.html#resena' },
        { texto: 'Misión, Visión y Valores',   url: 'nosotros.html#mision' },
        { texto: 'Objetivos institucionales',  url: 'nosotros.html#objetivos' },
        { texto: 'Organización Institucional', url: 'nosotros.html#organizacion' },
        { texto: 'Plana Docente',              url: 'nosotros.html#plana' }
    ]},
    { texto: 'Carreras', url: 'programas.html', hijos: [
        { texto: 'Enfermería Técnica',         url: 'programas.html#enfermeria' },
        { texto: 'Farmacia Técnica',           url: 'programas.html#farmacia' },
        { texto: 'Administración de Empresas', url: 'programas.html#administracion' },
        { texto: 'Contabilidad',               url: 'programas.html#contabilidad' }
    ]},
    { texto: 'Educación Continua', url: 'cursos.html', hijos: [
        { texto: 'Ofimática Profesional',    url: 'cursos.html#ofimatica' },
        { texto: 'Diseño Gráfico Digital',   url: 'cursos.html#diseno' },
        { texto: 'Excel Profesional',        url: 'cursos.html#excel' },
        { texto: 'Ensamblaje de PC y Redes', url: 'cursos.html#ensamblaje' }
    ]},
    { texto: 'Admisión', url: 'admision.html', hijos: [
        { texto: 'Proceso de Admisión', url: 'admision.html#proceso' },
        { texto: 'Matrículas',          url: 'admision.html#matriculas' },
        { texto: 'Becas y Créditos',    url: 'admision.html#becas' }
    ]},
    { texto: 'Servicios', url: 'servicios.html', hijos: [
        { texto: 'Biblioteca Virtual',    url: 'servicios.html#biblioteca' },
        { texto: 'Bolsa Laboral',         url: 'servicios.html#bolsa' },
        { texto: 'Campus Virtual',        url: 'servicios.html#campus' },
        { texto: 'Registro Académico',    url: 'servicios.html#registro' },
        { texto: 'Verificar certificado', url: 'verificar.html' },
        { texto: 'Derechos y Tasas',      url: 'servicios.html#tasas' },
        { texto: 'Manual de Procesos',    url: 'servicios.html#manual' }
    ]},
    { texto: 'Transparencia', url: 'transparencia.html', hijos: [
        { texto: 'Creación Institucional', url: 'transparencia.html#creacion' },
        { texto: 'Licenciamiento',         url: 'transparencia.html#licenciamiento' },
        { texto: 'Reglamento Interno',     url: 'transparencia.html#reglamento' },
        { texto: 'Estadísticas',           url: 'transparencia.html#estadisticas' }
    ]},
    { texto: 'Contacto', url: 'contacto.html' }
  ],

  objetivos: [
    'Brindar formación técnica superior pertinente y de calidad, articulada con las necesidades del sector salud, administrativo y contable de la región.',
    'Fortalecer las competencias profesionales, la ética y el pensamiento crítico de nuestros estudiantes.',
    'Promover la formación práctica mediante vínculos con instituciones públicas y privadas.',
    'Impulsar la innovación educativa, la educación continua y el emprendimiento.',
    'Contribuir al desarrollo sostenible de Espinar, Cusco y del país.'
  ],

  noticias: [
    {
      fecha: '2026-11-10', etiqueta: 'Admisión',
      titulo: 'Proceso de admisión 2026 abierto',
      desc: 'Inicia tu formación técnica en Enfermería, Farmacia, Administración o Contabilidad. Consulta requisitos, vacantes y procedimiento.',
      url: 'admision.html'
    },
    {
      fecha: '2026-11-08', etiqueta: 'Educación continua',
      titulo: 'Cursos de extensión de 3 meses',
      desc: 'Ofimática, Diseño Gráfico, Excel Profesional y Ensamblaje de PC y Redes en modalidad presencial o virtual.',
      url: 'cursos.html'
    },
    {
      fecha: '2026-11-05', etiqueta: 'Certificados',
      titulo: 'Verificación de certificados en línea',
      desc: 'Ahora puedes comprobar la autenticidad de los certificados emitidos por la institución usando su código único o el QR impreso.',
      url: 'verificar.html'
    }
  ],

  accesosRapidos: [
    { icono: '🎓', titulo: 'Carreras profesionales', desc: 'Conoce las cuatro carreras técnicas.', url: 'programas.html' },
    { icono: '📝', titulo: 'Admisión 2026', desc: 'Requisitos, vacantes y pre-inscripción.', url: 'admision.html' },
    { icono: '🖥️', titulo: 'Educación continua', desc: 'Cursos prácticos de 3 meses.', url: 'cursos.html' },
    { icono: '🛡️', titulo: 'Verificar certificado', desc: 'Valida un documento por código o QR.', url: 'verificar.html' },
    { icono: '📄', titulo: 'Transparencia', desc: 'Información institucional de acceso público.', url: 'transparencia.html' },
    { icono: '✉️', titulo: 'Contacto', desc: 'Escríbenos y te orientamos.', url: 'contacto.html' }
  ],

  programas: [
    {
      id: 'enfermeria',
      modalidad: 'Presencial',
      icono: '🩺',
      nombre: 'Enfermería Técnica',
      desc: 'Desarrolla los conocimientos y habilidades para brindar atención integral, segura y humanizada.',
      presentacion: 'La Enfermería Técnica forma profesionales comprometidos con el cuidado de la vida y la salud. A través de una formación integral, desarrolla competencias científicas, técnicas y humanas que permiten brindar una atención segura, ética y de calidad, respondiendo a las necesidades del sistema de salud y contribuyendo al bienestar de la población.',
      grado: 'Bachiller Técnico',
      titulo: 'Profesional Técnico en Enfermería',
      slogan: '¡Tu vocación de servicio comienza aquí!',
      stats: 'Formación con enfoque práctico y humanizado',
      perfil: [
        'Brinda cuidados integrales en la promoción, prevención, recuperación y rehabilitación de la salud.',
        'Asiste al profesional de salud en procedimientos clínicos, aplicando protocolos y normas de bioseguridad.',
        'Proporciona atención al paciente con ética, empatía, calidez y calidad de servicio.',
        'Aplica conocimientos científicos y terminología médica en los diferentes niveles.'
      ],
      competencias: [
        'Aplica procedimientos de enfermería seguros y protocolos de bioseguridad.',
        'Comunica de forma clara y empática con el paciente, la familia y el equipo de salud.',
        'Registra y documenta la atención con precisión y responsabilidad.',
        'Actúa con ética, respeto y vocación de servicio en contextos hospitalarios y comunitarios.'
      ],
      campoLaboral: [
        'Atención Hospitalaria',
        'Centros de Salud y Comunitarios',
        'Clínicas y Consultorios Privados',
        'Clínicas de Estética y Bienestar',
        'Farmacias y Boticas',
        'Centros de Salud Ocupacional',
        'Atención y Cuidado Domiciliario'
      ],
      planEstudios: [
        { semestre: 'I', cursos: ['Anatomía Funcional', 'Primeros Auxilios', 'Procesos Biológicos y Químicos en el Ser Humano', 'Actividades en Epidemiología', 'Formación Transversal - I'] },
        { semestre: 'II', cursos: ['Educación para la Salud', 'Actividades en Salud Pública', 'Actividades en Salud Comunitaria', 'Asistencia en Inmunizaciones', 'Formación Transversal - II'] },
        { semestre: 'III', cursos: ['Documentación en Salud', 'Bioseguridad', 'Asistencia Básica Hospitalaria', 'Nutrición y Dietas', 'Formación Transversal - III'] },
        { semestre: 'IV', cursos: ['Procedimientos Invasivos y No Invasivos', 'Asistencia en la Administración de Medicamentos', 'Muestras Biológicas', 'Asistencia al Usuario con Patologías', 'Asistencia al Usuario Quirúrgico', 'Formación Transversal - IV'] },
        { semestre: 'V', cursos: ['Atención en Salud Materna', 'Salud del Niño y del Adolescente', 'Asistencia al Adulto Mayor', 'Asistencia en Enfermería en Salud Mental', 'Formación Transversal - V'] },
        { semestre: 'VI', cursos: ['Asistencia en Fisioterapia y Rehabilitación', 'Asistencia en Salud Bucal', 'Asistencia en Medicina Alternativa', 'Asistencia al Usuario Oncológico', 'Formación Transversal - VI'] }
      ]
    },
    {
      id: 'farmacia',
      modalidad: 'Presencial',
      icono: '💊',
      nombre: 'Farmacia Técnica',
      desc: 'Fórmate para contribuir a una atención farmacéutica responsable y el manejo de medicamentos.',
      presentacion: 'La carrera de Farmacia Técnica te forma como un profesional capaz de contribuir al cuidado de la salud mediante el manejo responsable de medicamentos y productos farmacéuticos. Desarrollarás competencias para dispensar medicamentos, elaborar preparados farmacéuticos y brindar orientación al usuario, siempre cumpliendo las normas sanitarias vigentes.',
      grado: 'Bachiller Técnico',
      titulo: 'Profesional Técnico en Farmacia',
      slogan: 'Profesionales que inspiran confianza y protegen la salud',
      stats: 'Formación con enfoque práctico y responsabilidad sanitaria',
      perfil: [
        'Gestiona la recepción, almacenamiento y dispensación de medicamentos, cumpliendo las normas sanitarias vigentes.',
        'Elabora preparados magistrales y galénicos con precisión, calidad y responsabilidad profesional.',
        'Brinda orientación al usuario sobre el uso adecuado de medicamentos, promoviendo el cuidado de la salud.',
        'Aplica procedimientos de control de calidad, bioseguridad y gestión de inventarios en establecimientos farmacéuticos.',
        'Demuestra ética, responsabilidad, vocación de servicio y capacidad para integrarse al trabajo en equipo.'
      ],
      competencias: [
        'Dispensa medicamentos y productos farmacéuticos aplicando la normativa vigente.',
        'Controla inventarios, almacenamiento y condiciones de conservación.',
        'Orienta al usuario sobre el uso racional de medicamentos.',
        'Elabora preparados farmacéuticos bajo protocolos de calidad y bioseguridad.'
      ],
      campoLaboral: [
        'Farmacias y Boticas',
        'Hospitales y clínicas',
        'Centros y puestos de salud',
        'Emprendimiento y gestión de oficinas farmacéuticas',
        'Almacenes y centros de distribución de medicamentos'
      ],
      planEstudios: [
        { semestre: 'I', cursos: ['Procesos biológicos y químicos del ser humano', 'Estudio estructural y funcional del ser humano', 'Técnicas de administración de medicamentos', 'Atención de medicamentos esenciales', 'Formación Transversal - I'] },
        { semestre: 'II', cursos: ['Análisis microbiano en la industria farmacéutica', 'Atención de urgencias en una oficina farmacéutica', 'Administración farmacéutica', 'Documentación contable en una oficina farmacéutica', 'Lineamientos de políticas nacionales de salud en medicamentos', 'Formación Transversal - II'] },
        { semestre: 'III', cursos: ['Estudio de enfermedades y su tratamiento farmacológico I', 'Aplicación de bases farmacológicas de los medicamentos I', 'Ventas y dispensación de medicamentos y productos afines', 'Dispensación de medicamentos en el sistema de salud', 'Formación Transversal - III'] },
        { semestre: 'IV', cursos: ['Estudio de enfermedades y su tratamiento farmacológico II', 'Aplicación de bases farmacológicas de los medicamentos II', 'Clasificación de medicamentos', 'Promoción y prevención de la salud en farmacia', 'Técnicas de transformación de recursos naturales', 'Formación Transversal - IV'] },
        { semestre: 'V', cursos: ['Métodos de extracción e identificación', 'Venta y dispensación de productos naturales', 'Técnicas de control de calidad en la industria farmacéutica', 'Aspectos legales en la industria farmacéutica', 'Técnicas de transformación de materias primas', 'Formación Transversal - V'] },
        { semestre: 'VI', cursos: ['Clasificación de acción farmacológica', 'Normas de control de calidad en la industria farmacéutica', 'Elaboración de formas farmacéuticas', 'Procesamiento de productos galénicos, naturales, cosméticos y afines', 'Formación Transversal - VI'] }
      ]
    },
    {
      id: 'administracion',
      modalidad: 'Presencial',
      icono: '📊',
      nombre: 'Administración de Empresas',
      desc: 'Desarrolla habilidades para gestionar organizaciones, impulsar proyectos y convertir ideas en oportunidades.',
      presentacion: 'La carrera de Administración de Empresas te brinda una formación integral para gestionar, organizar y dirigir organizaciones de manera eficiente. Desarrollarás competencias en planificación, liderazgo, gestión del talento humano, finanzas, marketing y emprendimiento, que te permitirán tomar decisiones estratégicas y enfrentar los retos del entorno empresarial.',
      grado: 'Bachiller Técnico',
      titulo: 'Profesional Técnico en Administración de Empresas',
      slogan: 'Tu negocio comienza con una buena gestión',
      stats: 'Formación para la gestión y el emprendimiento',
      perfil: [
        'Planifica, organiza y supervisa los procesos administrativos para optimizar el funcionamiento de las organizaciones.',
        'Gestiona recursos humanos, financieros y materiales, contribuyendo al logro de los objetivos empresariales.',
        'Aplica herramientas de gestión, marketing, contabilidad y legislación, promoviendo una adecuada toma de decisiones.',
        'Desarrolla proyectos de emprendimiento e innovación, identificando oportunidades de negocio y mejora continua.',
        'Demuestra liderazgo, ética, responsabilidad y capacidad de trabajo en equipo, adaptándose a los cambios.'
      ],
      competencias: [
        'Planifica y organiza procesos administrativos y de gestión.',
        'Aplica herramientas de marketing, finanzas y legislación empresarial.',
        'Lidera equipos y proyectos de emprendimiento e innovación.',
        'Toma decisiones con criterio técnico, ético y orientado a resultados.'
      ],
      campoLaboral: [
        'Empresas públicas y privadas',
        'Recursos Humanos',
        'Comercio nacional e internacional',
        'Áreas de marketing, ventas y atención al cliente',
        'Empresas de producción, servicios y logística',
        'Emprendimiento de negocios propios'
      ],
      planEstudios: [
        { semestre: 'I', cursos: ['Fundamentos de Administración', 'Fundamentos de Contabilidad', 'Administración Logística', 'Legislación Comercial', 'Formación Transversal - I'] },
        { semestre: 'II', cursos: ['Dirección y Control Empresarial', 'Sistema de Compensación Previsional y Asistencial', 'Gestión de Almacenes', 'Administración Pública', 'Formación Transversal - II'] },
        { semestre: 'III', cursos: ['Estadística Empresarial', 'Gestión de Marketing Empresarial', 'Comunicación Comercial y Atención al Cliente', 'Inglés Comercial', 'Formación Transversal - III'] },
        { semestre: 'IV', cursos: ['Investigación de Mercados', 'Comercio Internacional', 'Sistemas de Ventas y Comercio Electrónico', 'Marketing en las Empresas de Servicios', 'Formación Transversal - IV'] },
        { semestre: 'V', cursos: ['Operaciones Contables', 'Legislación Comercial y Tributaria', 'Análisis de Costos', 'Gestión Presupuestaria', 'Formulación de Proyectos de Inversión I', 'Formación Transversal - V'] },
        { semestre: 'VI', cursos: ['Gestión de Tesorería', 'Gestión Financiera', 'Formulación de Proyectos de Inversión II', 'Auditoría', 'Formación Transversal - VI'] }
      ]
    },
    {
      id: 'contabilidad',
      modalidad: 'Presencial',
      icono: '🧾',
      nombre: 'Contabilidad',
      desc: 'Adquiere herramientas para contribuir al orden y la gestión financiera de empresas e instituciones.',
      presentacion: 'Desarrolla competencias en la formulación, análisis e interpretación de estados financieros, la aplicación de procedimientos de auditoría y la evaluación de la situación financiera de las organizaciones. Adquiere una visión práctica para analizar información contable con criterio técnico, ética y responsabilidad profesional.',
      grado: 'Bachiller Técnico',
      titulo: 'Profesional Técnico en Contabilidad',
      slogan: '¡Tu vocación de servicio comienza aquí!',
      stats: 'Formación para la gestión contable y financiera',
      perfil: [
        'Registra, analiza e interpreta la información contable, financiera y tributaria con criterio técnico.',
        'Aplica la normativa vigente para contribuir a la gestión y toma de decisiones en las organizaciones.',
        'Demuestra ética, liderazgo y responsabilidad en el ejercicio de sus funciones.',
        'Desarrolla iniciativas de emprendimiento y se adapta a los cambios del entorno empresarial.',
        'Trabaja de manera colaborativa, con pensamiento analítico y compromiso con la mejora continua.'
      ],
      competencias: [
        'Registra operaciones contables aplicando el Plan Contable General Empresarial.',
        'Elabora y analiza estados financieros.',
        'Aplica la normativa laboral y tributaria vigente.',
        'Utiliza herramientas informáticas para la gestión contable y financiera.'
      ],
      campoLaboral: [
        'Empresas públicas y privadas',
        'Estudios contables y auditorías',
        'Entidades financieras',
        'Áreas de contabilidad, finanzas y tributación',
        'Emprendimiento de negocios propios'
      ],
      planEstudios: [
        { semestre: 'I', cursos: ['Administración Empresarial', 'Contabilidad General I', 'Documentación Comercial y Contable', 'Legislación Comercial', 'Plan Contable', 'Formación Transversal - I'] },
        { semestre: 'II', cursos: ['Contabilidad General II', 'Fundamentos de Costos', 'Legislación Laboral', 'Legislación Tributaria', 'Formación Transversal - II'] },
        { semestre: 'III', cursos: ['Aplicativos Informáticos', 'Contabilidad de Costos', 'Contabilidad Gubernamental I', 'Técnica Presupuestal', 'Formación Transversal - III'] },
        { semestre: 'IV', cursos: ['Contabilidad Aplicada', 'Contabilidad de Sociedades', 'Contabilidad Gubernamental II', 'Proyectos de Investigación e Innovación Tecnológica', 'Formación Transversal - IV'] },
        { semestre: 'V', cursos: ['Contabilidad de Entidades Financieras I', 'Formulación de Estados Financieros', 'Formulación y Evaluación de Proyectos', 'Fundamentos de Finanzas', 'Planeamiento de la Auditoría', 'Formación Transversal - V'] },
        { semestre: 'VI', cursos: ['Análisis e Interpretación de Estados Financieros', 'Cálculo Financiero', 'Contabilidad de Entidades Financieras II', 'Finanzas Públicas', 'Técnicas y Procedimientos de Auditoría', 'Formación Transversal - VI'] }
      ]
    }
  ],

  educacionContinua: {
    titulo: 'Educación Continua',
    desc: 'Amplía tus conocimientos y fortalece tus habilidades con cursos prácticos de corta duración.',
    duracion: '3 meses',
    modalidad: 'Presencial o virtual'
  },

  cursos: [
    { id: 'ofimatica', icono: '🖥️', nombre: 'Ofimática Profesional', desc: 'Desarrolla habilidades para utilizar herramientas digitales de oficina.', duracion: '3 meses', modalidad: 'Presencial o virtual', horarios: 'Consultar horarios disponibles', costo: 'Consultar' },
    { id: 'diseno', icono: '🎨', nombre: 'Diseño Gráfico Digital', desc: 'Aprende principios y herramientas de diseño para crear piezas gráficas.', duracion: '3 meses', modalidad: 'Presencial o virtual', horarios: 'Consultar horarios disponibles', costo: 'Consultar' },
    { id: 'excel', icono: '📈', nombre: 'Excel Profesional', desc: 'Aprende a organizar, analizar y presentar datos desde lo básico hasta lo avanzado.', duracion: '3 meses', modalidad: 'Presencial o virtual', horarios: 'Consultar horarios disponibles', costo: 'Consultar' },
    { id: 'ensamblaje', icono: '🔧', nombre: 'Ensamblaje de PC y Redes', desc: 'Conoce los componentes y procedimientos básicos de ensamblaje y redes.', duracion: '3 meses', modalidad: 'Presencial o virtual', horarios: 'Consultar horarios disponibles', costo: 'Consultar' }
  ],

  whatsappMensaje: 'Hola, deseo información sobre Amauta Divino Maestro',
  mostrarWhatsappFlotante: true,
  mostrarBotonArriba: true
};
