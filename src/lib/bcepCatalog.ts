export interface NivelInfo {
  tramo: string;
  edad: string;
  enfoque: string;
}

export const BCEP_STRUCTURE: Record<string, string[]> = {
  "Desarrollo Personal y Social": [
    "Identidad y Autonomía",
    "Convivencia y Ciudadanía",
    "Corporalidad y Movimiento"
  ],
  "Comunicación Integral": [
    "Lenguaje Verbal",
    "Lenguajes Artísticos"
  ],
  "Interacción y Comprensión del Entorno": [
    "Exploración del Entorno Natural",
    "Comprensión del Entorno Sociocultural",
    "Pensamiento Matemático"
  ]
};

export const BCEP_NIVELES: Record<string, NivelInfo> = {
  "Sala Cuna Menor": {
    tramo: "1° Nivel (Sala Cuna)",
    edad: "84 días a 1 año aprox.",
    enfoque: "Apego seguro, cuidados cotidianos pedagógicos (muda, alimentación, sueño), exploración sensoriomotriz, movimiento libre, comunicación preverbal, permanencia del objeto y vínculo afectivo."
  },
  "Sala Cuna Mayor": {
    tramo: "1° Nivel (Sala Cuna)",
    edad: "1 a 2 años aprox.",
    enfoque: "Desplazamiento autónomo, motricidad gruesa y fina inicial, juego heurístico y causa-efecto, imitación diferida, primeras palabras y gestos comunicativos, nociones iniciales de objeto y espacio."
  },
  "Nivel Medio Menor": {
    tramo: "2° Nivel (Medio)",
    edad: "2 a 3 años aprox.",
    enfoque: "Autonomía progresiva en rutinas, expansión del lenguaje oral, juego simbólico inicial y paralelo, exploración sensorial guiada, clasificación por 1 atributo, nociones espaciales/temporales básicas y regulación emocional acompañada."
  },
  "Nivel Medio Mayor": {
    tramo: "2° Nivel (Medio)",
    edad: "3 a 4 años aprox.",
    enfoque: "Juego simbólico compartido, narración y diálogo en grupos pequeños, clasificación por 2 atributos, seriación simple, conteo inicial y correspondencia uno a uno, resolución guiada de conflictos y hábitos de convivencia."
  },
  "NT1 (Pre-Kínder)": {
    tramo: "3° Nivel (Transición)",
    edad: "4 a 5 años aprox.",
    enfoque: "Juego sociodramático complejo, conciencia fonológica e iniciación lúdica a lectura/escritura, patrones, cuantificación y comparación numérica, figuras/cuerpos geométricos, indagación científica y ciudadanía."
  },
  "NT2 (Kínder)": {
    tramo: "3° Nivel (Transición)",
    edad: "5 a 6 años aprox.",
    enfoque: "Autonomía consolidada, comprensión lectora y producción gráfica con sentido, números hasta el 20, resolución de problemas simples de agregar/quitar con material concreto, pensamiento científico e investigación."
  }
};

