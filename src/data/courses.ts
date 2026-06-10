import { PYTHON_MASTER_LEVELS, type PythonMasterCourse } from "@/data/python-master-plan";

// Catálogo completo de cursos para Aline.
// Cada curso tiene niveles desde Nivel 0 y mezcla tipos de lección:
//   - "match"  : unir pares con líneas (concepto ↔ definición)
//   - "fill"   : completar palabra(s) en una frase/código
//   - "puzzle" : ordenar bloques/tokens en la secuencia correcta
//   - "code"   : escribir código real validado por regex (consola tipo Mac)
//   - "theory" : tarjeta de teoría que el alumno marca como leída
//
// Los cursos están enlazados: la ciencia de datos genómicos se construye
// sobre programación + análisis de datos + biología.

export type LessonType = "match" | "fill" | "puzzle" | "code" | "theory";

export type MatchLesson = {
  type: "match";
  pairs: { left: string; right: string }[];
};
export type FillLesson = {
  type: "fill";
  /** Texto con `___` donde va la palabra. */
  prompt: string;
  /** Respuestas válidas (case-insensitive, comparadas con .trim()). */
  answers: string[];
};
export type PuzzleLesson = {
  type: "puzzle";
  /** Bloques en su orden correcto. Se mostrarán mezclados. */
  blocks: string[];
};
export type CodeLesson = {
  type: "code";
  language: "python" | "bash" | "sql" | "r";
  starterCode: string;
  /** Regex que valida la solución (case-insensitive). */
  expectedPattern: string;
  fallbackHint: string;
  /** Solución de referencia que se revela con "Ver solución". */
  solution: string;
};
export type TheoryLesson = {
  type: "theory";
  /** Markdown ligero — solo párrafos y listas con `- `. */
  body: string;
};

export type Lesson = {
  id: string;
  title: string;
  level: number; // 0, 1, 2, ...
  xp: number;
  narrative: string;
  objective: string;
} & (MatchLesson | FillLesson | PuzzleLesson | CodeLesson | TheoryLesson);

export type Course = {
  id: string;
  name: string;
  short: string;
  tagline: string;
  category: "python" | "datos" | "idioma" | "shell" | "omicas";
  icon: "code" | "database" | "languages" | "terminal" | "dna" | "microscope" | "activity" | "flask";
  color: "neon" | "cyan" | "violet";
  /** IDs de cursos que deberías completar antes. Mostramos aviso, no bloqueo. */
  prerequisites: string[];
  /** Frase corta explicando el lenguaje/disciplina. */
  intro: string;
  lessons: Lesson[];
};

