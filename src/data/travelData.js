// ============================================================
// TravelBuddy AI — 30 Countries × 10+ Places Each
// Real coordinates, descriptions, costs, best seasons
// ============================================================

import { getRealItineraryForPlace } from './realWorldItineraryData.js'

export const INDIAN_CITIES = [
  { name: 'Mumbai',    iata: 'BOM', label: 'Mumbai (BOM)',        lat: 19.0896, lon: 72.8656 },
  { name: 'Delhi',     iata: 'DEL', label: 'New Delhi (DEL)',     lat: 28.5562, lon: 77.1000 },
  { name: 'Bengaluru', iata: 'BLR', label: 'Bengaluru (BLR)',     lat: 13.1986, lon: 77.7066 },
  { name: 'Chennai',   iata: 'MAA', label: 'Chennai (MAA)',       lat: 12.9941, lon: 80.1709 },
  { name: 'Kolkata',   iata: 'CCU', label: 'Kolkata (CCU)',       lat: 22.6547, lon: 88.4467 },
  { name: 'Hyderabad', iata: 'HYD', label: 'Hyderabad (HYD)',     lat: 17.2403, lon: 78.4294 },
  { name: 'Pune',      iata: 'PNQ', label: 'Pune (PNQ)',          lat: 18.5822, lon: 73.9197 },
  { name: 'Ahmedabad', iata: 'AMD', label: 'Ahmedabad (AMD)',     lat: 23.0772, lon: 72.6347 },
  { name: 'Kochi',     iata: 'COK', label: 'Kochi (COK)',          lat: 10.1518, lon: 76.3930 },
  { name: 'Goa',       iata: 'GOI', label: 'Goa (GOI)',            lat: 15.3800, lon: 73.8314 },
]

// p = place helper (international)
const p = (name, iata, type, desc, bestTime, avgCostPerDay, lat, lon, unsplash = '') => ({
  name, iata, type, desc, bestTime, avgCostPerDay, lat, lon,
  image: `https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=600&q=80`,
  unsplash: unsplash || `${name.toLowerCase().replace(/ /g, '-')},travel`,
  bookingUrl: `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(name)}`,
  mapsUrl: `https://www.google.com/maps/search/${encodeURIComponent(name + ' ' + type)}`,
  tripAdvisorUrl: `https://www.tripadvisor.com/Search?q=${encodeURIComponent(name)}`,
  klookUrl: `https://www.klook.com/en-IN/search/?query=${encodeURIComponent(name)}`,
})

// pi = Indian place helper with Indian-specific booking links
const pi = (name, iata, type, desc, bestTime, avgCostPerDay, lat, lon) => ({
  name, iata, type, desc, bestTime, avgCostPerDay, lat, lon,
  image: `https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600&q=80`,
  unsplash: `${name.toLowerCase().replace(/ /g, '-')},india`,
  bookingUrl:       `https://www.makemytrip.com/hotels/hotel-listing/?city=${encodeURIComponent(name)}`,
  oyoUrl:           `https://www.oyorooms.com/${name.toLowerCase().replace(/ /g, '-')}/`,
  mapsUrl:          `https://www.google.com/maps/search/${encodeURIComponent(name + ' attractions')}`,
  tripAdvisorUrl:   `https://www.tripadvisor.in/Search?q=${encodeURIComponent(name)}`,
  klookUrl:         `https://www.klook.com/en-IN/search/?query=${encodeURIComponent(name)}`,
  irctcUrl:         `https://www.irctc.co.in/nget/train-search`,
  redBusUrl:        `https://www.redbus.in/bus-tickets/${name.toLowerCase().replace(/ /g, '-')}`,
  zomatoUrl:        `https://www.zomato.com/${name.toLowerCase().replace(/ /g, '-')}/restaurants`,
  makemytripFlights:`https://www.makemytrip.com/flights/`,
  isIndian: true,
})