// Sugerencias orientadoras redactadas por nivel evolutivo y núcleo (editables antes de generar)
export const OA_SUGGESTIONS: Record<string, Record<string, string[]>> = {
  "Sala Cuna Menor": {
    "Identidad y Autonomía": [
      "Vínculo y expresión afectiva: manifestar agrado, calma o malestar mediante gestos, miradas y vocalizaciones durante rutinas de cuidado.",
      "Reconocimiento corporal inicial: reaccionar ante su nombre y explorar partes de su cuerpo frente al espejo o en interacción con el adulto.",
      "Preferencias sensoriales: mostrar interés por determinados sonidos, texturas o juguetes seguros ofrecidos en su entorno cercano."
    ],
    "Convivencia y Ciudadanía": [
      "Interacción temprana con adultos significativos: responder con sonrisas, balbuceos o seguimiento visual en juegos cara a cara.",
      "Acercamiento a pares: observar y reaccionar con curiosidad ante la presencia y movimientos de otros bebés del grupo.",
      "Rutinas afectivas compartidas: participar de momentos de acogida, canciones de saludo y transición serena entre actividades."
    ],
    "Corporalidad y Movimiento": [
      "Movimiento libre y postura: girar, reptar o sostener la cabeza/tronco sobre superficies seguras explorando el espacio a su ritmo.",
      "Prensión y alcance voluntario: estirar brazos y tomar objetos livianos de distintas texturas, pasándolos de una mano a otra.",
      "Desplazamiento inicial: coordinar movimientos corporales globales para acercarse a estímulos sonoros o visuales de su interés."
    ],
    "Lenguaje Verbal": [
      "Comunicación preverbal: emitir gorjeos, balbuceos y miradas dirigidas para responder a la voz afectuosa del equipo educativo.",
      "Atención al habla y canciones: girar hacia quien le habla y disfrutar rimas, nanas y cuentos breves de alto contraste.",
      "Asociación de palabras cotidianas: reaccionar ante palabras familiares ligadas a cuidados diarios (mamadera, agua, música, adiós)."
    ],
    "Lenguajes Artísticos": [
      "Reacción a estímulos sonoros: mover manos o pies al escuchar melodías suaves, sonajeros naturales o cambios de ritmo vocal.",
      "Exploración visual y táctil: observar móviles de colores suaves, telas translúcidas y libros sensoriales manipulables.",
      "Juego vocal-musical: imitar entonaciones simples y sonidos suaves acompañados de balanceo o palmas mediadas."
    ],
    "Exploración del Entorno Natural": [
      "Descubrimiento sensorial de elementos naturales: tocar y explorar objetos seguros de madera, tela, hojas grandes o agua tibia.",
      "Curiosidad por fenómenos del entorno: observar luz natural, sombras, viento suave o sonidos de aves en espacios exteriores protegidos.",
      "Manipulación exploratoria: agitar, golpear suavemente y observar la textura y temperatura de materiales naturales no tóxicos."
    ],
    "Comprensión del Entorno Sociocultural": [
      "Reconocimiento de personas cercanas: distinguir rostros y voces habituales de su familia y del equipo de sala.",
      "Objetos de uso diario: explorar utensilios seguros propios de su alimentación, descanso o juego cotidiano.",
      "Participación en canciones y arrullos familiares: responder a repertorios culturales significativos traídos desde el hogar."
    ],
    "Pensamiento Matemático": [
      "Permanencia del objeto: buscar con la mirada o la mano un juguete parcialmente oculto bajo un pañuelo durante juegos de aparecer y desaparecer.",
      "Causa y efecto sensorial: descubrir que al mover o golpear un sonajero se produce un sonido o movimiento inmediato.",
      "Nociones espaciales vivenciadas en el cuerpo: experimentar cercanía, distancia y exploración de objetos dentro y fuera de una cesta."
    ]
  },
  "Sala Cuna Mayor": {
    "Identidad y Autonomía": [
      "Iniciativa en rutinas cotidianas: colaborar activamente al lavarse las manos, beber en vaso o guardar juguetes con acompañamiento.",
      "Expresión de emociones básicas: comunicar alegría, frustración o sorpresa mediante gestos, palabras iniciales y búsqueda de consuelo.",
      "Elección en el juego: seleccionar materiales de su preferencia y sostener su atención en actividades exploratorias breves."
    ],
    "Convivencia y Ciudadanía": [
      "Juego paralelo e interacción con pares: compartir espacios y materiales intercambiando miradas, gestos o imitaciones.",
      "Imitación de acciones cotidianas: reproducir gestos de cuidado y saludo junto al equipo educativo y compañeros.",
      "Acuerdos simples de cuidado: responder progresivamente a indicaciones afectivas para cuidar su cuerpo y los materiales de sala."
    ],
    "Corporalidad y Movimiento": [
      "Desplazamiento autónomo: caminar, trepar pequeños desniveles y sortear obstáculos blandos manteniendo el equilibrio.",
      "Coordinación visomotriz inicial: encajar piezas grandes, apilar cubos y trasvasijar elementos seguros entre recipientes.",
      "Control postural en juego activo: agacharse, ponerse de pie y lanzar o rodar pelotas livianas en el espacio."
    ],
    "Lenguaje Verbal": [
      "Primeras palabras y gestos comunicativos: nombrar objetos familiares, personas o acciones para expresar necesidades e intereses.",
      "Comprensión de consignas sencillas: responder a solicitudes cotidianas breves acompañadas de gestos y contexto.",
      "Disfrute de cuentos ilustrados: señalar imágenes conocidas, imitar onomatopeyas de animales y pasar páginas gruesas."
    ],
    "Lenguajes Artísticos": [
      "Expresión plástica exploratoria: experimentar con masa blanda, pintura comestible o lápices gruesos dejando trazos libres.",
      "Movimiento y ritmo musical: balancearse, aplaudir o sacudir instrumentos de percusión simples siguiendo canciones.",
      "Juego imitativo expresivo: representar sonidos y gestos cotidianos a partir de canciones y rimas cortas."
    ],
    "Exploración del Entorno Natural": [
      "Exploración heurística de materiales: manipular arena, agua, piedras grandes lisas y elementos vegetales observando sus reacciones.",
      "Reconocimiento de seres vivos cercanos: observar plantas, flores o mascotas/animales del entorno expresando asombro.",
      "Cuidado inicial de la naturaleza: participar con mediación en acciones simples como regar una planta del jardín."
    ],
    "Comprensión del Entorno Sociocultural": [
      "Juego imitativo de roles familiares: reproducir acciones cotidianas como cocinar, acunar muñecos o barrer.",
      "Identificación de espacios del jardín: reconocer su sala, patio y lugares habituales de alimentación o descanso.",
      "Celebraciones y música local: participar en rondas, bailes suaves y objetos culturales significativos para su comunidad."
    ],
    "Pensamiento Matemático": [
      "Exploración de propiedades y encaje: meter, sacar, apilar y encajar objetos descubriendo diferencias de tamaño y forma.",
      "Relación de causa-efecto y permanencia: anticipar el recorrido de una pelota en un tubo o buscar objetos escondidos.",
      "Nociones espaciales y temporales iniciales: vivenciar arriba/abajo, dentro/fuera y la secuencia básica de rutinas diarias (antes/después)."
    ]
  },
  "Nivel Medio Menor": {
    "Identidad y Autonomía": [
      "Autonomía progresiva en higiene y alimentación: realizar rutinas personales con menor apoyo y reconocer sus pertenencias.",
      "Reconocimiento de emociones: identificar estados emocionales simples (alegría, pena, enojo) en sí mismo y en cuentos.",
      "Confianza en sus decisiones: elegir rincones de juego y expresar verbalmente gustos o preferencias personales."
    ],
    "Convivencia y Ciudadanía": [
      "Participación en juegos grupales breves: compartir materiales por turnos con mediación respetuosa del adulto.",
      "Empatía inicial: reconocer cuando un compañero necesita ayuda o consuelo y ofrecer gestos de apoyo.",
      "Normas básicas de convivencia: practicar acuerdos sencillos de orden, saludo y cuidado de los espacios comunes."
    ],
    "Corporalidad y Movimiento": [
      "Motricidad gruesa variada: correr, saltar con ambos pies, caminar por líneas y equilibrarse en circuitos motores simples.",
      "Coordinación fina: enhebrar cuentas grandes, rasgar papel, modelar plastilina y usar pinceles gruesos con control creciente.",
      "Conciencia corporal: identificar y nombrar partes principales de su cuerpo durante juegos motores y canciones."
    ],
    "Lenguaje Verbal": [
      "Expansión del vocabulario y frases simples: relatar experiencias cotidianas usando oraciones cortas y preguntas.",
      "Comprensión oral de relatos: responder preguntas literales simples sobre personajes o acciones de un cuento breve.",
      "Juego verbal con rimas y canciones: repetir versos cortos, trabalenguas sencillos y sonidos del entorno."
    ],
    "Lenguajes Artísticos": [
      "Expresión visual creativa: combinar colores, texturas y técnicas de estampado o collage para representar ideas libres.",
      "Expresión musical y corporal: seguir pulsos, variar intensidad (fuerte/suave) y moverse al ritmo de distintas melodías.",
      "Juego dramático inicial: representar personajes, animales o situaciones cotidianas con disfraces y títeres simples."
    ],
    "Exploración del Entorno Natural": [
      "Observación de cambios y características: describir textura, color, aroma o temperatura de hojas, frutas y elementos naturales.",
      "Reconocimiento de animales y plantas: identificar características visibles y hábitats cercanos mediante observación directa.",
      "Hábitos iniciales de cuidado ambiental: colaborar en el cuidado del agua, plantas del patio y uso responsable de materiales."
    ],
    "Comprensión del Entorno Sociocultural": [
      "Identidad familiar y comunidad cercana: reconocer integrantes de su familia, oficios habituales y lugares del barrio.",
      "Juego simbólico de oficios y servicios: recrear situaciones cotidianas como la feria, la consulta médica o el transporte.",
      "Valoración de tradiciones: participar en juegos típicos, recetas sencillas y expresiones culturales diversas."
    ],
    "Pensamiento Matemático": [
      "Clasificación por un atributo: agrupar bloques, tapas o juguetes según color, forma o tamaño en contextos de juego.",
      "Nociones básicas de cantidad: comparar colecciones concretas identificando dónde hay muchos, pocos o ninguno.",
      "Orientación espacial y patrones simples: ubicar objetos delante/detrás o encima/debajo y reproducir secuencias alternadas (AB)."
    ]
  },
  "Nivel Medio Mayor": {
    "Identidad y Autonomía": [
      "Regulación emocional acompañada: nombrar cómo se siente y ensayar estrategias simples para volver a la calma.",
      "Autonomía en autocuidado y responsabilidades: organizar sus materiales, vestirse parcialmente y cuidar su bienestar.",
      "Autoestima y singularidad: reconocer logros propios, características personales y fortalezas frente al grupo."
    ],
    "Convivencia y Ciudadanía": [
      "Juego colaborativo y turnos: participar en juegos con reglas sencillas escuchando ideas de sus pares.",
      "Resolución guiada de conflictos: expresar con palabras lo que le molesta y acordar soluciones justas con mediación.",
      "Respeto por la diversidad: valorar distintas formas de ser, familias y costumbres presentes en su comunidad educativa."
    ],
    "Corporalidad y Movimiento": [
      "Control dinámico y agilidad: trepar, lanzar, atrapar balones y sortear circuitos combinando velocidad y equilibrio.",
      "Precisión visomotriz: recortar trazos simples con tijera segura, plegar papel y construir estructuras complejas.",
      "Lateralidad y ritmo corporal: coordinar desplazamientos siguiendo direcciones y secuencias rítmicas."
    ],
    "Lenguaje Verbal": [
      "Conversación y narración grupal: relatar hechos en secuencia temporal respetando turnos de habla en círculos de diálogo.",
      "Comprensión de textos variados: inferir acciones de personajes y comentar cuentos, poemas o textos informativos ilustrados.",
      "Conciencia de palabras y trazos con sentido: jugar con rimas, sílabas iniciales y explorar grafismos propios en contextos lúdicos."
    ],
    "Lenguajes Artísticos": [
      "Producción visual intencionada: dibujar, modelar o construir obras representando personas, paisajes o emociones con mayor detalle.",
      "Interpretación musical y rítmica: crear secuencias sonoras con instrumentos de percusión y explorar variaciones de tempo.",
      "Dramatización compartida: inventar diálogos y escenas grupales usando títeres, sombras o juego de roles."
    ],
    "Exploración del Entorno Natural": [
      "Indagación práctica con experimentos simples: observar mezclas, flotación, germinación o cambios de estado formulando ideas propias.",
      "Ciclos de vida y necesidades de seres vivos: describir qué necesitan plantas y animales para crecer y mantenerse sanos.",
      "Cuidado activo del entorno: clasificar residuos simples, reutilizar materiales y proponer acciones para proteger la naturaleza."
    ],
    "Comprensión del Entorno Sociocultural": [
      "Roles e instituciones de la comunidad: reconocer la labor de bomberos, personal de salud, agricultores o comercios locales.",
      "Patrimonio y costumbres de Chile: conocer juegos tradicionales, relatos locales y manifestaciones de pueblos originarios.",
      "Uso responsable de recursos y tecnología cotidiana: identificar para qué sirven herramientas y medios del entorno diario."
    ],
    "Pensamiento Matemático": [
      "Clasificación por dos atributos y seriación: ordenar objetos concretos por tamaño/longitud y agrupar combinando color y forma.",
      "Conteo significativo y correspondencia uno a uno: contar colecciones concretas en situaciones reales (hasta 5–10 elementos).",
      "Patrones y figuras geométricas básicas: completar secuencias repetitivas y reconocer círculo, cuadrado y triángulo en el entorno."
    ]
  },
  "NT1 (Pre-Kínder)": {
    "Identidad y Autonomía": [
      "Autoconocimiento y expresión emocional: identificar causas de sus emociones y expresarlas con respeto buscando soluciones.",
      "Iniciativa y toma de decisiones: planificar sus proyectos de juego, elegir estrategias y evaluar si lograron su propósito.",
      "Cuidado personal y vida saludable: argumentar hábitos de higiene, alimentación equilibrada, descanso y prevención de riesgos."
    ],
    "Convivencia y Ciudadanía": [
      "Participación democrática en sala: construir acuerdos de convivencia, votar en decisiones grupales y asumir responsabilidades.",
      "Resolución pacífica de desacuerdos: dialogar escuchando distintos puntos de vista y proponer alternativas colaborativas.",
      "Derechos y respeto a la diversidad: valorar la inclusión, el buen trato y las diferencias culturales o personales."
    ],
    "Corporalidad y Movimiento": [
      "Coordinación motriz compleja: combinar carrera, salto, giro y manejo de implementos en juegos motores colaborativos.",
      "Destreza fina con propósito: manipular tijeras, pinzas, pinceles y herramientas gráficas con precisión y fluidez.",
      "Conciencia del bienestar corporal: reconocer cambios físicos tras la actividad (respiración, ritmo cardíaco) y técnicas de relajación."
    ],
    "Lenguaje Verbal": [
      "Conciencia fonológica lúdica: segmentar palabras en sílabas, reconocer rimas e identificar sonidos iniciales en juegos verbales.",
      "Comprensión lectora activa: formular predicciones, identificar ideas centrales y opinar sobre cuentos y textos informativos.",
      "Iniciación significativa a la escritura: producir mensajes, listas o rótulos con trazos y letras conocidas en situaciones reales."
    ],
    "Lenguajes Artísticos": [
      "Apreciación y creación visual: experimentar con volumen, color, línea y textura inspirándose en artistas o en su entorno.",
      "Creación musical y expresión corporal: interpretar canciones, crear patrones rítmicos y coreografías grupales.",
      "Teatro y expresión dramática: planificar y representar historias colectivas usando voz, gestualidad y escenografía simple."
    ],
    "Exploración del Entorno Natural": [
      "Indagación científica inicial: formular preguntas, hacer predicciones y registrar observaciones simples sobre fenómenos naturales.",
      "Ecosistemas y seres vivos: comparar características, hábitats y adaptaciones de flora y fauna de Chile.",
      "Sustentabilidad y cuidado ambiental: diseñar prácticas concretas de reciclaje, huerta escolar y ahorro de agua o energía."
    ],
    "Comprensión del Entorno Sociocultural": [
      "Historia personal, familiar y local: comparar cambios en el tiempo (antes y ahora) a través de relatos y fotografías.",
      "Diversidad cultural e interculturalidad: conocer y respetar tradiciones, lenguas y aportes de pueblos originarios y migrantes.",
      "Organización comunitaria y ciudadanía: comprender normas de tránsito, espacios públicos y roles que aportan al bien común."
    ],
    "Pensamiento Matemático": [
      "Conteo, cuantificación y comparación numérica: usar números en situaciones cotidianas para contar y comparar cantidades (hasta 10–15).",
      "Patrones y relaciones lógicas: crear, extender y transferir patrones sonoros, corporales o visuales con material concreto.",
      "Geometría y resolución de problemas cotidianos: reconocer figuras 2D/cuerpos 3D en el entorno y resolver problemas simples de reparto o agrupación."
    ]
  },
  "NT2 (Kínder)": {
    "Identidad y Autonomía": [
      "Autorregulación y metacognición: reflexionar sobre cómo aprende, pedir ayuda estratégica y perseverar frente a desafíos.",
      "Identidad personal y proyecto propio: describir sus intereses, fortalezas, historia personal y metas en actividades escolares.",
      "Autocuidado integral: aplicar de forma autónoma prácticas de seguridad, higiene, alimentación saludable y bienestar emocional."
    ],
    "Convivencia y Ciudadanía": [
      "Trabajo en equipo y liderazgo compartido: organizar tareas grupales, distribuir roles y evaluar el resultado colectivo.",
      "Mediación y empatía: resolver conflictos entre pares mediante el diálogo argumentado y acuerdos restaurativos.",
      "Ciudadanía activa: reconocer derechos y responsabilidades en la escuela y proponer mejoras para su comunidad."
    ],
    "Corporalidad y Movimiento": [
      "Control motor avanzado: ajustar fuerza, dirección, equilibrio y velocidad en deportes adaptados y desafíos cooperativos.",
      "Precisión grafomotriz y manual: ejecutar construcciones detalladas, trazos fluidos y proyectos manuales con autonomía.",
      "Autoconocimiento físico y espacial: orientarse con precisión en planos amplios integrando nociones de izquierda/derecha en su cuerpo."
    ],
    "Lenguaje Verbal": [
      "Conciencia fonológica y principio alfabético: asociar fonemas y grafemas en palabras significativas, rimas y juegos de lectura.",
      "Comprensión profunda de textos: inferir información, secuenciar hechos y comparar distintos tipos de textos (cuentos, noticias, instructivos).",
      "Producción escrita con sentido comunicativo: escribir su nombre, palabras o frases breves para cartas, afiches o proyectos del aula."
    ],
    "Lenguajes Artísticos": [
      "Proyectos artísticos integrados: planificar y crear obras bidimensionales o tridimensionales fundamentando sus elecciones estéticas.",
      "Apreciación estética y cultural: observar y comentar obras de arte, música o danza chilena y universal expresando emociones.",
      "Montaje escénico y musical: crear relatos dramatizados, paisajes sonoros y expresiones corporales en colaboración grupal."
    ],
    "Exploración del Entorno Natural": [
      "Método indagatorio en aula: plantear hipótesis, experimentar con variables simples, registrar resultados y comunicar conclusiones.",
      "Fenómenos naturales y sistema solar/entorno: investigar ciclos del agua, estaciones, energía o biodiversidad local.",
      "Acción socioambiental: liderar pequeñas campañas de cuidado ecológico, compostaje o protección de seres vivos del entorno."
    ],
    "Comprensión del Entorno Sociocultural": [
      "Patrimonio histórico y cultural de Chile: explorar hitos, personajes, símbolos y costumbres valorando la diversidad territorial.",
      "Vida en comunidad e instituciones: investigar cómo funcionan servicios comunitarios y cómo las personas colaboran en sociedad.",
      "Tecnología y resolución de problemas cotidianos: analizar inventos simples y diseñar soluciones prácticas con material reutilizado."
    ],
    "Pensamiento Matemático": [
      "Números y cuantificación hasta el 20: contar, ordenar, representar y comparar cantidades con material concreto y simbólico.",
      "Problemas simples de agregar y quitar: resolver situaciones cotidianas de adición y sustracción manipulando colecciones concretas.",
      "Medición no estandarizada, geometría y patrones complejos: comparar longitudes/capacidades, clasificar cuerpos 3D/figuras 2D y crear secuencias."
    ]
  }
};

