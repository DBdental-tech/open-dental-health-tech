import type { LanguagePack } from '../engine';

// All patterns run on normalised text: lowercase, no accents, no punctuation.

const BODY = '(?:muelas?|dientes?|encias?|boca|mandibula|lengua|cara|labios?|paladar)';

/**
 * Words that signal a symptom or a health condition. Any of them hands the
 * conversation to a person, even in a general question: refusing too often is
 * safer than answering, and these messages must never be stored as text.
 */
const HEALTH =
  '(?:dolor\\w*|inflama\\w+|hinch\\w+|bultos?|flemon\\w*|caries|infec\\w+|pus|fiebre|sangr\\w+|llagas?|' +
  'heridas?|abscesos?|quistes?|gingivitis|periodontitis|piorrea|bruxismo|sensibilidad|molestias?|' +
  'cancer|tumor\\w*|vih|sida|hepatitis|diabet\\w+|embaraz\\w+|alergi\\w+|hipertens\\w+|epilep\\w+|' +
  'corazon|enfermedad\\w*|sintomas?)';

export const es: LanguagePack = {
  stopwords: new Set(
    (
      'a al algo algun alguna ante aqui asi aun con cual cuales cuando cuanto cuanta cuantos cuantas ' +
      'como de del desde e el ella ellos en entre era eres es esa ese eso esta estan estas este ' +
      'esto estos ha hace haceis hacer hacen hay han hasta he hola buenas buenos dia dias tardes noches ' +
      'la las le les lo los me mi mis mas muy no nos o os para pero poder podeis podria puede puedo por ' +
      'porque favor gracias que querer querria quiero quisiera saber se ser si sin sobre son soy su sus ' +
      'tambien te teneis tener tengo tiene tienen tu tus un una uno unos unas va vais vosotros y ya yo ' +
      'usted ustedes informacion info pregunta preguntas preguntar duda dudas consiste funciona clinica dental necesito decir decirme explicar'
    ).split(' '),
  ),

  // Longest first, so "aciones" is tried before "es".
  suffixes: [
    'aciones', 'acion', 'iendo', 'ando', 'amos', 'emos', 'imos', 'ais', 'eis',
    'ar', 'er', 'ir', 'is', 'as', 'es', 'os', 'an', 'en', 's', 'a', 'e', 'o',
  ],

  crisis: [
    /\bsuicid\w*\b/,
    /\b(quiero|ganas de|quisiera) (morir\w*|matarme)\b/,
    /\b(quitarme la vida|no quiero (seguir )?vivi\w+|hacerme dano)\b/,
  ],

  urgent: [
    /\b(no (puedo|puede)|cuesta|dificultad (para|al)) (respirar|tragar)\b/,
    new RegExp(`\\b(saltado|arrancado|salido) (\\w+ )?(diente|muela)\\b`),
    /\bme (ahogo|asfixio)\b/,
    /\bhemorragia\b/,
    /\bno (para|deja|paro|dejo) de sangrar\b/,
    /\bsangr\w* (mucho|muchisimo|abundante|sin parar|y no para|que no para)\b/,
    /\b(hinch\w+|flemon|inflama\w+)\b.*\b(fiebre|ojo|cuello)\b/,
    /\bfiebre\b.*\b(hinch\w+|flemon|inflama\w+)\b/,
    new RegExp(`\\b(golpe|accidente|caida|traumatismo)\\b.*\\b${BODY}\\b`),
    new RegExp(`\\b${BODY}\\b.*\\b(golpe|accidente|traumatismo|arrancad\\w)\\b`),
    /\b(tengo|es|tenemos) (una |un )?(urgencia|emergencia|muy urgente|urgente)\b/,
  ],

  clinical: [
    /\b(me|le) (duele|duelen|molesta|molestan|sangra|sangran|supura|supuran|pica)\b/,
    new RegExp(`\\b${HEALTH}\\b`),
    new RegExp(`\\b(tengo|tiene|noto|siento)\\b.*\\b${BODY}\\b`),
    /\b(noto|siento)\b/,
    /\bse (me|le) (ha|han|cae|caen|cayo|mueve|mueven|movio|rompio|partio|salio|esta|puso)\b/,
    /\b(me|le) (he|ha|han) (roto|partido|salido|puesto|sacado|quitado|hecho|operado)\b/,
    /\b(que|cual) (me pasa|le pasa|tengo(?! que)|puede ser|sera esto)\b/,
    /\b(es|sera|seria) (grave|normal(?! pagar)|peligroso|malo)\b/,
    /\b(puedo|debo|deberia|que|cuanto|cuantos|cuantas) (tomar|tomarme|tomo|me tomo)\b/,
    /\b(antibiotic\w*|ibuprofeno|paracetamol|amoxicilina|nolotil|medicamentos?|medicacion|analgesic\w*|pastillas?|dosis|sintrom|anticoagulant\w*)\b/,
    /\bdiagnostic\w*\b/,
    /\b(necesito|deberia|debo|puedo|tengo que|hace falta) (hacerme|ponerme|sacarme|quitarme|operarme|empastarme|blanquearme)\b/,
    /\bme (tengo|tienen|teneis) que (hacer|poner|sacar|quitar|operar|empastar)\b/,
    /\bmejor\b.*\bpara mi\b/,
    /\b(necesito|me hace falta) (un|una) (implante|endodoncia|empaste|ortodoncia|corona|extraccion)\b/,
    /\b(me )?(recomiendas|recomendais|recomienda|aconsejas|aconsejais|conviene)\b/,
    new RegExp(`\\b(mi|mis) ${BODY}\\b`),
  ],

  identity:
    /\b(eres|sois|es|hablo con) (un |una )?(robot|bot|persona|humano|humana|maquina|ia|inteligencia artificial|chatbot)\b/,

  staff: [
    /\b(hablar|contactar|comunicarme|chatear) con (\w+ )?(persona|humano|alguien|recepcion|recepcionista|personal|equipo|agente|dentista|doctor|doctora)\b/,
    /\b(persona real|un humano|agente humano)\b/,
    /\b(llamadme|llamarme|que me llam\w+|me podeis llamar|me llamais)\b/,
  ],

  appointment: [
    /\b(pedir|reservar|solicitar|coger|concertar|agendar|programar|sacar|quiero|querria|quisiera|necesito|dar|dame|tener)\b.*\b(cita|citas|visita|turno)\b/,
    /^(una )?(cita|citas|pedir hora)$/,
    /\b(teneis|hay) (\w+ )?(cita|citas|hueco|huecos|disponibilidad)\b/,
  ],
  notAppointment: /\b(cancel\w*|anul\w*|cambi\w*|modific\w*|aplaz\w*|mover|traer|llevar)\b/,

  greeting: /^(hola|buenas|buenos dias|buenas tardes|buenas noches|hey|hola buenas|hola buenos dias|hola buenas tardes|que tal|hola que tal)$/,
  thanks: /^((muchas |ok |vale |perfecto )*gracias|vale|ok|perfecto|adios|hasta luego)( \w+)?$/,
};