// -------------------- PYTHON --------------------
const PYTHON: Course = {
  id: "python",
  name: "Python para Ciencia de Datos",
  short: "Python",
  tagline: "El lenguaje universal de la bioinformática moderna.",
  category: "python",
  icon: "code",
  color: "neon",
  prerequisites: [],
  intro:
    "Python es un lenguaje interpretado, multiparadigma y de sintaxis legible. Se estructura por indentación (no llaves) y es el estándar de facto en ciencia de datos, ML y bioinformática.",
  lessons: [
    {
      id: "py-0",
      level: 0,
      title: "Nivel 0 · Tu primer print",
      xp: 20,
      type: "theory",
      narrative: "Bienvenido al lab. Antes de tocar genomas, hablemos con la máquina.",
      objective: "Lee la teoría base y continúa.",
      body:
        "Python es un lenguaje interpretado: cada línea se ejecuta en orden.\n\n- Se indenta con 4 espacios.\n- No se declaran tipos (`x = 3` basta).\n- `print(...)` imprime a consola.\n\nEn los siguientes ejercicios escribirás código real en una consola estilo Mac.",
    },
    {
      id: "py-1",
      level: 1,
      title: "Nivel 1 · Une conceptos básicos",
      xp: 30,
      type: "match",
      narrative: "Empareja cada elemento de Python con lo que hace.",
      objective: "Une los pares correctamente.",
      pairs: [
        { left: "print()", right: "Imprime en consola" },
        { left: "len()", right: "Devuelve la longitud" },
        { left: "list", right: "Colección ordenada y mutable" },
        { left: "dict", right: "Mapea claves a valores" },
      ],
    },
    {
      id: "py-2",
      level: 2,
      title: "Nivel 2 · Completa la sintaxis",
      xp: 30,
      type: "fill",
      narrative: "Para recorrer un iterable usamos un bucle.",
      objective: "Completa la palabra clave.",
      prompt: "___ gene in genes:\n    print(gene)",
      answers: ["for"],
    },
    {
      id: "py-3",
      level: 3,
      title: "Nivel 3 · Rompecabezas de función",
      xp: 40,
      type: "puzzle",
      narrative: "Ordena los bloques para construir una función que cuente bases GC.",
      objective: "Arrastra los bloques al orden correcto.",
      blocks: [
        "def gc_content(seq):",
        "    gc = seq.count('G') + seq.count('C')",
        "    return gc / len(seq)",
      ],
    },
    {
      id: "py-4",
      level: 4,
      title: "Nivel 4 · Escribe el código",
      xp: 60,
      type: "code",
      language: "python",
      narrative: "Tienes una lista de longitudes de lecturas. Calcula la media.",
      objective: "Asigna la media de `reads` a la variable `mean_len`.",
      starterCode: "reads = [120, 145, 132, 150, 128]\n# mean_len = ...\n",
      expectedPattern: "mean_len\\s*=\\s*sum\\(\\s*reads\\s*\\)\\s*/\\s*len\\(\\s*reads\\s*\\)",
      fallbackHint: "Media = suma / cantidad. Usa `sum()` y `len()`.",
      solution: "reads = [120, 145, 132, 150, 128]\nmean_len = sum(reads) / len(reads)\nprint(mean_len)",
    },
  ],
};

// -------------------- SQL --------------------
const SQL: Course = {
  id: "sql",
  name: "SQL para datos biológicos",
  short: "SQL",
  tagline: "Consulta bases de datos genómicas relacionales.",
  category: "datos",
  icon: "database",
  color: "cyan",
  prerequisites: [],
  intro:
    "SQL (Structured Query Language) es un lenguaje declarativo: describes QUÉ datos quieres, no CÓMO obtenerlos. Se estructura en cláusulas: SELECT … FROM … WHERE … GROUP BY … ORDER BY.",
  lessons: [
    {
      id: "sql-0",
      level: 0,
      title: "Nivel 0 · ¿Qué es una tabla?",
      xp: 20,
      type: "theory",
      narrative: "Antes de consultar, entendamos el modelo relacional.",
      objective: "Lee y continúa.",
      body:
        "Una base relacional organiza datos en **tablas** (filas + columnas).\n\n- Cada fila es un registro (p. ej. un gen).\n- Cada columna es un atributo (gene_id, chrom, start, end).\n- Las tablas se relacionan por **claves**.",
    },
    {
      id: "sql-1",
      level: 1,
      title: "Nivel 1 · Une cláusulas",
      xp: 30,
      type: "match",
      narrative: "Cada cláusula de SQL tiene un rol específico.",
      objective: "Empareja cada cláusula con su función.",
      pairs: [
        { left: "SELECT", right: "Elige columnas" },
        { left: "FROM", right: "Indica la tabla" },
        { left: "WHERE", right: "Filtra filas" },
        { left: "GROUP BY", right: "Agrupa para agregar" },
      ],
    },
    {
      id: "sql-2",
      level: 2,
      title: "Nivel 2 · Completa el query",
      xp: 30,
      type: "fill",
      narrative: "Queremos los genes del cromosoma 1.",
      objective: "Completa la palabra clave de filtro.",
      prompt: "SELECT gene_id FROM genes ___ chrom = 'chr1';",
      answers: ["where"],
    },
    {
      id: "sql-3",
      level: 3,
      title: "Nivel 3 · Ordena el query",
      xp: 40,
      type: "puzzle",
      narrative: "Cuenta cuántos genes hay por cromosoma.",
      objective: "Reordena las cláusulas.",
      blocks: [
        "SELECT chrom, COUNT(*) AS n",
        "FROM genes",
        "GROUP BY chrom",
        "ORDER BY n DESC;",
      ],
    },
    {
      id: "sql-4",
      level: 4,
      title: "Nivel 4 · Escribe el SELECT",
      xp: 60,
      type: "code",
      language: "sql",
      narrative: "Necesitas los 10 genes más largos.",
      objective: "Escribe un SELECT con ORDER BY y LIMIT 10 sobre la tabla `genes`.",
      starterCode: "-- SELECT ... FROM genes ...\n",
      expectedPattern: "select\\s+.*from\\s+genes\\s+order\\s+by\\s+.*\\s+desc\\s+limit\\s+10",
      fallbackHint: "ORDER BY length DESC LIMIT 10.",
      solution: "SELECT gene_id, length\nFROM genes\nORDER BY length DESC\nLIMIT 10;",
    },
  ],
};

