import { isOpenOn } from '../domain/clinic';
import { addDays, toDateKey } from '../domain/dates';
import type { ActivityLog, Appointment, Clinic, Faq, Handoff } from '../domain/types';

// Everything in this file is invented. The phone number is a placeholder.

export const seedClinic = (): Clinic => ({
  name: 'Clínica Dental Demo',
  phone: '900 000 000',
  openDays: [1, 2, 3, 4, 5],
  opensAt: '09:00',
  closesAt: '20:00',
});

const faq = (
  id: string,
  category: string,
  question: string,
  answer: string,
  keywords: string[],
): Faq => ({
  id,
  category,
  question,
  answer,
  keywords,
  active: true,
  updatedAt: new Date().toISOString(),
});

export const seedFaqs = (): Faq[] => [
  faq(
    'horario',
    'Horarios y contacto',
    '¿Cuál es el horario de la clínica?',
    'En {clinica} atendemos {horario}. Si necesitas confirmar un festivo, llámanos al {telefono}.',
    ['abrís', 'abierto', 'cerráis', 'cerrado', 'hora', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo', 'festivo', 'días'],
  ),
  faq(
    'contacto',
    'Horarios y contacto',
    '¿Cómo puedo contactar con la clínica?',
    'Puedes llamarnos al {telefono} en nuestro horario de atención: {horario}.',
    ['teléfono', 'llamar', 'número', 'correo', 'email', 'whatsapp'],
  ),
  faq(
    'ubicacion',
    'Horarios y contacto',
    '¿Dónde está la clínica?',
    'Estamos en la calle Ejemplo, 1 (dirección ficticia). Si necesitas indicaciones para llegar, llámanos al {telefono}.',
    ['dónde estáis', 'dirección', 'ubicación', 'llegar', 'calle', 'mapa'],
  ),
  faq(
    'urgencias',
    'Horarios y contacto',
    '¿Atendéis urgencias dentales?',
    'Sí. Llámanos al {telefono} en horario de apertura y el equipo te dirá cuándo puedes venir. Fuera de ese horario, acude a un servicio de urgencias.',
    ['urgencia', 'urgente', 'emergencia'],
  ),
  faq(
    'servicios',
    'Servicios',
    '¿Qué servicios ofrecéis?',
    'Ofrecemos revisiones, limpiezas, empastes, endodoncias, ortodoncia, implantes, estética dental y odontopediatría.',
    ['tratamientos', 'especialidades', 'hacéis', 'servicio'],
  ),
  faq(
    'ninos',
    'Servicios',
    '¿Atendéis a niños?',
    'Sí, tenemos odontopediatría. En la primera visita el objetivo es que se familiaricen con la consulta sin prisas.',
    ['hijo', 'hija', 'infantil', 'odontopediatra', 'bebé', 'pequeños'],
  ),
  faq(
    'primera-visita',
    'Citas',
    '¿Qué tengo que traer a la primera visita?',
    'Trae tu documento de identidad y, si las tienes, radiografías recientes. Conviene llegar diez minutos antes para rellenar la documentación.',
    ['documentación', 'papeles', 'primera', 'nuevo', 'llevar'],
  ),
  faq(
    'cancelar',
    'Citas',
    '¿Cómo cancelo o cambio una cita?',
    'Llámanos al {telefono} con al menos 24 horas de antelación y buscaremos otra fecha contigo.',
    ['anular', 'modificar', 'mover', 'aplazar', 'cambiar', 'cancelar'],
  ),
  faq(
    'limpieza',
    'Tratamientos',
    '¿En qué consiste una limpieza dental?',
    'Es un procedimiento que retira la placa y el sarro acumulados que el cepillado no elimina. Suele durar entre 30 y 45 minutos. La frecuencia adecuada la indica el profesional en la revisión.',
    ['higiene', 'sarro', 'placa', 'profilaxis', 'dura'],
  ),
  faq(
    'implante',
    'Tratamientos',
    '¿Qué es un implante dental?',
    'Es una pieza, normalmente de titanio, que se coloca en el hueso para sustituir la raíz de un diente perdido. Sobre ella se fija una corona. Si es adecuado o no en cada caso solo puede valorarlo un profesional en consulta.',
    ['implantes', 'corona', 'titanio', 'diente perdido'],
  ),
  faq(
    'ortodoncia',
    'Tratamientos',
    '¿Qué tipos de ortodoncia hay?',
    'De forma general existen los brackets, metálicos o estéticos, y los alineadores transparentes. La opción y la duración dependen de cada persona y se deciden tras un estudio en la clínica.',
    ['brackets', 'alineadores', 'invisible', 'aparato', 'corrector', 'duración'],
  ),
  faq(
    'endodoncia',
    'Tratamientos',
    '¿Qué es una endodoncia?',
    'Es el tratamiento que limpia y sella el interior del diente cuando el nervio está afectado, con el objetivo de conservar la pieza. Se realiza con anestesia local.',
    ['matar el nervio', 'conducto', 'nervio'],
  ),
  faq(
    'blanqueamiento',
    'Tratamientos',
    '¿Cómo funciona el blanqueamiento dental?',
    'Se aplica un gel que aclara el tono del esmalte, en la clínica, en casa con férulas o combinando ambos. Antes hace falta una revisión para comprobar que es apropiado.',
    ['blanquear', 'dientes blancos', 'manchas', 'estética'],
  ),
  faq(
    'precios',
    'Pagos y seguros',
    '¿Cuánto cuesta un tratamiento?',
    'El precio depende de cada caso, por eso entregamos un presupuesto por escrito y sin compromiso después de la primera visita.',
    ['precio', 'presupuesto', 'tarifa', 'vale', 'coste', 'cuestan', 'caro'],
  ),
  faq(
    'pago',
    'Pagos y seguros',
    '¿Qué formas de pago aceptáis?',
    'Aceptamos efectivo, tarjeta y transferencia. También puedes preguntar en recepción por el pago fraccionado.',
    ['pagar', 'financiación', 'financiar', 'plazos', 'tarjeta', 'efectivo', 'bizum'],
  ),
  faq(
    'seguros',
    'Pagos y seguros',
    '¿Trabajáis con seguros dentales?',
    'Trabajamos con algunas aseguradoras. Llámanos al {telefono} y te confirmaremos si la tuya está incluida.',
    ['mutua', 'aseguradora', 'póliza', 'seguro', 'cobertura'],
  ),
];

export function seedAppointments(): Appointment[] {
  const now = new Date();
  const clinic = seedClinic();
  const openDate = (openDaysAhead: number) => {
    let date = now;
    for (let left = openDaysAhead; left > 0; ) {
      date = addDays(date, 1);
      if (isOpenOn(clinic, toDateKey(date))) left--;
    }
    return toDateKey(date);
  };
  const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 3_600_000).toISOString();
  return [
    { id: 'demo-1', patientAlias: 'Lucía Ejemplo', reason: 'checkup', preferredDate: openDate(2), preferredSlot: 'morning', status: 'pending', createdAt: hoursAgo(1) },
    { id: 'demo-2', patientAlias: 'Marcos Prueba', reason: 'orthodontics', preferredDate: openDate(4), preferredSlot: 'afternoon', status: 'pending', createdAt: hoursAgo(5) },
    { id: 'demo-3', patientAlias: 'Aina Ficticia', reason: 'cleaning', preferredDate: openDate(3), preferredSlot: 'any', status: 'pending', createdAt: hoursAgo(22) },
    { id: 'demo-4', patientAlias: 'Tomás Inventado', reason: 'implants', preferredDate: openDate(6), preferredSlot: 'midday', status: 'contacted', createdAt: hoursAgo(30) },
    { id: 'demo-5', patientAlias: 'Noa Muestra', reason: 'children', preferredDate: openDate(5), preferredSlot: 'afternoon', status: 'confirmed', createdAt: hoursAgo(52) },
    { id: 'demo-6', patientAlias: 'Iván Simulado', reason: 'aesthetics', preferredDate: openDate(8), preferredSlot: 'morning', status: 'dismissed', createdAt: hoursAgo(75) },
  ];
}

