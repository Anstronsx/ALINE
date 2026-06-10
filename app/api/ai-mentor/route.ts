import { NextResponse } from "next/server";

// AI-Mentor interno de Aline: motor socrático basado en reglas.
// No depende de servicios externos ni claves de API; analiza la pregunta
// y el contexto de la lección para dar pistas sin revelar la respuesta.

type MentorBody = {
  missionTitle: string;
  narrative: string;
  objective: string;
  language: "python" | "bash";
  userCode: string;
  userMessage: string;
  history?: { role: "user" | "assistant"; content: string }[];
};

const PY_TOPICS: { match: RegExp; hint: string }[] = [
  {
    match: /print|imprimir|mostrar|salida/i,
    hint: "En Python, `print()` muestra valores en pantalla. ¿Estás pasando dentro de los paréntesis exactamente lo que quieres mostrar? Recuerda que el texto va entre comillas y las variables sin comillas.",
  },
  {
    match: /variable|asignar|guardar/i,
    hint: "Una variable se crea con `nombre = valor`. Pregúntate: ¿el nombre que usas después es exactamente el mismo que definiste? Python distingue mayúsculas de minúsculas.",
  },
  {
    match: /bucle|loop|for|while|repetir|iterar/i,
    hint: "Para repetir acciones usa `for elemento in coleccion:` o `while condicion:`. Revisa dos cosas: los dos puntos `:` al final y la indentación (4 espacios) del bloque interior.",
  },
  {
    match: /funci[oó]n|def|retornar|return/i,
    hint: "Las funciones se definen con `def nombre(parametros):` y devuelven valores con `return`. ¿Tu función tiene `return` o solo imprime? Son cosas distintas.",
  },
  {
    match: /lista|list|append|\[\]/i,
    hint: "Las listas se crean con corchetes `[1, 2, 3]` y se les agrega con `.append(valor)`. Recuerda que los índices empiezan en 0.",
  },
  {
    match: /diccionario|dict|clave|key/i,
    hint: "Los diccionarios usan llaves `{\"clave\": valor}` y se accede con `mi_dict[\"clave\"]`. ¿La clave que buscas existe y está bien escrita?",
  },
  {
    match: /condici[oó]n|if|else|elif/i,
    hint: "Las condiciones usan `if condicion:` seguido de un bloque indentado. Para comparar igualdad usa `==` (doble igual), no `=` que es asignación.",
  },
  {
    match: /import|m[oó]dulo|librer[ií]a/i,
    hint: "Importa módulos al inicio con `import modulo` o `from modulo import cosa`. Verifica que el nombre esté bien escrito, sin mayúsculas inesperadas.",
  },
  {
    match: /string|cadena|texto|comillas/i,
    hint: "Los textos van entre comillas `\"así\"` o `'así'`. Para unir texto y variables prueba un f-string: `f\"Hola {nombre}\"`.",
  },
  {
    match: /error|falla|no funciona|no sirve|no compila/i,
    hint: "Lee el mensaje de error de abajo hacia arriba: la última línea dice el tipo de error. Revisa: ¿paréntesis cerrados?, ¿dos puntos en `if/for/def`?, ¿indentación consistente?, ¿nombres bien escritos?",
  },
];

const BASH_TOPICS: { match: RegExp; hint: string }[] = [
  {
    match: /listar|ls|archivos|directorio|carpeta/i,
    hint: "`ls` lista archivos, `ls -l` con detalles y `ls -a` incluye ocultos. ¿Estás en el directorio correcto? Compruébalo con `pwd`.",
  },
  {
    match: /grep|buscar|filtrar|patr[oó]n/i,
    hint: "`grep \"patron\" archivo` busca líneas que coincidan. Puedes encadenar con tuberías: `comando | grep patron`. ¿Tu patrón está entre comillas?",
  },
  {
    match: /contar|wc|l[ií]neas/i,
    hint: "`wc -l` cuenta líneas. Se suele combinar: `grep patron archivo | wc -l`. La tubería `|` pasa la salida de un comando al siguiente.",
  },
  {
    match: /error|falla|no funciona|command not found/i,
    hint: "Si dice `command not found`, revisa la ortografía del comando. Si es de permisos, mira `ls -l`. Lee el error: casi siempre dice el archivo y el motivo exactos.",
  },
  {
    match: /mover|copiar|mv|cp|renombrar/i,
    hint: "`cp origen destino` copia y `mv origen destino` mueve o renombra. El orden de los argumentos importa: primero origen, luego destino.",
  },
];

const GENERIC_HINTS = [
  "Relee el objetivo de la misión: ¿qué pide exactamente como salida? Compara letra por letra con lo que produce tu código.",
  "Divide el problema: resuelve primero la parte más pequeña que sepas hacer, ejecútala, y construye sobre eso.",
  "Pregúntate: ¿qué dato tengo de entrada y qué debo producir como salida? El camino entre ambos es tu algoritmo.",
  "Un truco de científico: explica tu código en voz alta línea por línea. Donde dudes al explicarlo, ahí suele estar el fallo.",
];

function buildReply(body: MentorBody): string {
  const q = body.userMessage ?? "";
  const topics = body.language === "python" ? PY_TOPICS : BASH_TOPICS;

  const matched = topics.find((t) => t.match.test(q));
  if (matched) return `💡 ${matched.hint}`;

  if (/soluci[oó]n|respuesta|dime|dame el c[oó]digo/i.test(q)) {
    return `🧪 No te daré la solución directa: aprenderás más resolviéndolo. Pero piensa en esto — tu objetivo es: «${body.objective}». ¿Cuál es el primer paso más pequeño para acercarte? Si de verdad la necesitas, puedes desbloquear la solución con energía.`;
  }

  if (/hola|hello|hey|buenas/i.test(q)) {
    return `🧬 ¡Hola! Estoy aquí para ayudarte con «${body.missionTitle}». Cuéntame qué parte te bloquea: ¿la sintaxis, la lógica o entender el enunciado?`;
  }

  const generic = GENERIC_HINTS[Math.floor(Math.random() * GENERIC_HINTS.length)];
  return `💡 ${generic}\n\nRecuerda el objetivo: «${body.objective}». Si me cuentas qué intentaste, puedo darte una pista más concreta.`;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as MentorBody;
    const reply = buildReply(body);
    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }
}
