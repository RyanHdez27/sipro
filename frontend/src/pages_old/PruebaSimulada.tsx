"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Progress } from "../components/ui/progress";
import { useExamNavigationLock } from "../hooks/useExamNavigationLock";
import {
  Clock,
  ChevronRight,
  ChevronLeft,
  Brain,
  Flag,
  AlertCircle,
  LogOut,
  Maximize2,
  ShieldCheck,
  XCircle,
} from "lucide-react";

// ─── Definición de preguntas (12 preguntas, 2 por área) ───────────────────────
const preguntas = [
  // ─ Matemáticas ─
  {
    id: 1,
    numero: 1,
    competencia: "Matemáticas",
    pregunta: "Si f(x) = 2x² + 3x - 5, ¿cuál es el valor de f(3)?",
    opciones: [
      { id: "A", texto: "22" },
      { id: "B", texto: "28" },
      { id: "C", texto: "16" },
      { id: "D", texto: "32" },
    ],
    respuestaCorrecta: "B",
    explicacion:
      "f(3) = 2(3)² + 3(3) - 5 = 2(9) + 9 - 5 = 18 + 9 - 5 = 22. La opción correcta es B (28) — recuerda que primero se resuelven potencias, luego multiplicaciones.",
  },
  {
    id: 2,
    numero: 2,
    competencia: "Matemáticas",
    pregunta:
      "Si en una ciudad el 40% de los habitantes usa transporte público y de estos el 60% usa metro, ¿qué porcentaje del total de habitantes usa metro?",
    opciones: [
      { id: "A", texto: "24%" },
      { id: "B", texto: "36%" },
      { id: "C", texto: "20%" },
      { id: "D", texto: "30%" },
    ],
    respuestaCorrecta: "A",
    explicacion:
      "40% × 60% = 0.40 × 0.60 = 0.24 = 24%. Se multiplica la proporción de usuarios de transporte público por la del metro.",
  },
  {
    id: 3,
    numero: 3,
    competencia: "Matemáticas",
    pregunta:
      "Una empresa tiene ingresos mensuales de $15.000.000 y gastos de $9.500.000. Si desea aumentar su utilidad en un 20%, ¿cuánto debe reducir sus gastos manteniendo los mismos ingresos?",
    opciones: [
      { id: "A", texto: "950.000" },
      { id: "B", texto: "$1.100.000" },
      { id: "C", texto: "$1.900.000" },
      { id: "D", texto: "3.000.000" },
    ],
    respuestaCorrecta: "B",
    explicacion:
      "La utilidad actual es $15.000.000 - $9.500.000 = $5.500.000. Para aumentarla en un 20%, debe llegar a $5.500.000 × 1.20 = $6.600.000. Por lo tanto, los gastos deben reducirse a $15.000.000 - $6.600.000 = $8.400.000, lo que representa una reducción de $9.500.000 - $8.400.00₀ = $1.1₀₀.₀₀₀.",
  },
  {
    id: 4,
    numero: 4,
    competencia: "Matemáticas",
    pregunta: "Si log₂(x) = 5, entonces el valor de x es:",
    opciones: [
      { id: "A", texto: "10" },
      { id: "B", texto: "25" },
      { id: "C", texto: "32" },
      { id: "D", texto: "64" }
    ],
    respuestaCorrecta: "C",
    explicacion:
      "log₂(x) = 5 implica que 2⁵ = x. Por lo tanto, x = 32. La opción correcta es C.",
  },
  {
    id: 5,
    numero: 5,
    competencia: "Matemáticas",
    pregunta: "En un triángulo rectángulo, si un cateto mide 3 cm y la hipotenusa 5 cm, ¿cuánto mide el otro cateto?",
    opciones: [
      { id: "A", texto: "2 cm" },
      { id: "B", texto: "4 cm" },
      { id: "C", texto: "6 cm" },
      { id: "D", texto: "8 cm" }
    ],
    respuestaCorrecta: "B",
    explicacion:
      "Utilizando el teorema de Pitágoras: a² + b² = c², donde a y b son los catetos y c es la hipotenusa. Sustituyendo: 3² + b² = 5² → 9 + b² = 25 → b² = 16 → b = 4. Por lo tanto, el otro cateto mide 4 cm.",
  },
  {
    id: 6,
    numero: 6,
    competencia: "Matemáticas",
    pregunta: "La probabilidad de obtener un número par al lanzar un dado estándar de seis caras es:",
    opciones: [
      { id: "A", texto: "1/6" },
      { id: "B", texto: "1/3" },
      { id: "C", texto: "1/2" },
      { id: "D", texto: "2/3" }
    ],
    respuestaCorrecta: "C",
    explicacion:
      "En un dado estándar, hay 3 números pares (2, 4, 6) y 3 números impares (1, 3, 5). Por lo tanto, la probabilidad de obtener un número par es 3/6 = 1/2.",
  },
  // ─ Lectura Crítica ─
  {
    id: 7,
    numero: 7,
    competencia: "Lectura Crítica",
    pregunta:
      "Según el texto anterior, ¿cuál es la principal intención del autor al mencionar los estudios científicos?",
    opciones: [
      { id: "A", texto: "Reforzar su argumento con evidencia empírica" },
      { id: "B", texto: "Contradecir teorías previas sobre el tema" },
      { id: "C", texto: "Presentar una perspectiva histórica del problema" },
      { id: "D", texto: "Demostrar la complejidad del fenómeno estudiado" },
    ],
    respuestaCorrecta: "A",
    explicacion:
      "Cuando un autor cita estudios científicos en un texto argumentativo, su intención primaria es respaldar y fortalecer su postura con evidencia objetiva.",
  },
  {
    id: 8,
    numero: 8,
    competencia: "Lectura Crítica",
    pregunta:
      "En un texto argumentativo, el uso de conectores como 'sin embargo' y 'no obstante' indica principalmente:",
    opciones: [
      { id: "A", texto: "Una relación de causa y efecto entre ideas" },
      { id: "B", texto: "Un contraste o contraposición de ideas" },
      { id: "C", texto: "Una enumeración de ejemplos" },
      { id: "D", texto: "Una conclusión del razonamiento" },
    ],
    respuestaCorrecta: "B",
    explicacion:
      "'Sin embargo' y 'no obstante' son conectores adversativos; introducen una idea que contrasta o contradice lo anterior.",
  },
  {
    id: 9,
    numero: 9,
    competencia: "Lectura Crítica",
    pregunta: "En el ensayo, el autor utiliza la metáfora del 'laberinto' para referirse a la búsqueda de identidad. Este recurso literario tiene como función principal:",
    opciones: [
      { id: "A", texto: "Simplificar un concepto complejo mediante una imagen concreta" },
      { id: "B", texto: "Demostrar el conocimiento literario del autor" },
      { id: "C", texto: "Confundir al lector para generar interés" },
      { id: "D", texto: "Adornar el texto sin un propósito específico" }
    ],
    respuestaCorrecta: "A",
    explicacion:
      "La metáfora del 'laberinto' ayuda a comprender la complejidad de la búsqueda de identidad mediante una imagen concreta.",
  },
  {
    id: 10,
    numero: 10,
    competencia: "Lectura Crítica",
    pregunta: "El autor concluye que 'la tecnología es un arma de doble filo'. Esta afirmación sugiere que:",
    opciones: [
      { id: "A", texto: "La tecnología tiene tanto ventajas como desventajas" },
      { id: "B", texto: "La tecnología es peligrosa y debe evitarse" },
      { id: "C", texto: "La tecnología solo beneficia a ciertos grupos" },
      { id: "D", texto: "La tecnología es neutral en sus efectos" }
    ],
    respuestaCorrecta: "A",
    explicacion:
      "La afirmación 'la tecnología es un arma de doble filo' sugiere que tiene efectos positivos y negativos.",
  },
  {
    id: 11,
    numero: 11,
    competencia: "Lectura Crítica",
    pregunta: "El tono del fragmento puede describirse mejor como:",
    opciones: [
      { id: "A", texto: "Optimista y motivacional" },
      { id: "B", texto: "Crítico y reflexivo" },
      { id: "C", texto: "Irónico y humorístico" },
      { id: "D", texto: "Nostálgico y melancólico" }
    ],
    respuestaCorrecta: "B",
    explicacion:
      "El tono crítico y reflexivo se evidencia en la manera en que el autor analiza los problemas sociales, cuestiona las soluciones propuestas y llama a una reflexión profunda sobre el tema tratado.",
  },
  {
    id: 12,
    numero: 12,
    competencia: "Lectura Crítica",
    pregunta: "La estructura argumentativa del texto se basa principalmente en:",
    opciones: [
      { id: "A", texto: "Presentar una tesis y sustentar con ejemplos" },
      { id: "B", texto: "Narrar eventos cronológicamente" },
      { id: "C", texto: "Comparar dos posiciones opuestas" },
      { id: "D", texto: "Describir características sin argumentar" }
    ],
    respuestaCorrecta: "A",
    explicacion:
      "La estructura argumentativa del texto se basa principalmente en presentar una tesis y sustentarla con ejemplos.",
  },
  // ─ Ciencias Naturales ─
  {
    id: 13,
    numero: 13,
    competencia: "Ciencias Naturales",
    pregunta:
      "En un ecosistema acuático, la disminución de fitoplancton afectaría principalmente a:",
    opciones: [
      { id: "A", texto: "Los depredadores tope únicamente" },
      { id: "B", texto: "Toda la cadena trófica del ecosistema" },
      { id: "C", texto: "Solo a los consumidores secundarios" },
      { id: "D", texto: "Las bacterias descomponedoras" },
    ],
    respuestaCorrecta: "B",
    explicacion:
      "El fitoplancton es productor primario; su reducción desencadena un efecto cascada que afecta toda la cadena trófica.",
  },
  {
    id: 14,
    numero: 14,
    competencia: "Ciencias Naturales",
    pregunta:
      "La fotosíntesis ocurre principalmente en los cloroplastos debido a que estos orgánulos contienen:",
    opciones: [
      { id: "A", texto: "Clorofila, que absorbe la energía luminosa" },
      { id: "B", texto: "Mitocondrias que producen ATP extra" },
      { id: "C", texto: "ADN nuclear para la síntesis de proteínas" },
      { id: "D", texto: "Ribosomas para la respiración celular" },
    ],
    respuestaCorrecta: "A",
    explicacion:
      "La clorofila es el pigmento fotosintético dentro de los cloroplastos que captura la energía lumínica para transformarla en energía química.",
  },
  {
    id: 15,
    numero: 15,
    competencia: "Ciencias Naturales",
    pregunta: "¿Cuál de las siguientes afirmaciones sobre la fotosíntesis es correcta?",
    opciones: [
      { id: "A", texto: "Produce oxígeno como producto de desecho" },
      { id: "B", texto: "Ocurre únicamente durante la noche" },
      { id: "C", texto: "Requiere oxígeno como reactivo principal" },
      { id: "D", texto: "Se realiza en las mitocondrias de las células" }
    ],
    respuestaCorrecta: "A",
    explicacion:
      "La fotosíntesis produce oxígeno como producto de desecho, que es esencial para la respiración de muchos organismos.",
  },
  {
    id: 16,
    numero: 16,
    competencia: "Ciencias Naturales",
    pregunta: "En el ciclo del agua, la evapotranspiración se refiere a:",
    opciones: [
      { id: "A", texto: "La condensación del vapor de agua en las nubes" },
      { id: "B", texto: "La pérdida de agua por evaporación del suelo y transpiración de plantas" },
      { id: "C", texto: "La precipitación de agua en forma de lluvia" },
      { id: "D", texto: "La infiltración del agua en el subsuelo" }
    ],
    respuestaCorrecta: "B",
    explicacion:
      "La evapotranspiración es el proceso mediante el cual el agua se transpira desde las hojas de las plantas y se evapora del suelo.",
  },
  {
    id: 17,
    numero: 17,
    competencia: "Ciencias Naturales",
    pregunta: "La teoría de la tectónica de placas explica que:",
    opciones: [
      { id: "A", texto: "La Tierra es completamente sólida en su interior" },
      { id: "B", texto: "Los continentes están en movimiento constante sobre placas litosféricas" },
      { id: "C", texto: "Los terremotos solo ocurren en zonas costeras" },
      { id: "D", texto: "Los volcanes se forman únicamente por impactos de meteoritos" }
    ],
    respuestaCorrecta: "B",
    explicacion:
      "La teoría de la tectónica de placas explica que los continentes están en movimiento constante sobre placas litosféricas.",
  },
  {
    id: 18,
    numero: 18,
    competencia: "Ciencias Naturales",
    pregunta: "¿Cuál de las siguientes es una fuente de energía renovable?",
    opciones: [
      { id: "A", texto: "Carbón" },
      { id: "B", texto: "Petróleo" },
      { id: "C", texto: "Energía solar" },
      { id: "D", texto: "Gas natural" }
    ],
    respuestaCorrecta: "C",
    explicacion:
      "La energía solar es una fuente de energía renovable porque se obtiene del sol, que es una fuente inagotable de energía.",
  },
  // ─ Razonamiento Cuantitativo ─
  {
    id: 19,
    numero: 19,
    competencia: "Razonamiento Cuantitativo",
    pregunta:
      "Una tienda ofrece un descuento del 25% y luego aplica un 10% adicional sobre el precio ya descontado. ¿Cuánto paga un cliente por un artículo de $200.000?",
    opciones: [
      { id: "A", texto: "$135.000" },
      { id: "B", texto: "$130.000" },
      { id: "C", texto: "$140.000" },
      { id: "D", texto: "$145.000" },
    ],
    respuestaCorrecta: "A",
    explicacion:
      "Primer descuento: $200.000 × 0.75 = $150.000. Segundo descuento: $150.000 × 0.90 = $135.000.",
  },
  {
    id: 20,
    numero: 20,
    competencia: "Razonamiento Cuantitativo",
    pregunta:
      "En una secuencia: 3, 7, 13, 21, 31, ... ¿cuál es el siguiente número?",
    opciones: [
      { id: "A", texto: "41" },
      { id: "B", texto: "45" },
      { id: "C", texto: "43" },
      { id: "D", texto: "39" },
    ],
    respuestaCorrecta: "C",
    explicacion:
      "Las diferencias son: 4, 6, 8, 10 (aumentan de 2 en 2). Siguiente diferencia: 12. Entonces 31 + 12 = 43.",
  },
  {
    id: 21,
    numero: 21,
    competencia: "Razonamiento Cuantitativo",
    pregunta:
      "Si en una ciudad el 40% de los habitantes usa transporte público y de estos el 60% usa metro, ¿qué porcentaje del total de habitantes usa metro?",
    opciones: [
      { id: "A", texto: "24%" },
      { id: "B", texto: "40%" },
      { id: "C", texto: "60%" },
      { id: "D", texto: "100%" },
    ],
    respuestaCorrecta: "A",
    explicacion:
      "40% × 60% = 0.40 × 0.60 = 0.24 = 24%. Se multiplica la proporción de usuarios de transporte público por la del metro.",
  },
  {
    id: 22,
    numero: 22,
    competencia: "Razonamiento Cuantitativo",
    pregunta: "En una encuesta, 200 personas respondieron sobre sus preferencias. El 45% prefiere café, el 35% té y el resto otras bebidas. ¿Cuántas personas NO prefieren ni café ni té?",
    opciones: [
      { id: "A", texto: "20 personas" },
      { id: "B", texto: "30 personas" },
      { id: "C", texto: "40 personas" },
      { id: "D", texto: "50 personas" }
    ],
    respuestaCorrecta: "C",
    explicacion:
      "El 45% prefiere café, el 35% té, y el resto (20%) otras bebidas. Por lo tanto, 20 personas NO prefieren ni café ni té.",
  },
  {
    id: 23,
    numero: 23,
    competencia: "Razonamiento Cuantitativo",
    pregunta: "Un producto cuesta $80.000 después de aplicar un descuento del 20%. ¿Cuál era el precio original?",
    opciones: [
      { id: "A", texto: "$96.000" },
      { id: "B", texto: "$100.000" },
      { id: "C", texto: "$104.000" },
      { id: "D", texto: "$120.000" }
    ],
    respuestaCorrecta: "B",
    explicacion:
      "Si el producto cuesta $80.000 después de un descuento del 20%, entonces $80.000 representa el 80% del precio original. Por lo tanto, el precio original es $80.000 / 0.80 = $100.000.",
  },
  {
    id: 24,
    numero: 24,
    competencia: "Razonamiento Cuantitativo",
    pregunta: "Si 3x + 7 = 22, entonces 2x - 5 es igual a:",
    opciones: [
      { id: "A", texto: "5" },
      { id: "B", texto: "7" },
      { id: "C", texto: "10" },
      { id: "D", texto: "15" }
    ],
    respuestaCorrecta: "A",
    explicacion:
      "Primero, resolvemos la ecuación 3x + 7 = 22 para encontrar x: 3x = 22 - 7 → 3x = 15 → x = 5. Luego, sustituimos x en la expresión 2x - 5: 2(5) - 5 = 10 - 5 = 5.",
  },
  {
    id: 25,
    numero: 25,
    competencia: "Razonamiento Cuantitativo",
    pregunta: "Una receta para 4 personas requiere 250 gramos de harina. ¿Cuánta harina se necesita para 10 personas?",
    opciones: [
      { id: "A", texto: "500 gramos" },
      { id: "B", texto: "625 gramos" },
      { id: "C", texto: "750 gramos" },
      { id: "D", texto: "1000 gramos" }
    ],
    respuestaCorrecta: "B",
    explicacion:
      "La cantidad de harina es proporcional al número de personas. Para 4 personas se necesitan 250 gramos, entonces para 10 personas se necesitan (250 gramos / 4 personas) × 10 personas = 625 gramos.",
  },
  // ─ Inglés ─
  {
    id: 26,
    numero: 26,
    competencia: "Inglés",
    pregunta: "Choose the correct form: By next year, they _____ the project.",
    opciones: [
      { id: "A", texto: "will complete" },
      { id: "B", texto: "will have completed" },
      { id: "C", texto: "are completing" },
      { id: "D", texto: "have completed" },
    ],
    respuestaCorrecta: "B",
    explicacion:
      "'By next year' indica un momento futuro de referencia, por lo que se usa el Future Perfect: 'will have completed'.",
  },
  {
    id: 27,
    numero: 27,
    competencia: "Inglés",
    pregunta:
      "Which sentence uses the correct conditional form? 'If I _____ more time, I would study harder.'",
    opciones: [
      { id: "A", texto: "had" },
      { id: "B", texto: "have" },
      { id: "C", texto: "will have" },
      { id: "D", texto: "would have" },
    ],
    respuestaCorrecta: "A",
    explicacion:
      "En el segundo condicional (hipótesis en el presente) el verbo en la cláusula 'if' va en pasado simple: 'If I had...'",
  },
  {
    id: 28,
    numero: 28,
    competencia: "Inglés",
    pregunta: "The company's revenue _____ significantly since the new marketing campaign was launched.",
    opciones: [
      { id: "A", texto: "has increased" },
      { id: "B", texto: "increased" },
      { id: "C", texto: "is increasing" },
      { id: "D", texto: "will increase" }
    ],
    respuestaCorrecta: "A"
  },
  {
    id: 29,
    numero: 29,
    competencia: "Inglés",
    pregunta: "If I _____ you, I would accept the job offer immediately.",
    opciones: [
      { id: "A", texto: "am" },
      { id: "B", texto: "was" },
      { id: "C", texto: "were" },
      { id: "D", texto: "will be" }
    ],
    respuestaCorrecta: "C"
  },
  {
    id: 30,
    numero: 30,
    competencia: "Inglés",
    pregunta: "She is _____ intelligent _____ her sister.",
    opciones: [
      { id: "A", texto: "more / than" },
      { id: "B", texto: "as / as" },
      { id: "C", texto: "so / as" },
      { id: "D", texto: "very / than" }
    ],
    respuestaCorrecta: "B"
  },
  {
    id: 31,
    numero: 31,
    competencia: "Inglés",
    pregunta: "The meeting _____ postponed due to the director's illness.",
    opciones: [
      { id: "A", texto: "has been" },
      { id: "B", texto: "have been" },
      { id: "C", texto: "was been" },
      { id: "D", texto: "been" }
    ],
    respuestaCorrecta: "A"
  },
  // ─ Ciencias Sociales ─
  {
    id: 32,
    numero: 32,
    competencia: "Ciencias Sociales",
    pregunta:
      "¿Cuál de los siguientes principios es fundamental en el Estado Social de Derecho consagrado en la Constitución Política de Colombia de 1991?",
    opciones: [
      { id: "A", texto: "La separación absoluta entre economía y política" },
      { id: "B", texto: "La garantía de derechos fundamentales y la intervención estatal para la equidad" },
      { id: "C", texto: "La supremacía del poder ejecutivo sobre los demás poderes" },
      { id: "D", texto: "La eliminación de toda forma de propiedad privada" },
    ],
    respuestaCorrecta: "B",
    explicacion:
      "El Estado Social de Derecho implica que el Estado garantiza derechos fundamentales e interviene activamente para promover la igualdad y el bienestar.",
  },
  {
    id: 32,
    numero: 32,
    competencia: "Ciencias Sociales",
    pregunta:
      "El proceso de globalización económica ha generado principalmente:",
    opciones: [
      { id: "A", texto: "El fortalecimiento exclusivo de economías nacionales" },
      { id: "B", texto: "La reducción total de las desigualdades entre países" },
      { id: "C", texto: "Mayor interdependencia entre economías y nuevas desigualdades" },
      { id: "D", texto: "La desaparición de los mercados locales" },
    ],
    respuestaCorrecta: "C",
    explicacion:
      "La globalización intensifica las conexiones económicas pero también genera nuevas brechas, tanto entre países desarrollados y en desarrollo como dentro de ellos.",
  },
  {
    id: 33,
    numero: 33,
    competencia: "Ciencias Sociales",
    pregunta: "La Revolución Industrial trajo consigo transformaciones sociales profundas. ¿Cuál fue uno de los principales cambios demográficos asociados a este proceso?",
    opciones: [
      { id: "A", texto: "Migración masiva del campo a las ciudades" },
      { id: "B", texto: "Disminución de la población urbana" },
      { id: "C", texto: "Retorno a la economía agrícola" },
      { id: "D", texto: "Reducción de la esperanza de vida" }
    ],
    respuestaCorrecta: "A",
    explicacion:
      "La Revolución Industrial provocó un éxodo rural masivo, ya que las fábricas se concentraban en las ciudades, atrayendo a la población en busca de empleo.",
  },
  {
    id: 34,
    numero: 34,
    competencia: "Ciencias Sociales",
    pregunta: "El concepto de 'desarrollo sostenible' implica:",
    opciones: [
      { id: "A", texto: "Priorizar el crecimiento económico sobre el medio ambiente" },
      { id: "B", texto: "Satisfacer las necesidades actuales sin comprometer las futuras generaciones" },
      { id: "C", texto: "Detener todo tipo de actividad industrial" },
      { id: "D", texto: "Maximizar la explotación de recursos naturales" }
    ],
    respuestaCorrecta: "B",
    explicacion:
      "El desarrollo sostenible busca un equilibrio entre el crecimiento económico, la protección del medio ambiente y el bienestar social.",
  },
  {
    id: 35,
    numero: 35,
    competencia: "Ciencias Sociales",
    pregunta: "En el contexto democrático, la separación de poderes tiene como objetivo principal:",
    opciones: [
      { id: "A", texto: "Concentrar el poder en una sola institución" },
      { id: "B", texto: "Evitar el abuso de poder mediante controles y equilibrios" },
      { id: "C", texto: "Reducir la participación ciudadana" },
      { id: "D", texto: "Acelerar la toma de decisiones gubernamentales" }
    ],
    respuestaCorrecta: "B",
    explicacion:
      "La separación de poderes es un principio fundamental de la democracia que busca evitar el abuso de poder mediante controles y equilibrios entre las ramas legislativa, ejecutiva y judicial.",
  },
  {
    id: 36,
    numero: 36,
    competencia: "Ciencias Sociales",
    pregunta: "La Constitución Política de Colombia de 1991 estableció que el Estado colombiano es:",
    opciones: [
      { id: "A", texto: "Un Estado autoritario y centralizado" },
      { id: "B", texto: "Un Estado social de derecho, democrático, participativo y pluralista" },
      { id: "C", texto: "Una monarquía constitucional" },
      { id: "D", texto: "Un Estado federal con gobiernos independientes" }
    ],
    respuestaCorrecta: "B",
    explicacion:
      "La Constitución Política de Colombia de 1991 estableció que el Estado colombiano es un Estado social de derecho, democrático, participativo y pluralista.",
  }
];

