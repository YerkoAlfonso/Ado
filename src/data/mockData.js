export const initialTests = [
  {
    id: 'test-1',
    name: 'ADOS-2',
    description: 'Escala de Observación para el Diagnóstico del Autismo - 2da Edición. Evalúa comunicación, interacción social y conductas repetitivas.',
    createdAt: '2025-01-01'
  }
]

export const initialModules = [
  {
    id: 'mod-1',
    testId: 'test-1',
    name: 'Lenguaje y comunicación',
    description: 'Evaluación de la comunicación expresiva y receptiva',
    order: 1
  },
  {
    id: 'mod-2',
    testId: 'test-1',
    name: 'Interacción social',
    description: 'Evaluación de la interacción social y atención conjunta',
    order: 2
  },
  {
    id: 'mod-3',
    testId: 'test-1',
    name: 'Conductas repetitivas',
    description: 'Evaluación de intereses sensoriales y comportamientos estereotipados',
    order: 3
  }
]

export const initialQuestions = [
  // ===== MÓDULO 1: Lenguaje y comunicación =====
  {
    id: 'q-a1',
    moduleId: 'mod-1',
    code: 'A-1',
    title: 'Complejidad del lenguaje expresivo espontáneo',
    description: 'Este ítem codifica la complejidad del lenguaje expresivo espontáneo que se produjo durante la sesión. Estos códigos se aplican solo a palabras con significado o aproximaciones de palabras que no sean ecolálicas, aunque pueden ser estereotipadas. Una unidad que se utiliza de forma rutinaria como "buenas noches" se trata como una sola palabra.',
    order: 1,
    options: [
      { value: 0, label: 'Uso regular de verbalizaciones de dos o más palabras' },
      { value: 1, label: 'Solo uso ocasional de frases; en general palabras sueltas' },
      { value: 2, label: 'Solo se reconocen palabras sueltas o aproximaciones de palabras; debe utilizar por lo menos cinco palabras distintas a lo largo de la sesión' },
      { value: 3, label: 'Por lo menos una palabra o aproximación de palabra, pero menos de cinco palabras dichas durante la sesión' },
      { value: 4, label: 'No hay uso espontáneo de palabras ni aproximaciones de palabras' }
    ]
  },
  {
    id: 'q-a2',
    moduleId: 'mod-1',
    code: 'A-2',
    title: 'Frecuencia de las vocalizaciones espontáneas dirigidas a otros',
    description: 'Evalúa la frecuencia con que el evaluado dirige vocalizaciones hacia el familiar o el cuidador durante la sesión.',
    order: 2,
    options: [
      { value: 0, label: 'El evaluado dirige vocalizaciones hacia el familiar o el cuidador en varios contextos pragmáticos' },
      { value: 1, label: 'El evaluado dirige vocalizaciones hacia el familiar o el cuidador en sólo un contexto pragmático' },
      { value: 2, label: 'El evaluado dirige una vocalización al familiar de manera inconsistente en pocos contextos' },
      { value: 3, label: 'El evaluado no dirige vocalizaciones nunca o casi nunca al familiar, al examinador o al cuidador' }
    ]
  },
  {
    id: 'q-a3',
    moduleId: 'mod-1',
    code: 'A-3',
    title: 'Entonación de las vocalizaciones o verbalizaciones',
    description: 'Evalúa la entonación y prosodia del evaluado durante la sesión.',
    order: 3,
    options: [
      { value: 0, label: 'El evaluado evidencia entonación normal, con variaciones de tono y sin peculiaridades' },
      { value: 1, label: 'El evaluado presenta poca variación de timbre o tono' },
      { value: 2, label: 'El evaluado evidencia entonación rara o acento inapropiado' },
      { value: 8, label: 'No hay suficientes vocalizaciones para poder evaluar la entonación' }
    ]
  },
  {
    id: 'q-a5',
    moduleId: 'mod-1',
    code: 'A-5',
    title: 'Uso estereotipado o idiosincrásico de palabras o frases',
    description: 'Evalúa la presencia de lenguaje estereotipado o idiosincrásico durante la situación de evaluación.',
    order: 4,
    options: [
      { value: 0, label: 'El evaluado no realiza palabras o frases estereotipadas ni idiosincrásicas durante la situación de evaluación' },
      { value: 1, label: 'El evaluado utiliza algunas frases o palabras de forma repetitiva, pero no afecta la situación comunicativa' },
      { value: 2, label: 'El evaluado utiliza vocalizaciones estereotipadas, palabras o frases extrañas, lo que afecta parcialmente la comunicación' },
      { value: 3, label: 'El lenguaje del evaluado se caracteriza por un habla extraña y estereotipada, lo que se mantiene a lo largo de toda la situación de evaluación' },
      { value: 8, label: 'El lenguaje es demasiado limitado para poder evaluar este ítem' }
    ]
  },
  {
    id: 'q-a7',
    moduleId: 'mod-1',
    code: 'A-7',
    title: 'Señalar',
    description: 'Evalúa la capacidad del evaluado para señalar con el dedo índice para mostrar una referencia dirigida visualmente a un objeto.',
    order: 5,
    options: [
      { value: 0, label: 'El usuario señala con el dedo índice para mostrar una referencia dirigida visualmente a un objeto' },
      { value: 1, label: 'El usuario señala para referirse a objetos o expresar interés, pero el señalamiento no es tan consistente en cuanto a la mirada y los movimientos asociados' },
      { value: 2, label: 'El usuario señala sin coordinación entre la mirada y vocalizaciones, además de carecer de propósito para expresar' },
      { value: 3, label: 'El usuario no señala' }
    ]
  },
  {
    id: 'q-a8',
    moduleId: 'mod-1',
    code: 'A-8',
    title: 'Gestos',
    description: 'Evalúa el uso de gestos por parte del evaluado durante la sesión.',
    order: 6,
    options: [
      { value: 0, label: 'El evaluado utiliza varios gestos descriptivos de carácter típico o idiosincrásicos y altamente comunicativos. También utiliza algunos gestos convencionales e instrumentales' },
      { value: 1, label: 'El evaluado utiliza algunos gestos descriptivos, los que son limitados en variabilidad, en el contexto y en intensidad' },
      { value: 2, label: 'No presenta uso de gestos descriptivos convencionales, instrumentales o emocionales' },
      { value: 8, label: 'Ninguna de las anteriores' }
    ]
  },

  // ===== MÓDULO 2: Interacción social =====
  {
    id: 'q-b1',
    moduleId: 'mod-2',
    code: 'B-1',
    title: 'Contacto visual inusual',
    description: 'Evalúa la calidad y frecuencia del contacto visual del evaluado.',
    order: 1,
    options: [
      { value: 0, label: 'El evaluado presenta mirada apropiada, la que se caracteriza por ser inequívoca, flexible, modulada socialmente y se utiliza para varios propósitos comunicativos' },
      { value: 1, label: 'El evaluado dirige algunas o pocas expresiones faciales al examinador, al familiar o al cuidador' },
      { value: 2, label: 'El evaluado no dirige expresiones faciales al examinador o familiar' }
    ]
  },
  {
    id: 'q-b3',
    moduleId: 'mod-2',
    code: 'B-3',
    title: 'Expresiones faciales dirigidas a otros',
    description: 'Evalúa el uso de expresiones faciales por parte del evaluado dirigidas a otras personas.',
    order: 2,
    options: [
      { value: 0, label: 'El evaluado dirige diversas expresiones faciales adecuadas al examinador o al familiar con la intención de comunicar estados emocionales, tal como la frustración, y estados cognitivos, como el desconcierto' },
      { value: 1, label: 'El evaluado dirige algunas o pocas expresiones faciales al examinador, al familiar o al cuidador' },
      { value: 2, label: 'El evaluado no dirige expresiones faciales al examinador o familiar' }
    ]
  },
  {
    id: 'q-b4',
    moduleId: 'mod-2',
    code: 'B-4',
    title: 'Integración de la mirada y otras conductas durante las iniciaciones sociales',
    description: 'Evalúa cómo el evaluado integra el contacto visual con otras conductas al iniciar interacciones sociales.',
    order: 3,
    options: [
      { value: 0, label: 'El evaluado utiliza eficientemente el contacto visual, junto con palabras o vocalizaciones para evidenciar una intención social' },
      { value: 1, label: 'El evaluado utiliza el contacto visual y otras estrategias lingüísticas para comunicar una intención social' },
      { value: 2, label: 'El evaluado utiliza el contacto visual u otras estrategias lingüísticas (vocalizaciones o gestos) para comunicar una intención social' },
      { value: 3, label: 'El evaluado no utiliza ni contacto visual ni otras estrategias para comunicar intención social' }
    ]
  },
  {
    id: 'q-b5',
    moduleId: 'mod-2',
    code: 'B-5',
    title: 'Disfrute compartido durante la interacción',
    description: 'Evalúa el nivel de disfrute que el evaluado demuestra durante la interacción con el examinador.',
    order: 4,
    options: [
      { value: 0, label: 'El evaluado da muestra clara de disfrute, las que son adecuadas al contexto durante la situación de evaluación' },
      { value: 1, label: 'El evaluado evidencia disfrute limitado de la situación de evaluación' },
      { value: 2, label: 'El evaluado muestra escaso o nulo disfrute de la interacción con el examinador' }
    ]
  },
  {
    id: 'q-b9',
    moduleId: 'mod-2',
    code: 'B-9',
    title: 'Mostrar',
    description: 'Evalúa si el evaluado muestra espontáneamente juguetes u objetos durante la evaluación.',
    order: 5,
    options: [
      { value: 0, label: 'El evaluado muestra espontáneamente juguetes u objetos durante la evaluación manteniendo contacto visual' },
      { value: 1, label: 'El evaluado muestra juguetes u objetos de manera parcial e inconsistente' },
      { value: 2, label: 'El evaluado no muestra objetos a otras personas' }
    ]
  },
  {
    id: 'q-b10',
    moduleId: 'mod-2',
    code: 'B-10',
    title: 'Iniciación espontánea de la atención conjunta',
    description: 'Evalúa la capacidad del evaluado para iniciar atención conjunta con un adulto.',
    order: 6,
    options: [
      { value: 0, label: 'El evaluado utiliza el contacto visual integradamente para dirigir la atención de un adulto hacia un objeto que está fuera de su alcance' },
      { value: 1, label: 'El evaluado hace un intento por establecer la atención conjunta con un adulto, pero no logra coordinar la mirada' },
      { value: 2, label: 'El evaluado no muestra una intención de establecer atención conjunta' }
    ]
  },
  {
    id: 'q-b11',
    moduleId: 'mod-2',
    code: 'B-11',
    title: 'Respuesta a la atención conjunta',
    description: 'Evalúa cómo el evaluado responde a los intentos del examinador de establecer atención conjunta.',
    order: 7,
    options: [
      { value: 0, label: 'El evaluado logra dirigir su atención en función del interés del examinador' },
      { value: 1, label: 'El evaluado sigue la acción del señalar del examinador' },
      { value: 2, label: 'El evaluado no sigue la mirada del examinador ni la acción de señalar' },
      { value: 3, label: 'El evaluado no se orienta hacia el objeto, independiente del interés del examinador' }
    ]
  },
  {
    id: 'q-b12',
    moduleId: 'mod-2',
    code: 'B-12',
    title: 'Características de las iniciaciones sociales',
    description: 'Evalúa las características de las iniciaciones sociales que realiza el evaluado.',
    order: 8,
    options: [
      { value: 0, label: 'El evaluado hace uso efectivo de diversas formas verbales y no verbales para realizar iniciaciones sociales hacia el examinador' },
      { value: 1, label: 'El evaluado realiza iniciaciones sociales especialmente para demandas personales o relacionadas con los propios intereses del evaluado' },
      { value: 2, label: 'El evaluado realiza iniciaciones sociales inadecuadas, las que carecen de integración en el contexto y poco interés en hacer partícipe al examinador' },
      { value: 3, label: 'El evaluado no realiza iniciaciones sociales durante la situación de evaluación' }
    ]
  },

  // ===== MÓDULO 3: Conductas repetitivas =====
  {
    id: 'q-d1',
    moduleId: 'mod-3',
    code: 'D-1',
    title: 'Interés sensorial inusual en los materiales de juego o en las personas',
    description: 'Evalúa la presencia de intereses sensoriales inusuales o comportamientos de búsqueda sensorial.',
    order: 1,
    options: [
      { value: 0, label: 'El evaluado no presenta intereses sensoriales inusuales ni comportamientos de búsqueda sensorial durante la situación de evaluación' },
      { value: 1, label: 'Durante la situación de evaluación, el evaluado evidencia un solo caso de interés sensorial inusual como oler objetos o morderlos' },
      { value: 2, label: 'Durante la situación de evaluación, el evaluado evidencia dos casos de interés sensorial inusual como oler objetos o morderlos' },
      { value: 3, label: 'Durante la situación de evaluación, el evaluado evidencia frecuentemente intereses sensoriales inusuales como oler objetos o morderlos' }
    ]
  },
  {
    id: 'q-d2',
    moduleId: 'mod-3',
    code: 'D-2',
    title: 'Manierismos de manos y dedos y otros manierismos complejos',
    description: 'Evalúa la presencia de manierismos inusuales o repetitivos de manos, dedos u otras extremidades.',
    order: 2,
    options: [
      { value: 0, label: 'El evaluado no evidencia la presencia de manierismos de manos, dedos o de cualquier extremidad del cuerpo durante toda la situación de evaluación' },
      { value: 1, label: 'El evaluado evidencia escasos manierismos inusuales o repetitivos de manos y dedos durante la situación de evaluación' },
      { value: 2, label: 'Se observa la presencia de movimientos rápidos y retorcidos de manos, dedos u otra extremidad del cuerpo durante la situación de evaluación' },
      { value: 3, label: 'Se observa la presencia frecuente de manierismos de manos, dedos u otra extremidad durante la situación de evaluación' }
    ]
  },
  {
    id: 'q-d4',
    moduleId: 'mod-3',
    code: 'D-4',
    title: 'Interés inusualmente repetitivos o comportamientos estereotipados',
    description: 'Evalúa la presencia de intereses repetitivos y comportamientos estereotipados.',
    order: 3,
    options: [
      { value: 0, label: 'El evaluado no evidencia intereses repetitivos ni estereotipados durante la evaluación' },
      { value: 1, label: 'El evaluado evidencia la presencia de un interés o comportamiento repetitivo e inusual. Este interés no interfiere en la situación de evaluación' },
      { value: 2, label: 'El evaluado evidencia la presencia de intereses y comportamientos repetitivos y estereotipados, los que interfieren con la situación de evaluación' },
      { value: 3, label: 'El evaluado evidencia gran cantidad de intereses y comportamientos repetitivos y estereotipados' }
    ]
  }
]