export const WORLD_DESTINATIONS = {

  Japan: {
    flag: '🇯🇵', region: 'Asia', currency: 'JPY (¥)', language: 'Japanese',
    timezone: 'JST (UTC+9)', visa: 'Visa-free for Indian passport (30 days)',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=900&q=80',
    centerLat: 35.6762, centerLon: 139.6503,
    popular: [
      p('Tokyo','NRT','City','Neon-lit megacity blending ultramodern and ancient — Shibuya crossing, Senso-ji temple, Akihabara electronics district.','Mar–May, Sep–Nov',120,35.6762,139.6503),
      p('Kyoto','ITM','Culture','Imperial capital of Japan — 1,600 Buddhist temples, Fushimi Inari torii gates, Arashiyama bamboo grove and geisha districts.','Apr, Nov',95,35.0116,135.7681),
      p('Osaka','KIX','Food & City','Japan\'s kitchen — Dotonbori street food, Osaka Castle, Kuromon Market and legendary takoyaki.','Mar–May, Sep–Nov',90,34.6937,135.5023),
      p('Hiroshima','HIJ','History','Peace Memorial Park and atomic dome alongside the serene floating torii of Miyajima Island.','Apr, Oct–Nov',80,34.3853,132.4553),
      p('Nara','ITM','Nature','Wild deer roam freely around 8th-century Todai-ji temple housing Japan\'s largest bronze Buddha.','Apr, Nov',65,34.6851,135.8048),
      p('Hokkaido','CTS','Nature','Snow festivals in Sapporo, lavender fields of Furano, fresh seafood and world-class ski resorts.','Dec–Mar (ski), Jul–Aug (flowers)',100,43.0646,141.3468),
    ],
    underrated: [
      p('Kanazawa','KMQ','Hidden Gem','Little Kyoto — Kenroku-en garden ranked Japan\'s finest, samurai & geisha districts, Omicho fish market.','May, Oct',75,36.5613,136.6562),
      p('Hakone','NRT','Scenic','Mt Fuji views, open-air sculpture museum, volcanic valley Owakudani and hot-spring ryokan stays.','Oct–Nov',85,35.2322,139.1069),
      p('Nikko','NRT','Temples','Lavish Toshogu shrine complex in cedar forest — a UNESCO World Heritage baroque masterpiece.','May, Oct',70,36.7198,139.6983),
      p('Kamakura','NRT','History','Giant bronze Daibutsu Buddha, Zen temples and surfable beaches just 1 hour from Tokyo.','Mar–May, Oct',60,35.3193,139.5467),
    ],
  },

  Thailand: {
    flag: '🇹🇭', region: 'Southeast Asia', currency: 'THB (฿)', language: 'Thai',
    timezone: 'ICT (UTC+7)', visa: 'Visa-free on arrival (30 days) for Indian passport',
    image: 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=900&q=80',
    centerLat: 13.7563, centerLon: 100.5018,
    popular: [
      p('Bangkok','BKK','City','Grand Palace, Wat Pho, Chatuchak market, Chao Phraya river and rooftop bars above the skyline.','Nov–Feb',65,13.7563,100.5018),
      p('Chiang Mai','CNX','Culture','300 temples, elephant sanctuaries, night bazaar, hill tribe treks and Thai cooking classes.','Nov–Feb',55,18.7883,98.9853),
      p('Phuket','HKT','Beach','Thailand\'s largest island — Patong Beach, Phi Phi Islands, Big Buddha and snorkelling reefs.','Nov–Apr',75,7.8804,98.3923),
      p('Koh Samui','USM','Island','Coconut-fringed beaches, luxury resorts, Ang Thong National Marine Park and Big Buddha temple.','Dec–Apr',80,9.5120,100.0136),
      p('Chiang Rai','CEI','Art','White Temple Wat Rong Khun, Blue Temple, Golden Triangle and hill tribe villages near Myanmar border.','Nov–Feb',50,19.9105,99.8406),
      p('Krabi','KBV','Coastal','Towering limestone karsts, Railay Beach (accessible only by boat), Tiger Cave Temple and clear waters.','Nov–Apr',65,8.0863,98.9063),
    ],
    underrated: [
      p('Pai','PYY','Hidden Gem','Mountain hippie town near Myanmar — waterfalls, hot springs, rice fields and laid-back cafes.','Nov–Feb',35,19.3576,98.4418),
      p('Ayutthaya','BKK','History','Ancient Siamese capital with hundreds of ruined temples — headless Buddha statues and bike tours.','Nov–Feb',40,14.3692,100.5877),
      p('Khao Yai','BKK','Wildlife','UNESCO national park — elephant herds, hornbills, gibbons and Jurassic-park-like jungle.','Nov–May',45,14.4087,101.3747),
      p('Kanchanaburi','BKK','History','WWII Bridge over River Kwai, Erawan Seven-Tier Waterfall and jungle rafting on the Kwai Noi river.','Nov–Feb',40,14.0227,99.5328),
    ],
  },

  Italy: {
    flag: '🇮🇹', region: 'Europe', currency: 'EUR (€)', language: 'Italian',
    timezone: 'CET (UTC+1)', visa: 'Schengen visa required (~€80)',
    image: 'https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?w=900&q=80',
    centerLat: 41.9028, centerLon: 12.4964,
    popular: [
      p('Rome','FCO','History','Colosseum, Vatican City, Sistine Chapel, Trevi Fountain — the Eternal City at every turn.','Apr–Jun, Sep–Oct',130,41.9028,12.4964),
      p('Venice','VCE','Iconic','No roads, only canals — gondola rides, Doge\'s Palace, Rialto Bridge and no crowds in winter.','Apr–Jun, Sep–Oct',160,45.4408,12.3155),
      p('Florence','FLR','Art','Uffizi Gallery, Brunelleschi\'s Duomo, Michelangelo\'s David and Oltrarno artisan workshops.','Apr–Jun, Sep–Oct',120,43.7696,11.2558),
      p('Amalfi Coast','NAP','Scenic','Clifftop pastel villages, lemon groves above turquoise water and convertible drives along SS163.','May–Sep',160,40.6340,14.6027),
      p('Cinque Terre','PSA','Coastal','Five colourful fishing villages connected by cliffside hiking trails above the Ligurian sea.','May–Sep',110,44.1272,9.7038),
      p('Sicily','CTA','Island','Greek temples at Agrigento, Mount Etna, Baroque Noto, street food markets and arancini.','Apr–Jun, Sep–Oct',90,37.5990,14.0154),
    ],
    underrated: [
      p('Bologna','BLQ','Food','Real tagliatelle al ragù, medieval porticoes, two ancient towers, zero tourists. Food capital of Italy.','Apr–Jun, Sep',85,44.4949,11.3426),
      p('Matera','NAP','Ancient','Sassi cave dwellings — one of the world\'s oldest inhabited cities, now home to luxury cave hotels.','Apr–Jun, Sep–Oct',90,40.6664,16.6043),
      p('Orvieto','FCO','Hidden Gem','Clifftop medieval town, magnificent Gothic Duomo, underground Etruscan caves, Orvieto Classico wine.','May–Oct',75,42.7185,12.1112),
      p('Lecce','BDS','Architecture','Baroque capital of the south — golden limestone churches, olive groves and Adriatic day trips.','May–Sep',70,40.3516,18.1750),
    ],
  },

  France: {
    flag: '🇫🇷', region: 'Europe', currency: 'EUR (€)', language: 'French',
    timezone: 'CET (UTC+1)', visa: 'Schengen visa required (~€80)',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=900&q=80',
    centerLat: 48.8566, centerLon: 2.3522,
    popular: [
      p('Paris','CDG','City','Eiffel Tower, Louvre, Musée d\'Orsay, Seine walks, croissants and couture boutiques on Rue du Faubourg.','Apr–Jun, Sep–Oct',170,48.8566,2.3522),
      p('Nice','NCE','Coastal','French Riviera — Promenade des Anglais, Matisse Museum, Vieux-Nice market and Monaco day trips.','May–Sep',140,43.7102,7.2620),
      p('Lyon','LYS','Gastronomy','Food capital of France — traboules secret passages, bouchon restaurants, UNESCO Old Town.','May–Sep',100,45.7640,4.8357),
      p('Bordeaux','BOD','Wine','18th-century UNESCO city, La Cité du Vin museum, Médoc wine châteaux and oysters at Arcachon.','May–Sep',105,44.8378,-0.5792),
      p('Strasbourg','SXB','Culture','Franco-German crossroads — Gothic cathedral, European Parliament buildings and best Christmas market.','Dec, Jun–Sep',95,48.5734,7.7521),
      p('Marseille','MRS','Coastal','France\'s oldest city — Vieux-Port, Calanques cliffs, bouillabaisse and MuCEM museum.','May–Sep',100,43.2965,5.3698),
    ],
    underrated: [
      p('Colmar','BSL','Fairytale','Half-timbered Alsatian village straight from a Disney film — canals, wine route and flower boxes.','Dec, Apr–Jun',90,48.0794,7.3589),
      p('Annecy','LYS','Nature','Alps lake town — medieval castle, turquoise water, paragliding and cycling around Lac d\'Annecy.','Jun–Sep',95,45.8992,6.1294),
      p('Mont Saint-Michel','CDG','Wonder','Tidal island abbey rising from sea mist — one of France\'s most dramatic architectural sights.','Apr–Sep',80,48.6361,-1.5115),
      p('Provence','MRS','Countryside','Lavender fields, ochre villages of Luberon, Avignon papal palace and Pont du Gard aqueduct.','Jun–Jul',90,43.9493,5.0480),
    ],
  },

  Greece: {
    flag: '🇬🇷', region: 'Europe', currency: 'EUR (€)', language: 'Greek',
    timezone: 'EET (UTC+2)', visa: 'Schengen visa required (~€80)',
    image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=900&q=80',
    centerLat: 37.9838, centerLon: 23.7275,
    popular: [
      p('Santorini','JTR','Island','Caldera sunsets from Oia, whitewashed houses with blue domes, volcanic beaches — the icon of Greece.','May–Oct',160,36.3932,25.4615),
      p('Athens','ATH','History','Acropolis Parthenon, Ancient Agora, Plaka neighbourhood, National Archaeological Museum.','Apr–Jun, Sep–Oct',100,37.9838,23.7275),
      p('Mykonos','JMK','Party','Windmills, Little Venice, cosmopolitan beach clubs and endless nightlife in the Cyclades.','Jun–Sep',200,37.4467,25.3289),
      p('Crete','HER','Island','Samaria Gorge hike, Minoan Knossos palace, Balos lagoon, Elafonisi pink beach and incredible food.','Apr–Jun, Sep–Oct',90,35.2401,24.8093),
      p('Rhodes','RHO','Medieval','Walled medieval Old Town (UNESCO), Lindos Acropolis above a perfect bay, 300 days of sunshine.','May–Oct',100,36.4341,28.2176),
      p('Corfu','CFU','Island','Venetian Old Town (UNESCO), Paleokastritsa blue grottos, olive groves and Ionian sea swimming.','May–Sep',110,39.6243,19.9217),
    ],
    underrated: [
      p('Meteora','VOL','Wonder','Byzantine monasteries balanced impossibly on giant rock pillars — most dramatic views in Greece.','Apr–Jun, Sep–Oct',65,39.7217,21.6306),
      p('Thessaloniki','SKG','City','Byzantine churches, Ottoman-era bazaars, best food in Greece, White Tower and zero tourists.','Apr–Jun, Sep–Oct',70,40.6401,22.9444),
      p('Nafplio','ATH','Town','First capital of modern Greece — Venetian fortress, pastel Ottoman-era mansions and romantic cobblestones.','Apr–Jun, Sep–Oct',80,37.5675,22.8016),
      p('Zakynthos','ZTH','Nature','Navagio Shipwreck Beach (most photographed in Greece), Blue Caves sea kayaking and loggerhead turtles.','May–Sep',90,37.7902,20.9009),
    ],
  },

  Spain: {
    flag: '🇪🇸', region: 'Europe', currency: 'EUR (€)', language: 'Spanish',
    timezone: 'CET (UTC+1)', visa: 'Schengen visa required (~€80)',
    image: 'https://images.unsplash.com/photo-1543783207-ec64e4d95325?w=900&q=80',
    centerLat: 40.4168, centerLon: -3.7038,
    popular: [
      p('Barcelona','BCN','City','Gaudí\'s Sagrada Família, Park Güell, Las Ramblas, Gothic Quarter, Barceloneta beach and tapas.','May–Jun, Sep–Oct',140,41.3851,2.1734),
      p('Madrid','MAD','City','Prado Museum, Reina Sofía, Retiro Park, Plaza Mayor, flamenco shows and world\'s oldest restaurant.','May–Jun, Sep–Oct',120,40.4168,-3.7038),
      p('Seville','SVQ','Culture','Alcázar palace, Giralda tower, flamenco in Triana, Holy Week processions and orange-blossom streets.','Mar–May, Oct',100,37.3891,-5.9845),
      p('Granada','GRX','History','Alhambra palace gardens, Sacromonte caves, Albaicín Moorish quarter and free tapas with every drink.','Mar–May, Sep–Oct',90,37.1773,-3.5986),
      p('Valencia','VLC','City','City of Arts & Sciences, real paella on the beach, Feria de Julio fireworks and Mercado Central.','Mar–Jun, Sep–Nov',95,39.4699,-0.3763),
      p('San Sebastián','EAS','Food','World\'s highest concentration of Michelin stars, pintxos bars in the old town, La Concha beach.','Jun–Sep',160,43.3183,-1.9812),
    ],
    underrated: [
      p('Toledo','MAD','Medieval','Medieval walled city — El Greco paintings, Jewish quarter, Moorish mosques and Gothic cathedral.','Mar–Jun, Sep–Oct',70,39.8628,-4.0273),
      p('Ronda','AGP','Scenic','Dramatic clifftop city split by El Tajo gorge, Puente Nuevo bridge and birthplace of bullfighting.','Apr–Jun, Sep–Oct',75,36.7465,-5.1611),
      p('Ibiza','IBZ','Party & Nature','Party capital — but also hippy markets, Ses Salines flamingo reserve and Santa Eulalia calm coves.','May–Sep',180,38.9067,1.4206),
      p('Bilbao','BIO','Art','Guggenheim Museum, Pintxos bars in Casco Viejo, Azkuna Zentroa and reinvented industrial waterfront.','Jun–Sep',110,43.2630,-2.9350),
    ],
  },

  Turkey: {
    flag: '🇹🇷', region: 'Middle East / Europe', currency: 'TRY (₺)', language: 'Turkish',
    timezone: 'TRT (UTC+3)', visa: 'e-Visa required ($54) for Indian passport',
    image: 'https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?w=900&q=80',
    centerLat: 39.9334, centerLon: 32.8597,
    popular: [
      p('Istanbul','IST','City','Hagia Sophia, Blue Mosque, Grand Bazaar, Bosphorus cruise and baklava in Sultanahmet.','Apr–Jun, Sep–Oct',90,41.0082,28.9784),
      p('Cappadocia','ASR','Wonder','Hot-air balloon rides over fairy chimneys, underground cities, cave hotels and 1,000-year-old frescoes.','Apr–Jun, Sep–Nov',100,38.6431,34.8289),
      p('Pamukkale','DLM','Nature','Dazzling white calcium terraces, Roman Hierapolis ruins, thermal pools and cotton castle landscape.','Apr–Oct',65,37.9208,29.1247),
      p('Antalya','AYT','Coastal','Turkish Riviera — turquoise water, Düden Waterfalls, Aspendos Roman theatre and old Kaleiçi harbour.','Apr–Oct',80,36.8969,30.7133),
      p('Ephesus','ADB','Ancient','Remarkably preserved Greek-Roman city — Library of Celsus, amphitheatre and House of the Virgin Mary.','Mar–Jun, Sep–Nov',70,37.9394,27.3417),
      p('Bodrum','BJV','Coastal','Aegean resort with Castle of St Peter, vibrant marina, turquoise gulet cruises and nightlife.','May–Sep',120,37.0344,27.4305),
    ],
    underrated: [
      p('Fethiye','DLM','Nature','Blue Lagoon Ölüdeniz, Saklikent canyon, Butterfly Valley and 12-island boat trips on turquoise sea.','May–Sep',75,36.6219,29.1157),
      p('Trabzon','TZX','Nature','Sumela Monastery carved into cliffside, Uzungöl mountain lake, hazelnut orchards and Black Sea coast.','Jun–Sep',55,41.0015,39.7178),
      p('Mardin','MQM','History','Ancient Syrian Christian city with honey-coloured stone houses cascading down a hilltop — unique in Turkey.','Mar–Jun, Sep–Nov',50,37.3113,40.7245),
      p('Konya','KYA','Spiritual','Rumi\'s Mevlana Museum, whirling dervish ceremonies and Seljuk-era caravanserais on the Silk Road.','Apr–Jun, Sep–Nov',45,37.8713,32.4846),
    ],
  },

  Morocco: {
    flag: '🇲🇦', region: 'Africa', currency: 'MAD (Dh)', language: 'Arabic / French / Berber',
    timezone: 'WET (UTC+1)', visa: 'Visa-free for Indian passport (90 days)',
    image: 'https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?w=900&q=80',
    centerLat: 31.7917, centerLon: -7.0926,
    popular: [
      p('Marrakech','RAK','City','Djemaa el-Fna square, labyrinthine Medina souks, Bahia Palace, Majorelle Garden and hammam rituals.','Oct–Apr',60,31.6295,-7.9811),
      p('Fez','FEZ','Medina','World\'s largest medieval medina (UNESCO) — tanneries, ancient madrasa, hand-dyed leather and spice souks.','Oct–Apr',55,34.0181,-5.0078),
      p('Chefchaouen','TNG','Blue City','Morocco\'s blue-painted mountain town — photogenic blue streets, hiking to God\'s Bridge waterfall.','Mar–May, Sep–Nov',45,35.1688,-5.2690),
      p('Sahara Desert','OZZ','Adventure','Erg Chebbi dunes at Merzouga — camel trekking at sunset, Berber camp overnight, shooting stars.','Oct–Apr',80,31.0837,-4.0120),
      p('Casablanca','CMN','City','Hassan II Mosque (3rd largest mosque on earth), Art Deco Corniche, Rick\'s Café and cosmopolitan dining.','Year-round',65,33.5731,-7.5898),
      p('Essaouira','OZZ','Coastal','Windswept Atlantic fishing port, blue boats, gnawa music, rampart walks and world-class windsurfing.','Apr–Sep',50,31.5085,-9.7595),
    ],
    underrated: [
      p('Meknes','FEZ','Imperial','Morocco\'s forgotten imperial city — massive Bab Mansour gate, Roman Volubilis ruins, medina without tourists.','Oct–Apr',40,33.8935,-5.5547),
      p('Dades Gorge','OZZ','Nature','Valley of a Thousand Kasbahs — dramatic red cliff canyon, rose fields, Todra Gorge nearby.','Mar–May, Sep–Nov',45,31.4084,-5.9802),
      p('Tangier','TNG','City','Gateway between Africa and Europe — Beat Generation history, Cap Spartel, Cave of Hercules, Medina.','Apr–Jun, Sep–Oct',55,35.7595,-5.8340),
      p('Ouarzazate','OZZ','Film','Gateway to the Sahara — film studios where Game of Thrones and Gladiator were shot, Aït Benhaddou ksar.','Oct–Apr',50,30.9188,-6.8936),
    ],
  },

  Vietnam: {
    flag: '🇻🇳', region: 'Southeast Asia', currency: 'VND (₫)', language: 'Vietnamese',
    timezone: 'ICT (UTC+7)', visa: 'e-Visa required ($25) for Indian passport',
    image: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=900&q=80',
    centerLat: 14.0583, centerLon: 108.2772,
    popular: [
      p('Hanoi','HAN','City','Old Quarter\'s French colonial streets, Hoan Kiem Lake, Ho Chi Minh Mausoleum, egg coffee and pho.','Oct–Apr',45,21.0285,105.8542),
      p('Ha Long Bay','HAN','Wonder','UNESCO Bay with 1,600 limestone islands — overnight junks, kayaking sea caves, floating villages.','Oct–Apr',90,20.9101,107.1839),
      p('Hoi An','DAD','Culture','UNESCO Ancient Town — silk lanterns, centuries-old merchant houses, White Rose dumplings, tailors.','Feb–Jul',50,15.8801,108.3380),
      p('Ho Chi Minh City','SGN','City','Cu Chi Tunnels, War Remnants Museum, Ben Thanh Market, rooftop bars and motorbike chaos.','Dec–Apr',55,10.8231,106.6297),
      p('Sapa','HAN','Trekking','Rice terrace hills of Muong Hoa Valley, ethnic minority villages (H\'mong, Dao) and Fansipan peak.','Mar–May, Sep–Nov',50,22.3364,103.8438),
      p('Hue','HUI','History','Imperial Citadel, royal tombs on the Perfume River, Thien Mu Pagoda and royal cuisine banquets.','Feb–Aug',45,16.4637,107.5909),
    ],
    underrated: [
      p('Ninh Binh','HAN','Nature','Inland Ha Long Bay — Tam Coc boat through rice paddy karsts, Trang An, Hoa Lu ancient capital.','Oct–Apr',40,20.2506,105.9745),
      p('Phu Quoc','PQC','Island','Tropical island — Sao Beach, pepper plantations, fish sauce factories and pristine coral reefs.','Nov–Apr',65,10.2898,103.9840),
      p('Dalat','DLT','Highlands','French hill station — pine forests, Crazy House architecture, coffee plantations and strawberry farms.','Nov–Apr',40,11.9465,108.4419),
      p('Mui Ne','HAN','Sand Dunes','Red and white sand dunes, fairy stream, kitesurfing capital and fresh seafood on the beach.','Nov–Apr',45,10.9333,108.2833),
    ],
  },

  Nepal: {
    flag: '🇳🇵', region: 'South Asia', currency: 'NPR (₨)', language: 'Nepali',
    timezone: 'NPT (UTC+5:45)', visa: 'Visa on arrival ($50 for 30 days) for Indian passport (Indians visa-free)',
    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=900&q=80',
    centerLat: 28.3949, centerLon: 84.1240,
    popular: [
      p('Kathmandu','KTM','Culture','Swayambhunath monkey temple, Pashupatinath cremation ghats, Durbar Square and thamel backpacker hub.','Oct–Nov, Mar–Apr',40,27.7172,85.3240),
      p('Pokhara','PKR','Nature','Phewa Lake reflections of Annapurna, World Peace Pagoda, paragliding and gateway to Himalayan treks.','Oct–Nov, Mar–May',45,28.2096,83.9856),
      p('Everest Base Camp','KTM','Trekking','16-day trek to 5,364m — Namche Bazaar, Tengboche monastery, Khumbu icefall and Sherpa villages.','Oct–Nov, Mar–Apr',80,27.9881,86.9250),
      p('Chitwan','BWA','Wildlife','UNESCO national park — one-horned rhinos, Bengal tigers, gharial crocodiles, jungle safaris.','Oct–May',60,27.5291,84.3542),
      p('Bhaktapur','KTM','Medieval','55-window palace, potter\'s square, Nyatapola pagoda and juju dhau (king curd) — step back 500 years.','Oct–May',35,27.6722,85.4298),
      p('Annapurna','PKR','Trekking','Annapurna Circuit or Sanctuary — diverse landscapes from subtropical jungle to Himalayan glaciers.','Oct–Nov, Mar–May',70,28.5969,83.8208),
    ],
    underrated: [
      p('Lumbini','BWA','Spiritual','Birthplace of Gautama Buddha — Maya Devi temple, Ashoka pillar, World Peace Pagoda, serene gardens.','Oct–May',30,27.4833,83.2767),
      p('Bandipur','PKR','Village','Perfectly preserved Newari hilltop town — panoramic Himalayan views, traditional mud houses, silence.','Oct–May',35,27.9345,84.4176),
      p('Nagarkot','KTM','Sunrise','Hill resort 2,195m above sea level — famous for 360° sunrise view over eight Himalayan peaks.','Oct–May',40,27.7225,85.5219),
      p('Mustang','PKR','Desert','Rain-shadow Tibetan plateau kingdom — forbidden kingdom until 1992, cave monasteries, Lo Manthang walled city.','May–Oct',90,28.9769,83.9192),
    ],
  },

  Switzerland: {
    flag: '🇨🇭', region: 'Europe', currency: 'CHF (Fr.)', language: 'German / French / Italian',
    timezone: 'CET (UTC+1)', visa: 'Schengen visa required (~€80)',
    image: 'https://images.unsplash.com/photo-1476610182048-b716b8518aae?w=900&q=80',
    centerLat: 46.8182, centerLon: 8.2275,
    popular: [
      p('Zurich','ZRH','City','Financial hub with Old Town, Lake Zurich, Bahnhofstrasse luxury shopping and world-class art museums.','Year-round',200,47.3769,8.5417),
      p('Interlaken','ZRH','Adventure','Gateway to Jungfrau — skydiving, paragliding, canyoning, gondola rides and lakes on both sides.','Jun–Sep, Dec–Mar',160,46.6863,7.8632),
      p('Zermatt','GVA','Mountain','Car-free Alpine village — Matterhorn views, skiing, hiking the Five Lakes Walk, Glacier Paradise.','Dec–Mar, Jun–Sep',220,46.0207,7.7491),
      p('Lucerne','ZRH','City','Chapel Bridge, Lion Monument, Lake Lucerne boat trips and gateway to Mount Pilatus and Rigi.','May–Oct',160,47.0502,8.3093),
      p('Geneva','GVA','City','UN Headquarters, Lake Geneva Jet d\'Eau, Old Town, CERN tour, Palais des Nations.','Apr–Sep',190,46.2044,6.1432),
      p('Grindelwald','ZRH','Alpine','Face-to-face with Eiger North Face — First Cliff Walk, ski area, Bachalpsee lake hike.','Dec–Mar, Jun–Sep',180,46.6242,8.0411),
    ],
    underrated: [
      p('Montreux','GVA','Festival','Freddie Mercury statue, Montreux Jazz Festival, Chillon Castle on Lake Geneva — magical.','Jun–Sep',140,46.4312,6.9107),
      p('St Moritz','ZRH','Luxury','World\'s most glamorous ski resort — polo on ice, frozen lake cricket, Cresta Run bobsleigh.','Dec–Mar, Jul–Sep',280,46.4998,9.8355),
      p('Lugano','ZRH','Italian','Italian-Swiss Riviera — palm trees, Lake Lugano, San Salvatore mountain, Mediterranean vibe in Switzerland.','Apr–Oct',150,46.0037,8.9511),
      p('Bern','ZRH','Capital','UNESCO Old Town, Federal Palace, bear park, 6km of arcaded walkways and Einstein House museum.','May–Sep',150,46.9480,7.4474),
    ],
  },

  'New Zealand': {
    flag: '🇳🇿', region: 'Oceania', currency: 'NZD (NZ$)', language: 'English / Māori',
    timezone: 'NZST (UTC+12)', visa: 'eTA required ($17) for Indian passport',
    image: 'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?w=900&q=80',
    centerLat: -40.9006, centerLon: 174.8860,
    popular: [
      p('Queenstown','ZQN','Adventure','World capital of adventure — bungee jumping, skydiving, Milford Sound day trips, ski fields.','Dec–Feb, Jun–Aug',160,-45.0312,168.6626),
      p('Milford Sound','ZQN','Wonder','Dramatic fiord — towering peaks, waterfalls and dolphin pods in one of Earth\'s most beautiful places.','Nov–Apr',90,-44.6413,167.8972),
      p('Rotorua','ROT','Geothermal','Māori culture — haka performances, geysers, boiling mud pools, Te Puia and Redwood forest walks.','Year-round',110,-38.1368,176.2497),
      p('Auckland','AKL','City','City of Sails — Sky Tower, Waitemata Harbour, Ferry to Waiheke Island wine country, volcanic cones.','Year-round',140,-36.8509,174.7645),
      p('Lake Tekapo','CHC','Stargazing','Turquoise glacial lake, Church of the Good Shepherd, lupins in November and best stargazing on earth.','Nov–Apr',120,-44.0056,170.4786),
      p('Abel Tasman','WLG','Coast','Golden-sand coastal national park — sea kayaking, water taxi hops, seals and clear-water snorkelling.','Dec–Mar',130,-40.9150,172.9970),
    ],
    underrated: [
      p('Waitomo Caves','HLZ','Caves','Glowworm caves — blackwater rafting through underground rivers lit by thousands of bioluminescent glowworms.','Year-round',90,-38.2583,175.1058),
      p('Napier','NPE','Architecture','Art Deco capital of the world — rebuilt entirely in 1931 after earthquake, wine tours, Cape Kidnappers.','Oct–Apr',100,-39.4928,176.9120),
      p('Coromandel','AKL','Nature','Cathedral Cove sea arch, Hot Water Beach dig-your-own spa, Kauri forest tracks.','Dec–Mar',90,-36.7918,175.4982),
      p('Dunedin','DUD','Wildlife','Victorian Scottish city — Penguin Place, Royal Albatross Centre, Otago Peninsula, craft beer scene.','Year-round',100,-45.8788,170.5028),
    ],
  },

  Portugal: {
    flag: '🇵🇹', region: 'Europe', currency: 'EUR (€)', language: 'Portuguese',
    timezone: 'WET (UTC+0)', visa: 'Schengen visa required (~€80)',
    image: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=900&q=80',
    centerLat: 38.7223, centerLon: -9.1393,
    popular: [
      p('Lisbon','LIS','City','Seven hills, yellow trams, Alfama Fado music, Jerónimos Monastery, pastéis de nata and viewpoints.','Mar–Jun, Sep–Oct',110,38.7223,-9.1393),
      p('Porto','OPO','Wine','Port wine cellars, Dom Luís I bridge, São Bento azulejo station, Ribeira riverfront and Clérigos tower.','Mar–Jun, Sep–Oct',95,41.1579,-8.6291),
      p('Algarve','FAO','Beach','Golden limestone cliffs at Ponta da Piedade, Benagil sea cave, Praia da Marinha and surfing at Sagres.','May–Sep',100,37.0194,-7.9304),
      p('Sintra','LIS','Fairytale','Pena Palace in vivid colours, Moorish Castle ruins, Quinta da Regaleira and cool misty forest.','Apr–Jun, Sep–Oct',80,38.7980,-9.3900),
      p('Madeira','FNC','Island','Year-round flowers, levada walks above clouds, whale watching, wine lodges and Monte toboggan rides.','Year-round',100,32.7607,-16.9595),
      p('Azores','PDL','Volcanic','São Miguel — volcanic calderas, whale watching, thermal hot springs in the ocean, greenest island in Europe.','Apr–Oct',95,37.7412,-25.6756),
    ],
    underrated: [
      p('Évora','LIS','Roman','UNESCO-listed walled city — Roman temple, eerie chapel of bones, medieval walls, Alentejo wines.','Apr–Jun, Sep–Oct',65,38.5664,-7.9122),
      p('Óbidos','LIS','Medieval','Perfectly preserved walled medieval town — Ginja (sour cherry liqueur) in chocolate cups, castle hotel.','Apr–Jun, Sep–Oct',55,39.3613,-9.1581),
      p('Douro Valley','OPO','Wine','UNESCO wine region — quintas clinging to terraced vineyards, river cruises, port wine tasting.','Sep–Oct',95,41.1579,-7.4297),
      p('Comporta','LIS','Beach','Secret Alentejo beach — white sand, rice paddies, stork nests, no high-rises, celebrity hideout.','Jun–Sep',110,38.3858,-8.7769),
    ],
  },

  Mexico: {
    flag: '🇲🇽', region: 'North America', currency: 'MXN ($)', language: 'Spanish',
    timezone: 'CST (UTC-6)', visa: 'Visa required for Indian passport',
    image: 'https://images.unsplash.com/photo-1518638150340-f706e86654de?w=900&q=80',
    centerLat: 23.6345, centerLon: -102.5528,
    popular: [
      p('Mexico City','MEX','City','Zócalo, Teotihuacán pyramids, Frida Kahlo Museum, Chapultepec Castle, street tacos and mezcal bars.','Oct–May',70,19.4326,-99.1332),
      p('Cancún','CUN','Beach','Caribbean beaches, Chichen Itza day trips, Isla Mujeres, cenote swimming and all-inclusive resorts.','Dec–Apr',120,21.1619,-86.8515),
      p('Tulum','CUN','Ruin & Beach','Clifftop Mayan ruins above turquoise Caribbean, cenotes, eco-hotels, yoga retreats and jungle vibes.','Nov–Apr',130,20.2114,-87.4654),
      p('Oaxaca','OAX','Culture','Zapotec Monte Albán ruins, Day of the Dead, mezcal distilleries, chocolate mole and textile markets.','Oct–May',65,17.0732,-96.7266),
      p('Playa del Carmen','CUN','Beach','5th Avenue shops and bars, Ferry to Cozumel for diving, cenote tours and hip beachfront scene.','Dec–Apr',100,20.6296,-87.0739),
      p('San Miguel de Allende','MEX','Art','UNESCO colonial town, Parroquia pink church, art galleries, boutique hotels and hot air balloons.','Oct–May',110,20.9144,-100.7452),
    ],
    underrated: [
      p('Guanajuato','MEX','Colorful','Rainbow-coloured colonial city built in a ravine — underground tunnels, Callejón del Beso, mummies museum.','Oct–May',60,21.0190,-101.2574),
      p('Mérida','MID','Colonial','White City gateway to Yucatan cenotes, Uxmal, habanero cuisine, hammocks and henequen culture.','Nov–Apr',65,20.9674,-89.5926),
      p('Palenque','FLO','Jungle','Mayan palace complex emerging from dense jungle — Temple of Inscriptions, waterfalls and howler monkeys.','Nov–Apr',55,17.4833,-92.0476),
      p('Isla Mujeres','CUN','Island','Golf cart island off Cancún — Playa Norte (best beach in Mexico), whale shark swimming May–Sep, chill.','Dec–Apr',90,21.2345,-86.7297),
    ],
  },

  Egypt: {
    flag: '🇪🇬', region: 'Africa', currency: 'EGP (E£)', language: 'Arabic',
    timezone: 'EET (UTC+2)', visa: 'e-Visa required ($25) for Indian passport',
    image: 'https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?w=900&q=80',
    centerLat: 26.0975, centerLon: 30.0444,
    popular: [
      p('Cairo','CAI','History','Pyramids of Giza, Sphinx, Egyptian Museum (100,000+ artifacts), Islamic Cairo mosques, Khan el-Khalili bazaar.','Oct–Apr',60,30.0444,31.2357),
      p('Luxor','LXR','Ancient','World\'s greatest open-air museum — Karnak Temple, Valley of the Kings, Luxor Temple, hot air balloons.','Oct–Apr',55,25.6872,32.6396),
      p('Aswan','ASW','Nile','Nubian culture, Philae temple on an island, Felucca sailboats, Abu Simbel day trip, High Dam.','Oct–Apr',50,24.0889,32.8998),
      p('Abu Simbel','ABU','Wonder','Ramesses II\'s colossal rock-cut temples relocated to save from Nile flooding — absolute wonder of the world.','Oct–Apr',70,22.3372,31.6258),
      p('Sharm el-Sheikh','SSH','Diving','Red Sea diving — coral reefs, blue hole at Dahab, Ras Mohammed marine park, year-round warmth.','Oct–May',95,27.9158,34.3300),
      p('Alexandria','HBE','Coastal','Library of Alexandria, Citadel of Qaitbay, Greek and Roman ruins, Mediterranean seafood, Corniche.','Oct–May',55,31.2001,29.9187),
    ],
    underrated: [
      p('Siwa Oasis','MRU','Desert','Remote Saharan oasis — Alexander the Great oracle temple, salt lakes, mud houses, date palms, silence.','Oct–Apr',45,29.2037,25.5195),
      p('Dahab','SSH','Diving','Hippy diving village — world-famous Blue Hole, windsurfing, camel treks to St Catherine\'s Monastery.','Oct–May',55,28.5000,34.5167),
      p('Nubian Villages','ASW','Culture','Colourful painted houses on Nile riverbank — homestays with Nubian families, crocodiles, spice markets.','Oct–Apr',40,24.2000,32.9000),
      p('White Desert','MRU','Nature','Surreal chalk-white rock formations shaped by wind — camping under stars, black desert nearby.','Oct–Apr',55,28.0000,28.0000),
    ],
  },

  'South Africa': {
    flag: '🇿🇦', region: 'Africa', currency: 'ZAR (R)', language: 'Zulu / Xhosa / Afrikaans / English',
    timezone: 'SAST (UTC+2)', visa: 'Visa-free for Indian passport (90 days)',
    image: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=900&q=80',
    centerLat: -30.5595, centerLon: 22.9375,
    popular: [
      p('Cape Town','CPT','City','Table Mountain cable car, Boulders penguin colony, V&A Waterfront, Winelands day trip, Camps Bay beach.','Nov–Apr',100,-33.9249,18.4241),
      p('Kruger National Park','HDS','Safari','Africa\'s most famous safari park — Big Five (lion, elephant, rhino, buffalo, leopard) in their habitat.','Jun–Oct',150,-24.0167,31.5000),
      p('Garden Route','GRJ','Road Trip','Iconic coastal drive — Tsitsikamma forest, Knysna Heads, Wilderness, whale watching at Hermanus.','Nov–Apr',100,-33.5000,22.5000),
      p('Johannesburg','JNB','City','Apartheid Museum, Soweto township tours, Constitution Hill, Maboneng arts district and gold mines.','May–Sep',80,-26.2041,28.0473),
      p('Stellenbosch','CPT','Wine','Centuries-old Cape Dutch architecture, 150+ wine estates, cheese farms and world-class restaurants.','Oct–Apr',90,-33.9321,18.8602),
      p('Drakensberg','DUR','Nature','UNESCO amphitheatre, Tugela Falls (second tallest waterfall), San rock art and cathedral peak hikes.','Oct–Apr',80,-28.9793,29.4203),
    ],
    underrated: [
      p('Hermanus','CPT','Whale Watching','Land-based whale watching capital of the world — southern right whales Jun–Nov, cliff paths, wine.','Jun–Nov',90,-34.4218,19.2345),
      p('Blyde River Canyon','HDS','Nature','Third-largest canyon on Earth — Bourke\'s Luck Potholes, God\'s Window viewpoint and Three Rondavels.','Year-round',80,-24.5833,30.8167),
      p('Pilgrim\'s Rest','HDS','Gold Rush','Perfectly preserved gold rush town circa 1873 — walkable main street of corrugated iron buildings.','Year-round',55,-24.9114,30.7598),
      p('Wild Coast','ELS','Untouched','Undeveloped Xhosa coastline — dramatic cliffs, shipwrecks, Hole-in-the-Wall, pony trekking and waterfalls.','Oct–Apr',65,-31.5000,29.5000),
    ],
  },

  Canada: {
    flag: '🇨🇦', region: 'North America', currency: 'CAD (C$)', language: 'English / French',
    timezone: 'Multiple (NST to PST)', visa: 'eTA required ($7 CAD) for Indian passport',
    image: 'https://images.unsplash.com/photo-1517935706615-2717063c2225?w=900&q=80',
    centerLat: 56.1304, centerLon: -106.3468,
    popular: [
      p('Banff','YYC','Mountain','Turquoise Moraine Lake, Banff townsite, gondola to Sulphur Mountain, elk sightings on main street.','Jun–Sep, Dec–Mar',160,51.1784,-115.5708),
      p('Vancouver','YVR','City','Stanley Park seawall, Granville Island market, Whistler day trip, North Shore mountains, dim sum.','Jun–Sep',150,49.2827,-123.1207),
      p('Toronto','YYZ','City','CN Tower, Niagara Falls day trip, Kensington Market, Distillery District, Royal Ontario Museum.','May–Sep',140,43.6532,-79.3832),
      p('Quebec City','YQB','French','Fairmont Château Frontenac, cobblestone Vieux-Québec, Plains of Abraham, poutine and ice hotel.','Jun–Sep, Dec–Feb',120,46.8139,-71.2080),
      p('Niagara Falls','YYZ','Wonder','Horseshoe Falls, Maid of the Mist boat, behind-the-falls tunnels, Clifton Hill and casino.','May–Sep',100,43.0896,-79.0849),
      p('Jasper','YEG','Nature','Athabasca Glacier, Columbia Icefield Skywalk, dark sky preserve, elk and bear sightings.','Jun–Sep',140,52.8734,-118.0802),
    ],
    underrated: [
      p('Tofino','YYJ','Surfing','Pacific Rim National Park surfing, whale watching, storm watching in winter, old-growth forest hikes.','Jun–Sep',130,49.1532,-125.9037),
      p('Prince Edward Island','YHZ','Nature','Anne of Green Gables heritage, red sand beaches, lobster suppers, pastoral cycling routes.','Jun–Sep',90,46.5107,-63.4168),
      p('Whistler','YVR','Mountain','Year-round mountain resort — Peak 2 Peak gondola, village strolling, mountain biking in summer.','Dec–Mar, Jun–Sep',170,50.1163,-122.9574),
      p('Churchill','YYQ','Arctic','Polar bear capital of the world — Northern lights, beluga whales in summer, Arctic tundra.','Oct–Nov (bears), Jun–Aug (belugas)',200,58.7684,-94.1650),
    ],
  },

  Brazil: {
    flag: '🇧🇷', region: 'South America', currency: 'BRL (R$)', language: 'Portuguese',
    timezone: 'BRT (UTC-3)', visa: 'Visa-free for Indian passport (90 days)',
    image: 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=900&q=80',
    centerLat: -14.2350, centerLon: -51.9253,
    popular: [
      p('Rio de Janeiro','GIG','City','Christ the Redeemer, Copacabana and Ipanema beaches, Sugarloaf mountain, carnival and samba clubs.','Dec–Mar, Jun–Sep',90,-22.9068,-43.1729),
      p('Iguazu Falls','IGU','Wonder','Most dramatic waterfall system on Earth — 275 falls, Devil\'s Throat, boat rides and jungle walks.','Aug–Nov',80,-25.6953,-54.4367),
      p('Amazon Rainforest','MAO','Nature','World\'s largest rainforest — river cruises from Manaus, pink dolphins, piranha fishing, indigenous tribes.','Jun–Nov',120,-3.1190,-60.0217),
      p('Salvador','SSA','Culture','Afro-Brazilian culture capital — Pelourinho UNESCO Old Town, Olodum drumming, acarajé, Carnaval.','Jun–Sep',65,-12.9714,-38.5014),
      p('Florianópolis','FLN','Beach','Island city with 42 beaches — Joaquina sand dunes, Lagoa da Conceição, surfing and lagoon kitesurfing.','Dec–Feb',95,-27.5954,-48.5480),
      p('Pantanal','CGB','Wildlife','World\'s largest tropical wetland — highest concentration of wildlife in Americas: jaguars, giant otters, caiman.','Jul–Sep',110,-17.6854,-57.4838),
    ],
    underrated: [
      p('Fernando de Noronha','REC','Island','Marine national park island — sea turtle nesting, spinner dolphins, clearest water in Atlantic.','Aug–Jan',200,-3.8544,-32.4249),
      p('Bonito','CGR','Ecotourism','Crystal-clear river snorkelling, natural aquariums, cave with stalactites and endangered scarlet macaws.','Jun–Sep',90,-21.1261,-56.4836),
      p('Ouro Preto','CNF','Colonial','UNESCO gold-rush colonial town — Baroque churches with gold leaf, Tiradentes history, cachaça distilleries.','Apr–Jun, Sep–Oct',55,-20.3856,-43.5035),
      p('Jericoacoara','FOR','Dunes','Windswept dune village — sunset dune, lagoons, kite surfing, hammocks in the ocean.','Nov–May',75,-2.7975,-40.5131),
    ],
  },

  Norway: {
    flag: '🇳🇴', region: 'Europe', currency: 'NOK (kr)', language: 'Norwegian',
    timezone: 'CET (UTC+1)', visa: 'Schengen visa required (~€80)',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=900&q=80',
    centerLat: 60.4720, centerLon: 8.4689,
    popular: [
      p('Bergen','BGO','City','Gateway to fjords — Bryggen UNESCO wharf, Fløibanen funicular, fish market, Sognefjord day trips.','May–Sep',160,60.3913,5.3221),
      p('Flåm','BGO','Fjord','Flåm Railway (most scenic train journey), Nærøyfjord cruise (UNESCO), Aurlandsfjord views.','May–Sep',140,60.8637,7.1281),
      p('Tromsø','TOS','Arctic','Northern Lights capital — midnight sun in summer, whale safari, Sami culture, Polar Museum.','Oct–Mar (lights), Jun–Aug (sun)',150,69.6492,18.9553),
      p('Lofoten Islands','SVJ','Scenery','Dramatic fishermen\'s villages (rorbuer), midnight sun photography, cod fishing and surfing in Arctic waters.','Jun–Aug, Feb–Mar (lights)',160,68.1535,13.8018),
      p('Geiranger','MOL','Fjord','UNESCO Geiranger Fjord with Seven Sisters and Bridal Veil waterfalls — arguably Norway\'s most beautiful fjord.','May–Sep',150,62.1004,7.2051),
      p('Oslo','OSL','City','Viking Ship Museum, Vigeland Park sculptures, Munch Museum, Aker Brygge and Nobel Peace Centre.','May–Sep',170,59.9139,10.7522),
    ],
    underrated: [
      p('Ålesund','AES','Art Nouveau','Rebuilt entirely in Art Nouveau after 1904 fire, archipelago views from Aksla hill, Geirangerfjord access.','May–Sep',140,62.4722,6.1495),
      p('Svalbard','LYR','Arctic Extreme','Polar bears outnumber people — dog sledding, snowmobile safaris, midnight sun, 78° North.','Feb–Mar, Jun–Aug',250,78.2232,15.6267),
      p('Hardanger Fjord','BGO','Nature','Norway\'s second-longest fjord — apple orchards, Vøringsfossen waterfall, Folgefonna glacier hike.','Jun–Sep',130,60.3000,6.1700),
      p('Kristiansand','KRS','South Coast','Skagerrak Coast — Dyreparken zoo and theme park, Posebyen old town, kayaking and ferry to Denmark.','Jun–Aug',120,58.1467,7.9956),
    ],
  },

  Iceland: {
    flag: '🇮🇸', region: 'Europe', currency: 'ISK (kr)', language: 'Icelandic',
    timezone: 'GMT (UTC+0)', visa: 'Schengen visa required (~€80)',
    image: 'https://images.unsplash.com/photo-1529963183134-61a90db47eaf?w=900&q=80',
    centerLat: 64.9631, centerLon: -19.0208,
    popular: [
      p('Reykjavik','KEF','City','Hallgrímskirkja church, Harpa concert hall, hot dog stands, geothermal pools and gateway to Golden Circle.','Year-round',160,64.1355,-21.8954),
      p('Golden Circle','KEF','Geothermal','Þingvellir (tectonic plates), Geysir hot spring, Gullfoss waterfall — Iceland\'s most famous day circuit.','Year-round',120,64.2559,-20.2238),
      p('Blue Lagoon','KEF','Spa','Milky-blue geothermal spa — silica mud masks, swim-up bar, lava fields backdrop. Book months ahead.','Year-round',100,63.8804,-22.4495),
      p('Jökulsárlón','KEF','Glacier','Diamond Beach — icebergs calve from glacier into lagoon, wash onto black beach as crystal sculptures.','Year-round',90,64.0784,-16.2306),
      p('Snæfellsnes','KEF','Peninsula','Snæfellsjökull glacier volcano, Kirkjufell mountain (Game of Thrones), Arnarstapi sea cliffs.','May–Sep',130,64.8290,-23.2000),
      p('South Coast','KEF','Waterfalls','Seljalandsfoss (walk behind it), Skógafoss waterfall, Reynisfjara black sand beach, Eyjafjallajökull.','Year-round',110,63.5311,-19.5114),
    ],
    underrated: [
      p('Westfjords','ISA','Remote','Iceland\'s most dramatic and isolated peninsula — Dynjandi waterfall, Arctic fox centre, puffin cliffs.','Jun–Aug',140,65.9800,-23.5000),
      p('Lake Mývatn','AEY','Volcanic','Pseudo-craters, Hverfjall tephra ring, Dimmuborgir lava formations and Jarðböðin geothermal baths.','Jun–Sep',120,65.6000,-17.0000),
      p('Húsavík','AEY','Whale Watching','Best whale watching in Europe — humpbacks and minkes in Skjálfandi Bay, whale museum, Aurora.','May–Aug (whales), Oct–Mar (aurora)',130,66.0444,-17.3387),
      p('Landmannalaugar','KEF','Hiking','Rainbow-coloured rhyolite mountains, geothermal river bathing, Laugavegur trail start, wild camping.','Jul–Sep',110,63.9772,-19.0658),
    ],
  },

  Maldives: {
    flag: '🇲🇻', region: 'South Asia', currency: 'MVR (Rf)', language: 'Dhivehi',
    timezone: 'MVT (UTC+5)', visa: 'Free 30-day visa on arrival for all nationalities',
    image: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=900&q=80',
    centerLat: 3.2028, centerLon: 73.2207,
    popular: [
      p('Malé Atoll','MLE','Luxury','Overwater villas with direct ocean access, house reef snorkelling, seaplane transfers over lagoons.','Nov–Apr',350,4.1755,73.5093),
      p('Baa Atoll','MLE','Marine Life','UNESCO Biosphere Reserve — Hanifaru Bay manta ray and whale shark aggregations in season.','May–Nov',300,5.0500,72.9500),
      p('Ari Atoll','MLE','Diving','Hammerhead sharks, whale sharks, manta rays, tiger sharks at Rangali Island — diver\'s paradise.','Year-round',280,3.7033,72.8318),
      p('Raa Atoll','MLE','Undiscovered','Remote northern atoll, uninhabited islands, pristine reefs, traditional fishing villages.','Nov–Apr',250,5.5000,73.0000),
      p('Lhaviyani Atoll','MLE','Snorkelling','Pristine house reefs, Kuredu sandbank, dolphin watching and manta feeding in the lagoon.','Nov–Apr',270,5.4000,73.5000),
    ],
    underrated: [
      p('Fuvahmulah','FVM','Diving','Only island where you can dive with tiger sharks, thresher sharks and manta rays simultaneously.','Nov–Apr',180,0.2924,73.4258),
      p('Addu Atoll','GAN','History','Southernmost atoll — WWII British naval base history, blue holes, local culture, budget guesthouses.','Nov–Apr',120,-0.6300,73.1300),
      p('Malé City','MLE','Culture','Friday Mosque, National Museum, fish market at dawn, local eateries with curry — affordable alternative.','Year-round',80,4.1755,73.5093),
      p('Thulusdhoo','MLE','Surf','Coke\'s surf break, Cocoa Island surf, local guesthouse scene and affordable Maldives experience.','Nov–Apr',120,4.3700,73.6500),
      p('Dhigurah','MLE','Whale Shark','Long white sand island — whale shark snorkelling year-round, local island guesthouse, bicycle rides.','Year-round',140,3.4800,72.8700),
    ],
  },

  Bali: {
    flag: '🇮🇩', region: 'Southeast Asia', currency: 'IDR (Rp)', language: 'Balinese / Indonesian',
    timezone: 'WITA (UTC+8)', visa: 'Free 30-day visa on arrival for Indian passport',
    image: 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=900&q=80',
    centerLat: -8.4095, centerLon: 115.1889,
    popular: [
      p('Seminyak','DPS','Beach','Trendy beach clubs (Potato Head, Ku De Ta), boutique hotels, rooftop restaurants and Indian Ocean sunsets.','May–Sep',80,-8.6912,115.1612),
      p('Ubud','DPS','Culture','Monkey Forest sanctuary, Tegallalang rice terraces, traditional Kecak fire dance, cooking classes.','May–Sep',60,-8.5069,115.2625),
      p('Canggu','DPS','Surf','Hip surf town — Echo Beach, digital nomad cafes, beach clubs, volcano views and rice field Instagram shots.','May–Sep',70,-8.6478,115.1385),
      p('Uluwatu','DPS','Surf','Clifftop Pura Luhur temple, world-class surf breaks, Single Fin bar sunsets, Kecak dance at the edge.','May–Sep',75,-8.8291,115.0849),
      p('Nusa Penida','DPS','Nature','Kelingking cliff Instagram shot, Angel\'s Billabong, Broken Beach and manta ray snorkelling point.','May–Sep',55,-8.7273,115.5444),
      p('Kuta','DPS','Surf','Original Bali surf beach, Ngurah Rai temple at sunset, budget guesthouses, night market, warungs.','Apr–Oct',45,-8.7217,115.1686),
    ],
    underrated: [
      p('Amed','DPS','Diving','Black sand fishing village, WWII US Army Cargo Ship wreck dive, house reef snorkelling at sunrise.','May–Oct',45,-8.3463,115.6504),
      p('Munduk','DPS','Trekking','Mountain village — twin waterfall trek, coffee and clove plantations, misty rainforest, far from crowds.','May–Sep',40,-8.2736,115.0773),
      p('Sidemen','DPS','Countryside','Village in shadow of Mount Agung — rice field walks, traditional weaving, authentic warung food.','Year-round',35,-8.5292,115.4348),
      p('Menjangan','DPS','Diving','Island nature reserve — Bali\'s best diving: wall dives, staghorn coral, lionfish, pygmy seahorses.','May–Nov',60,-8.1200,114.5100),
    ],
  },

  'United Arab Emirates': {
    flag: '🇦🇪', region: 'Middle East', currency: 'AED (د.إ)', language: 'Arabic / English',
    timezone: 'GST (UTC+4)', visa: 'Free 30-day visa on arrival for Indian passport',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=900&q=80',
    centerLat: 23.4241, centerLon: 53.8478,
    popular: [
      p('Dubai','DXB','Luxury','Burj Khalifa (828m), Dubai Mall, Palm Jumeirah, desert safari, Miracle Garden and gold souk.','Nov–Mar',180,25.2048,55.2708),
      p('Abu Dhabi','AUH','Culture','Sheikh Zayed Grand Mosque, Louvre Abu Dhabi, Ferrari World, Yas Waterworld, Corniche.','Nov–Mar',150,24.4539,54.3773),
      p('Dubai Marina','DXB','Waterfront','Skyscraper-lined marina, JBR The Walk beach, 101 dining skyscraper, yacht cruises and Palm tram.','Nov–Mar',160,25.0805,55.1403),
      p('Old Dubai','DXB','Heritage','Deira Gold Souk, Spice Souk, Dubai Museum, Al Fahidi Historical Neighbourhood, abra water taxi.','Nov–Mar',100,25.2630,55.2970),
      p('Sharjah','SHJ','Culture','Sharjah Art Foundation, Heritage Museum, Central Souk and Arabic culture without the glitz.','Nov–Mar',90,25.3573,55.4033),
      p('Fujairah','FJR','Nature','East coast mountains, Al-Bidyah mosque (oldest in UAE), diving on Indian Ocean reefs, turtle beach.','Oct–May',100,25.1288,56.3265),
    ],
    underrated: [
      p('Ras Al Khaimah','RKT','Adventure','Jebel Jais zipline (world\'s longest at 2.83km), hot springs, Hajar mountain drives and camping.','Nov–Mar',100,25.7895,55.9432),
      p('Al Ain','AAN','Oasis','UNESCO Oasis City — date palm groves, Al Ain Palace Museum, Jebel Hafeet mountain, ancient falaj.','Nov–Mar',90,24.1917,55.7606),
      p('Hatta','DXB','Nature','Hajar mountain enclave — kayaking turquoise Hatta Dam lake, mountain biking, heritage village, glamping.','Oct–Apr',110,24.7922,56.1151),
      p('Dibba','FJR','Diving','Fishing town at Oman border — Musandam fjords day trip, dhow cruise, snorkelling, grilled hammour.','Oct–May',80,25.6195,56.2673),
    ],
  },

  'Sri Lanka': {
    flag: '🇱🇰', region: 'South Asia', currency: 'LKR (₨)', language: 'Sinhala / Tamil',
    timezone: 'IST (UTC+5:30)', visa: 'e-Visa required ($35) for Indian passport',
    image: 'https://images.unsplash.com/photo-1567591370078-45e6e35e8db3?w=900&q=80',
    centerLat: 7.8731, centerLon: 80.7718,
    popular: [
      p('Sigiriya','CMB','History','Lion Rock — 1,200 steps to a 5th-century palace above the jungle. UNESCO World Heritage site.','Dec–Apr',60,7.9570,80.7603),
      p('Ella','CMB','Scenic','Nine Arches Bridge, Little Adam\'s Peak hike, tea estates, Ella Rock, waterfall walks and train views.','Jan–Apr',45,6.8667,81.0469),
      p('Kandy','CMB','Culture','Temple of the Tooth Relic, Kandyan dance shows, Peradeniya Botanical Gardens, Queen\'s Hotel.','Dec–Apr',50,7.2906,80.6337),
      p('Galle','CMB','Colonial','UNESCO Dutch-colonial fort, boutique hotels inside walls, lighthouse, cricket ground, whale watching.','Dec–Apr',65,6.0535,80.2210),
      p('Mirissa','CMB','Beach','Blue whale watching (Dec–Apr), surfing, palm-fringed beach, sunset seafood restaurants, boat trips.','Dec–Apr',55,5.9479,80.4714),
      p('Colombo','CMB','City','Pettah market, Gangaramaya temple, Independence Square, Galle Face Green, rooftop bar scene.','Year-round',50,6.9271,79.8612),
    ],
    underrated: [
      p('Trincomalee','TRR','Beach','Pristine Nilaveli and Uppuveli beaches, whale watching (May–Sep), Koneswaram Hindu temple on cliff.','May–Sep',35,8.5922,81.2152),
      p('Jaffna','JAF','Culture','Northern Tamil peninsula — Nallur Kandasamy temple, Dutch fort, palmyra toddy, island hopping.','Dec–Mar',30,9.6615,80.0255),
      p('Polonnaruwa','CMB','Ruins','Ancient Sinhalese city — colossal standing Buddhas, royal palace ruins, Parakrama Samudra reservoir.','Dec–Apr',40,7.9403,81.0188),
      p('Nuwara Eliya','CMB','Highlands','Little England — tea factory tours, colonial race course, Horton Plains national park, waterfalls.','Jan–Apr',45,6.9497,80.7891),
    ],
  },

  Singapore: {
    flag: '🇸🇬', region: 'Southeast Asia', currency: 'SGD (S$)', language: 'English / Mandarin / Malay',
    timezone: 'SGT (UTC+8)', visa: 'Visa-free for Indian passport (30 days)',
    image: 'https://images.unsplash.com/photo-1565967511849-76a60a516170?w=900&q=80',
    centerLat: 1.3521, centerLon: 103.8198,
    popular: [
      p('Marina Bay','SIN','Iconic','Marina Bay Sands infinity pool, Gardens by the Bay Supertrees, Spectra light show, ArtScience Museum.','Year-round',180,1.2822,103.8606),
      p('Sentosa Island','SIN','Entertainment','Universal Studios, S.E.A. Aquarium, Siloso Beach, cable car, Wings of Time light show.','Year-round',150,1.2494,103.8303),
      p('Chinatown','SIN','Culture','Buddha Tooth Relic Temple, hawker centre char kway teow, heritage shops, lantern-lit streets.','Year-round',60,1.2835,103.8445),
      p('Little India','SIN','Culture','Tekka Market, Sri Veeramakaliamman temple, flower garlands, banana leaf curry, 24-hour mustard streets.','Year-round',50,1.3066,103.8518),
      p('Orchard Road','SIN','Shopping','Singapore\'s shopping belt — ION, Takashimaya, Ngee Ann City, Tangs and 2km of retail.','Year-round',100,1.3048,103.8318),
      p('Clarke Quay','SIN','Nightlife','Singapore River dining — riverside bars, nightclubs, reverse bungee, Boat Quay hawker spots.','Year-round',90,1.2906,103.8463),
    ],
    underrated: [
      p('Pulau Ubin','SIN','Nature','Last kampong island — bicycle through old-growth jungle, wild boar, otters and 1960s Singapore.','Year-round',30,1.4047,103.9601),
      p('Tiong Bahru','SIN','Neighbourhood','1930s Art Deco housing estate — Singaporean brunch capital, wet market, independent bookshops.','Year-round',55,1.2854,103.8202),
      p('Haw Par Villa','SIN','Quirky','Unique Teochew mythology theme park — 1,000 statues depicting Chinese folklore and Ten Courts of Hell.','Year-round',20,1.2819,103.7786),
      p('East Coast Park','SIN','Beach','10km beachside park — seafood lagoon, BBQ pits, cycling, kayaking and chilli crab at UDMC.','Year-round',40,1.3005,103.9370),
    ],
  },

  'United Kingdom': {
    flag: '🇬🇧', region: 'Europe', currency: 'GBP (£)', language: 'English',
    timezone: 'GMT (UTC+0)', visa: 'UK Standard Visitor Visa required (~£115)',
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=900&q=80',
    centerLat: 55.3781, centerLon: -3.4360,
    popular: [
      p('London','LHR','City','Big Ben, Tower Bridge, British Museum, Natural History Museum, West End theatres, Borough Market.','May–Sep',190,51.5074,-0.1278),
      p('Edinburgh','EDI','History','Edinburgh Castle, Royal Mile, Arthur\'s Seat volcano, Scotch Whisky Experience, Fringe Festival.','Jun–Aug',140,55.9533,-3.1883),
      p('Oxford','LHR','Academia','Bodleian Library, Christ Church meadow, Covered Market, punting on the Cherwell, Morse Bar.','Year-round',130,51.7520,-1.2577),
      p('Lake District','MAN','Nature','Windermere, Scafell Pike, Helvellyn, Beatrix Potter Museum and cosy farmhouse B&Bs.','May–Sep',110,54.4609,-3.0886),
      p('Bath','BRS','Roman','Roman Baths, Georgian Royal Crescent, Jane Austen Centre, Thermae Spa and Pulteney Bridge.','May–Sep',120,51.3781,-2.3597),
      p('Cotswolds','LHR','Countryside','Honey-stone villages — Bourton-on-the-Water, Bibury, Stow-on-the-Wold, afternoon tea and cream teas.','May–Sep',100,51.8330,-1.8433),
    ],
    underrated: [
      p('York','LBA','Medieval','Clifftop York Minster, Shambles medieval street, Viking Jorvik Centre, city walls walk.','May–Sep',100,53.9590,-1.0815),
      p('Cornwall','NQY','Coastal','Dramatic Cornish coast — St Ives art scene, Minack open-air cliff theatre, Porthcurno beach, Eden Project.','Jun–Sep',110,50.3365,-5.0501),
      p('Cambridge','STN','Academia','Punt along Backs, King\'s College Chapel, Fitzwilliam Museum, cream teas in Grantchester meadow.','May–Sep',120,52.2053,0.1218),
      p('Scottish Highlands','INV','Wild','Glen Coe, Loch Ness, Isle of Skye Fairy Pools, Eilean Donan castle and whisky distillery trail.','Jun–Sep',120,57.1497,-4.2630),
    ],
  },

  USA: {
    flag: '🇺🇸', region: 'North America', currency: 'USD ($)', language: 'English',
    timezone: 'Multiple (EST to PST)', visa: 'B1/B2 US Visa required ($185)',
    image: 'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=900&q=80',
    centerLat: 37.0902, centerLon: -95.7129,
    popular: [
      p('New York','JFK','City','Times Square, Central Park, Statue of Liberty, MoMA, Brooklyn Bridge, Broadway shows, pizza.','Apr–Jun, Sep–Nov',200,40.7128,-74.0060),
      p('Los Angeles','LAX','Entertainment','Hollywood Walk of Fame, Getty Museum, Venice Beach, Griffith Observatory, In-N-Out Burger.','Mar–May, Sep–Nov',180,34.0522,-118.2437),
      p('Las Vegas','LAS','Entertainment','The Strip mega-casinos, Cirque du Soleil, Grand Canyon helicopter tours, all-you-can-eat buffets.','Mar–May, Sep–Nov',160,36.1699,-115.1398),
      p('Hawaii','HNL','Island','Waikiki Beach, Volcanoes National Park lava flows, Road to Hana, Na Pali Coast kayaking.','Year-round',230,21.3069,-157.8583),
      p('San Francisco','SFO','City','Golden Gate Bridge, Alcatraz, Fisherman\'s Wharf, cable cars, sourdough bread, tech tours.','Jun–Sep',200,37.7749,-122.4194),
      p('Washington DC','IAD','History','Capitol Building, Lincoln Memorial, Smithsonian museums (all free), Arlington Cemetery, Cherry Blossoms.','Mar–Jun, Sep–Nov',150,38.9072,-77.0369),
    ],
    underrated: [
      p('New Orleans','MSY','Culture','Frenchmen St jazz clubs, beignets at Café du Monde, Creole cuisine, Garden District mansions.','Feb–Apr, Oct–Nov',120,29.9511,-90.0715),
      p('Sedona','PHX','Nature','Red rock vortexes, Jeep tours, Tlaquepaque village, luxury spas and world\'s best stargazing (IDA certified).','Mar–May, Sep–Nov',130,34.8697,-111.7610),
      p('Nashville','BNA','Music','Country Music Hall of Fame, Honky Tonk Highway, hot chicken, Ryman Auditorium, Bluebird Cafe.','Apr–Jun, Sep–Nov',120,36.1627,-86.7816),
      p('Yellowstone','BZN','Nature','Geysers (Old Faithful), Grand Prismatic Spring, bison herds, wolf packs and grizzly bears.','Jun–Sep',130,44.4280,-110.5885),
    ],
  },

  Australia: {
    flag: '🇦🇺', region: 'Oceania', currency: 'AUD (A$)', language: 'English',
    timezone: 'AEST (UTC+10)', visa: 'eVisitor visa required (A$20)',
    image: 'https://images.unsplash.com/photo-1529108190281-9a4f620bc2d8?w=900&q=80',
    centerLat: -25.2744, centerLon: 133.7751,
    popular: [
      p('Sydney','SYD','City','Opera House, Bondi Beach surf, Harbour Bridge BridgeClimb, Taronga Zoo, Rocks historic district.','Sep–Nov, Mar–May',170,-33.8688,151.2093),
      p('Melbourne','MEL','Culture','Street art laneways, coffee culture, AFL football, Queen Vic Market, Yarra River and rooftop bars.','Sep–Nov, Mar–May',150,-37.8136,144.9631),
      p('Great Barrier Reef','CNS','Marine Life','World\'s largest coral system — snorkel or dive from Cairns with 1,500 fish and 400 coral species.','Jun–Oct',200,-16.2832,145.6793),
      p('Uluru','AYQ','Sacred','Sacred Anangu red monolith — sunrise walk, guided cultural tours (no climbing), Field of Light art.','Apr–Sep',130,-25.3444,131.0369),
      p('Gold Coast','OOL','Theme Parks','Surfers Paradise beach, theme parks (Dreamworld, Movie World), Lamington NP rainforest behind.','Sep–May',130,-28.0167,153.4000),
      p('Perth','PER','City','Cottesloe Beach, Fremantle prison and market, Rottnest Island quokka selfies, Kings Park sunsets.','Sep–Nov, Mar–May',140,-31.9505,115.8605),
    ],
    underrated: [
      p('Tasmania','HBA','Wilderness','Cradle Mountain, Bay of Fires, MONA museum, lavender farms, Tasmanian devil spotting.','Dec–Feb',120,-42.0409,146.8087),
      p('Kangaroo Island','ADL','Wildlife','Sea lions, koalas, echidnas, ospreys, Remarkable Rocks — South Australia\'s Galápagos.','Sep–May',130,-35.7753,137.2135),
      p('Byron Bay','BNK','Surf','Easternmost point of Australia — Cape Byron lighthouse, surfing, whale migration, yoga retreats.','Nov–May',130,-28.6474,153.6020),
      p('Broome','BME','Remote','Cable Beach 22km of red-sand sunset, Staircase to the Moon, pearling history and dinosaur tracks.','Apr–Sep',140,-17.9614,122.2359),
    ],
  },

  Peru: {
    flag: '🇵🇪', region: 'South America', currency: 'PEN (S/.)', language: 'Spanish / Quechua',
    timezone: 'PET (UTC-5)', visa: 'Visa-free for Indian passport (183 days)',
    image: 'https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=900&q=80',
    centerLat: -9.1900, centerLon: -75.0152,
    popular: [
      p('Machu Picchu','CUZ','Wonder','15th-century Inca citadel 2,430m above sea level — one of the New Seven Wonders of the World.','Apr–Oct',90,-13.1631,-72.5450),
      p('Cusco','CUZ','History','Inca Empire capital — Plaza de Armas, Qorikancha Sun Temple, San Pedro market and Inca walls.','Apr–Oct',65,-13.5319,-71.9675),
      p('Lima','LIM','Food','Gastronomy capital of South America — Miraflores clifftop, Barranco bohemian district, ceviche.','Year-round',70,-12.0464,-77.0428),
      p('Lake Titicaca','JUL','Nature','World\'s highest navigable lake (3,812m) — floating Uros reed islands, Taquile weaving community.','May–Sep',55,-15.8422,-69.9242),
      p('Sacred Valley','CUZ','Inca','Ollantaytambo fortress, Pisac ruins and market, Moray circular terraces, salt pans of Maras.','Apr–Oct',65,-13.3200,-72.1300),
      p('Colca Canyon','AQP','Nature','One of the world\'s deepest canyons — Andean condors soaring at Cruz del Condor viewpoint, thermal baths.','Apr–Oct',55,-15.6279,-71.9765),
    ],
    underrated: [
      p('Huacachina','ICA','Desert','Desert oasis lagoon surrounded by giant sand dunes — sandboarding and dune buggy rides at sunset.','May–Oct',40,-14.0875,-75.7625),
      p('Arequipa','AQP','Colonial','White volcanic stone colonial city — Colca Canyon gateway, Santa Catalina convent, spicy Arequipeña food.','Year-round',55,-16.4090,-71.5375),
      p('Amazon Rainforest','IQT','Nature','Iquitos gateway — only city unreachable by road, pink dolphins, Victoria amazonica water lilies.','Jun–Oct',80,-3.7490,-73.2537),
      p('Rainbow Mountain','CUZ','Hiking','Vinicunca striped mineral mountain at 5,200m — 4-hour hike, llamas, surreal colours.','Apr–Oct',60,-13.7120,-71.3367),
    ],
  },

  Cambodia: {
    flag: '🇰🇭', region: 'Southeast Asia', currency: 'KHR / USD', language: 'Khmer',
    timezone: 'ICT (UTC+7)', visa: 'e-Visa required ($36) for Indian passport',
    image: 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=900&q=80',
    centerLat: 12.5657, centerLon: 104.9910,
    popular: [
      p('Siem Reap','REP','Temples','Gateway to Angkor — world\'s largest religious monument, Bayon 216 smiling faces, Ta Prohm tree roots.','Nov–Apr',45,13.3617,103.8600),
      p('Angkor Wat','REP','Wonder','12th-century Khmer temple complex — largest religious structure ever built, sunrise over moat.','Nov–Apr',50,13.4125,103.8670),
      p('Phnom Penh','PNH','History','Royal Palace, National Museum, sobering Tuol Sleng Genocide Museum, Mekong riverside.','Nov–Apr',40,11.5564,104.9282),
      p('Battambang','REP','Countryside','Bamboo train, bat caves, Phare Circus performance, colonial architecture and rice fields.','Nov–Apr',35,13.0957,103.2022),
      p('Sihanoukville','KOS','Beach','Koh Rong island ferry, 4000 Islands nearby, Otres Beach and once-beautiful Gulf of Thailand coast.','Nov–Apr',45,10.6333,103.5000),
      p('Kampot','KOS','River Town','Pepper plantations, salt flats, Bokor Hill Station, riverside kampot cafes and firefly kayaking.','Nov–Apr',30,10.6208,104.1788),
    ],
    underrated: [
      p('Koh Rong','KOS','Island','Cambodia\'s best island — no cars, bioluminescent plankton beach at night, diving, jungle hikes.','Nov–Apr',55,10.7833,103.2667),
      p('Mondulkiri','REP','Wildlife','Elephant Valley Project, waterfalls, indigenous Bunong villages, coffee plantations in the highlands.','Nov–Apr',40,12.4617,107.1878),
      p('Kep','KOS','Seafood','Crab Market with fresh peppercorn crab, colonial ruins, Rabbit Island day trip, salt marshes.','Nov–Apr',30,10.4833,104.3000),
      p('Ratanakiri','REP','Volcano','Remote northeastern province — Yeak Laom volcanic crater lake, gem mining, ethnic minority villages.','Nov–Apr',40,13.7372,106.9870),
    ],
  },

  India: {
    flag: '🇮🇳', region: 'South Asia', currency: 'INR (₹)', language: 'Hindi, English + regional',
    timezone: 'IST (UTC+5:30)', visa: 'No visa required for Indian citizens',
    image: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=900&q=80',
    centerLat: 20.5937, centerLon: 78.9629,
    popular: [
      pi('Goa','GOI','Beach','Sun-kissed beaches, Portuguese heritage, vibrant nightlife, water sports, spice plantations and fresh seafood feasts.','Nov–Mar',35,15.2993,74.1240),
      pi('Jaipur','JAI','Culture','The Pink City — Amber Fort, Hawa Mahal, City Palace, Jantar Mantar and colorful Rajasthani bazaars.','Oct–Mar',40,26.9124,75.7873),
      pi('Kerala','COK','Nature',"God's Own Country — Alleppey backwaters, Munnar tea estates, Periyar wildlife, Ayurveda retreats.",'Sep–Mar',45,10.8505,76.2711),
      pi('Ladakh','IXL','Adventure','High-altitude desert with Pangong Lake, Nubra Valley, monasteries, magnetic hill and India\'s highest roads.','Jun–Sep',55,34.1526,77.5771),
      pi('Varanasi','VNS','History',"India's oldest city — sacred Ganges ghats, Ganga Aarti ceremony, silk weaving, temples and cremation rites.",'Oct–Mar',30,25.3176,82.9739),
      pi('Agra','AGR','History','Home of the Taj Mahal — a UNESCO Wonder, Agra Fort and the ghost city of Fatehpur Sikri.','Oct–Mar',35,27.1767,78.0081),
      pi('Chennai','MAA','Culture','Gateway to South India — Marina Beach, Kapaleeshwarar Temple, Fort St. George, DakshinaChitra and Mylapore filter coffee.','Nov–Feb',32,13.0827,80.2707),
      pi('Hyderabad','HYD','History','City of Pearls — Charminar, Golconda Fort, Ramoji Film City, Hussain Sagar and world-famous Hyderabadi biryani.','Oct–Mar',34,17.3850,78.4867),
      pi('Visakhapatnam','VTZ','Coastal','Jewel of Andhra coast — RK Beach, Kailasagiri hilltop, INS Kursura Submarine Museum and nearby Araku Valley hills.','Oct–Mar',30,17.6868,83.2185),
      pi('Mumbai','BOM','City','City of Dreams — Gateway of India, Marine Drive, Elephanta Caves, Bandra seafront and iconic street food.','Nov–Feb',45,19.0760,72.8777),
      pi('New Delhi','DEL','History','Capital of India — Red Fort, Qutub Minar, India Gate, Humayun\'s Tomb, Lotus Temple and Chandni Chowk markets.','Oct–Mar',38,28.6139,77.2090),
      pi('Bengaluru','BLR','City','Garden City — Lalbagh Botanical Garden, Cubbon Park, Bangalore Palace, vibrant cafes and craft microbreweries.','Oct–Feb',38,12.9716,77.5946),
      pi('Kochi','COK','Culture','Queen of the Arabian Sea — Fort Kochi Chinese fishing nets, Mattancherry Palace, Jew Town and Kathakali shows.','Oct–Mar',36,9.9312,76.2673),
      pi('Munnar','COK','Nature','Emerald tea hills of Kerala — Eravikulam National Park, Top Station viewpoint, Mattupetty Dam and spice gardens.','Sep–Mar',35,10.0889,77.0595),
      pi('Manali','KUU','Adventure','Himalayan adventure hub — Solang Valley paragliding, Atal Tunnel, Hadimba Temple and Old Manali riverside cafes.','Oct–Jun',35,32.2432,77.1892),
      pi('Rishikesh','DED','Adventure','Yoga Capital of the World — Laxman Jhula, Triveni Ghat Ganga Aarti, white-water rafting and Himalayan foothills.','Sep–Nov, Feb–May',28,30.0869,78.2676),
      pi('Kolkata','CCU','Culture','City of Joy — Victoria Memorial, Howrah Bridge, Dakshineswar Kali Temple, Park Street and Bengali sweets.','Oct–Mar',30,22.5726,88.3639),
      pi('Udaipur','UDR','Luxury','City of Lakes — City Palace, Lake Pichola sunset boat cruise, Jag Mandir and Aravalli hills.','Oct–Mar',45,24.5854,73.7125),
      pi('Mysore','MYQ','Culture','Royal heritage city — illuminated Mysore Palace, Chamundi Hills, Brindavan Gardens and silk sarees.','Oct–Feb',30,12.2958,76.6394),
      pi('Amritsar','ATQ','History','Spiritual heart of Punjab — Golden Temple (Harmandir Sahib), Wagah Border ceremony and Jallianwala Bagh.','Nov–Mar',28,31.6340,74.8723),
    ],
    underrated: [
      pi('Hampi','HBX','History','Stunning ruined capital of Vijayanagara Empire — giant boulders, temples and rice fields in Karnataka.','Oct–Feb',25,15.3350,76.4600),
      pi('Coorg','IXE','Nature','Scotland of India — coffee estates, Brahmagiri hills, Abbey Falls and a Tibetan Buddhist settlement.','Oct–May',40,12.4244,75.7382),
      pi('Pondicherry','MAA','Coastal','French colonial heritage, Sri Aurobindo Ashram, promenade beach and Tamil-French fusion cuisine.','Oct–Mar',35,11.9416,79.8083),
      pi('Spiti Valley','KUU','Trekking','Trans-Himalayan cold desert — Key Monastery, Chandratal Lake, ancient villages above 4000m altitude.','Jun–Sep',30,32.2432,78.0348),
      pi('Andaman Islands','IXZ','Island','Pristine Radhanagar Beach, Havelock coral reefs, Cellular Jail history, scuba diving and sea turtles.','Oct–May',50,11.7401,92.6586),
      pi('Khajuraho','HJR','History','UNESCO World Heritage site — intricate medieval temples with stunning devotional sculptures.','Oct–Mar',25,24.8318,79.9199),
      pi('Tirupati','TIR','Culture','Sacred hill town in Andhra Pradesh — Sri Venkateswara Temple on Tirumala Hills, Talakona waterfalls and Kapila Theertham.','Sep–Mar',26,13.6288,79.4192),
      pi('Araku Valley','VTZ','Nature','Lush Eastern Ghats hill station in Andhra Pradesh — Borra limestone caves, organic coffee plantations and tribal museum.','Oct–Feb',26,18.3273,82.8775),
      pi('Vijayawada','VGA','History','Krishna River heritage hub of Andhra — Kanaka Durga Temple atop Indrakeeladri Hill, Undavalli Caves and Prakasam Barrage.','Nov–Feb',26,16.5062,80.6480),
      pi('Madurai','IXM','History','Ancient temple city of Tamil Nadu — towering Meenakshi Amman Temple, Thirumalai Nayakkar Palace and night markets.','Oct–Mar',25,9.9252,78.1198),
      pi('Ooty','CJB','Nature','Queen of the Nilgiris in Tamil Nadu — UNESCO Nilgiri Mountain Railway, Botanical Gardens, Ooty Lake and Doddabetta Peak.','Mar–Jun, Sep–Nov',34,11.4102,76.6950),
      pi('Rameswaram','IXM','Coastal','Sacred island town in Tamil Nadu — Ramanathaswamy Temple corridors, Pamban sea bridge and ghost town of Dhanushkodi.','Oct–Apr',25,9.2876,79.3129),
      pi('Kanyakumari','TRV','Coastal','Southernmost tip of mainland India — sunrise & sunset over three seas, Vivekananda Rock Memorial and Thiruvalluvar Statue.','Oct–Mar',25,8.0883,77.5385),
      pi('Alleppey','COK','Nature','Venice of the East in Kerala — overnight backwater houseboat cruises, Kuttanad paddy fields and Marari Beach.','Nov–Feb',42,9.4981,76.3388),
      pi('Wayanad','CCJ','Nature','Misty Western Ghats in Kerala — Edakkal prehistoric caves, Banasura Sagar Dam, Chembra heart lake and wildlife.','Oct–May',34,11.6854,76.1320),
      pi('Varkala','TRV','Beach','Dramatic red cliff beach in Kerala — Papanasam Beach, cliffside cafes, Ayurvedic massages and Janardanaswamy Temple.','Nov–Mar',32,8.7379,76.7163),
      pi('Darjeeling','IXB','Scenic','Queen of the Hills — Tiger Hill sunrise over Kanchenjunga, UNESCO Toy Train, Happy Valley tea estate and monasteries.','Mar–May, Oct–Dec',32,27.0410,88.2663),
      pi('Shillong','SHL','Nature','Scotland of the East in Meghalaya — Umiam Lake, Elephant Falls, Laitlum Canyons and Cherrapunji living root bridges nearby.','Sep–May',32,25.5788,91.8933),
      pi('Kaziranga','GAU','Nature','UNESCO World Heritage National Park in Assam — jeep & elephant safaris to spot the Indian one-horned rhinoceros.','Nov–Apr',38,26.5775,93.1711),
      pi('Rann of Kutch','BHJ','Desert','Surreal white salt desert in Gujarat — moonlit Rann Utsav cultural festival, Kala Dungar and Bhuj handicrafts.','Nov–Feb',38,23.7337,69.8597),
      pi('Puri','BBI','Coastal','Coastal heritage of Odisha — Shree Jagannath Temple, Golden Beach, Chilika Lake dolphins and Konark Sun Temple.','Oct–Mar',26,19.8135,85.8312),
      pi('Shimla','SLV','Scenic','Historic Himalayan hill capital — The Ridge, Mall Road, Christ Church, Jakhoo Hanuman Temple and Kalka-Shimla railway.','Mar–Jun, Dec–Jan',35,31.1048,77.1734),
      pi('Lonavala','PNQ','Nature','Sahyadri mountain escape in Maharashtra — Tiger\'s Leap cliff, Karla & Bhaja caves, Pawna Lake camping and chikki treats.','Jul–Feb',32,18.7557,73.4091),
    ],
  },

  'South Korea': {
    flag: '🇰🇷', region: 'Asia', currency: 'KRW (₩)', language: 'Korean',
    timezone: 'KST (UTC+9)', visa: 'K-ETA / Korean tourist visa required for Indian passport',
    image: 'https://images.unsplash.com/photo-1517154421773-0529f29ea451?w=900&q=80',
    centerLat: 37.5665, centerLon: 126.9780,
    popular: [
      p('Seoul','ICN','City','Dynamic capital blending Joseon palaces (Gyeongbokgung), Bukchon Hanok Village, Myeongdong street food and K-pop districts.','Apr–Jun, Sep–Nov',110,37.5665,126.9780),
      p('Busan','PUS','Coastal','Coastal powerhouse — Haeundae Beach, colorful Gamcheon Culture Village, Haedong Yonggungsa sea temple and Jagalchi fish market.','May–Oct',85,35.1796,129.0756),
      p('Jeju Island','CJU','Island','Volcanic island paradise — Hallasan Mountain, Seongsan Ilchulbong Sunrise Peak, lava tubes and coastal waterfalls.','Apr–Jun, Sep–Nov',95,33.4996,126.5312),
      p('Gyeongju','PUS','History','Museum without walls — UNESCO Bulguksa Temple, Seokguram Grotto, ancient Silla royal tombs and Anapji Pond.','Apr–May, Oct–Nov',75,35.8562,129.2247),
      p('Incheon','ICN','City','Gateway port city — Songdo Central Park futuristic skyline, Chinatown, Wolmido island and coastal boardwalks.','Apr–Oct',80,37.4563,126.7052),
      p('Jeonju','CJU','Culture','Culinary and hanok capital — 700+ traditional wooden houses, bibimbap birthplace and artisan workshops.','Apr–Jun, Sep–Nov',70,35.8242,127.1480),
    ],
    underrated: [
      p('Sokcho','YNY','Nature','Gateway to Seoraksan National Park — jagged granite peaks, cable car vistas, Abai seaside village and fresh seafood.','Sep–Nov',75,38.2070,128.5918),
      p('Andong','PUS','History','Hahoe Folk Village UNESCO heritage — traditional mask dances, Confucian academies and river cliff panoramas.','Apr–Oct',65,36.5684,128.7294),
      p('Suwon','ICN','History','UNESCO Hwaseong Fortress — 18th-century stone ramparts, archery grounds and famous Korean fried chicken street.','Apr–Oct',70,37.2636,127.0286),
      p('Boseong','KWJ','Scenic','Emerald terraced green tea fields — rolling tea plantations, cedar forests and peaceful countryside trails.','May–Sep',60,34.7714,127.0801),
    ],
  },

  Germany: {
    flag: '🇩🇪', region: 'Europe', currency: 'EUR (€)', language: 'German',
    timezone: 'CET (UTC+1)', visa: 'Schengen Visa required for Indian passport',
    image: 'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=900&q=80',
    centerLat: 51.1657, centerLon: 10.4515,
    popular: [
      p('Berlin','BER','City','Historic & creative capital — Brandenburg Gate, Berlin Wall East Side Gallery, Museum Island and vibrant nightlife.','May–Sep',120,52.5200,13.4050),
      p('Munich','MUC','Culture','Bavarian capital — Marienplatz Glockenspiel, English Garden, Nymphenburg Palace and Neuschwanstein Castle day trips.','May–Oct',130,48.1351,11.5820),
      p('Frankfurt','FRA','City','Financial & cultural hub — Römerberg medieval square, Main Tower skyline, Palmengarten and Rhine valley gateway.','May–Sep',125,50.1109,8.6821),
      p('Hamburg','HAM','City','Maritime metropolis — Elbphilharmonie concert hall, UNESCO Speicherstadt brick warehouses and Alster lakes.','May–Sep',115,53.5511,9.9937),
      p('Cologne','CGN','History','Rhine river city — soaring Gothic Cologne Cathedral, chocolate museum, Hohenzollern bridge and old town.','May–Sep',110,50.9375,6.9603),
      p('Heidelberg','FRA','History','Romantic university town — hilltop Heidelberg Castle ruins, Philosopher\'s Walk and Neckar River stone bridge.','May–Oct',105,49.3988,8.6724),
    ],
    underrated: [
      p('Rothenburg ob der Tauber','NUE','Medieval','Fairytale walled medieval town — half-timbered houses, Plönlein corner, Night Watchman tour and Christmas village.','May–Oct, Dec',100,49.3779,10.1790),
      p('Dresden','DRS','Art','Florence on the Elbe — Zwinger Palace, Frauenkirche dome, Semperoper and Saxon Switzerland sandstone cliffs.','May–Sep',95,51.0504,13.7373),
      p('Black Forest','STR','Nature','Misty evergreen mountains — Triberg waterfalls, Lake Titisee, cuckoo clocks and Black Forest cake villages.','Jun–Sep',105,48.1322,8.2216),
      p('Nuremberg','NUE','History','Imperial castle city — medieval old town walls, Albrecht Dürer house and world-famous Christkindlesmarkt.','May–Sep, Dec',100,49.4521,11.0767),
    ],
  },

  Netherlands: {
    flag: '🇳🇱', region: 'Europe', currency: 'EUR (€)', language: 'Dutch',
    timezone: 'CET (UTC+1)', visa: 'Schengen Visa required for Indian passport',
    image: 'https://images.unsplash.com/photo-1512470876302-972faa2aa9a4?w=900&q=80',
    centerLat: 52.1326, centerLon: 5.2913,
    popular: [
      p('Amsterdam','AMS','City','Canal ring UNESCO city — Rijksmuseum, Van Gogh Museum, Anne Frank House, Jordaan cycling and tulip markets.','Apr–Sep',150,52.3676,4.9041),
      p('Rotterdam','RTM','City','Modern architectural wonder — Cube Houses, Markthal food hall, Erasmus Bridge and Kinderdijk windmills nearby.','May–Sep',120,51.9244,4.4777),
      p('Utrecht','AMS','Culture','Canal-side medieval heart — Dom Tower climb, sunken wharfside cafes and lively university streets.','Apr–Sep',115,52.0907,5.1214),
      p('The Hague','AMS','History','Royal seat of justice — Peace Palace, Mauritshuis (Girl with a Pearl Earring) and Scheveningen North Sea beach.','May–Sep',120,52.0705,4.3007),
      p('Haarlem','AMS','Culture','Golden Age charm — Grote Markt, Frans Hals Museum, historic windmills and spring tulip bulb fields nearby.','Apr–Sep',115,52.3874,4.6462),
      p('Delft','AMS','History','Blue-and-white pottery city — Vermeer heritage, serene canals, New Church and cobblestone market square.','Apr–Sep',110,52.0116,4.3571),
    ],
    underrated: [
      p('Giethoorn','AMS','Scenic','Venice of the Netherlands — car-free fairytale village of thatched cottages connected by quiet boat canals.','Apr–Sep',115,52.7397,6.0785),
      p('Zaanse Schans','AMS','Heritage','Open-air historic windmill village — working spice and paint mills, wooden clog makers and cheese farms.','Apr–Oct',95,52.4731,4.8165),
      p('Maastricht','MST','History','Southern cobbled enclave — Vrijthof square, underground St. Pietersberg caves and Romanesque churches.','May–Sep',110,50.8514,5.6910),
      p('Leiden','AMS','Academia','Oldest Dutch university city — 17th-century canals, Hortus Botanicus gardens and Rembrandt\'s birthplace.','Apr–Sep',110,52.1601,4.4970),
    ],
  },

  Austria: {
    flag: '🇦🇹', region: 'Europe', currency: 'EUR (€)', language: 'German',
    timezone: 'CET (UTC+1)', visa: 'Schengen Visa required for Indian passport',
    image: 'https://images.unsplash.com/photo-1516550893923-42d28e5677af?w=900&q=80',
    centerLat: 47.5162, centerLon: 14.5501,
    popular: [
      p('Vienna','VIE','Culture','Imperial capital of music — Schönbrunn Palace, St. Stephen\'s Cathedral, Vienna State Opera and grand coffeehouses.','Apr–Oct, Dec',135,48.2082,16.3738),
      p('Salzburg','SZG','Culture','Mozart\'s birthplace — Hohensalzburg Fortress, Mirabell Gardens, Sound of Music trails and baroque old town.','May–Oct',125,47.8095,13.0550),
      p('Hallstatt','SZG','Scenic','UNESCO alpine lakeside jewel — pastel houses clinging to Dachstein cliffs, Skywalk and ancient salt mines.','May–Oct',130,47.5622,13.6493),
      p('Innsbruck','INN','Adventure','Heart of the Alps — Golden Roof, Nordkette mountain cable car straight from town and Olympic ski jumps.','Jun–Sep, Dec–Mar',120,47.2692,11.4041),
      p('Graz','GRZ','Culture','Culinary & design city — Clock Tower hill, futuristic Kunsthaus museum and Mediterranean-style courtyards.','May–Sep',100,47.0707,15.4395),
      p('Zell am See','SZG','Nature','Glacier meets crystal alpine lake — Schmittenhöhe peaks, Kitzsteinhorn glacier and lakeside promenades.','Jun–Sep, Dec–Mar',125,47.3235,12.7968),
    ],
    underrated: [
      p('Wachau Valley','VIE','Scenic','UNESCO Danube river valley — terraced vineyards, Dürnstein castle ruins and riverside cycling paths.','May–Oct',105,48.3879,15.5194),
      p('Bad Gastein','SZG','Wellness','Belle Époque alpine spa town — dramatic town-center waterfall, thermal radon baths and mountain trails.','Jun–Sep, Dec–Mar',115,47.1154,13.1348),
      p('Melk','VIE','History','Home to golden baroque Melk Abbey overlooking the Danube — library frescoes and peaceful abbey gardens.','Apr–Oct',95,48.2279,15.3315),
      p('St. Anton','INN','Adventure','Legendary Tyrolean ski & alpine hiking resort — Arlberg passes, cable cars and cozy mountain huts.','Dec–Apr, Jul–Sep',130,47.1296,10.2682),
    ],
  },

  Malaysia: {
    flag: '🇲🇾', region: 'Southeast Asia', currency: 'MYR (RM)', language: 'Malay',
    timezone: 'MYT (UTC+8)', visa: 'Visa-free for Indian passport (30 days)',
    image: 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=900&q=80',
    centerLat: 4.2105, centerLon: 101.9758,
    popular: [
      p('Kuala Lumpur','KUL','City','Petronas Twin Towers, Batu Caves limestone shrines, Jalan Alor street food and Bukit Bintang skyline.','May–Jul, Dec–Feb',60,3.1390,101.6869),
      p('Penang','PEN','Food','George Town UNESCO heritage street art, Penang Hill funicular and Malaysia\'s unrivaled hawker street food capital.','Dec–Mar',48,5.4141,100.3288),
      p('Langkawi','LGK','Island','Archipelago of 99 islands — SkyCab cable car & SkyBridge, Pantai Cenang beach and mangrove eagle safaris.','Dec–Apr',65,6.3500,99.8000),
      p('Malacca','KUL','History','UNESCO Straits port — Dutch Red Square, Jonker Street night market, river cruises and Nyonya cuisine.','Year-round',42,2.1896,102.2501),
      p('Cameron Highlands','IPH','Nature','Cool misty hill station — Boh emerald tea plantations, Mossy Forest boardwalks and strawberry farms.','Feb–Sep',45,4.4721,101.3801),
      p('Kota Kinabalu','BKI','Nature','Borneo gateway — Mount Kinabalu peaks, Tunku Abdul Rahman marine islands and glowing firefly river cruises.','Feb–Sep',60,5.9804,116.0735),
    ],
    underrated: [
      p('Perhentian Islands','KBR','Diving','Turquoise coral islands off east coast — budget beach chalets, sea turtle snorkeling and jungle trails.','Mar–Oct',50,5.9154,102.7364),
      p('Ipoh','IPH','Food','Limestone cave temples (Kek Lok Tong), colonial old town, white coffee cafes and Lost World hot springs.','Jan–Sep',38,4.5975,101.0901),
      p('Kuching','KCH','Wildlife','Borneo\'s charming cat city — Bako National Park proboscis monkeys and Semenggoh orangutan sanctuary.','Apr–Sep',45,1.5533,110.3592),
      p('Tioman Island','JHB','Island','Lush volcanic marine reserve — coral reefs, Juara turtle sanctuary and waterfall jungle treks.','Mar–Oct',55,2.7902,104.1698),
    ],
  },

  Philippines: {
    flag: '🇵🇭', region: 'Southeast Asia', currency: 'PHP (₱)', language: 'Filipino',
    timezone: 'PHT (UTC+8)', visa: 'e-Visa / Visa-free with valid US/Japan/Schengen visa',
    image: 'https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?w=900&q=80',
    centerLat: 12.8797, centerLon: 121.7740,
    popular: [
      p('Palawan','PPS','Island','El Nido limestone lagoons, Puerto Princesa Underground River and secret emerald coves rated world\'s best island.','Dec–May',65,9.8349,118.7384),
      p('Boracay','MPH','Beach','Powdery White Beach, turquoise paraw sailing sunsets, Puka Shell Beach and water sports paradise.','Nov–May',75,11.9674,121.9248),
      p('Cebu','CEB','Adventure','Kawasan Falls canyoneering, Moalboal sardine run diving, historic Magellan\'s Cross and island hopping.','Dec–May',55,10.3157,123.8854),
      p('Siargao','IAO','Surf','Surfing capital of the Philippines — Cloud 9 wave boardwalk, Sugba Lagoon, Maasin coconut palm river.','Mar–Oct',60,9.8482,126.0458),
      p('Bohol','TAG','Nature','Cone-shaped Chocolate Hills, tiny Philippine tarsier sanctuary, Loboc river cruise and Panglao beaches.','Dec–May',55,9.8500,124.1435),
      p('Manila','MNL','History','Historic Intramuros Spanish walled city, Rizal Park, Binondo oldest Chinatown and Manila Bay sunsets.','Dec–Apr',55,14.5995,120.9842),
    ],
    underrated: [
      p('Coron','USU','Diving','Kayangan Lake crystal limestone cliffs, Twin Lagoon and world-famous WWII shipwreck scuba diving.','Dec–May',65,11.9986,120.2043),
      p('Batanes','BSO','Scenic','Dramatic rolling green hills & stone houses of northern islands — Marlboro Country cliffs and lighthouses.','Mar–Jun',70,20.4485,121.9708),
      p('Vigan','LAO','History','UNESCO Spanish colonial cobblestone town — Calle Crisologo horse carriages and ancestral mansions.','Nov–Apr',45,17.5747,120.3869),
      p('Siquijor','DGT','Island','Mystic coral island — Cambugahay multi-tiered turquoise waterfalls, cliff jumping and quiet sunsets.','Dec–May',45,9.2144,123.5150),
    ],
  },

  China: {
    flag: '🇨🇳', region: 'Asia', currency: 'CNY (¥)', language: 'Chinese (Mandarin)',
    timezone: 'CST (UTC+8)', visa: 'Chinese Tourist Visa required',
    image: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=900&q=80',
    centerLat: 35.8617, centerLon: 104.1954,
    popular: [
      p('Beijing','PEK','History','Great Wall of China, Forbidden City imperial palace, Temple of Heaven, Summer Palace and Peking duck.','Apr–May, Sep–Oct',95,39.9042,116.4074),
      p('Shanghai','PVG','City','Futuristic Pudong skyline, historic Bund waterfront, Yu Garden classical pavilions and Nanjing Road.','Apr–May, Sep–Nov',105,31.2304,121.4737),
      p('Xi\'an','XIY','History','Home of the Terracotta Warriors army, ancient City Wall cycling and bustling Muslim Quarter street food.','Apr–Jun, Sep–Oct',75,34.3416,108.9398),
      p('Chengdu','CTU','Wildlife','Giant Panda Breeding Research Base, fiery Sichuan hotpot, Jinli ancient street and Leshan Giant Buddha.','Mar–Jun, Sep–Nov',75,30.5728,104.0668),
      p('Guilin','KWL','Scenic','Karst mountain river magic — Li River bamboo rafting to Yangshuo, Reed Flute Cave and Longji rice terraces.','Apr–Oct',70,25.2736,110.2900),
      p('Zhangjiajie','DYG','Nature','Avatar Hallelujah sandstone pillars, Tianmen Mountain glass skywalk and world\'s longest glass bridge.','Apr–Oct',85,29.1171,110.4792),
    ],
    underrated: [
      p('Lijiang','LJG','Culture','UNESCO cobbled Naxi ancient town with snow-capped Jade Dragon Snow Mountain backdrop and canals.','Mar–Jun, Sep–Nov',70,26.8550,100.2278),
      p('Hangzhou','HGH','Scenic','Poetic West Lake willow causeways, Lingyin Buddhist temple and Dragon Well green tea hills.','Mar–May, Sep–Nov',80,30.2741,120.1551),
      p('Suzhou','PVG','Culture','Venice of the East — UNESCO classical Chinese scholar gardens, Grand Canal and silk museums.','Apr–Oct',75,31.2989,120.5853),
      p('Pingyao','TYN','History','Best-preserved Ming & Qing walled ancient city — lantern-lit courtyard inns and historic banks.','Apr–Oct',65,37.1887,112.1760),
    ],
  },

  Bhutan: {
    flag: '🇧🇹', region: 'South Asia', currency: 'BTN (Nu.)', language: 'Dzongkha / English',
    timezone: 'BTT (UTC+6)', visa: 'Permit at arrival for Indian citizens (SDF applies)',
    image: 'https://images.unsplash.com/photo-1553856622-d1b352e9a211?w=900&q=80',
    centerLat: 27.5142, centerLon: 90.4336,
    popular: [
      p('Paro','PBH','Culture','Sacred Tiger\'s Nest (Taktsang) cliffside monastery hike, Paro Dzong fortress and serene Himalayan valley.','Mar–May, Sep–Nov',95,27.4287,89.4164),
      p('Thimphu','PBH','Culture','World\'s only capital without traffic lights — giant Buddha Dordenma, Tashichho Dzong and weekend crafts bazaar.','Mar–May, Sep–Nov',90,27.4728,89.6390),
      p('Punakha','PBH','History','Subtropical valley of Bhutan\'s most majestic river fortress (Punakha Dzong), suspension bridge and Dochula Pass.','Feb–May, Sep–Nov',90,27.5921,89.8797),
      p('Phobjikha Valley','PBH','Nature','Glacial valley winter home to endangered black-necked cranes, Gangtey Monastery and pine trails.','Oct–Feb, Mar–May',85,27.4600,90.1800),
      p('Bumthang','BMT','Culture','Spiritual heartland of Bhutan — Jakar Dzong, ancient Jambay Lhakhang temple and buckwheat farms.','Apr–May, Sep–Nov',95,27.5494,90.7525),
      p('Dochula Pass','PBH','Scenic','3,100m mountain pass adorned with 108 memorial chortens and panoramic snow-covered Himalayan peaks.','Oct–Apr',80,27.4917,89.7495),
    ],
    underrated: [
      p('Haa Valley','PBH','Nature','Remote alpine valley near Chele La Pass — traditional farmstays, forests and quiet trails.','Apr–Oct',80,27.3875,89.2808),
      p('Trongsa','PBH','History','Dramatic cliffside Trongsa Dzong — ancestral seat of Bhutan\'s royal dynasty above Mangde Chhu gorge.','Mar–May, Sep–Nov',85,27.5026,90.5072),
      p('Gangtey','PBH','Nature','Hilltop Nyingmapa monastery overlooking vast crane wetlands and rustic wooden farmhouses.','Oct–Apr',85,27.4892,90.1742),
      p('Trashigang','PBH','Culture','Eastern Himalayan jewel — steep ridge fortress, weaving villages of Merak and Sakteng highlands.','Mar–May, Oct–Nov',80,27.3331,91.5542),
    ],
  },

  Russia: {
    flag: '🇷🇺', region: 'Europe / Asia', currency: 'RUB (₽)', language: 'Russian',
    timezone: 'MSK (UTC+3)', visa: 'Russian e-Visa available for Indian passport',
    image: 'https://images.unsplash.com/photo-1513326738677-b964603b136d?w=900&q=80',
    centerLat: 61.5240, centerLon: 105.3188,
    popular: [
      p('Moscow','SVO','History','Red Square, colorful St. Basil\'s Cathedral domes, Kremlin walls, Bolshoi Theatre and palatial Metro stations.','May–Sep',105,55.7558,37.6173),
      p('Saint Petersburg','LED','Culture','Venice of the North — Hermitage Winter Palace, Peterhof fountains, Church of the Savior on Spilled Blood.','May–Sep',100,59.9311,30.3609),
      p('Kazan','KZN','Culture','1,000-year Volga crossroads — UNESCO Kazan Kremlin, turquoise Kul Sharif Mosque and Tatar cuisine.','May–Sep',75,55.7961,49.1064),
      p('Sochi','AER','Coastal','Black Sea subtropical Riviera paired with Krasnaya Polyana Caucasus ski and mountain peaks.','Jun–Sep, Dec–Mar',85,43.5855,39.7231),
      p('Lake Baikal','IKT','Nature','World\'s deepest & clearest freshwater lake in Siberia — Olkhon Island, shaman rocks and winter blue ice.','Feb–Mar, Jul–Sep',90,53.5587,108.1650),
      p('Vladivostok','VVO','Coastal','Pacific terminus of Trans-Siberian Railway — Golden Horn suspension bridges and Russky Island cliffs.','Jun–Sep',80,43.1155,131.8855),
    ],
    underrated: [
      p('Suzdal','SVO','Heritage','Golden Ring open-air museum town — onion-domed white monasteries, wooden windmills and meadows.','May–Sep',75,56.4196,40.4494),
      p('Murmansk','MMK','Nature','World\'s largest Arctic Circle city — prime winter Northern Lights hunting and Teriberka tundra coast.','Nov–Mar',85,68.9585,33.0827),
      p('Veliky Novgorod','LED','History','Birthplace of Russian statehood — 11th-century Kremlin and ancient birch-bark heritage.','May–Sep',70,58.5229,31.2698),
      p('Kamchatka','PKC','Adventure','Ring of Fire wilderness — smoking volcanoes, Valley of Geysers, hot springs and brown bears.','Jul–Sep',140,53.0245,158.6435),
    ],
  },

  Croatia: {
    flag: '🇭🇷', region: 'Europe', currency: 'EUR (€)', language: 'Croatian',
    timezone: 'CET (UTC+1)', visa: 'Schengen Visa required for Indian passport',
    image: 'https://images.unsplash.com/photo-1555990793-da11153b2473?w=900&q=80',
    centerLat: 45.1000, centerLon: 15.2000,
    popular: [
      p('Dubrovnik','DBV','History','Pearl of the Adriatic — UNESCO stone city walls, terracotta Stradun promenade, Mount Srđ cable car and Lokrum Island.','May–Jun, Sep–Oct',140,42.6507,18.0944),
      p('Split','SPU','History','1,700-year-old Roman Diocletian\'s Palace alive with cafes, Riva waterfront and ferry gateway to islands.','May–Sep',115,43.5081,16.4402),
      p('Plitvice Lakes','ZAG','Nature','UNESCO wonderland of 16 terraced turquoise lakes linked by cascading waterfalls and wooden boardwalks.','Apr–Oct',95,44.8654,15.5820),
      p('Hvar','SPU','Island','Sunniest Dalmatian island — lavender hills, Fortica hilltop fortress, Pakleni islands and turquoise bays.','May–Sep',135,43.1729,16.4412),
      p('Zagreb','ZAG','City','Charming Austro-Hungarian capital — Museum of Broken Relationships, St. Mark\'s tiled roof and cafe terraces.','Apr–Oct',90,45.8150,15.9819),
      p('Zadar','ZAD','Coastal','Roman ruins meet modern art — Sea Organ wave music, Sun Salutation sunset and Kornati archipelago.','May–Sep',95,44.1194,15.2314),
    ],
    underrated: [
      p('Rovinj','PUY','Coastal','Istrian Venetian-style peninsula town — pastel alleyways, hilltop St. Euphemia bell tower and truffle hills.','May–Sep',105,45.0812,13.6387),
      p('Korčula','DBV','Island','Walled stone birthplace of Marco Polo — pine coves, sword dances and hillside vineyards.','May–Sep',100,42.9597,17.1358),
      p('Pula','PUY','History','Home to one of the best-preserved Roman amphitheatres on Earth overlooking the sparkling Adriatic.','May–Sep',95,44.8666,13.8496),
      p('Šibenik','SPU','History','UNESCO Renaissance St. James Cathedral built entirely of stone plus Krka waterfalls nearby.','May–Sep',90,43.7350,15.8952),
    ],
  },

  Jordan: {
    flag: '🇯🇴', region: 'Middle East', currency: 'JOD (JD)', language: 'Arabic',
    timezone: 'AST (UTC+3)', visa: 'Jordan Pass / Visa on Arrival for Indian passport',
    image: 'https://images.unsplash.com/photo-1548786811-dd6e453ccca7?w=900&q=80',
    centerLat: 30.5852, centerLon: 36.2384,
    popular: [
      p('Petra','AMM','Wonder','Rose-red Nabataean rock-carved city — walk the Siq canyon to the Treasury and Monastery, one of the New Seven Wonders.','Mar–May, Sep–Nov',115,30.3285,35.4444),
      p('Wadi Rum','AQJ','Desert','Valley of the Moon — Mars-like red sandstone arches, 4x4 Bedouin jeep safaris and luxury stargazing bubble camps.','Mar–May, Oct–Nov',105,29.5765,35.4194),
      p('Amman','AMM','History','Seven-hilled capital — hilltop Citadel Roman ruins, 6,000-seat Roman Theatre and vibrant Rainbow Street knafeh.','Mar–May, Sep–Nov',80,31.9454,35.9284),
      p('Dead Sea','AMM','Wellness','Lowest point on Earth (-430m) — float effortlessly in mineral-rich hypersaline water and natural mud spas.','Mar–May, Oct–Nov',125,31.5590,35.4732),
      p('Aqaba','AQJ','Diving','Red Sea coastal resort — vibrant coral reefs, sunken tank wreck dives and sunny winter beaches.','Oct–May',90,29.5321,35.0063),
      p('Jerash','AMM','History','Pompeii of the East — remarkably intact Roman colonnaded Oval Plaza, Hadrian\'s Arch and chariot hippodrome.','Mar–May, Sep–Nov',70,32.2747,35.8961),
    ],
    underrated: [
      p('Madaba','AMM','History','City of Mosaics — 6th-century Byzantine Holy Land mosaic map and Mount Nebo biblical panorama.','Mar–May, Sep–Nov',70,31.7160,35.7939),
      p('Dana Biosphere Reserve','AMM','Trekking','Dramatic sandstone canyon eco-lodge trails spanning four distinct climate zones from plateau to desert.','Mar–Jun, Sep–Nov',75,30.6776,35.6119),
      p('Ajloun','AMM','History','12th-century Saladin-era hilltop Islamic castle surrounded by Jordan\'s lush green pine and oak forests.','Mar–Jun, Sep–Nov',65,32.3326,35.7517),
      p('Kerak','AMM','History','Colossal Crusader stone fortress perched above the King\'s Highway with vaulted underground passages.','Mar–May, Sep–Nov',65,31.1853,35.7048),
    ],
  },

  Kenya: {
    flag: '🇰🇪', region: 'Africa', currency: 'KES (KSh)', language: 'Swahili / English',
    timezone: 'EAT (UTC+3)', visa: 'Kenya eTA required ($30) for Indian passport',
    image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=900&q=80',
    centerLat: -0.0236, centerLon: 37.9062,
    popular: [
      p('Maasai Mara','NBO','Adventure','Greatest Wildlife Show on Earth — Great Wildebeest Migration, Big Five game drives and hot air balloon sunrises.','Jul–Oct, Jan–Feb',185,-1.4061,35.0169),
      p('Nairobi','NBO','City','World\'s only capital with a wildlife National Park — Giraffe Centre, David Sheldrick elephant orphanage and Karen Blixen.','Jun–Oct, Jan–Feb',95,-1.2921,36.8219),
      p('Amboseli','NBO','Wildlife','Iconic herds of elephants walking beneath snow-capped Mount Kilimanjaro across savannah wetlands.','Jun–Oct, Jan–Feb',165,-2.6527,37.2606),
      p('Diani Beach','MBA','Beach','Award-winning powdery white Indian Ocean beach — turquoise reefs, colobus monkeys and kite surfing.','Dec–Mar, Jul–Oct',110,-4.2798,39.5947),
      p('Mombasa','MBA','History','Swahili coast island city — UNESCO Fort Jesus, carved wooden Old Town doors and spice markets.','Dec–Mar, Jul–Oct',85,-4.0435,39.6682),
      p('Lake Nakuru','NBO','Nature','Rift Valley alkaline lake — black and white rhinos, Rothchild\'s giraffes and flamingo flocks.','Year-round',120,-0.3667,36.0833),
    ],
    underrated: [
      p('Lamu Island','LAU','Culture','Car-free UNESCO Swahili old town — 14th-century stone architecture, donkey transport and sunset dhow sails.','Dec–Mar, Jul–Oct',95,-2.2717,40.9020),
      p('Samburu','NBO','Wildlife','Northern arid reserve home to rare Samburu Special Five — Grevy\'s zebra, reticulated giraffe and Somali ostrich.','Jun–Oct, Jan–Feb',155,0.5692,37.5343),
      p('Watamu','MYD','Marine Life','Pristine coral marine national park, Mida Creek mangrove boardwalks and ancient Gede ruins.','Dec–Mar, Jul–Oct',100,-3.3539,40.0176),
      p('Tsavo','MBA','Adventure','Kenya\'s largest wilderness — red-dust elephants, Mzima underwater hippo springs and Lugard Falls.','Jun–Oct, Jan–Feb',135,-2.7793,38.4631),
    ],
  },

  'Czech Republic': {
    flag: '🇨🇿', region: 'Europe', currency: 'CZK (Kč)', language: 'Czech',
    timezone: 'CET (UTC+1)', visa: 'Schengen Visa required for Indian passport',
    image: 'https://images.unsplash.com/photo-1519677100203-a0e668c92439?w=900&q=80',
    centerLat: 49.8175, centerLon: 15.4730,
    popular: [
      p('Prague','PRG','History','City of a Hundred Spires — Charles Bridge at dawn, Prague Castle, Astronomical Clock and Old Town Square.','Apr–Oct, Dec',95,50.0755,14.4378),
      p('Český Krumlov','PRG','Medieval','UNESCO Vltava river bend fairytale town — pastel Renaissance houses and cliffside castle towers.','May–Sep',85,48.8127,14.3175),
      p('Karlovy Vary','KLV','Wellness','Grand colonnade thermal spa town — pastel palaces, hot spring drinking fountains and forested hills.','May–Sep',90,50.2319,12.8712),
      p('Brno','BRQ','Culture','Vibrant Moravian hub — Špilberk Castle, Villa Tugendhat UNESCO modernism and historic underground ossuary.','May–Sep',75,49.1951,16.6068),
      p('Kutná Hora','PRG','History','Medieval silver-mining UNESCO city — Gothic St. Barbara\'s Cathedral and the famed Sedlec Bone Chapel.','Apr–Oct',70,49.9484,15.2682),
      p('Pilsen','PRG','Culture','Home of original golden Pilsner beer — historic underground cellars, Great Synagogue and Renaissance square.','May–Sep',75,49.7384,13.3736),
    ],
    underrated: [
      p('Telč','BRQ','Medieval','UNESCO jewel box square framed by pastel Renaissance arcaded houses reflected in tranquil ponds.','May–Sep',70,49.1842,15.4528),
      p('Bohemian Switzerland','PRG','Nature','Pravčická Brána natural sandstone arch, Edmund Gorge boat rides and misty pine canyons.','May–Oct',80,50.8833,14.3833),
      p('Olomouc','BRQ','History','Underrated baroque masterpiece — UNESCO Holy Trinity Column, astronomical clock and student squares.','May–Sep',65,49.5938,17.2509),
      p('Mikulov','BRQ','Scenic','Moravian wine-country town beneath white limestone Pálava hills and baroque chateau spires.','May–Oct',70,48.8056,16.6378),
    ],
  },

  Sweden: {
    flag: '🇸🇪', region: 'Europe', currency: 'SEK (kr)', language: 'Swedish',
    timezone: 'CET (UTC+1)', visa: 'Schengen Visa required for Indian passport',
    image: 'https://images.unsplash.com/photo-1509356843151-3e7d96241e11?w=900&q=80',
    centerLat: 60.1282, centerLon: 18.6435,
    popular: [
      p('Stockholm','ARN','City','Capital spread across 14 islands — medieval Gamla Stan, Vasa Museum, Djurgården parks and fika culture.','May–Sep',145,59.3293,18.0686),
      p('Gothenburg','GOT','Coastal','West coast culinary city — Haga wooden district, archipelago ferries, Liseberg and fresh seafood.','May–Sep',125,57.7089,11.9746),
      p('Kiruna','KRN','Nature','Arctic Lapland — Jukkasjärvi Icehotel, reindeer sledding, dog sleds and vivid Northern Lights.','Dec–Mar, Jul–Aug',160,67.8558,20.2253),
      p('Visby','VBY','Medieval','UNESCO walled Hanseatic rose town on Gotland Island — medieval church ruins and Baltic cliffs.','Jun–Aug',130,57.6348,18.2948),
      p('Malmö','MMX','City','Eco-modernist harbor city — Turning Torso tower, Kungsparken and Øresund bridge link to Copenhagen.','May–Sep',120,55.6050,13.0038),
      p('Uppsala','ARN','History','Historic university & Viking roots — towering Uppsala Cathedral, botanical gardens and Gamla Uppsala mounds.','May–Sep',110,59.8586,17.6389),
    ],
    underrated: [
      p('Abisko','KRN','Nature','Aurora Sky Station in a rain-shadow microclimate — among Earth\'s clearest Northern Lights viewing spots.','Nov–Mar, Jul–Aug',150,68.3500,18.8300),
      p('Marstrand','GOT','Coastal','Car-free sailing island — Carlsten Fortress, granite swimming cliffs and pastel summer villas.','Jun–Aug',125,57.8861,11.5819),
      p('Sigtuna','ARN','History','Sweden\'s oldest town (founded 980 AD) — rune stones, Lake Mälaren shores and cozy wooden cafes.','May–Sep',110,59.6172,17.7235),
      p('High Coast','SDL','Nature','UNESCO Höga Kusten — world\'s fastest post-glacial land uplift cliffs, Skuleskogen gorge and island ferries.','Jun–Sep',115,63.0667,18.4833),
    ],
  },

}

