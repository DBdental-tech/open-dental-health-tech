# Privacidad y normativa

[English](privacy.md)

Este documento describe cómo trata los datos la versión 0.1 y qué falta antes de un uso real. Es un punto de partida técnico, no asesoramiento jurídico, y no afirma que se cumpla ninguna norma.

## Qué hace hoy la aplicación

- **Todo se queda en local.** Los datos se guardan en el navegador. No hay servidor, analítica ni tipografías externas, y la versión de producción bloquea las conexiones con otros servidores.
- **Recoge poco.** Las solicitudes de cita no tienen campos de texto libre, teléfono ni correo. El motivo se elige de una lista cerrada. El formulario pide un nombre ficticio.
- **No guarda las conversaciones.** Desaparecen al recargar la página.
- **No guarda los mensajes de salud que reconoce.** Solo registra que alguien necesita atención.
- **Oculta algunos identificadores.** Elimina correos, números largos y DNI o NIE de las preguntas que pasan al equipo.
- **Es transparente.** El asistente indica que es automático e informativo y muestra la fuente de cada respuesta.
- **Permite exportar y borrar** todos los registros desde Ajustes.

## Límites conocidos

- Cualquiera con acceso al perfil del navegador puede leer los datos. No hay cuentas, cifrado ni registro de accesos.
- La detección de mensajes de salud usa reglas y se le escaparán algunos. Si uno no se detecta y se envía al equipo, se guarda como texto. El chat avisa de ello.
- Los nombres no se eliminan de las preguntas.
- El motivo de una cita, unido a una persona real, puede ser en sí un dato de salud.

## Antes de usar datos reales de pacientes

Revisa estos puntos con un asesor de protección de datos:

- **RGPD y LOPDGDD:** base jurídica, condiciones adicionales para datos de salud (artículo 9 del RGPD), información al paciente, plazos de conservación, derechos, registro de actividades y, probablemente, una evaluación de impacto.
- **Seguridad:** un servidor con cuentas, permisos, cifrado, registro de accesos y copias de seguridad.
- **Proveedores:** contratos de encargo del tratamiento con cualquier proveedor, incluidos los de IA, y revisión de las transferencias internacionales.
- **Reglamento europeo de IA:** qué obligaciones se aplican, en particular la de informar de que se habla con un sistema automático.
- **Productos sanitarios (Reglamento (UE) 2017/745):** la aplicación está pensada para gestión e información general. Añadir triaje, diagnóstico o consejo de tratamiento podría convertirla en un producto sanitario.
