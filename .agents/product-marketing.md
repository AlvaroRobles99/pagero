# Contexto de product marketing — Sanarse

**Versión del documento:** v2
**Última actualización:** 2026-12-18

## Resumen del producto
**Una línea:** Terapias holísticas (tarot, limpiezas energéticas, abrecaminos) con Rocío Durazno, presenciales en San Rafael, Mendoza, y a distancia por WhatsApp.
**Qué hace:** Acompaña procesos de claridad y bienestar a través de lecturas de tarot, limpiezas energéticas y otras prácticas holísticas, con escucha sin juicio y acompañamiento continuo.
**Categoría:** Terapia holística / bienestar espiritual (servicio).
**Tipo:** Servicio B2C con reserva por WhatsApp.
**Modelo y precios:** Las sesiones se cotizan por WhatsApp (no se publican precios).
**Páginas por servicio:** Cada uno de los ocho servicios tiene su propia página estática en `/servicios/<id>/` (SEO propio, JSON-LD `Service` y CTA de WhatsApp precargado); las cards de la home enlazan ahí.

## Audiencia
**Quién:** Personas (en su mayoría mujeres) de San Rafael y Mendoza, y de toda Argentina a distancia, que buscan claridad, calma o desbloquear una situación. [FALTA: perfil y rango de edad confirmados]
**Caso de uso principal:** Sentirse pesada, trabada o ansiosa y querer ordenar, soltar o decidir.
**Jobs to be done:**
- Entender qué me pasa y qué necesito.
- Soltar una carga emocional o energética.
- Decidir con más calma (pareja, labor, mudanza, proyecto).
**Casos:** limpieza energética, lectura de tarot, abrecaminos, armonización de chakras, constelaciones, limpiezas ambientales.

## Problemas y dolores
**Problema central:** sentirse pesada, trabada o sin claridad; no saber por dónde empezar.
**Por qué las alternativas no alcanzan:** [FALTA: competencia local concreta]
**Qué les cuesta:** seguir postergando decisiones, ansiedad, sensación de estancamiento.
**Tensión emocional:** miedo, duda, vergüenza de pedir ayuda.

## Competencia
**Directa:** otros terapeutas holísticos o lectores de tarot en San Rafael y Mendoza. [FALTA: nombres]
**Secundaria:** psicología, coaching, terapias alternativas.
**Indirecta:** resolverlo sola o hablarlo con amigas.

## Diferenciación
- Presencial en San Rafael + a distancia por WhatsApp (alcance nacional).
- Escucha sin juicio y acompañamiento continuo.
- Evaluación energética incluida en el valor de la sesión.
**Por qué te eligen:** trato cálido, claridad y acompañamiento real.

## Objeciones
| Objeción | Respuesta |
|---|---|
| ¿Cuánto cuesta? | Se cotiza según el proceso; se consulta por WhatsApp sin compromiso. |
| ¿Es religioso? | No; no requiere una creencia particular. |
| ¿Funciona a distancia? | Sí, por WhatsApp, con el mismo acompañamiento. |
| ¿Qué pasa en una sesión? | Evaluación energética + acompañamiento según lo que necesitás. |
| ¿Necesito tener todo claro? | No; el primer paso puede ser solo escribir. |

**Anti-persona:** quien busca un resultado garantizado o inmediato, o un tratamiento médico.

## Dinámica de cambio (4 fuerzas)
**Push:** sentirse pesada o estancada.
**Pull:** calma, claridad, acompañamiento sin juicio.
**Hábito:** resolverlo sola, postergar.
**Ansiedad:** miedo a lo desconocido, al costo, a que «no funcione».

## Lenguaje de clientas
**Cómo describen el problema:** [FALTA: citas textuales; los testimonios de `src/data/reviews.ts` son la mejor fuente]
**Cómo nos describen:** [FALTA]
**Palabras a usar:** calma, claridad, soltar, acompañamiento, proceso, sesión, abrecaminos.
**Palabras a evitar:** «trabajo» y derivados (regla de marca), emojis, promesas garantizadas, «energía negativa» como amenaza.
**Glosario:** limpieza energética, abrecaminos, registros akáshicos, velomancia, chakras, constelaciones.

## Voz de marca
| Atributo | Significa | No significa | Línea real |
|---|---|---|---|
| Cálida | cercana, sin juicio | empalagosa | «No hace falta tener todo claro para dar el primer paso.» |
| Serena | calma, sin urgencia falsa | fría | «Un espacio para volver a vos.» |
| Clara | directa, sin jerga | técnica | «Sesiones presenciales en San Rafael, Mendoza y a distancia por WhatsApp.» |

**Tono por contexto:**
- Soporte: cálido y claro.
- Lanzamientos: sobrio.
- Errores: claro, sin culpa.
- Ventas: sin presión.
- Redes: cercano.
**Términos propios:** abrecaminos (una palabra), limpieza energética.
**Nunca usar:** «trabajo» o derivados, emojis, urgencia falsa, precios inventados.

## Pruebas
**Métricas:** [FALTA: tasa de conversión actual y consultas por mes]
**Testimonios:** 12 reseñas reales en `src/data/reviews.ts` (anónimas, por decisión de la dueña).
**Temas de valor:** calma, claridad, acompañamiento, resultados percibidos.

## Objetivos
**Objetivo de negocio:** más consultas por WhatsApp y mejor posicionamiento local.
**Acción de conversión:** abrir WhatsApp con mensaje precargado.
**Métricas actuales:** [FALTA] (los eventos custom de Vercel solo se ven en plan Pro).

## Anuncios pagos (opcional)
No se corre publicidad paga por ahora.

## Aprendizajes
| Fecha | Aprendizaje | Evidencia | Aplica a | Estado |
|---|---|---|---|---|
| 2026-12-16 | La home convierte por WhatsApp; faltaba un camino para quien no está listo. | Auditoría CRO (sin datos de tasa) | cro, copywriting | watch |

## Changelog
- v1 (2026-12-16) — Contexto inicial, auto-borrador desde `docs/project.md` y el sitio. Datos faltantes marcados como `[FALTA]`.
- v2 (2026-12-18) — Páginas estáticas por servicio (Fase 2): se suman a la oferta y al sitemap; la home enlaza a cada una.