export function seedHandoffs(): Handoff[] {
  const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();
  return [
    { id: 'demo-q1', reason: 'no_answer', text: '¿Tenéis aparcamiento para clientes?', resolved: false, createdAt: hoursAgo(2) },
    { id: 'demo-q2', reason: 'clinical', text: null, resolved: false, createdAt: hoursAgo(7) },
    { id: 'demo-q3', reason: 'no_answer', text: '¿Hay acceso para silla de ruedas?', resolved: false, createdAt: hoursAgo(26) },
    { id: 'demo-q4', reason: 'staff', text: null, resolved: true, createdAt: hoursAgo(49) },
  ];
}

/**
 * Invented background activity for the dashboard, computed relative to today so
 * the chart is never empty. The same date always gives the same numbers.
 */
export function demoActivity(today: Date, days: number): ActivityLog {
  const log: ActivityLog = {};
  for (let i = 0; i < days; i++) {
    const date = addDays(today, -i);
    const noise = (date.getDate() * 7 + date.getMonth() * 5) % 9;
    const weekend = date.getDay() === 0 || date.getDay() === 6;
    const topics = {
      'Horarios y contacto': (weekend ? 3 : 6) + (noise % 4),
      Tratamientos: (weekend ? 2 : 5) + (noise % 3),
      'Pagos y seguros': (weekend ? 1 : 4) + (noise % 2),
      Citas: (weekend ? 1 : 3) + (noise % 5 > 2 ? 1 : 0),
      Servicios: weekend ? 0 : 2,
    };
    log[toDateKey(date)] = {
      resolved: Object.values(topics).reduce((a, b) => a + b, 0),
      handedOff: (weekend ? 1 : 3) + (noise % 3),
      topics,
    };
  }
  return log;
}
