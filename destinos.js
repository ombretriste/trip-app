'use strict';

// Icono del destino: TripCTRL lee el nombre del viaje («Roma», «Esquí en Andorra», «Japón») y elige un
// emoji. Por orden: el tipo de viaje (playa, esquí, crucero…), un sitio emblemático (París → 🗼) y, si
// no, la bandera del país. Los nombres van sin tildes y en minúsculas; se buscan como palabras enteras y
// gana el más largo («santiago de chile» antes que «santiago»). Lo que no está aquí se pregunta al
// buscador de lugares de Open-Meteo (solo el país) y se guarda en el viaje.

// Tipo de viaje
const DEST_KINDS = {
  playa: '🏖️', playas: '🏖️', beach: '🏖️', 'sol y playa': '🏖️',
  esqui: '⛷️', esquiar: '⛷️', nieve: '⛷️', pistas: '⛷️', ski: '⛷️', snowboard: '🏂',
  montana: '🏔️', montanas: '🏔️', pirineo: '🏔️', pirineos: '🏔️', alpes: '🏔️', senderismo: '🥾', trekking: '🥾', 'camino de santiago': '🥾',
  crucero: '🚢', camping: '🏕️', acampada: '🏕️', caravana: '🚐', autocaravana: '🚐', furgo: '🚐',
  rural: '🏡', 'casa rural': '🏡', boda: '💒', festival: '🎶', concierto: '🎶', safari: '🦁',
  surf: '🏄', buceo: '🤿', 'road trip': '🚗', roadtrip: '🚗', 'ruta en coche': '🚗', moto: '🏍️',
  isla: '🏝️', islas: '🏝️', caribe: '🏝️', disney: '🏰', disneyland: '🏰', eurodisney: '🏰', 'parque tematico': '🎢', 'port aventura': '🎢', portaventura: '🎢',
  balneario: '♨️', spa: '♨️', vinos: '🍷', enoturismo: '🍷', bodega: '🍷', bodegas: '🍷',
  congreso: '💼', trabajo: '💼', feria: '💼', 'viaje de trabajo': '💼',
};

// Sitios emblemáticos
const DEST_SIGHTS = {
  paris: '🗼', 'nueva york': '🗽', 'new york': '🗽', manhattan: '🗽', londres: '💂', roma: '🏛️', atenas: '🏛️', venecia: '🛶',
  egipto: '🐪', 'el cairo': '🐪', giza: '🐪', piramides: '🐪', petra: '🐪', 'desierto': '🐪', sahara: '🐪',
  laponia: '🎅', rovaniemi: '🎅', 'polo norte': '🎅', 'machu picchu': '🦙', 'las vegas': '🎰', hollywood: '🎬',
  agra: '🕌', 'taj mahal': '🕌', estambul: '🕌', kioto: '⛩️', 'monte fuji': '🗻', amsterdam: '🌷', pisa: '🍕', napoles: '🍕',
  'sagrada familia': '⛪', vaticano: '⛪', 'gran canon': '🏜️', 'cataratas': '🌊', hawai: '🌺', maldivas: '🏝️', bali: '🌴',
};