// ============================================================
// FLIGHT PRICING ENGINE
// ============================================================
const ROUTE_PRICES = {
  'BOM-NRT':{ h:9.5, min:450,max:1200 }, 'DEL-NRT':{ h:8.5,min:420,max:1100 },
  'BOM-ITM':{ h:9.5, min:430,max:1150 }, 'DEL-ITM':{ h:8.5,min:400,max:1050 },
  'BOM-BKK':{ h:5.5, min:220,max:650 },  'DEL-BKK':{ h:4.5,min:190,max:580 },
  'BOM-MLE':{ h:2.5, min:180,max:480 },  'DEL-MLE':{ h:3.5,min:200,max:520 },
  'BOM-DPS':{ h:7.5, min:280,max:780 },  'DEL-DPS':{ h:6.5,min:260,max:720 },
  'BOM-FCO':{ h:9.5, min:530,max:1550 }, 'DEL-FCO':{ h:8.5,min:490,max:1450 },
  'BOM-CDG':{ h:9.5, min:540,max:1580 }, 'DEL-CDG':{ h:8.5,min:500,max:1500 },
  'BOM-JTR':{ h:8.5, min:520,max:1500 }, 'DEL-ATH':{ h:7.0,min:450,max:1350 },
  'BOM-BCN':{ h:9.0, min:510,max:1480 }, 'DEL-MAD':{ h:8.5,min:490,max:1450 },
  'BOM-IST':{ h:6.5, min:300,max:900 },  'DEL-IST':{ h:6.0,min:280,max:850 },
  'BOM-LHR':{ h:10.0,min:550,max:1600 }, 'DEL-LHR':{ h:9.0,min:500,max:1500 },
  'BOM-DXB':{ h:3.0, min:120,max:450 },  'DEL-DXB':{ h:3.5,min:130,max:480 },
  'BOM-AUH':{ h:3.0, min:115,max:430 },  'DEL-AUH':{ h:3.5,min:125,max:460 },
  'BOM-CMB':{ h:2.8, min:120,max:350 },  'BLR-CMB':{ h:1.5,min:90,max:280 },
  'BOM-SIN':{ h:5.5, min:230,max:680 },  'DEL-SIN':{ h:5.0,min:210,max:620 },
  'BOM-SYD':{ h:13.5,min:700,max:2000 }, 'DEL-SYD':{ h:12.5,min:680,max:1950 },
  'BOM-JFK':{ h:17.0,min:850,max:2500 }, 'DEL-JFK':{ h:15.5,min:800,max:2400 },
  'BOM-LAX':{ h:18.5,min:900,max:2600 }, 'DEL-LAX':{ h:17.0,min:850,max:2500 },
  'BOM-CPT':{ h:11.5,min:600,max:1700 }, 'DEL-CPT':{ h:12.0,min:620,max:1750 },
  'BOM-YVR':{ h:16.5,min:800,max:2300 }, 'DEL-YYZ':{ h:15.0,min:750,max:2200 },
  'BOM-GIG':{ h:18.5,min:900,max:2600 }, 'DEL-KTM':{ h:2.5,min:80,max:250 },
  'BOM-KTM':{ h:2.0, min:70,max:220 },   'DEL-PKR':{ h:1.5,min:60,max:180 },
  'BOM-RAK':{ h:9.0, min:500,max:1450 }, 'DEL-CAI':{ h:5.5,min:280,max:850 },
  'BOM-HAN':{ h:5.0, min:210,max:620 },  'DEL-HAN':{ h:4.5,min:190,max:580 },
  'BOM-REP':{ h:5.5, min:250,max:700 },  'DEL-REP':{ h:5.0,min:230,max:660 },
  'BOM-LIS':{ h:9.5, min:530,max:1550 }, 'DEL-OPO':{ h:9.5,min:530,max:1550 },
  'BOM-MEX':{ h:19.0,min:950,max:2800 }, 'BOM-GIG':{ h:18.5,min:900,max:2600 },
  'BOM-OSL':{ h:10.0,min:560,max:1620 }, 'BOM-KEF':{ h:11.0,min:580,max:1680 },
  'BOM-ZRH':{ h:9.5, min:540,max:1570 }, 'BOM-ZQN':{ h:14.5,min:720,max:2100 },
  // Fallback by region
  'DEFAULT_SE_ASIA':  { h:5.5,min:220,max:650 },
  'DEFAULT_S_ASIA':   { h:3.0,min:100,max:300 },
  'DEFAULT_MIDDLE_EAST':{ h:3.5,min:120,max:450 },
  'DEFAULT_EUROPE':   { h:9.0,min:490,max:1500 },
  'DEFAULT_AFRICA':   { h:11.0,min:550,max:1650 },
  'DEFAULT_AMERICAS': { h:17.0,min:800,max:2500 },
  'DEFAULT_OCEANIA':  { h:13.0,min:680,max:1950 },
}

