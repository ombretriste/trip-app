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

// Sitios emblemáticos que no son ciudades (parajes, monumentos, regiones con icono propio)
const DEST_SIGHTS = {
  piramides: '🐪', egipto: '🐪', petra: '🐪', desierto: '🐪', sahara: '🐪', 'polo norte': '🎅', laponia: '🎅',
  'machu picchu': '🦙', 'taj mahal': '🕌', 'monte fuji': '🗻', 'sagrada familia': '🦎', vaticano: '⛪', 'gran canon': '🏜️',
  cataratas: '🌊', 'cataratas del niagara': '🌊', niagara: '🌊', hawai: '🌺', maldivas: '🏝️', bali: '🌴', angkor: '🛕', 'angkor wat': '🛕',
  'chichen itza': '🛕', stonehenge: '🗿', 'lago ness': '🦕', 'isla de pascua': '🗿', galapagos: '🐢', capadocia: '🎈',
  transilvania: '🧛', 'selva negra': '🌲', uyuni: '🧂', 'salar de uyuni': '🧂', serengeti: '🦁', yellowstone: '🦬',
  neuschwanstein: '🏰', 'mont saint michel': '🏰', versalles: '👑', 'cinque terre': '🌈', 'costa amalfitana': '🍋', toscana: '🌻',
  provenza: '💜', dolomitas: '🏔️', fiordos: '🛳️', lofoten: '🐟', 'bahia de ha long': '⛵', 'ha long': '⛵', meteora: '🪨',
  plitvice: '🏞️', 'lago bled': '🏞️', 'perito moreno': '🧊', 'el calafate': '🧊', patagonia: '🏔️', amazonas: '🌳', 'gran barrera': '🐠',
  'monte saint michel': '🏰', 'mont blanc': '🏔️', 'costa brava': '🏖️', 'costa del sol': '☀️', 'picos de europa': '🏔️', 'sierra nevada': '⛷️',
};

