# Arquitectura

[English](architecture.md)

DentalFlow AI es una aplicación de una sola página sin servidor: React, TypeScript, Tailwind CSS y Vite. Además de React, solo depende de un conjunto de iconos y de una tipografía incluida en la propia aplicación.

## Organización

```
src/
  domain/       Tipos y funciones puras: fechas, horario, actividad, anonimización básica
  data/         Almacenamiento, datos de la aplicación y demostración ficticia
  assistant/    Motor de decisión y un paquete por idioma
  i18n/         Textos de la interfaz y formato de fechas
  components/   Piezas compartidas de la interfaz y los dos formularios
  pages/        Un archivo por pantalla
  router.ts     Navegación mediante la almohadilla (#) de la dirección
```

`domain/` y `assistant/` no importan React, así que se pueden probar por separado o trasladar a un servidor.

## Datos

`data/storage.ts` es el único archivo que accede a `localStorage`. `createStore` devuelve un objeto con `get`, `set`, `reset` y `subscribe`; las pantallas lo leen con `useStore`. Para pasar a una API, basta con implementar de nuevo esa interfaz.

Cada valor se guarda en `dentalflow.<nombre>` con un número de versión y se valida al leerlo. Los datos ilegibles se copian en `dentalflow.<nombre>.unreadable` antes de sustituirlos por los de demostración. Si cambias un tipo guardado, sube `VERSION` y añade una migración en `read()`.

| Almacén | Contenido |
| --- | --- |
| `clinic` | Nombre, teléfono y horario |
| `faqs` | Preguntas y respuestas |
| `appointments` | Solicitudes de cita |
| `handoffs` | Preguntas derivadas al equipo |
| `activity` | Contadores diarios, sin mensajes |

El chat solo existe en memoria. La actividad simulada del panel procede de `demoActivity` y nunca se guarda.

## Asistente

`decide(mensaje, preguntas, idioma)` devuelve una decisión, no un texto. `AssistantPage` la convierte en un mensaje. Se aplica la primera regla que coincide:

1. Reglas de crisis, urgencia y consulta clínica, que derivan a una persona.
2. Preguntas sobre si es un robot y peticiones de hablar con el equipo.
3. Saludos y agradecimientos.
4. Peticiones de cita.
5. Búsqueda en las preguntas frecuentes. Cada una recibe de 0 a 1 puntos según cuántas palabras del mensaje cubre, y las palabras poco comunes cuentan más. Un ganador claro se responde, un resultado débil o empatado se ofrece como sugerencia y el resto queda «sin respuesta».

Al cambiar una regla, añade a `engine.test.ts` la frase que la motivó.

Las respuestas pueden contener `{clinica}`, `{telefono}` y `{horario}`, que se rellenan con los datos de Ajustes.

## Añadir un idioma

1. Copia `src/i18n/es.ts` a, por ejemplo, `ca.ts`, decláralo como `Messages` y tradúcelo. TypeScript avisa de los textos que falten.
2. Copia `src/assistant/languages/es.ts` y adapta palabras vacías, sufijos y reglas. **Pide a una persona nativa que revise las reglas de seguridad** y escribe pruebas para ellas.
3. Registra ambos en `src/i18n/index.ts` y añade un selector de idioma. Ahora `locale` es una constante y tendrá que pasar a ser estado.
4. Ajusta `<html lang>` y decide cómo guardar las preguntas frecuentes por idioma. Ahora solo están en español.

## Seguridad

La versión de producción incluye una Content-Security-Policy que bloquea las conexiones con cualquier otro servidor. Para añadir un servicio externo hay que cambiarla en `vite.config.ts`, de modo que la decisión queda a la vista en la revisión.

## Pruebas

`npm test` cubre el asistente y las funciones de dominio. Las pantallas se han comprobado a mano y con un script puntual en el navegador; todavía no hay pruebas automáticas de la interfaz.