function routeKey(from, to) {
  const k1 = `${from}-${to}`, k2 = `${to}-${from}`
  return ROUTE_PRICES[k1] || ROUTE_PRICES[k2] || null
}

function regionFallback(region = '') {
  const r = region.toLowerCase()
  if (r.includes('southeast asia')) return ROUTE_PRICES['DEFAULT_SE_ASIA']
  if (r.includes('south asia')) return ROUTE_PRICES['DEFAULT_S_ASIA']
  if (r.includes('middle east')) return ROUTE_PRICES['DEFAULT_MIDDLE_EAST']
  if (r.includes('europe')) return ROUTE_PRICES['DEFAULT_EUROPE']
  if (r.includes('africa')) return ROUTE_PRICES['DEFAULT_AFRICA']
  if (r.includes('america')) return ROUTE_PRICES['DEFAULT_AMERICAS']
  if (r.includes('oceania')) return ROUTE_PRICES['DEFAULT_OCEANIA']
  return ROUTE_PRICES['DEFAULT_EUROPE']
}

function airlineName(region = '') {
  const r = region.toLowerCase()
  if (r.includes('southeast asia')) return 'IndiGo / Air Asia / Thai Airways'
  if (r.includes('south asia')) return 'IndiGo / Air India / Sri Lankan Airlines'
  if (r.includes('middle east')) return 'Air Arabia / IndiGo / Air India'
  if (r.includes('africa')) return 'Air India / Ethiopian Airlines / Emirates'
  if (r.includes('europe')) return 'Air India / Lufthansa / British Airways'
  if (r.includes('oceania')) return 'Air India / Qantas / Singapore Airlines'
  if (r.includes('america')) return 'Air India / United / Delta'
  return 'Air India / IndiGo / Emirates'
}

