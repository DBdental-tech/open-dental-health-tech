# DentalFlow AI

[English](README.md)

Aplicación web para la recepción de una clínica dental. Responde preguntas generales de los pacientes, recoge solicitudes de cita y muestra al equipo lo que necesita su atención.

**La versión 0.1 es un prototipo funcional para demostraciones y pruebas. No la uses con datos reales de pacientes.** No tiene cuentas de usuario y los datos se guardan sin cifrar en el navegador.

![Panel](docs/images/panel.png)

## Qué hace

- **Panel:** solicitudes de cita pendientes, preguntas que esperan al equipo y actividad de los últimos 14 días. La actividad incluye cifras simuladas y así se indica.
- **Asistente:** un chat que responde con las preguntas frecuentes de la clínica y muestra cuál ha utilizado. Deriva a una persona los síntomas, los casos personales y las posibles urgencias.
- **Preguntas frecuentes:** crear, editar, eliminar, categorizar, buscar y desactivar. El asistente usa los cambios al momento.
- **Citas:** formulario de solicitud y lista con estados. No está conectada con ninguna agenda.
- **Ajustes:** datos y horario de la clínica, exportación, borrado y restauración de la demostración.

La interfaz está en español y funciona en ordenador, tableta y móvil.

## ¿Hasta qué punto es «inteligente» el asistente?

No utiliza un modelo de lenguaje. Compara las palabras del paciente con las preguntas frecuentes de la clínica, admite acentos, plurales y pequeñas erratas, y responde con el texto exacto de la clínica. Esto implica que:

- No cuesta nada usarlo y no envía nada a nadie.
- No puede inventarse una respuesta. Si ninguna pregunta coincide, lo dice y ofrece consultar al equipo.
- Entiende menos que un chatbot como ChatGPT o Claude. Las formas poco habituales de preguntar pueden necesitar palabras clave adicionales.
- La detección de síntomas es una lista de reglas. Puede pasar por alto un mensaje, así que no es un sistema de seguridad.

La [hoja de ruta](docs/roadmap.es.md) contempla añadir un modelo que se ejecute en local.

## Instalación

Necesitas [Node.js](https://nodejs.org) 22.12 o posterior.

```bash
git clone https://github.com/DBdental-tech/open-dental-health-tech.git
cd open-dental-health-tech/apps/dentalflow-ai
npm ci
npm start
```

La aplicación se abre en <http://127.0.0.1:5173>. Solo es accesible desde tu ordenador. Se detiene con `Ctrl+C`.

| Comando | Para qué sirve |
| --- | --- |
| `npm start` | Compila y abre la aplicación |
| `npm run dev` | Servidor de desarrollo con recarga automática |
| `npm test` | Pruebas unitarias |
| `npm run build` | Comprobación de tipos y versión de producción en `dist/` |

Si el puerto 5173 está ocupado, cierra la otra copia de la aplicación. El puerto es fijo porque el navegador guarda los datos por dirección.

## Documentación

- [Arquitectura](docs/architecture.es.md)
- [Privacidad y normativa](docs/privacy.es.md)
- [Hoja de ruta](docs/roadmap.es.md)
- [Cómo colaborar](../../CONTRIBUTING.es.md)

## Aviso

El asistente ofrece información general. No diagnostica, no recomienda tratamientos y no sustituye al profesional sanitario.

Publicado con la [licencia MIT](../../LICENSE).