// -------------------- INGLÉS CIENTÍFICO --------------------
const ENGLISH: Course = {
  id: "english",
  name: "Inglés científico",
  short: "Inglés",
  tagline: "Lee papers, abstracts y documentación técnica.",
  category: "idioma",
  icon: "languages",
  color: "violet",
  prerequisites: [],
  intro:
    "El 95% de los papers de bioinformática se publican en inglés. Aprenderás vocabulario técnico, estructura IMRaD (Introduction, Methods, Results, Discussion) y a leer documentación.",
  lessons: [
    {
      id: "en-0",
      level: 0,
      title: "Nivel 0 · Estructura de un paper",
      xp: 20,
      type: "theory",
      narrative: "Todo paper científico sigue (casi siempre) la estructura IMRaD.",
      objective: "Lee y continúa.",
      body:
        "**IMRaD**:\n\n- **Introduction** — qué problema y por qué importa.\n- **Methods** — qué hicieron, reproducible.\n- **Results** — qué encontraron, con figuras.\n- **Discussion** — qué significa y limitaciones.",
    },
    {
      id: "en-1",
      level: 1,
      title: "Nivel 1 · Vocabulario clave",
      xp: 30,
      type: "match",
      narrative: "Une cada término en inglés con su traducción.",
      objective: "Empareja.",
      pairs: [
        { left: "sequencing", right: "secuenciación" },
        { left: "alignment", right: "alineamiento" },
        { left: "read", right: "lectura" },
        { left: "coverage", right: "cobertura" },
      ],
    },
    {
      id: "en-2",
      level: 2,
      title: "Nivel 2 · Completa la frase",
      xp: 30,
      type: "fill",
      narrative: "Frase típica de un abstract.",
      objective: "Completa con el verbo correcto en pasado.",
      prompt: "We ___ RNA-Seq on 12 samples to identify differentially expressed genes.",
      answers: ["performed", "did", "ran"],
    },
    {
      id: "en-3",
      level: 3,
      title: "Nivel 3 · Ordena el abstract",
      xp: 40,
      type: "puzzle",
      narrative: "Un abstract sigue un orden lógico.",
      objective: "Ordena las oraciones.",
      blocks: [
        "Background: Antibiotic resistance is a growing global threat.",
        "Methods: We sequenced 50 clinical isolates using Illumina NovaSeq.",
        "Results: 12 novel resistance genes were identified.",
        "Conclusion: These findings expand the known resistome.",
      ],
    },
  ],
};