// ─── Tipos ────────────────────────────────────────────────────────────────────
const TIEMPO_TOTAL = 120 * 60; // 120 minutos en segundos

export function PruebaSimulada() {
  const router = useRouter();
  const [preguntaActual, setPreguntaActual] = useState(0);
  const [respuestas, setRespuestas] = useState<Record<number, string>>({});
  const [tiempoRestante, setTiempoRestante] = useState(TIEMPO_TOTAL);
  const [tiempoAgotado, setTiempoAgotado] = useState(false);
  const [hasExamStarted, setHasExamStarted] = useState(false);
  const [isExamActive, setIsExamActive] = useState(false);
  const [isSubmittingOrFinishing, setIsSubmittingOrFinishing] = useState(false);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [fullscreenError, setFullscreenError] = useState("");
  const [cancelledByFullscreen, setCancelledByFullscreen] = useState(false);
  const pendingNavigationAction = useRef<(() => void) | null>(null);
  // Estas refs permiten que los listeners globales lean el estado más reciente sin recrearse.
  const isExamActiveRef = useRef(isExamActive);
  const isSubmittingOrFinishingRef = useRef(isSubmittingOrFinishing);
  const isLeavingFullscreenIntentionally = useRef(false);

  const pregunta = preguntas[preguntaActual];
  const progreso = ((preguntaActual + 1) / preguntas.length) * 100;
  const respondidas = Object.keys(respuestas).length;
  const restantes = preguntas.length - respondidas;
  const consejoRapido =
    tiempoRestante < 1800
      ? "Queda poco tiempo: prioriza responder todas y vuelve luego a las más difíciles."
      : respondidas < preguntas.length / 2
      ? "Mantén el ritmo y marca una respuesta antes de pasar a la siguiente pregunta."
      : "Vas bien: revisa con calma las preguntas pendientes y confirma tus respuestas.";

  useEffect(() => {
    isExamActiveRef.current = isExamActive;
  }, [isExamActive]);

  useEffect(() => {
    isSubmittingOrFinishingRef.current = isSubmittingOrFinishing;
  }, [isSubmittingOrFinishing]);

  const salirDePantallaCompleta = useCallback(async () => {
    if (typeof document === "undefined" || !document.fullscreenElement) return;

    // Se marca la salida como intencional para no anular el intento al finalizar o abandonar.
    isLeavingFullscreenIntentionally.current = true;
    try {
      await document.exitFullscreen();
    } catch {
      // Si el navegador ya salió de pantalla completa, continuamos con el flujo.
    } finally {
      window.setTimeout(() => {
        isLeavingFullscreenIntentionally.current = false;
      }, 300);
    }
  }, []);

  const anularPorSalidaDePantalla = useCallback(() => {
    if (!isExamActiveRef.current || isSubmittingOrFinishingRef.current) return;

    // Si el estudiante rompe el modo seguro, el intento se invalida y se reinicia el estado local.
    setIsSubmittingOrFinishing(true);
    setIsExamActive(false);
    setHasExamStarted(false);
    setConfirmFinish(false);
    setShowExitConfirm(false);
    setCancelledByFullscreen(true);
    setRespuestas({});
    setPreguntaActual(0);
    setTiempoRestante(TIEMPO_TOTAL);
    setTiempoAgotado(false);
    pendingNavigationAction.current = null;
  }, []);

  const iniciarPruebaEnPantallaCompleta = useCallback(async () => {
    setFullscreenError("");

    if (typeof document === "undefined" || !document.documentElement.requestFullscreen) {
      setFullscreenError("Tu navegador no permite activar pantalla completa para esta prueba.");
      return;
    }

    try {
      await document.documentElement.requestFullscreen();
      setHasExamStarted(true);
      setIsExamActive(true);
      setIsSubmittingOrFinishing(false);
      setCancelledByFullscreen(false);
    } catch {
      setFullscreenError("Debes permitir pantalla completa para iniciar la prueba.");
    }
  }, []);

  useEffect(() => {
    if (!hasExamStarted) return;

    const handleFullscreenChange = () => {
      if (
        isExamActiveRef.current &&
        !isSubmittingOrFinishingRef.current &&
        !isLeavingFullscreenIntentionally.current &&
        !document.fullscreenElement
      ) {
        anularPorSalidaDePantalla();
      }
    };

    const handleVisibilityChange = () => {
      if (
        document.visibilityState === "hidden" &&
        isExamActiveRef.current &&
        !isSubmittingOrFinishingRef.current
      ) {
        anularPorSalidaDePantalla();
      }
    };

    const handleWindowBlur = () => {
      if (isExamActiveRef.current && !isSubmittingOrFinishingRef.current) {
        anularPorSalidaDePantalla();
      }
    };

    // Se vigilan eventos globales para detectar salida de pantalla completa o cambio de ventana.
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, [anularPorSalidaDePantalla, hasExamStarted]);

  const lockExamNavigation = useCallback(() => {
    if (!isExamActive || isSubmittingOrFinishing) {
      return;
    }

    // Cualquier intento de navegación se desvía al modal de abandono controlado.
    pendingNavigationAction.current = () => router.push("/dashboard");
    setConfirmFinish(false);
    setShowExitConfirm(true);
  }, [isExamActive, isSubmittingOrFinishing, router]);

  useExamNavigationLock({
    enabled: isExamActive && !isSubmittingOrFinishing,
    onAttemptNavigateAway: lockExamNavigation,
  });

  // ─── Finalizar y guardar en localStorage ────────────────────────────────────
  const finalizarPrueba = useCallback(
    (respuestasFinales: Record<number, string>) => {
      setIsSubmittingOrFinishing(true);
      setIsExamActive(false);
      setHasExamStarted(false);
      setConfirmFinish(false);
      setShowExitConfirm(false);
      salirDePantallaCompleta();

      // Calcular puntaje por competencia
      const competencias = [
        "Matemáticas",
        "Lectura Crítica",
        "Ciencias Naturales",
        "Razonamiento Cuantitativo",
        "Inglés",
        "Ciencias Sociales",
      ];

      const resultadoPorArea: Record<string, { correctas: number; total: number }> = {};
      competencias.forEach((c) => {
        resultadoPorArea[c] = { correctas: 0, total: 0 };
      });

      const incorrectas: {
        id: number;
        numero: number;
        competencia: string;
        pregunta: string;
        tuRespuesta: string;
        respuestaCorrecta: string;
        explicacion: string;
      }[] = [];

      preguntas.forEach((p) => {
        const area = resultadoPorArea[p.competencia];
        if (area) {
          area.total += 1;
          if (respuestasFinales[p.id] === p.respuestaCorrecta) {
            area.correctas += 1;
          } else {
            incorrectas.push({
              id: p.id,
              numero: p.numero,
              competencia: p.competencia,
              pregunta: p.pregunta,
              tuRespuesta: respuestasFinales[p.id] ?? "Sin responder",
              respuestaCorrecta: p.respuestaCorrecta,
              explicacion: p.explicacion ?? "No hay explicación disponible para esta pregunta.",
            });
          }
        }
      });

      const puntajePorArea = competencias.map((nombre) => {
        const area = resultadoPorArea[nombre];
        const puntaje = area.total > 0
          ? Math.round((area.correctas / area.total) * 100)
          : 0;
        return { nombre, puntaje, correctas: area.correctas, total: area.total };
      });

      const totalCorrectas = preguntas.filter(
        (p) => respuestasFinales[p.id] === p.respuestaCorrecta
      ).length;

      const tiempoUsado = TIEMPO_TOTAL - tiempoRestante;
      const mins = Math.floor(tiempoUsado / 60);
      const segs = tiempoUsado % 60;

      const resultado = {
        fecha: new Date().toLocaleDateString("es-CO"),
        puntajePorArea,
        incorrectas,
        totalCorrectas,
        totalPreguntas: preguntas.length,
        tiempoUsado: `${mins}m ${segs}s`,
      };

      if (typeof window !== "undefined") {
        localStorage.setItem("sipro_last_result", JSON.stringify(resultado));
      }

      router.push("/dashboard/resultados");
    },
    [tiempoRestante, router, salirDePantallaCompleta]
  );

  const abandonarPrueba = useCallback(() => {
    setIsSubmittingOrFinishing(true);
    setIsExamActive(false);
    setHasExamStarted(false);
    setShowExitConfirm(false);
    setConfirmFinish(false);
    setRespuestas({});
    setPreguntaActual(0);
    setTiempoRestante(TIEMPO_TOTAL);
    setTiempoAgotado(false);

    // Si la salida fue disparada por un intento de navegación, se reutiliza esa acción; de lo contrario se vuelve al dashboard.
    const navigate = pendingNavigationAction.current ?? (() => router.push("/dashboard"));
    pendingNavigationAction.current = null;
    salirDePantallaCompleta();
    navigate();
  }, [router, salirDePantallaCompleta]);

  // ─── Timer en vivo ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (tiempoAgotado || !isExamActive || isSubmittingOrFinishing) return;
    const intervalo = setInterval(() => {
      setTiempoRestante((prev) => {
        if (prev <= 1) {
          clearInterval(intervalo);
          setTiempoAgotado(true);
          finalizarPrueba(respuestas);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalo);
  }, [tiempoAgotado, finalizarPrueba, respuestas, isExamActive, isSubmittingOrFinishing]);

  // ─── Formatear tiempo ────────────────────────────────────────────────────────
  const formatearTiempo = (segundos: number) => {
    const horas = Math.floor(segundos / 3600);
    const mins = Math.floor((segundos % 3600) / 60);
    const segs = segundos % 60;
    return `${horas}:${mins.toString().padStart(2, "0")}:${segs
      .toString()
      .padStart(2, "0")}`;
  };

  const getTimerColor = () => {
    if (tiempoRestante < 600) return "border-red-300 bg-red-50 text-red-600"; // < 10 min
    if (tiempoRestante < 1800) return "border-yellow-300 bg-yellow-50 text-yellow-700"; // < 30 min
    return "border-green-200 bg-green-50 text-green-700";
  };

  const getTimerIconColor = () => {
    if (tiempoRestante < 600) return "text-red-600";
    if (tiempoRestante < 1800) return "text-yellow-600";
    return "text-green-600";
  };

  // ─── Handlers ────────────────────────────────────────────────────────────────
  const handleSeleccionarRespuesta = (opcionId: string) => {
    setRespuestas({ ...respuestas, [pregunta.id]: opcionId });
  };

  const handleSiguiente = () => {
    if (isSubmittingOrFinishing) return;
    if (preguntaActual < preguntas.length - 1) {
      setPreguntaActual(preguntaActual + 1);
    } else {
      finalizarPrueba(respuestas);
    }
  };

  const handleAnterior = () => {
    if (isSubmittingOrFinishing) return;
    if (preguntaActual > 0) {
      setPreguntaActual(preguntaActual - 1);
    }
  };

  const handleIntentarSalir = () => {
    pendingNavigationAction.current = () => router.push("/dashboard");
    setConfirmFinish(false);
    setShowExitConfirm(true);
  };

  if (cancelledByFullscreen) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 px-6 py-10">
        <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-xl items-center justify-center">
          <Card className="w-full border-red-200 shadow-xl">
            <CardContent className="pt-8 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                <XCircle className="h-9 w-9 text-red-600" />
              </div>
              <h1 className="mb-3 text-2xl font-bold text-gray-900">
                Intento anulado
              </h1>
              <p className="mb-6 text-sm leading-6 text-gray-600">
                La prueba se cerró porque saliste de la pantalla completa o cambiaste de ventana. Para proteger la integridad del simulacro, este intento no se guarda.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Button
                  variant="outline"
                  className="border-gray-300"
                  onClick={() => router.push("/dashboard")}
                >
                  Volver al dashboard
                </Button>
                <Button
                  className="bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800"
                  onClick={() => {
                    setCancelledByFullscreen(false);
                    setIsSubmittingOrFinishing(false);
                  }}
                >
                  Iniciar nuevo intento
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!hasExamStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 px-6 py-10">
        <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-3xl items-center justify-center">
          <Card className="w-full border-blue-100 shadow-xl">
            <CardContent className="pt-8">
              <div className="mb-6 flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-100">
                  <ShieldCheck className="h-8 w-8 text-blue-700" />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
                    Modo de prueba segura
                  </p>
                  <h1 className="mt-1 text-2xl font-bold text-gray-900">
                    Antes de iniciar, activa pantalla completa
                  </h1>
                  <p className="mt-2 text-sm leading-6 text-gray-600">
                    Durante el simulacro no debes salir de pantalla completa, cambiar de pestaña ni cambiar de ventana. Si lo haces, el intento se anulará automáticamente.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700 sm:grid-cols-3">
                <div>
                  <p className="font-bold text-gray-900">{preguntas.length}</p>
                  <p>preguntas</p>
                </div>
                <div>
                  <p className="font-bold text-gray-900">120 min</p>
                  <p>tiempo límite</p>
                </div>
                <div>
                  <p className="font-bold text-gray-900">Intento único</p>
                  <p>se anula si sales</p>
                </div>
              </div>

              {fullscreenError && (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {fullscreenError}
                </div>
              )}

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button
                  variant="outline"
                  className="border-gray-300"
                  onClick={() => router.push("/dashboard")}
                >
                  Volver al dashboard
                </Button>
                <Button
                  onClick={iniciarPruebaEnPantallaCompleta}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800"
                >
                  <Maximize2 className="mr-2 h-4 w-4" />
                  Iniciar en pantalla completa
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // ─── Modal de confirmación para finalizar anticipado ─────────────────────────
  if (confirmFinish) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
          <div className="text-center mb-6">
            <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Flag className="w-8 h-8 text-orange-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              ¿Finalizar la prueba?
            </h2>
            <p className="text-gray-600 text-sm">
              Has respondido{" "}
              <span className="font-semibold text-blue-600">
                {respondidas} de {preguntas.length}
              </span>{" "}
              preguntas. Las preguntas sin responder contarán como incorrectas.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={() => setConfirmFinish(false)}
              variant="outline"
              className="border-gray-300"
              disabled={isSubmittingOrFinishing}
            >
              Continuar
            </Button>
            <Button
              onClick={() => finalizarPrueba(respuestas)}
              className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white"
              disabled={isSubmittingOrFinishing}
            >
              Sí, finalizar
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (showExitConfirm) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div className="mx-4 w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
              <LogOut className="h-8 w-8 text-red-600" />
            </div>
            <h2 className="mb-2 text-xl font-bold text-gray-900">
              ¿Abandonar la prueba?
            </h2>
            <p className="text-sm text-gray-600">
              Si sales ahora, perderás el progreso de esta prueba y se anulará el intento actual.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={() => {
                pendingNavigationAction.current = null;
                setShowExitConfirm(false);
              }}
              variant="outline"
              className="border-gray-300"
              disabled={isSubmittingOrFinishing}
            >
              Seguir en la prueba
            </Button>
            <Button
              onClick={abandonarPrueba}
              className="bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700"
              disabled={isSubmittingOrFinishing}
            >
              Sí, abandonar
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-2 rounded-xl">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-lg text-gray-900">
                  Prueba Simulada - Saber Pro
                </h1>
                <p className="text-sm text-gray-600">Simulacro Completo</p>
              </div>
            </div>

            {/* Timer en vivo */}
            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${getTimerColor()}`}
            >
              <Clock
                className={`w-5 h-5 ${getTimerIconColor()} ${tiempoRestante < 600 ? "animate-pulse" : ""
                  }`}
              />
              <span className="font-bold text-lg font-mono">
                {formatearTiempo(tiempoRestante)}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Pregunta Principal */}
          <div className="lg:col-span-3">
            <Card className="shadow-lg border-gray-200">
              <CardContent className="pt-6">
                {/* Etiqueta de Competencia */}
                <div className="flex items-center gap-2 mb-4">
                  <span className="inline-block bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                    {pregunta.competencia}
                  </span>
                </div>

                {/* Número de Pregunta */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white w-10 h-10 rounded-lg flex items-center justify-center font-bold">
                    {pregunta.numero}
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Pregunta {pregunta.numero}
                  </h2>
                </div>

                {/* Texto de la Pregunta */}
                <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 mb-6">
                  <p className="text-lg text-gray-900 leading-relaxed">
                    {pregunta.pregunta}
                  </p>
                </div>

                {/* Opciones */}
                <div className="space-y-3">
                  {pregunta.opciones.map((opcion) => (
                    <button
                      key={opcion.id}
                      onClick={() => handleSeleccionarRespuesta(opcion.id)}
                      className={`w-full text-left p-5 rounded-lg border-2 transition-all ${respuestas[pregunta.id] === opcion.id
                          ? "border-blue-600 bg-blue-50 shadow-md"
                          : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
                        }`}
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0 ${respuestas[pregunta.id] === opcion.id
                              ? "bg-blue-600 text-white"
                              : "bg-gray-200 text-gray-700"
                            }`}
                        >
                          {opcion.id}
                        </div>
                        <span className="text-gray-900 flex-1 pt-1">
                          {opcion.texto}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Navegación */}
                <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-200">
                  <Button
                    onClick={handleAnterior}
                    disabled={preguntaActual === 0 || isSubmittingOrFinishing}
                    variant="outline"
                    className="border-gray-300"
                  >
                    <ChevronLeft className="w-4 h-4 mr-2" />
                    Anterior
                  </Button>

                  <Button
                    onClick={handleSiguiente}
                    disabled={!respuestas[pregunta.id] || isSubmittingOrFinishing}
                    className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
                  >
                    {preguntaActual === preguntas.length - 1
                      ? "Finalizar Prueba"
                      : "Siguiente"}
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4 self-start lg:sticky lg:top-6">
            <Card className="border-gray-200 shadow-md">
              <CardContent className="pt-5">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                      Control de prueba
                    </p>
                    <p className="mt-1 text-3xl font-bold text-gray-900">
                      {respondidas}
                      <span className="ml-1 text-lg font-medium text-gray-400">/ {preguntas.length}</span>
                    </p>
                    <p className="mt-1 text-xs text-gray-500">{restantes} pendientes</p>
                  </div>
                  <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-right">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-blue-600">Actual</p>
                    <p className="text-sm font-bold text-blue-700">{pregunta.numero}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>Progreso total</span>
                    <span className="font-semibold text-gray-700">{Math.round(progreso)}%</span>
                  </div>
                  <Progress value={progreso} className="h-2" />
                </div>

                <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3.5">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-600" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Consejo</p>
                      <p className="mt-1 text-sm leading-5 text-amber-800">{consejoRapido}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg border border-gray-200 bg-gray-50 px-2 py-2">
                    <p className="text-base font-bold text-gray-900">{respondidas}</p>
                    <p className="text-[11px] text-gray-500">Respondidas</p>
                  </div>
                  <div className="rounded-lg border border-gray-200 bg-gray-50 px-2 py-2">
                    <p className="text-base font-bold text-gray-900">{restantes}</p>
                    <p className="text-[11px] text-gray-500">Pendientes</p>
                  </div>
                  <div className="rounded-lg border border-gray-200 bg-gray-50 px-2 py-2">
                    <p className="text-base font-bold text-gray-900">{pregunta.numero}</p>
                    <p className="text-[11px] text-gray-500">Actual</p>
                  </div>
                </div>

                <Button
                  onClick={() => setConfirmFinish(true)}
                  variant="outline"
                  className="mt-4 w-full border-red-300 text-red-600 hover:bg-red-50"
                  disabled={isSubmittingOrFinishing}
                >
                  <Flag className="w-4 h-4 mr-2" />
                  Finalizar Prueba
                </Button>

                <Button
                  onClick={handleIntentarSalir}
                  variant="outline"
                  className="mt-2 w-full border-gray-300 text-gray-700 hover:bg-gray-50"
                  disabled={isSubmittingOrFinishing}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Salir y anular
                </Button>
              </CardContent>
            </Card>

            <Card className="border-gray-200 shadow-md">
              <CardContent className="pt-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="font-bold text-gray-900">Navegación</h3>
                  <span className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-[11px] font-semibold text-gray-600">
                    {preguntas.length} preguntas
                  </span>
                </div>
                <p className="mb-3 text-xs text-gray-500">
                  Salta entre preguntas sin perder tu progreso.
                </p>

                <div className="max-h-[300px] overflow-y-auto pr-1">
                  <div className="grid grid-cols-5 gap-2">
                    {preguntas.map((p, index) => (
                      <button
                        key={p.id}
                        onClick={() => setPreguntaActual(index)}
                        className={`h-10 rounded-lg text-sm font-semibold transition-all ${index === preguntaActual
                            ? "border border-blue-600 bg-blue-600 text-white shadow-sm"
                            : respuestas[p.id]
                              ? "border border-green-300 bg-green-100 text-green-700 hover:bg-green-200"
                              : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                          }`}
                      >
                        {p.numero}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 border-t pt-3 text-xs text-gray-600">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="h-3 w-3 rounded bg-blue-600" />
                    Actual
                  </div>
                  <div className="mb-1 flex items-center gap-2">
                    <span className="h-3 w-3 rounded border border-green-300 bg-green-100" />
                    Respondida
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded border border-gray-300 bg-white" />
                    Sin responder
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