// País por nombre (código de dos letras: de ahí sale la bandera)
const DEST_COUNTRIES = {
  // España: comunidades, islas y ciudades
  espana: 'ES', asturias: 'ES', galicia: 'ES', cantabria: 'ES', 'pais vasco': 'ES', euskadi: 'ES', navarra: 'ES', 'la rioja': 'ES', rioja: 'ES',
  aragon: 'ES', cataluna: 'ES', catalunya: 'ES', valencia: 'ES', 'comunidad valenciana': 'ES', murcia: 'ES', andalucia: 'ES', extremadura: 'ES',
  'castilla y leon': 'ES', 'castilla la mancha': 'ES', castilla: 'ES', madrid: 'ES', baleares: 'ES', mallorca: 'ES', menorca: 'ES', ibiza: 'ES',
  formentera: 'ES', canarias: 'ES', tenerife: 'ES', 'gran canaria': 'ES', lanzarote: 'ES', fuerteventura: 'ES', 'la palma': 'ES', 'la gomera': 'ES',
  'el hierro': 'ES', ceuta: 'ES', melilla: 'ES', sevilla: 'ES', granada: 'ES', malaga: 'ES', cadiz: 'ES', cordoba: 'ES', bilbao: 'ES',
  'san sebastian': 'ES', donostia: 'ES', santander: 'ES', oviedo: 'ES', gijon: 'ES', santiago: 'ES', 'a coruna': 'ES', coruna: 'ES', vigo: 'ES',
  salamanca: 'ES', toledo: 'ES', segovia: 'ES', avila: 'ES', zaragoza: 'ES', benidorm: 'ES', alicante: 'ES', cuenca: 'ES', leon: 'ES',
  burgos: 'ES', valladolid: 'ES', pamplona: 'ES', almeria: 'ES', huelva: 'ES', jaen: 'ES', caceres: 'ES', merida: 'ES', tarragona: 'ES',
  girona: 'ES', lleida: 'ES', sitges: 'ES', marbella: 'ES', ronda: 'ES', teruel: 'ES', soria: 'ES', barcelona: 'ES', 'costa brava': 'ES',
  'costa del sol': 'ES', 'picos de europa': 'ES', 'sierra nevada': 'ES', 'cabo de gata': 'ES', doñana: 'ES', donana: 'ES', logrono: 'ES', vitoria: 'ES',
  // Europa
  portugal: 'PT', lisboa: 'PT', oporto: 'PT', porto: 'PT', madeira: 'PT', azores: 'PT', algarve: 'PT', francia: 'FR', niza: 'FR', lyon: 'FR',
  marsella: 'FR', burdeos: 'FR', provenza: 'FR', normandia: 'FR', bretana: 'FR', corcega: 'FR', biarritz: 'FR', 'costa azul': 'FR', estrasburgo: 'FR',
  'reino unido': 'GB', inglaterra: 'GB', escocia: 'GB', gales: 'GB', edimburgo: 'GB', manchester: 'GB', liverpool: 'GB', irlanda: 'IE', dublin: 'IE',
  alemania: 'DE', berlin: 'DE', munich: 'DE', hamburgo: 'DE', colonia: 'DE', frankfurt: 'DE', austria: 'AT', viena: 'AT', salzburgo: 'AT', tirol: 'AT',
  suiza: 'CH', zurich: 'CH', ginebra: 'CH', italia: 'IT', milan: 'IT', florencia: 'IT', toscana: 'IT', sicilia: 'IT', cerdena: 'IT', 'costa amalfitana': 'IT',
  amalfi: 'IT', turin: 'IT', bolonia: 'IT', verona: 'IT', 'lago de como': 'IT', dolomitas: 'IT', grecia: 'GR', santorini: 'GR', mykonos: 'GR', creta: 'GR',
  rodas: 'GR', corfu: 'GR', malta: 'MT', chipre: 'CY', croacia: 'HR', dubrovnik: 'HR', split: 'HR', zagreb: 'HR', eslovenia: 'SI', liubliana: 'SI',
  'paises bajos': 'NL', holanda: 'NL', rotterdam: 'NL', belgica: 'BE', bruselas: 'BE', brujas: 'BE', gante: 'BE', luxemburgo: 'LU', monaco: 'MC',
  andorra: 'AD', dinamarca: 'DK', copenhague: 'DK', suecia: 'SE', estocolmo: 'SE', noruega: 'NO', oslo: 'NO', fiordos: 'NO', finlandia: 'FI',
  helsinki: 'FI', islandia: 'IS', reikiavik: 'IS', polonia: 'PL', varsovia: 'PL', cracovia: 'PL', chequia: 'CZ', 'republica checa': 'CZ', praga: 'CZ',
  hungria: 'HU', budapest: 'HU', eslovaquia: 'SK', bratislava: 'SK', rumania: 'RO', bucarest: 'RO', bulgaria: 'BG', sofia: 'BG', serbia: 'RS',
  belgrado: 'RS', montenegro: 'ME', albania: 'AL', estonia: 'EE', tallin: 'EE', letonia: 'LV', riga: 'LV', lituania: 'LT', vilna: 'LT', rusia: 'RU',
  moscu: 'RU', 'san petersburgo': 'RU', ucrania: 'UA', georgia: 'GE', armenia: 'AM', turquia: 'TR', capadocia: 'TR', 'europa': 'EU',
  // América
  'estados unidos': 'US', eeuu: 'US', usa: 'US', miami: 'US', california: 'US', 'los angeles': 'US', 'san francisco': 'US', chicago: 'US', boston: 'US',
  washington: 'US', orlando: 'US', florida: 'US', texas: 'US', 'nueva orleans': 'US', 'costa oeste': 'US', seattle: 'US', alaska: 'US',
  canada: 'CA', toronto: 'CA', vancouver: 'CA', montreal: 'CA', quebec: 'CA', mexico: 'MX', 'ciudad de mexico': 'MX', cancun: 'MX', 'riviera maya': 'MX',
  tulum: 'MX', 'playa del carmen': 'MX', oaxaca: 'MX', yucatan: 'MX', cuba: 'CU', 'la habana': 'CU', varadero: 'CU', 'punta cana': 'DO',
  'republica dominicana': 'DO', 'puerto rico': 'PR', jamaica: 'JM', bahamas: 'BS', 'costa rica': 'CR', panama: 'PA', guatemala: 'GT', nicaragua: 'NI',
  honduras: 'HN', 'el salvador': 'SV', colombia: 'CO', bogota: 'CO', medellin: 'CO', cartagena: 'CO', 'cartagena de indias': 'CO', venezuela: 'VE',
  ecuador: 'EC', quito: 'EC', galapagos: 'EC', peru: 'PE', lima: 'PE', cusco: 'PE', cuzco: 'PE', bolivia: 'BO', 'la paz': 'BO', chile: 'CL',
  'santiago de chile': 'CL', 'isla de pascua': 'CL', atacama: 'CL', argentina: 'AR', 'buenos aires': 'AR', patagonia: 'AR', mendoza: 'AR', ushuaia: 'AR',
  uruguay: 'UY', montevideo: 'UY', paraguay: 'PY', brasil: 'BR', 'rio de janeiro': 'BR', 'sao paulo': 'BR', salvador: 'BR', iguazu: 'AR',
  // Asia y Oriente Medio
  japon: 'JP', tokio: 'JP', osaka: 'JP', hiroshima: 'JP', china: 'CN', pekin: 'CN', shanghai: 'CN', 'hong kong': 'HK', macao: 'MO', taiwan: 'TW',
  corea: 'KR', 'corea del sur': 'KR', seul: 'KR', tailandia: 'TH', bangkok: 'TH', phuket: 'TH', 'chiang mai': 'TH', vietnam: 'VN', hanoi: 'VN',
  'ho chi minh': 'VN', camboya: 'KH', 'angkor': 'KH', laos: 'LA', birmania: 'MM', indonesia: 'ID', filipinas: 'PH', singapur: 'SG', malasia: 'MY',
  'kuala lumpur': 'MY', india: 'IN', delhi: 'IN', rajastan: 'IN', goa: 'IN', nepal: 'NP', katmandu: 'NP', butan: 'BT', 'sri lanka': 'LK', dubai: 'AE',
  'abu dabi': 'AE', emiratos: 'AE', qatar: 'QA', doha: 'QA', oman: 'OM', jordania: 'JO', israel: 'IL', jerusalen: 'IL', libano: 'LB', uzbekistan: 'UZ',
  mongolia: 'MN',
  // África
  marruecos: 'MA', marrakech: 'MA', fez: 'MA', tanger: 'MA', tunez: 'TN', argelia: 'DZ', kenia: 'KE', tanzania: 'TZ', zanzibar: 'TZ', serengeti: 'TZ',
  sudafrica: 'ZA', 'ciudad del cabo': 'ZA', namibia: 'NA', botsuana: 'BW', senegal: 'SN', 'cabo verde': 'CV', mauricio: 'MU', seychelles: 'SC',
  madagascar: 'MG', etiopia: 'ET', uganda: 'UG', ruanda: 'RW', mozambique: 'MZ',
  // Los sitios emblemáticos de DEST_SIGHTS, para saber su país (zona y bandera del resumen)
  roma: 'IT', paris: 'FR', atenas: 'GR', venecia: 'IT', pisa: 'IT', napoles: 'IT', vaticano: 'VA', londres: 'GB', amsterdam: 'NL',
  'nueva york': 'US', 'new york': 'US', manhattan: 'US', 'las vegas': 'US', hollywood: 'US', hawai: 'US', 'gran canon': 'US',
  egipto: 'EG', 'el cairo': 'EG', giza: 'EG', petra: 'JO', laponia: 'FI', rovaniemi: 'FI', 'machu picchu': 'PE', agra: 'IN', 'taj mahal': 'IN',
  estambul: 'TR', kioto: 'JP', 'monte fuji': 'JP', maldivas: 'MV', bali: 'ID',
  // Oceanía
  australia: 'AU', sidney: 'AU', sydney: 'AU', melbourne: 'AU', 'nueva zelanda': 'NZ', fiyi: 'FJ', 'polinesia': 'PF', tahiti: 'PF', 'bora bora': 'PF',
};

