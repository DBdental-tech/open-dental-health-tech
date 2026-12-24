# Cómo colaborar

[English](CONTRIBUTING.md)

Son bienvenidas las aportaciones de desarrolladores, profesionales dentales y traductores. Puedes escribir incidencias en español, catalán o inglés.

## Normas para todos los proyectos

- **No incluyas nunca datos reales de pacientes**, tampoco en incidencias, pruebas o capturas.
- No añadas funciones que diagnostiquen, hagan triaje o recomienden tratamientos.
- Comenta antes en una incidencia cualquier cambio que envíe datos a otro servicio, añada una dependencia o cueste dinero.

## Hacer un cambio

1. Haz un fork del repositorio y crea una rama.
2. Prepara la aplicación siguiendo su README, por ejemplo el de [DentalFlow AI](apps/dentalflow-ai/README.es.md).
3. Haz un cambio concreto. Añade una prueba si modificas el asistente o las funciones de dominio.
4. Ejecuta `npm test` y `npm run build`.
5. Abre un pull request que explique qué cambia para el usuario y cómo lo has comprobado. Incluye capturas si el cambio es visual.

El código y los comentarios están en inglés. Los textos de la interfaz van en `src/i18n/`, nunca dentro de los componentes. Actualiza a la vez la documentación en inglés y en español.

## Avisar de un problema de seguridad o privacidad

Si el asistente responde algo que debería haber derivado a una persona, abre una incidencia con la frase exacta y sin datos personales. Si es una vulnerabilidad que podría exponer datos, no abras una incidencia pública: contacta en privado con los responsables a través del perfil [DBdental-tech](https://github.com/DBdental-tech).