export const initialPatients = [
  {
    id: 'pat-1',
    name: 'Mateo González',
    email1: 'mateo.gonzalez@example.com',
    rut: '12.345.678-9',
    phone: '+56 9 1234 5678',
    birthDate: '2016-04-12',
    notes: 'Paciente derivado',
    sexo: 'Masculino',
    regionId: null,
    comunaId: null,
    requiereApoderado: true,
    apoderadoNombre: 'Carolina González',
    apoderadoRut: '11.111.111-1',
    apoderadoTelefono: '+56 9 9876 5432',
    apoderadoEmail: 'carolina.gonzalez@example.com',
    apoderadoParentesco: 'Madre',
    createdAt: '2025-06-01'
  },
  {
    id: 'pat-2',
    name: 'Valentina Muñoz',
    email1: 'valentina.munoz@example.com',
    rut: '9.876.543-2',
    phone: '+56 9 8765 4321',
    birthDate: '2018-09-25',
    notes: '',
    sexo: 'Femenino',
    regionId: null,
    comunaId: null,
    requiereApoderado: false,
    apoderadoNombre: null,
    apoderadoRut: null,
    apoderadoTelefono: null,
    apoderadoEmail: null,
    apoderadoParentesco: null,
    createdAt: '2025-06-10'
  }
]