const destNorm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9ñ]+/g, ' ').trim();
const flagEmoji = (cc) => (/^[A-Z]{2}$/.test(cc || '') ? String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)) : '');

// La entrada más larga que aparece como palabras enteras en el nombre
function destFind(dict, text) {
  const t = ` ${text} `;
  let best = null;
  for (const k of Object.keys(dict)) if ((!best || k.length > best.length) && t.includes(` ${destNorm(k)} `)) best = k;
  return best ? dict[best] : null;
}

// Emoji del destino a partir del nombre; '' si no hay nada en la lista (entonces se busca el país fuera)
function destEmoji(name, cc = '') {
  const t = destNorm(name);
  return destFind(DEST_KINDS, t) || destFind(DEST_SIGHTS, t) || flagEmoji(destFind(DEST_COUNTRIES, t) || '') || flagEmoji(cc);
}
const destCountry = (name) => destFind(DEST_COUNTRIES, destNorm(name)) || '';

// Lo que se pregunta al buscador: sin «viaje a», «escapada a»… y solo el primer sitio («Roma y Florencia» → «Roma»)
function destQuery(name) {
  return String(name || '')
    .replace(/^\s*(viaje|viajes|escapada|vacaciones|puente|fin de semana|finde|semana santa|verano|navidad(es)?|luna de miel|visita)\b[^a-záéíóúñ]*(a|en|por|de)?\s+/i, '')
    .split(/\s*(?:,|\/|\+|–|-|\by\b|\be\b|\(|:)\s*/i)[0].trim();
}