export function getNivelInfo(nivel: string): NivelInfo {
  return (
    BCEP_NIVELES[nivel] || {
      tramo: "Educación Parvularia (BCEP 2018)",
      edad: "0 a 6 años",
      enfoque: "Aprendizaje integral basado en el juego, bienestar, singularidad y protagonismo del párvulo."
    }
  );
}

export function getOaSuggestions(nivel: string, nucleo: string): string[] {
  const byNivel = OA_SUGGESTIONS[nivel] || OA_SUGGESTIONS["NT1 (Pre-Kínder)"];
  return (
    byNivel[nucleo] || [
      `Experiencia lúdica contextualizada para ${nivel} enfocada en ${nucleo}, articulada con un OAT de Desarrollo Personal y Social.`
    ]
  );
}

// Marco curricular compacto inyectado en prompts para cobertura total de BCEP, MBE EP y DUA
export const BCEP_FULL_FRAMEWORK = `
MARCO CURRICULAR OBLIGATORIO (CHILE - MINEDUC):
1. Bases Curriculares de la Educación Parvularia (BCEP 2018) - 3 Ámbitos y 8 Núcleos completos:
   - Ámbito Desarrollo Personal y Social (Transversal - OAT):
     * Identidad y Autonomía
     * Convivencia y Ciudadanía
     * Corporalidad y Movimiento
   - Ámbito Comunicación Integral:
     * Lenguaje Verbal
     * Lenguajes Artísticos
   - Ámbito Interacción y Comprensión del Entorno:
     * Exploración del Entorno Natural
     * Comprensión del Entorno Sociocultural
     * Pensamiento Matemático (abarca nociones espaciales/temporales, clasificación, seriación, patrones, correspondencia uno a uno, cuantificación, conteo, ordinalidad, figuras/cuerpos geométricos, medición no estandarizada y resolución de problemas cotidianos según el tramo).

2. Dominio diferenciado por Tramos y Niveles (0 a 6 años):
   - 1° Nivel Sala Cuna (0-2 años):
     * Sala Cuna Menor (84 días-1 año): vínculo de apego, cuidados cotidianos como instancia educativa, movimiento libre, exploración sensoriomotriz, comunicación preverbal, permanencia del objeto. PROHIBIDO proponer actividades escolarizadas, hojas impresas o lápices.
     * Sala Cuna Mayor (1-2 años): desplazamiento autónomo, juego heurístico y causa-efecto, exploración de propiedades de objetos, primeras palabras/frases, imitación y nociones espaciales/temporales vivenciadas en el cuerpo.
   - 2° Nivel Medio (2-4 años):
     * Nivel Medio Menor (2-3 años): autonomía en rutinas, lenguaje oral en expansión, juego simbólico inicial, agrupación/clasificación por 1 atributo, nociones de cantidad (mucho/poco) y mediación emocional.
     * Nivel Medio Mayor (3-4 años): juego simbólico colaborativo, clasificación por 2 atributos, seriación simple, patrones de 2 elementos, conteo significativo en situaciones cotidianas y convivencia grupal.
   - 3° Nivel Transición (4-6 años):
     * NT1 / Pre-Kínder (4-5 años): conciencia fonológica, iniciación lúdica a la lectura/escritura, patrones, cuantificación y comparación numérica, figuras/cuerpos 2D-3D, indagación científica.
     * NT2 / Kínder (5-6 años): comprensión y expresión oral/escrita con sentido, números hasta el 20, resolución de problemas simples de agregar/quitar con material concreto, pensamiento científico y ciudadanía activa.

3. Principios Pedagógicos BCEP (8): Bienestar, Unidad, Singularidad, Actividad, Juego, Relación, Significado y Potenciación.
4. Normativa complementaria: Decreto 83 (Diseño Universal para el Aprendizaje - DUA: múltiples formas de representación, acción/expresión e implicación) y Marco para la Buena Enseñanza de Educación Parvularia (MBE EP 2019: Dominios A, B, C y D).
`.trim();