export function getFlightOptions(fromIATA, toIATA, travelers = 1, region = '') {
  const rt = routeKey(fromIATA, toIATA) || regionFallback(region)
  const hrs = rt.h
  const hStr = `${Math.floor(hrs)}h ${Math.round((hrs % 1) * 60)}m`
  const airline = airlineName(region)

  const eco     = Math.round((rt.min + (rt.max - rt.min) * 0.25) * travelers)
  const premium = Math.round((rt.min + (rt.max - rt.min) * 0.60) * travelers)
  const biz     = Math.round(rt.max * travelers)

  const pp = (total) => `$${Math.round(total / travelers).toLocaleString()} / person`

  return [
    { id:'eco',     class:'Economy',         airline, duration:hStr, stops: hrs > 7 ? '1 stop':'Non-stop', price:eco,     priceLabel:`$${eco.toLocaleString()}`,     perPerson:pp(eco),     features:['Carry-on 7kg','1 checked bag 20kg','Meal included'], recommended:false },
    { id:'premium', class:'Premium Economy', airline, duration:hStr, stops: hrs > 10? '1 stop':'Non-stop', price:premium, priceLabel:`$${premium.toLocaleString()}`, perPerson:pp(premium), features:['Extra legroom 34"','2 checked bags','Priority boarding','Meal + snack'], recommended:true },
    { id:'biz',     class:'Business Class',  airline:'Emirates / Singapore Airlines / Air India',          duration:hStr, stops:'Non-stop',                          price:biz,     priceLabel:`$${biz.toLocaleString()}`,     perPerson:pp(biz),     features:['Lie-flat seat','Lounge access','Chauffeur pick-up','Fine dining','3 bags 32kg'], recommended:false },
  ]
}