// -------------------- SHELL / BASH --------------------
const SHELL: Course = {
  id: "shell",
  name: "Shell / Bash en bioinformática",
  short: "Shell",
  tagline: "El pegamento que une todos los pipelines.",
  category: "shell",
  icon: "terminal",
  color: "neon",
  prerequisites: [],
  intro:
    "Bash es un intérprete de comandos: tú escribes, el sistema ejecuta. Se estructura como cadena de comandos con `|` (pipes) y redirecciones `>`. Casi todo pipeline bioinformático corre en Linux.",
  lessons: [
    {
      id: "sh-0",
      level: 0,
      title: "Nivel 0 · Navegar el sistema",
      xp: 20,
      type: "theory",
      narrative: "Antes de procesar genomas, debes moverte por carpetas.",
      objective: "Lee y continúa.",
      body:
        "Comandos básicos:\n\n- `pwd` — dónde estoy.\n- `ls` — qué hay aquí.\n- `cd carpeta` — entrar.\n- `cat file` — ver contenido.\n- `|` — pasar salida al siguiente comando.",
    },
    {
      id: "sh-1",
      level: 1,
      title: "Nivel 1 · Une comando y función",
      xp: 30,
      type: "match",
      narrative: "Cada comando tiene un propósito claro.",
      objective: "Empareja.",
      pairs: [
        { left: "grep", right: "Buscar patrones" },
        { left: "awk", right: "Procesar por columnas" },
        { left: "sort", right: "Ordenar líneas" },
        { left: "wc -l", right: "Contar líneas" },
      ],
    },
    {
      id: "sh-2",
      level: 2,
      title: "Nivel 2 · Completa el pipe",
      xp: 30,
      type: "fill",
      narrative: "Contar cuántas lecturas (líneas con @) hay en un FASTQ.",
      objective: "Completa el comando que cuenta líneas.",
      prompt: "grep -c '^@' reads.fastq | ___",
      answers: ["wc -l", "cat"],
    },
    {
      id: "sh-3",
      level: 3,
      title: "Nivel 3 · Pipeline FastQC",
      xp: 50,
      type: "code",
      language: "bash",
      narrative: "Genera el reporte de calidad de un FASTQ en `qc_report/`.",
      objective: "Ejecuta fastqc con `-o qc_report`.",
      starterCode: "# Ejecuta FastQC sobre reads.fastq.gz\n",
      expectedPattern: "fastqc\\s+.*reads\\.fastq\\.gz.*-o\\s+qc_report",
      fallbackHint: "`fastqc <archivo> -o <directorio>`.",
      solution: "mkdir -p qc_report\nfastqc reads.fastq.gz -o qc_report",
    },
  ],
};

// -------------------- GENÓMICA --------------------
const GENOMICS: Course = {
  id: "genomics",
  name: "Genómica",
  short: "Genómica",
  tagline: "Ensambla, alinea y anota genomas completos.",
  category: "omicas",
  icon: "dna",
  color: "cyan",
  prerequisites: ["python", "shell"],
  intro:
    "La genómica estudia el ADN completo. Se trabaja con archivos FASTA/FASTQ/BAM/VCF. Necesitas Python y Shell porque los pipelines combinan scripts + comandos de alineadores como BWA, samtools, GATK.",
  lessons: [
    {
      id: "gen-0",
      level: 0,
      title: "Nivel 0 · Anatomía del DNA",
      xp: 20,
      type: "theory",
      narrative: "Antes de ensamblar, refresquemos lo básico.",
      objective: "Lee y continúa.",
      body:
        "- ADN = polímero de 4 bases: A, T, G, C.\n- A se aparea con T; G con C.\n- Un genoma humano tiene ~3.000.000.000 de bases.\n- Una *read* es un fragmento corto (50–300 bp) producido por el secuenciador.",
    },
    {
      id: "gen-1",
      level: 1,
      title: "Nivel 1 · Une formato y propósito",
      xp: 30,
      type: "match",
      narrative: "Cada formato de archivo tiene un rol.",
      objective: "Empareja.",
      pairs: [
        { left: "FASTA", right: "Secuencias sin calidad" },
        { left: "FASTQ", right: "Secuencias + calidad" },
        { left: "BAM", right: "Alineamientos binarios" },
        { left: "VCF", right: "Variantes genéticas" },
      ],
    },
    {
      id: "gen-2",
      level: 2,
      title: "Nivel 2 · Completa la base complementaria",
      xp: 30,
      type: "fill",
      narrative: "La cadena 5'-ATGC-3' se aparea con ___ (3'→5').",
      objective: "Escribe la cadena complementaria reversa.",
      prompt: "5'-ATGC-3' se aparea con 5'-___-3'",
      answers: ["gcat"],
    },
    {
      id: "gen-3",
      level: 3,
      title: "Nivel 3 · Ensamblaje con SPAdes",
      xp: 80,
      type: "code",
      language: "bash",
      narrative: "Ensambla lecturas paired-end de una cepa de Pseudomonas.",
      objective: "Ejecuta SPAdes con `-1 R1.fastq -2 R2.fastq -o assembly`.",
      starterCode: "# SPAdes paired-end\n",
      expectedPattern: "spades(\\.py)?\\s+.*-1\\s+R1\\.fastq.*-2\\s+R2\\.fastq.*-o\\s+assembly",
      fallbackHint: "`spades.py -1 R1.fastq -2 R2.fastq -o assembly`.",
      solution: "spades.py -1 R1.fastq -2 R2.fastq -o assembly",
    },
  ],
};

