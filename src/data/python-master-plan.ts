export type PythonMasterCourse = {
  id: string;
  title: string;
  durationHours: number;
  modules?: string[];
  project?: string;
  evaluation?: string;
  prerequisites?: string[];
};

export type PythonMasterLevel = {
  id: string;
  title: string;
  totalHours: number;
  courses: PythonMasterCourse[];
};

export const PYTHON_MASTER_OBJECTIVES: string[] = [
  "Programación básica",
  "Programación orientada a objetos",
  "Estructuras de datos y algoritmos",
  "Desarrollo backend",
  "Automatización",
  "Bases de datos",
  "APIs",
  "Testing",
  "DevOps",
  "Inteligencia Artificial",
  "Ciencia de Datos",
  "Arquitectura de Software",
];

export const PYTHON_MASTER_LEVELS: PythonMasterLevel[] = [
  {
    id: "n1",
    title: "Nivel 1 — Fundamentos de Programación",
    totalHours: 40,
    courses: [
      {
        id: "py2026-01",
        title: "Curso 1. Introducción a la Programación",
        durationHours: 8,
        modules: [
          "Qué es programar",
          "Qué es un algoritmo",
          "Lenguajes compilados e interpretados",
          "Casos de uso de Python",
          "Instalación, VS Code, Cursor y terminal",
          "Primer programa, errores comunes y flujo de ejecución",
        ],
        project: "Calculadora básica",
        evaluation: "20 preguntas + práctica",
      },
      {
        id: "py2026-02",
        title: "Curso 2. Variables y Tipos de Datos",
        durationHours: 10,
        modules: [
          "Variables",
          "Tipos de datos (int, float, str, bool)",
          "Conversión de tipos",
          "Entrada y salida con print() e input()",
        ],
        project: "Sistema de registro de usuarios",
      },
      {
        id: "py2026-03",
        title: "Curso 3. Operadores y Expresiones",
        durationHours: 6,
        modules: [
          "Operadores matemáticos",
          "Comparación",
          "Operadores lógicos",
          "Precedencia",
        ],
        project: "Calculadora científica simple",
      },
      {
        id: "py2026-04",
        title: "Curso 4. Control de Flujo",
        durationHours: 16,
        modules: ["if/elif/else", "while", "for", "break/continue/pass"],
        project: "Juego de adivinar números",
      },
    ],
  },
  {
    id: "n2",
    title: "Nivel 2 — Programación Estructurada",
    totalHours: 60,
    courses: [
      {
        id: "py2026-05",
        title: "Curso 5. Funciones en Python",
        durationHours: 15,
        modules: ["Definición", "Parámetros", "Return", "Scope", "Args", "Kwargs"],
        project: "Biblioteca de utilidades matemáticas",
      },
      {
        id: "py2026-06",
        title: "Curso 6. Colecciones",
        durationHours: 20,
        modules: ["Listas", "Tuplas", "Diccionarios", "Sets", "Comprensiones"],
        project: "Sistema de inventario",
      },
      {
        id: "py2026-07",
        title: "Curso 7. Manejo de Errores",
        durationHours: 10,
        modules: ["try", "except", "finally", "raise"],
        project: "Validador de formularios",
      },
      {
        id: "py2026-08",
        title: "Curso 8. Archivos",
        durationHours: 15,
        modules: ["TXT", "CSV", "JSON"],
        project: "Agenda persistente",
      },
    ],
  },
  {
    id: "n3",
    title: "Nivel 3 — Programación Orientada a Objetos",
    totalHours: 80,
    courses: [
      {
        id: "py2026-09",
        title: "Curso 9. Fundamentos POO",
        durationHours: 20,
        modules: ["Clases", "Objetos", "Métodos", "Atributos"],
        project: "Sistema bancario",
      },
      {
        id: "py2026-10",
        title: "Curso 10. Encapsulación y Abstracción",
        durationHours: 15,
        project: "ERP básico",
      },
      {
        id: "py2026-11",
        title: "Curso 11. Herencia y Polimorfismo",
        durationHours: 20,
        project: "Sistema de empleados",
      },
      {
        id: "py2026-12",
        title: "Curso 12. Patrones Básicos de Diseño",
        durationHours: 25,
        modules: ["Singleton", "Factory", "Strategy"],
        project: "Motor de pagos",
      },
    ],
  },
  {
    id: "n4",
    title: "Nivel 4 — Estructuras de Datos y Algoritmos",
    totalHours: 120,
    courses: [
      {
        id: "py2026-13",
        title: "Curso 13. Complejidad Algorítmica",
        durationHours: 15,
        modules: ["Big O", "Big Theta", "Big Omega"],
      },
      {
        id: "py2026-14",
        title: "Curso 14. Estructuras Lineales",
        durationHours: 25,
        modules: ["Arrays", "Linked Lists", "Stacks", "Queues"],
      },
      {
        id: "py2026-15",
        title: "Curso 15. Estructuras No Lineales",
        durationHours: 30,
        modules: ["Trees", "Heaps", "Graphs"],
      },
      {
        id: "py2026-16",
        title: "Curso 16. Algoritmos de Búsqueda",
        durationHours: 20,
        project: "Motor de búsqueda",
      },
      {
        id: "py2026-17",
        title: "Curso 17. Algoritmos de Ordenamiento",
        durationHours: 30,
        modules: ["Bubble", "Merge", "QuickSort", "HeapSort"],
        project: "Benchmark de algoritmos",
      },
    ],
  },
  {
    id: "n5",
    title: "Nivel 5 — Bases de Datos",
    totalHours: 80,
    courses: [
      {
        id: "py2026-18",
        title: "Curso 18. SQL Fundamental",
        durationHours: 25,
        modules: ["SELECT", "INSERT", "UPDATE", "DELETE"],
        project: "Gestor académico",
      },
      {
        id: "py2026-19",
        title: "Curso 19. Diseño de Bases de Datos",
        durationHours: 20,
        modules: ["ERD", "Normalización", "Relaciones"],
      },
      {
        id: "py2026-20",
        title: "Curso 20. PostgreSQL",
        durationHours: 20,
        project: "Sistema de ventas",
      },
      {
        id: "py2026-21",
        title: "Curso 21. Integración Python + SQL",
        durationHours: 15,
        project: "CRM básico",
      },
    ],
  },
  {
    id: "n6",
    title: "Nivel 6 — Desarrollo Backend",
    totalHours: 140,
    courses: [
      {
        id: "py2026-22",
        title: "Curso 22. HTTP y Web",
        durationHours: 15,
        modules: ["Request", "Response", "REST"],
      },
      {
        id: "py2026-23",
        title: "Curso 23. Flask",
        durationHours: 30,
        project: "Blog completo",
      },
      {
        id: "py2026-24",
        title: "Curso 24. FastAPI",
        durationHours: 35,
        project: "API profesional",
      },
      {
        id: "py2026-25",
        title: "Curso 25. Autenticación y Seguridad",
        durationHours: 30,
        modules: ["JWT", "OAuth", "Hashing"],
      },
      {
        id: "py2026-26",
        title: "Curso 26. Arquitectura Backend",
        durationHours: 30,
        modules: ["Clean Architecture", "Repository", "Service Layer"],
        project: "Backend empresarial",
      },
    ],
  },
  {
    id: "n7",
    title: "Nivel 7 — Testing y Calidad",
    totalHours: 60,
    courses: [
      { id: "py2026-27", title: "Curso 27. Testing con Pytest", durationHours: 25 },
      { id: "py2026-28", title: "Curso 28. TDD", durationHours: 15 },
      {
        id: "py2026-29",
        title: "Curso 29. Integración Continua",
        durationHours: 20,
        project: "Pipeline completo",
      },
    ],
  },
  {
    id: "n8",
    title: "Nivel 8 — Automatización",
    totalHours: 80,
    courses: [
      {
        id: "py2026-30",
        title: "Curso 30. Automatización de Archivos",
        durationHours: 15,
      },
      {
        id: "py2026-31",
        title: "Curso 31. Web Scraping",
        durationHours: 25,
        modules: ["BeautifulSoup", "Requests", "Selenium"],
      },
      {
        id: "py2026-32",
        title: "Curso 32. Automatización Empresarial",
        durationHours: 20,
        project: "Robot administrativo",
      },
      {
        id: "py2026-33",
        title: "Curso 33. Bots y Automatizaciones",
        durationHours: 20,
        project: "Bot de notificaciones",
      },
    ],
  },
  {
    id: "n9",
    title: "Nivel 9 — Ciencia de Datos",
    totalHours: 140,
    courses: [
      { id: "py2026-34", title: "Curso 34. NumPy", durationHours: 20 },
      { id: "py2026-35", title: "Curso 35. Pandas", durationHours: 30 },
      {
        id: "py2026-36",
        title: "Curso 36. Visualización",
        durationHours: 20,
        modules: ["Matplotlib", "Seaborn", "Plotly"],
      },
      { id: "py2026-37", title: "Curso 37. Análisis de Datos", durationHours: 30 },
      { id: "py2026-38", title: "Curso 38. Proyecto Analítico", durationHours: 40 },
    ],
  },
  {
    id: "n10",
    title: "Nivel 10 — Machine Learning",
    totalHours: 160,
    courses: [
      { id: "py2026-39", title: "Curso 39. Fundamentos ML", durationHours: 20 },
      { id: "py2026-40", title: "Curso 40. Regresión", durationHours: 20 },
      { id: "py2026-41", title: "Curso 41. Clasificación", durationHours: 30 },
      { id: "py2026-42", title: "Curso 42. Clustering", durationHours: 20 },
      { id: "py2026-43", title: "Curso 43. Feature Engineering", durationHours: 20 },
      {
        id: "py2026-44",
        title: "Curso 44. Proyecto ML",
        durationHours: 50,
        project: "Predicción empresarial completa",
      },
    ],
  },
  {
    id: "n11",
    title: "Nivel 11 — IA Generativa",
    totalHours: 120,
    courses: [
      { id: "py2026-45", title: "Curso 45. Fundamentos de LLM", durationHours: 20 },
      { id: "py2026-46", title: "Curso 46. APIs de IA", durationHours: 20 },
      { id: "py2026-47", title: "Curso 47. Prompt Engineering", durationHours: 20 },
      { id: "py2026-48", title: "Curso 48. RAG", durationHours: 25 },
      {
        id: "py2026-49",
        title: "Curso 49. Agentes de IA",
        durationHours: 35,
        project: "Asistente empresarial inteligente",
      },
    ],
  },
  {
    id: "n12",
    title: "Nivel 12 — DevOps para Python",
    totalHours: 100,
    courses: [
      { id: "py2026-50", title: "Curso 50. Linux para Desarrolladores", durationHours: 20 },
      { id: "py2026-51", title: "Curso 51. Docker", durationHours: 25 },
      { id: "py2026-52", title: "Curso 52. Docker Compose", durationHours: 15 },
      { id: "py2026-53", title: "Curso 53. CI/CD", durationHours: 20 },
      {
        id: "py2026-54",
        title: "Curso 54. Kubernetes Básico",
        durationHours: 20,
        project: "Despliegue profesional",
      },
    ],
  },
  {
    id: "n13",
    title: "Nivel 13 — Arquitectura y Software Enterprise",
    totalHours: 150,
    courses: [
      { id: "py2026-55", title: "Curso 55. Clean Code", durationHours: 20 },
      { id: "py2026-56", title: "Curso 56. SOLID", durationHours: 20 },
      {
        id: "py2026-57",
        title: "Curso 57. Design Patterns Avanzados",
        durationHours: 30,
      },
      { id: "py2026-58", title: "Curso 58. Domain Driven Design", durationHours: 30 },
      { id: "py2026-59", title: "Curso 59. Microservicios", durationHours: 25 },
      {
        id: "py2026-60",
        title: "Curso 60. Proyecto Enterprise",
        durationHours: 25,
        project:
          "Sistema empresarial completo con FastAPI, PostgreSQL, Redis, Docker, Testing, JWT, CI/CD e IA integrada",
      },
    ],
  },
];

export const PYTHON_MASTER_TOTAL_COURSES = PYTHON_MASTER_LEVELS.reduce(
  (acc, level) => acc + level.courses.length,
  0,
);
export const PYTHON_MASTER_TOTAL_HOURS = PYTHON_MASTER_LEVELS.reduce(
  (acc, level) => acc + level.totalHours,
  0,
);
export const PYTHON_MASTER_TOTAL_PROJECTS = PYTHON_MASTER_LEVELS.reduce(
  (acc, level) => acc + level.courses.filter((course) => course.project).length,
  0,
);