// ============================================================
// ITINERARY GENERATOR
// ============================================================
const MORNING_ACTIVITIES = {
  City:       ['Explore old town on foot','Visit main cathedral or mosque','Street food breakfast tour','City museum deep-dive','Sunrise at iconic viewpoint'],
  Beach:      ['Sunrise beach walk','Water sports session (surfing/snorkelling)','Kayak along the coastline','Boat trip to nearby island','Beach yoga at dawn'],
  Culture:    ['Temple & heritage site visit','Traditional market at dawn','Cultural walk with local guide','Handicraft workshop','Monastery meditation session'],
  History:    ['Ancient ruins tour at opening time','Archaeological museum','UNESCO heritage site walk','Historical palace tour','Roman/Greek site guided walk'],
  Nature:     ['Sunrise hike to viewpoint','Wildlife safari (best at dawn)','Waterfall trek','National park ranger walk','Bird watching at wetlands'],
  Island:     ['Snorkelling at house reef','Sunrise boat trip','Beach walk to hidden cove','Dive with marine life','Fishing with local boat'],
  Trekking:   ['Trek to mountain viewpoint','Ridge walk at sunrise','Acclimatisation walk','Porter hire and basecamp start','Alpine meadow stroll'],
  Adventure:  ['White-water rafting','Canyon trek','Bungee / paragliding','Zip-line through forest','Rock climbing with guide'],
  Luxury:     ['Sunrise yoga on private deck','Spa morning treatment','Private beach breakfast','Golf on resort course','Butler-guided private tour'],
  Diving:     ['Morning two-tank dive','Dive briefing + reef dive','Night dive preparation','Underwater photography session','Wreck dive'],
  Wine:       ['Vineyard walk at sunrise','Cellar tour and barrel tasting','Olive grove walk','Truffle hunting with dog','Harvest season picking'],
  Art:        ['Gallery opening visit','Street art neighbourhood walk','Artist studio tour','Craft market at dawn','Architecture walking tour'],
  Hidden_Gem: ['Explore village at own pace','Local family breakfast','Hidden waterfall hike','Traditional craft workshop','Sunrise at unmarked viewpoint'],
  Geothermal: ['Geothermal field walk at dawn','Hot spring dip','Geyser eruption watch','Volcano crater hike','Lava field walk'],
  Fjord:      ['Fjord kayaking at dawn','Ferry to waterfall base','Glacier hike start','Mountain biking along fjord','RIB speed boat tour'],
}

export function generateItinerary(country, place, days) {
  return getRealItineraryForPlace(place?.name, country, days, place)
}

// Flat list for Explore page
export function getAllPlaces() {
  const result = []
  Object.entries(WORLD_DESTINATIONS).forEach(([country, data]) => {
    const all = [...(data.popular || []), ...(data.underrated || [])]
    all.forEach(place => {
      const entry = {
        ...place,
        country,
        flag: data.flag,
        region: data.region,
        currency: data.currency,
        image: `https://picsum.photos/seed/${encodeURIComponent(place.name)}/600/400`,
        unsplashQuery: place.unsplash,
        rating: (4.3 + Math.random() * 0.7).toFixed(1),
        budget: place.isIndian ? `₹${Math.round(place.avgCostPerDay * 83)}/day` : `$${place.avgCostPerDay}/day`,
        liked: false,
        id: `${country}-${place.name}`.replace(/ /g,'-').toLowerCase(),
      }
      result.push(entry)
    })
  })
  return result
}