// -------------------- TRANSCRIPTÓMICA --------------------
const TRANSCRIPTOMICS: Course = {
  id: "transcriptomics",
  name: "Transcriptómica",
  short: "Transcriptómica",
  tagline: "Cuantifica expresión génica con RNA-Seq y single-cell.",
  category: "omicas",
  icon: "activity",
  color: "neon",
  prerequisites: ["python", "genomics"],
  intro:
    "La transcriptómica mide el ARN expresado. Te dice qué genes están activos en una célula o tejido. Herramientas: STAR, Salmon, DESeq2, Scanpy (single-cell).",
  lessons: [
    {
      id: "tx-0",
      level: 0,
      title: "Nivel 0 · DNA → RNA → Proteína",
      xp: 20,
      type: "theory",
      narrative: "El dogma central explica el flujo de información.",
      objective: "Lee y continúa.",
      body:
        "- **Transcripción**: ADN → ARNm (en el núcleo).\n- **Traducción**: ARNm → proteína (en ribosomas).\n- RNA-Seq mide cuánto ARNm hay de cada gen → expresión génica.",
    },
    {
      id: "tx-1",
      level: 1,
      title: "Nivel 1 · Une herramienta y uso",
      xp: 30,
      type: "match",
      narrative: "Cada herramienta resuelve un paso del análisis.",
      objective: "Empareja.",
      pairs: [
        { left: "STAR", right: "Alineador de RNA-Seq" },
        { left: "Salmon", right: "Cuantificación rápida" },
        { left: "DESeq2", right: "Expresión diferencial" },
        { left: "Scanpy", right: "Single-cell" },
      ],
    },
    {
      id: "tx-2",
      level: 2,
      title: "Nivel 2 · Normaliza con Scanpy",
      xp: 60,
      type: "code",
      language: "python",
      narrative: "Antes de UMAP necesitas normalizar a 10.000 cuentas por célula.",
      objective: "Llama a `sc.pp.normalize_total(adata, target_sum=1e4)`.",
      starterCode: "import scanpy as sc\n# normalizar adata\n",
      expectedPattern: "sc\\.pp\\.normalize_total\\(\\s*adata\\s*,\\s*target_sum\\s*=\\s*1e4\\s*\\)",
      fallbackHint: "El parámetro es `target_sum=1e4`.",
      solution: "import scanpy as sc\nsc.pp.normalize_total(adata, target_sum=1e4)",
    },
  ],
};

// -------------------- PROTEÓMICA --------------------
const PROTEOMICS: Course = {
  id: "proteomics",
  name: "Proteómica",
  short: "Proteómica",
  tagline: "Identifica y cuantifica proteínas con espectrometría de masas.",
  category: "omicas",
  icon: "flask",
  color: "violet",
  prerequisites: ["python"],
  intro:
    "La proteómica estudia el conjunto de proteínas. Se basa en espectrometría de masas (MS) y búsqueda en bases como UniProt. Herramientas: MaxQuant, Perseus, FragPipe.",
  lessons: [
    {
      id: "pr-0",
      level: 0,
      title: "Nivel 0 · ¿Qué mide la MS?",
      xp: 20,
      type: "theory",
      narrative: "La espectrometría de masas mide masa/carga (m/z) de péptidos.",
      objective: "Lee y continúa.",
      body:
        "- Las proteínas se cortan en péptidos con tripsina.\n- El MS mide m/z de cada péptido.\n- Un motor de búsqueda compara contra una base teórica para identificar la proteína.",
    },
    {
      id: "pr-1",
      level: 1,
      title: "Nivel 1 · Une concepto",
      xp: 30,
      type: "match",
      narrative: "Vocabulario esencial de proteómica.",
      objective: "Empareja.",
      pairs: [
        { left: "Péptido", right: "Fragmento de proteína" },
        { left: "m/z", right: "Masa sobre carga" },
        { left: "FDR", right: "Tasa de falso descubrimiento" },
        { left: "UniProt", right: "Base de proteínas" },
      ],
    },
    {
      id: "pr-2",
      level: 2,
      title: "Nivel 2 · Completa el flujo",
      xp: 30,
      type: "fill",
      narrative: "Antes de identificar, las proteínas se digieren con…",
      objective: "Completa la enzima.",
      prompt: "Las proteínas se digieren con ___ para generar péptidos.",
      answers: ["tripsina", "trypsin"],
    },
  ],
};

