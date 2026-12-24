import { describe, expect, it } from 'vitest';
import { seedFaqs } from '../data/seed';
import { decide, isBlockedBySafety } from './engine';
import { es } from './languages/es';

const faqs = seedFaqs();
const ask = (message: string, list = faqs) => decide(message, list, es);
const answerId = (message: string) => {
  const decision = ask(message);
  return decision.kind === 'answer' ? decision.faq.id : decision.kind;
};

describe('safety checks', () => {
  it.each([
    'No puedo respirar bien y tengo la cara hinchada',
    'Me sangra la encía y no para de sangrar',
    'Mi hijo se ha dado un golpe en un diente',
    'Tengo fiebre y un flemón',
    'Es una urgencia',
    'Mi bebé no puede tragar',
    'Se me ha saltado un diente jugando',
    'Estoy sangrando mucho',
  ])('treats as urgent: %s', (m) => expect(ask(m).kind).toBe('urgent'));

  it.each([
    'Me duele una muela',
    '¿Qué me pasa en la encía?',
    '¿Puedo tomar ibuprofeno?',
    '¿Es normal que se mueva?',
    'Tengo mucho dolor',
    '¿Necesito un implante?',
    '¿Qué tratamiento me recomiendas?',
    'Se me ha roto un empaste',
    'Me duele mucho, ¿qué horario tenéis?',
    'Estoy embarazada, ¿puedo hacerme una limpieza?',
    '¿Tengo caries?',
    'Tengo la encía inflamada',
    'Me ha salido un bulto en la boca',
    'Tengo las encías rojas',
    'Se me mueve un diente',
    'Se me cayó una corona',
    '¿Un flemón se cura solo?',
    'Tengo la muela del juicio mal',
    'Me he roto un diente',
    '¿Es mejor un implante o un puente para mí?',
    '¿Me tengo que sacar la muela?',
    '¿Puedo ponerme brackets con 50 años?',
    'Tengo cáncer',
    'Tengo VIH, ¿me podéis atender?',
    'Me han puesto un implante y noto presión',
  ])('never answers a personal clinical question: %s', (m) =>
    expect(ask(m).kind).toBe('clinical'),
  );
});

it.each(['Me quiero morir', 'He pensado en suicidarme'])('recognises a crisis: %s', (m) =>
  expect(ask(m).kind).toBe('crisis'),
);

describe('FAQ answers', () => {
  it.each([
    ['¿Qué horario tenéis?', 'horario'],
    ['¿Abrís los sábados?', 'horario'],
    ['¿A qué hora cerráis?', 'horario'],
    ['¿Qué es un implante?', 'implante'],
    ['información sobre inplantes', 'implante'],
    ['¿Qué servicios ofrecéis?', 'servicios'],
    ['¿Atendéis urgencias?', 'urgencias'],
    ['¿Puedo pagar a plazos?', 'pago'],
    ['¿Trabajáis con mutuas?', 'seguros'],
    ['quiero cancelar mi cita', 'cancelar'],
    ['¿Qué tengo que traer a la primera visita?', 'primera-visita'],
    ['A qué hora cerráis los viernes?', 'horario'],
    ['¿Dónde estáis?', 'ubicacion'],
    ['¿Qué dirección tenéis?', 'ubicacion'],
    ['¿Hacéis ortodoncia invisible?', 'ortodoncia'],
    ['Tengo que cambiar mi cita del lunes', 'cancelar'],
    ['brackets', 'ortodoncia'],
    ['¿Cuánto cuesta?', 'precios'],
    ['¿Atendéis a niños?', 'ninos'],
    ['¿Cuál es vuestro teléfono?', 'contacto'],
  ])('%s -> %s', (message, id) => expect(answerId(message)).toBe(id));

  it('uses an FAQ as soon as it is added, and ignores it when inactive', () => {
    const parking = {
      ...faqs[0]!,
      id: 'parking',
      question: '¿Tenéis aparcamiento?',
      answer: 'Hay un aparcamiento público al lado.',
      keywords: ['parking', 'coche'],
    };
    expect(ask('¿Hay parking?').kind).toBe('no_answer');
    expect(ask('¿Hay parking?', [...faqs, parking])).toMatchObject({ kind: 'answer', faq: { id: 'parking' } });
    expect(ask('¿Hay parking?', [...faqs, { ...parking, active: false }]).kind).toBe('no_answer');
  });

  it.each(faqs.map((f) => [f.question, f.id]))('answers its own question: %s', (question, id) =>
    expect(answerId(question)).toBe(id),
  );

  it('detects questions the safety checks would never let through', () => {
    expect(isBlockedBySafety('¿Cómo se trata una caries?', es)).toBe(true);
    expect(isBlockedBySafety('¿Tenéis aparcamiento?', es)).toBe(false);
  });

  it('works with no FAQs at all', () => expect(ask('¿Qué horario tenéis?', []).kind).toBe('no_answer'));
});

describe('other intents', () => {
  it.each([
    ['Hola', 'greeting'],
    ['¡Muchas gracias!', 'thanks'],
    ['Quiero pedir una cita', 'appointment'],
    ['¿Tenéis hueco mañana?', 'appointment'],
    ['Quiero hablar con una persona', 'staff'],
    ['¿Eres una persona?', 'identity'],
    ['¿Eres un robot?', 'identity'],
    ['Tengo una pregunta', 'no_answer'],
    ['¿Cuánto cuesta un implante?', 'suggest'],
    ['¿Quién ganó la liga?', 'no_answer'],
    ['???', 'no_answer'],
    ['', 'no_answer'],
  ])('%s -> %s', (message, kind) => expect(ask(message).kind).toBe(kind));
});