// Ciudades con icono propio: capitales de provincia y de comunidad de España, capitales de país y de región
// de Europa, ciudades más conocidas de Europa y del mundo. Formato: «nombre emoji» separados por comas,
// agrupados por país (código de dos letras: da la bandera de la esquina y la zona del viaje).
const DEST_CITY_LIST = {
  ES: `madrid 🐻, barcelona 🦎, sevilla 💃, valencia 🥘, zaragoza ⛪, malaga ☀️, murcia 🍋, palma ⛵, palma de mallorca ⛵, las palmas 🏖️,
    las palmas de gran canaria 🏖️, bilbao 🐶, alicante 🏖️, elche 🌴, cordoba 🕌, valladolid 🏛️, vigo 🦪, gijon ⚓, vitoria 🌳, vitoria gasteiz 🌳,
    a coruna 🌊, la coruna 🌊, coruna 🌊, granada 🏰, oviedo 🍏, santa cruz de tenerife 🌋, tenerife 🌋, pamplona 🐂, iruña 🐂, almeria 🤠,
    san sebastian 🍢, donostia 🍢, burgos 🛡️, santander ⛵, castellon 🍊, castello 🍊, albacete 🔪, logrono 🍷, badajoz 🌉, salamanca 🐸,
    huelva 🦐, lleida 🐌, lerida 🐌, tarragona 🏛️, leon 🦁, cadiz 🎭, jaen 🫒, ourense ♨️, orense ♨️, girona 🏘️, gerona 🏘️, lugo 🏛️,
    caceres 🏰, guadalajara 🌻, toledo ⚔️, ciudad real 🌬️, pontevedra 🐙, palencia 🌾, ceuta 🐟, melilla 🌿, avila 🧱, segovia 🐷, cuenca 🏚️,
    soria 🌲, teruel 💞, huesca 🏔️, merida 🏛️, santiago de compostela 🐚, santiago 🐚, zamora ⛪, ibiza 🎉, eivissa 🎉, mallorca 🏝️,
    menorca 🏝️, formentera 🏖️, lanzarote 🌋, gran canaria 🏜️, fuerteventura 🏄, la palma 🔭, la gomera 🌲, el hierro 🤿, benidorm 🏙️,
    marbella 🛥️, ronda 🌉, sitges 🌈, jerez 🐎, jerez de la frontera 🐎, ponferrada 🏰, cartagena 🏛️, torremolinos 🏖️, nerja 🏖️,
    cordoba andalucia 🕌, peniscola 🏰, altea 🎨, calpe 🪨, denia 🦐, conil 🏖️, sanlucar 🍷, ubeda 🏛️, baeza 🏛️, frigiliana 🏘️`,
  PT: `lisboa 🚋, oporto 🍷, porto 🍷, braga ⛪, coimbra 🎓, faro 🏖️, aveiro 🛶, evora 🏛️, funchal 🌺, madeira 🌺, azores 🐋, ponta delgada 🐋,
    sintra 🏰, guimaraes 🏰, viseu 🍇, leiria 🏰, setubal 🐬, viana do castelo 🌉, braganca 🏰, santarem 🐎, beja 🌾, cascais 🏖️,
    albufeira 🏖️, nazare 🌊, obidos 🍒`,
  FR: `paris 🗼, marsella ⚓, lyon 🦁, toulouse 🚀, tolosa 🚀, niza 🏖️, nantes 🐘, estrasburgo 🎄, montpellier ☀️, burdeos 🍷, lille 🏘️, rennes 🏘️,
    reims 🍾, dijon 🦉, orleans 🛡️, rouen ⛪, ruan ⛪, caen 🏰, tours 🍷, ajaccio 🏝️, corcega 🏝️, metz 🎨, grenoble 🏔️, annecy 🏞️,
    chamonix ⛷️, biarritz 🏄, carcasona 🏰, carcassonne 🏰, avinon 🌉, avignon 🌉, nimes 🏛️, arles 🎨, cannes 🎬, saint tropez 🛥️, lourdes 🙏,
    la rochelle ⚓, limoges 🍽️, clermont ferrand 🌋, besanzon ⌚, besancon ⌚, poitiers 🎢, amiens ⛪, brest ⚓, colmar 🏘️, pau 🏔️, bayona 🍫,
    bayonne 🍫, perpinan 🏰, aix en provence ☀️, saint malo 🏰, chartres ⛪, normandia 🐄, bretana 🥞, alsacia 🥨`,
  IT: `roma 🏛️, milan 👗, napoles 🍕, turin 🚗, palermo 🍊, genova 🌿, bolonia 🍝, florencia 🎨, bari 🫒, catania 🌋, venecia 🛶, verona 💘,
    trieste ☕, padua 🎓, pisa 🗼, cagliari 🏖️, perugia 🍫, ancona ⚓, l aquila 🦅, laquila 🦅, potenza 🏔️, catanzaro 🌶️, reggio calabria 🌶️,
    trento 🏔️, bolzano 🍎, aosta 🏔️, campobasso 🧀, siena 🐎, lucca 🎼, amalfi 🍋, sorrento 🍋, positano 🌅, capri 🏝️, rimini 🏖️, parma 🧀,
    modena 🏎️, matera 🪨, lecce ⛪, siracusa 🏛️, taormina 🎭, ravena 🎨, ravenna 🎨, bergamo 🏰, ferrara 🚲, pescara 🏖️, salerno ⛵,
    vicenza 🏛️, udine 🍷, mantua 🏰, brescia 🏛️, cerdena 🏝️, sicilia 🍋, san gimignano 🏰, assisi 🙏, asis 🙏, pompeya 🌋, sassari 🏝️`,
  DE: `berlin 🐻, munich 🍺, munchen 🍺, hamburgo ⚓, hamburg ⚓, colonia ⛪, koln ⛪, frankfurt 🏦, francfort 🏦, stuttgart 🚗, dusseldorf 🛍️,
    dresde 🏰, dresden 🏰, leipzig 🎼, hannover 🌳, hanover 🌳, nuremberg 🌭, nurnberg 🌭, bremen 🐓, potsdam 🏰, kiel ⛵, schwerin 🏰,
    magdeburgo ⛪, magdeburg ⛪, erfurt ⛪, maguncia 🍷, mainz 🍷, wiesbaden ♨️, saarbrucken 🏭, heidelberg 🏰, friburgo 🌲, freiburg 🌲,
    bonn 🎹, aquisgran ⛪, aachen ⛪, rothenburg 🏘️, weimar 📜, baden baden ♨️, lubeck 🍬, dortmund ⚽, bremerhaven ⚓`,
  AT: `viena 🎡, wien 🎡, salzburgo 🎼, salzburg 🎼, innsbruck ⛷️, graz 🏰, linz 🎨, klagenfurt 🏞️, bregenz 🎭, hallstatt 🏞️, eisenstadt 🍷,
    sankt polten 🏛️, st polten 🏛️`,
  CH: `zurich 🍫, ginebra ⛲, geneve ⛲, berna 🐻, bern 🐻, basilea 🎨, basel 🎨, lucerna 🌉, luzern 🌉, lausana 🏅, lausanne 🏅, lugano 🏞️,
    zermatt 🏔️, interlaken 🪂, st moritz ⛷️, saint moritz ⛷️, montreux 🎷, sion 🍷, neuchatel ⌚, friburgo suiza 🧀`,
  BE: `bruselas ⚛️, bruxelles ⚛️, brujas 🦢, brugge 🦢, gante 🏰, gent 🏰, amberes 💎, antwerpen 💎, lieja 🧇, liege 🧇, namur 🏰, mons 🐉,
    lovaina 🍺, leuven 🍺, hasselt 🍸, arlon 🏛️, ostende 🏖️`,
  NL: `amsterdam 🌷, rotterdam 🌉, la haya ⚖️, den haag ⚖️, utrecht 🚲, eindhoven 💡, groninga 🎓, groningen 🎓, maastricht 🍷, haarlem 🌷,
    delft 🏺, leiden 🎓, zwolle 🏛️, arnhem 🌉, den bosch 🍰, middelburgo ⛵, leeuwarden 🐄, assen 🏍️, lelystad ⛵, volendam 🧀, giethoorn 🛶`,
  LU: `luxemburgo 🏰`,
  GB: `londres 💂, london 💂, edimburgo 🏰, edinburgh 🏰, glasgow 🎶, manchester ⚽, liverpool 🎸, cardiff 🐉, belfast 🚢, oxford 🎓,
    cambridge 🚣, bath ♨️, york 🚂, brighton 🎡, bristol 🌉, inverness 🦕, windsor 👑, canterbury ⛪, birmingham 🏭, leeds 🏛️, newcastle 🌉,
    cornualles 🏖️, escocia 🏴, gales 🐉, highlands 🏔️, isla de skye 🏞️`,
  IE: `dublin 🍀, cork 🏰, galway 🎻, killarney 🏞️, limerick 📜`,
  DK: `copenhague 🧜‍♀️, aarhus 🌈, odense 📖, billund 🧱, legoland 🧱, aalborg 🍺`,
  SE: `estocolmo 👑, stockholm 👑, gotemburgo ⚓, goteborg ⚓, malmo 🏙️, uppsala 🎓, kiruna 🌌, visby 🏰`,
  NO: `oslo 😱, bergen 🏘️, tromso 🌌, stavanger 🏞️, trondheim ⛪, alesund 🏘️`,
  FI: `helsinki 🧖, rovaniemi 🎅, turku 🏰, tampere 🏭`,
  IS: `reikiavik 🌋, reykjavik 🌋`,
  PL: `varsovia 🎹, warszawa 🎹, cracovia 🐉, krakow 🐉, breslavia 🧙, wroclaw 🧙, gdansk 🚢, poznan 🐐, lodz 🎬, katowice 🎵, lublin 🏰,
    torun 🍪, szczecin ⚓, bydgoszcz 🛶, bialystok 🦬, rzeszow 🏰, kielce ⛰️, olsztyn 🏞️, opole 🎤, zakopane ⛷️, auschwitz 🕯️`,
  CZ: `praga 🕰️, praha 🕰️, brno 🏰, karlovy vary ♨️, cesky krumlov 🏰, plzen 🍺, pilsen 🍺, olomouc ⛪, ostrava 🏭, kutna hora 💀, liberec 🏔️`,
  SK: `bratislava 🏰, kosice ⛪`,
  HU: `budapest ♨️, debrecen ⛪, eger 🍷, pecs 🏛️, szeged 🌶️, tokaj 🍷`,
  RO: `bucarest 🏛️, brasov 🧛, bran 🧛, sibiu ⛪, cluj 🎶, cluj napoca 🎶, timisoara 🌹, constanta 🏖️`,
  BG: `sofia ⛪, plovdiv 🏛️, varna 🏖️, burgas 🏖️`,
  GR: `atenas 🏛️, tesalonica 🗼, salonica 🗼, santorini 🌅, mykonos 🌬️, miconos 🌬️, creta 🏝️, heraklion 🏛️, rodas 🏰, corfu 🏝️, delfos 🏛️,
    olimpia 🏅, nauplio 🏰, zante 🐢, zakynthos 🐢, naxos 🏝️, paros 🏝️, chania ⚓`,
  HR: `zagreb ❤️, dubrovnik 🏰, split 🏛️, zadar 🌅, pula 🏛️, hvar 🏝️, rovinj 🎨, korcula 🏰`,
  SI: `liubliana 🐉, ljubljana 🐉, bled 🏞️, piran ⛵`,
  RS: `belgrado 🏰, novi sad 🎶`,
  ME: `kotor 🏰, budva 🏖️, podgorica 🌉`,
  BA: `sarajevo 🕌, mostar 🌉`,
  MK: `skopje 🗿, ohrid 🏞️`,
  AL: `tirana 🎨, berat 🏘️, saranda 🏖️`,
  MT: `la valeta 🏰, valletta 🏰`,
  CY: `nicosia 🏛️, limasol 🏖️, pafos 🏛️, larnaca 🏖️`,
  EE: `tallin 🏰, tallinn 🏰, tartu 🎓`,
  LV: `riga 🎄`,
  LT: `vilna ⛪, vilnius ⛪, kaunas 🏰`,
  UA: `kiev ⛪, kyiv ⛪, odesa ⚓, odessa ⚓, leopolis ☕, lviv ☕`,
  RU: `moscu 🪆, san petersburgo 🏛️`,
  TR: `estambul 🕌, istanbul 🕌, ankara 🏛️, esmirna ⚓, izmir ⚓, antalya 🏖️, bodrum ⛵, efeso 🏛️, pamukkale ♨️, goreme 🎈, trebisonda 🏞️`,
  MC: `monaco 🏎️, montecarlo 🎰`,
  AD: `andorra la vella ⛷️`,
  US: `nueva york 🗽, new york 🗽, manhattan 🗽, los angeles 🎬, hollywood 🎬, san francisco 🌉, chicago 🏙️, miami 🌴, las vegas 🎰,
    washington 🏛️, boston 🦞, seattle ☕, nueva orleans 🎷, new orleans 🎷, orlando 🎢, honolulu 🌺, san diego 🐳, nashville 🤠, austin 🎸,
    houston 🚀, dallas 🐂, filadelfia 🔔, philadelphia 🔔, denver 🏔️, atlanta 🍑, detroit 🚗, key west 🌅, cayo hueso 🌅, maui 🌺,
    anchorage 🐻, salt lake city ⛷️, portland 🌲, phoenix 🌵, sedona 🌵, napa 🍷, palm springs 🌴, aspen ⛷️`,
  CA: `toronto 🍁, vancouver 🏔️, montreal 🥯, quebec 🏰, ottawa 🍁, banff 🏞️, calgary 🤠, whistler ⛷️`,
  MX: `ciudad de mexico 🌮, cdmx 🌮, cancun 🏖️, tulum 🏛️, playa del carmen 🌴, oaxaca 💀, puerto vallarta 🌅, los cabos 🐋, cabo san lucas 🐋,
    monterrey ⛰️, san miguel de allende ⛪, guanajuato 🎨, acapulco 🏖️, cozumel 🤿, holbox 🦩, bacalar 🛶, puebla 🌶️`,
  CU: `la habana 🚗, habana 🚗, varadero 🏖️, vinales 🚬, cayo coco 🏖️`,
  DO: `punta cana 🌴, santo domingo ⛪, samana 🐋, bayahibe 🏖️`,
  PR: `san juan de puerto rico 🏰`,
  JM: `montego bay 🌴, kingston 🎶, negril 🌅`,
  BS: `nassau 🏝️`,
  PA: `ciudad de panama 🚢, canal de panama 🚢, bocas del toro 🏝️, san blas 🏝️`,
  CR: `san jose de costa rica 🌋, tortuguero 🐢, monteverde 🌳, manuel antonio 🐒`,
  GT: `antigua guatemala 🌋, tikal 🛕`,
  CO: `bogota ☕, medellin 🌸, cartagena de indias 🏰, cali 💃, santa marta 🏖️, san andres 🏝️`,
  PE: `lima 🐟, cusco ⛰️, cuzco ⛰️, arequipa 🌋, puno 🛶, titicaca 🛶, lago titicaca 🛶, nazca 🗿`,
  EC: `quito ⛪, guayaquil 🌊, cuenca ecuador ⛪`,
  BO: `la paz 🚡, sucre ⛪`,
  CL: `santiago de chile 🏔️, valparaiso 🎨, atacama 🌌, san pedro de atacama 🌌, puerto natales 🏔️, torres del paine 🏔️, punta arenas 🐧`,
  AR: `buenos aires 💃, mendoza 🍷, ushuaia 🐧, bariloche 🍫, iguazu 🌊, cordoba argentina ⛪, puerto madryn 🐋`,
  UY: `montevideo 🧉, punta del este 🏖️, colonia del sacramento 🏘️`,
  BR: `rio de janeiro 🎉, sao paulo 🏙️, salvador de bahia 🥁, florianopolis 🏄, manaos 🌳, brasilia 🏛️, fortaleza 🏖️, recife 🏖️,
    foz do iguacu 🌊, paraty ⛵, buzios 🏖️, fernando de noronha 🐢`,
  VE: `caracas 🏔️, isla margarita 🏝️, los roques 🏝️`,
  JP: `tokio 🗼, tokyo 🗼, kioto ⛩️, kyoto ⛩️, osaka 🏯, hiroshima 🕊️, nara 🦌, sapporo ❄️, nikko ⛩️, hakone ♨️, kanazawa 🏯, okinawa 🏝️`,
  CN: `pekin 🏮, beijing 🏮, shanghai 🥟, xian 🗿, chengdu 🐼, guilin ⛰️, hangzhou 🍵`,
  HK: `hong kong 🌃`, MO: `macao 🎰, macau 🎰`, TW: `taipei 🧋`,
  KR: `seul 🏯, seoul 🏯, busan 🏖️, jeju 🌋`,
  TH: `bangkok 🛺, chiang mai 🐘, phuket 🏝️, krabi 🧗, koh samui 🥥, ko samui 🥥, koh phi phi 🏝️, ayutthaya 🛕, pattaya 🏖️`,
  VN: `hanoi 🍜, ho chi minh 🛵, saigon 🛵, hoi an 🏮, hue 🏯, da nang 🌉, sapa 🌾`,
  KH: `siem reap 🛕, phnom penh 🛕`, LA: `luang prabang 🛕, vientian 🛕`,
  SG: `singapur 🦁, singapore 🦁`, MY: `kuala lumpur 🏙️, penang 🍜, langkawi 🏝️`,
  ID: `yakarta 🏙️, jakarta 🏙️, ubud 🐒, lombok 🏝️, komodo 🦎, gili 🏝️, yogyakarta 🛕`,
  PH: `manila 🏙️, palawan 🏝️, el nido 🏝️, boracay 🏖️, cebu 🏝️`,
  IN: `delhi 🛕, nueva delhi 🛕, bombay 🎬, mumbai 🎬, agra 🕌, jaipur 🐘, goa 🏖️, varanasi 🪔, benares 🪔, udaipur 🏰, kerala 🌴, jodhpur 🏰`,
  NP: `katmandu 🛕, kathmandu 🛕, pokhara 🏔️`, LK: `colombo 🐘, kandy 🛕`, MV: `male 🏝️`,
  AE: `dubai 🏙️, abu dabi 🕌, abu dhabi 🕌`, QA: `doha 🏙️`, OM: `mascate 🕌, muscat 🕌`,
  JO: `amman 🏛️, wadi rum 🏜️`, IL: `jerusalen 🕍, tel aviv 🏖️`, LB: `beirut 🌲`, UZ: `samarcanda 🕌`,
  EG: `el cairo 🐪, cairo 🐪, giza 🐪, luxor 🛕, asuan ⛵, alejandria ⚓, hurghada 🤿, sharm el sheij 🤿`,
  MA: `marrakech 🕌, marrakesh 🕌, fez 🏺, casablanca 🎬, tanger ⛵, chefchaouen 💙, rabat 🏛️, essaouira 🌊, merzouga 🐪, agadir 🏖️`,
  TN: `tunez 🏛️, djerba 🏝️`, KE: `nairobi 🦒, mombasa 🏖️, masai mara 🦁`,
  TZ: `zanzibar 🏝️, arusha 🦒, kilimanjaro 🏔️`,
  ZA: `ciudad del cabo ⛰️, cape town ⛰️, johannesburgo 💎, kruger 🐘, durban 🏄`,
  SN: `dakar 🥁`, NA: `windhoek 🏜️, sossusvlei 🏜️`, CV: ` praia 🏖️`, MU: `port louis 🏝️`,
  AU: `sidney 🦘, sydney 🦘, melbourne ☕, brisbane 🐨, perth 🌅, cairns 🐠, adelaida 🍷, uluru 🪨`,
  NZ: `auckland ⛵, queenstown 🪂, wellington 🌬️, rotorua ♨️`,
  PF: `papeete 🌺, bora bora 🏝️, tahiti 🌺`,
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

// Ciudades: { nombre normalizado: [emoji, país] }
const DEST_CITIES = {};
for (const [cc, list] of Object.entries(DEST_CITY_LIST)) {
  for (const item of list.split(',')) {
    const it = item.trim();
    const sp = it.lastIndexOf(' ');
    if (sp > 0) DEST_CITIES[it.slice(0, sp)] = [it.slice(sp + 1), cc];
  }
}

// La entrada más larga que aparece como palabras enteras en el nombre («santiago de chile» antes que
// «santiago»). Las claves se normalizan una sola vez por diccionario.
const destKeys = new Map();
function destFind(dict, text) {
  if (!destKeys.has(dict)) destKeys.set(dict, Object.keys(dict).map((k) => [destNorm(k), k]).sort((x, y) => y[0].length - x[0].length));
  const t = ` ${text} `;
  for (const [nk, k] of destKeys.get(dict)) if (t.includes(` ${nk} `)) return dict[k];
  return null;
}

// Emoji del destino a partir del nombre; '' si no hay nada en la lista (entonces se busca el país fuera).
// Orden: tipo de viaje, sitio emblemático, ciudad con icono propio, bandera del país.
function destEmoji(name, cc = '') {
  const t = destNorm(name);
  return destFind(DEST_KINDS, t) || destFind(DEST_SIGHTS, t) || destFind(DEST_CITIES, t)?.[0]
    || flagEmoji(destFind(DEST_COUNTRIES, t) || '') || flagEmoji(cc);
}
// País del destino (ciudad primero: «Córdoba» es España, «Córdoba Argentina» no)
function destCountry(name) {
  const t = destNorm(name);
  return destFind(DEST_CITIES, t)?.[1] || destFind(DEST_COUNTRIES, t) || '';
}
const isFlagEmoji = (e) => /[\u{1F1E6}-\u{1F1FF}]{2}/u.test(e || '');

// Nombres de ciudad que también son palabras corrientes («sal», «río», «tomar», «tarifa»…) no están en la lista a propósito.

// Lo que se pregunta al buscador: sin «viaje a», «escapada a»… y solo el primer sitio («Roma y Florencia» → «Roma»)
function destQuery(name) {
  return String(name || '')
    .replace(/^\s*(viaje|viajes|escapada|vacaciones|puente|fin de semana|finde|semana santa|verano|navidad(es)?|luna de miel|visita)\b[^a-záéíóúñ]*(a|en|por|de)?\s+/i, '')
    .split(/\s*(?:,|\/|\+|–|-|\by\b|\be\b|\(|:)\s*/i)[0].trim();
}