// -------------------- METABOLÓMICA --------------------
const METABOLOMICS: Course = {
  id: "metabolomics",
  name: "Metabolómica",
  short: "Metabolómica",
  tagline: "Perfila los metabolitos de un sistema biológico.",
  category: "omicas",
  icon: "microscope",
  color: "cyan",
  prerequisites: ["python"],
  intro:
    "La metabolómica analiza moléculas pequeñas (<1500 Da): azúcares, aminoácidos, lípidos. Se usa MS o RMN. Herramientas: XCMS, MetaboAnalyst, mzMine.",
  lessons: [
    {
      id: "mb-0",
      level: 0,
      title: "Nivel 0 · ¿Qué es un metabolito?",
      xp: 20,
      type: "theory",
      narrative: "El metaboloma es el fenotipo más cercano a la fisiología.",
      objective: "Lee y continúa.",
      body:
        "- Metabolito: molécula pequeña producto del metabolismo.\n- Refleja el estado **actual** de la célula (más que el ARN).\n- Se mide por MS o RMN.",
    },
    {
      id: "mb-1",
      level: 1,
      title: "Nivel 1 · Une herramienta",
      xp: 30,
      type: "match",
      narrative: "Herramientas estándar del campo.",
      objective: "Empareja.",
      pairs: [
        { left: "XCMS", right: "Procesado LC-MS en R" },
        { left: "MetaboAnalyst", right: "Análisis estadístico web" },
        { left: "HMDB", right: "Base humana de metabolitos" },
        { left: "mzMine", right: "Procesamiento de espectros" },
      ],
    },
    {
      id: "mb-2",
      level: 2,
      title: "Nivel 2 · Ordena el workflow",
      xp: 40,
      type: "puzzle",
      narrative: "Pipeline típico de metabolómica untargeted.",
      objective: "Ordena los pasos.",
      blocks: [
        "Adquisición LC-MS",
        "Detección de picos (peak picking)",
        "Alineamiento entre muestras",
        "Anotación con base de datos",
        "Análisis estadístico",
      ],
    },
  ],
};

// -------------------- PYTHON 2026 (60 cursos) --------------------
function slugifyId(input: string) {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, "_");
}

function stripCoursePrefix(title: string) {
  return title.replace(/^Curso\s+\d+\.\s*/i, "").trim();
}

function buildTagline(course: PythonMasterCourse) {
  if (course.project) return `Proyecto aplicado: ${course.project}.`;
  if (course.modules && course.modules.length > 0) {
    return `Domina ${course.modules.slice(0, 3).join(", ")} y aplica buenas prácticas.`;
  }
  return "Curso práctico orientado a habilidades profesionales de Python.";
}

function buildIntro(levelTitle: string, course: PythonMasterCourse) {
  const core =
    course.modules && course.modules.length > 0
      ? `Temas clave: ${course.modules.join(", ")}.`
      : "Curso orientado a práctica guiada y resolución de casos reales.";
  const project = course.project ? ` Proyecto: ${course.project}.` : "";
  const evaluation = course.evaluation ? ` Evaluación: ${course.evaluation}.` : "";
  return `${levelTitle}. ${core}${project}${evaluation}`;
}

function createPythonLessons(course: PythonMasterCourse, levelTitle: string): Lesson[] {
  const modules = course.modules ?? [];
  const topicA = modules[0] ?? "fundamentos";
  const topicB = modules[1] ?? "práctica";
  const topicC = modules[2] ?? "aplicación";
  const topicD = modules[3] ?? "calidad";
  const slug = slugifyId(course.id);
  const cleanTitle = stripCoursePrefix(course.title);
  const project = course.project ?? "mini-proyecto guiado";

  return [
    {
      id: `${course.id}-0`,
      level: 0,
      title: "Nivel 0 · Base conceptual",
      xp: 20,
      type: "theory",
      narrative: `Arranca ${cleanTitle} con el mapa de conceptos esenciales.`,
      objective: "Lee el contexto y avanza.",
      body: `Este curso pertenece a **${levelTitle}** y te prepara para usar Python en escenarios reales.\n\n- Enfoque principal: ${topicA}.\n- Segundo enfoque: ${topicB}.\n- Duración sugerida: ${course.durationHours} horas.\n\nAl final aplicarás lo aprendido en ${project}.`,
    },
    {
      id: `${course.id}-1`,
      level: 1,
      title: "Nivel 1 · Une concepto y objetivo",
      xp: 30,
      type: "match",
      narrative: "Relaciona los conceptos del curso con su propósito práctico.",
      objective: "Empareja correctamente.",
      pairs: [
        { left: topicA, right: "Base teórica del curso" },
        { left: topicB, right: "Bloque de trabajo aplicado" },
        { left: topicC, right: "Etapa de consolidación" },
        { left: topicD, right: "Calidad y robustez de la solución" },
      ],
    },
    {
      id: `${course.id}-2`,
      level: 2,
      title: "Nivel 2 · Completa la sintaxis",
      xp: 30,
      type: "fill",
      narrative: "Completa una instrucción base usada en casi todo proyecto Python.",
      objective: "Rellena la palabra clave correcta.",
      prompt: "___ run_task(data):\n    return len(data)",
      answers: ["def"],
    },
    {
      id: `${course.id}-3`,
      level: 3,
      title: "Nivel 3 · Ordena el flujo",
      xp: 40,
      type: "puzzle",
      narrative: "Ordena los bloques de una función de ejecución mínima.",
      objective: "Reordena correctamente los bloques.",
      blocks: [
        `def run_${slug}(items):`,
        "    total = len(items)",
        "    print('items procesados:', total)",
        "    return total",
      ],
    },
    {
      id: `${course.id}-4`,
      level: 4,
      title: "Nivel 4 · Código guiado",
      xp: 60,
      type: "code",
      language: "python",
      narrative: `Implementa una función base para ${cleanTitle}.`,
      objective: `Define \`run_${slug}()\` y realiza al menos un \`print(...)\` con el enfoque del curso.`,
      starterCode: `def run_${slug}():\n    # TODO: escribe una salida inicial para este curso\n    pass\n`,
      expectedPattern: `def\\s+run_${slug}\\s*\\(\\s*\\)\\s*:[\\s\\S]*print\\(`,
      fallbackHint: "Mantén la función y agrega un print con un mensaje del curso.",
      solution: `def run_${slug}():\n    print(\"${cleanTitle}: listo para práctica profesional\")\n\nrun_${slug}()`,
    },
  ];
}

const PYTHON_2026_COURSES: Course[] = (() => {
  const allCourses = PYTHON_MASTER_LEVELS.flatMap((level) =>
    level.courses.map((course) => ({ level, course })),
  );

  return allCourses.map(({ level, course }, idx) => {
    const cleanTitle = stripCoursePrefix(course.title);
    const color: Course["color"] = idx % 3 === 0 ? "neon" : idx % 3 === 1 ? "cyan" : "violet";
    const num = String(idx + 1).padStart(2, "0");
    return {
      id: course.id,
      name: cleanTitle,
      short: `PY-${num}`,
      tagline: buildTagline(course),
      category: "python",
      icon: "code",
      color,
      prerequisites: [],
      intro: buildIntro(level.title, course),
      lessons: createPythonLessons(course, level.title),
    };
  });
})();

export const COURSES: Course[] = [
  PYTHON,
  SHELL,
  SQL,
  ENGLISH,
  GENOMICS,
  TRANSCRIPTOMICS,
  PROTEOMICS,
  METABOLOMICS,
  ...PYTHON_2026_COURSES,
];

export function findCourse(id: string): Course | null {
  return COURSES.find((c) => c.id === id) ?? null;
}

export function findLesson(
  courseId: string,
  lessonId: string,
): { course: Course; lesson: Lesson } | null {
  const course = findCourse(courseId);
  if (!course) return null;
  const lesson = course.lessons.find((l) => l.id === lessonId);
  if (!lesson) return null;
  return { course, lesson };
}
