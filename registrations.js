// Aircraft registrations: the format used by each country (two-letter country code from airports_*.js).
// Each entry is [mark, pattern, first]:
//   mark    the start of the registration, for example "SE-" for Sweden or "C-F" for Canada
//   pattern what follows the mark. L = a letter A-Z, K = a letter without I and O (US style), D = a digit.
//           Leave it out for three letters (SE-AAA, SE-AAB, ...).
//   first   where the numbering starts. Leave it out to start from the lowest (AAA, AAAA, 0000 ...).
// Planes delivered to a country get the next free registration of that country's format.
// A country that is missing here gets its country code, for example "XX-AAA".
// Territories use the marks of the country they belong to. These marks come from my own knowledge,
// checked against the ITU callsign allocations, so edit any entry that is wrong.
const REGISTRATION_FORMATS = {
  AE: ["A6-"],                    // United Arab Emirates
  AF: ["YA-"],                    // Afghanistan
  AG: ["V2-"],                    // Antigua & Barbuda
  AI: ["VP-A", "LL"],             // Anguilla
  AL: ["ZA-"],                    // Albania
  AM: ["EK-", "DDDDD", "30001"],  // Armenia
  AO: ["D2-"],                    // Angola
  AR: ["LV-"],                    // Argentina
  AS: ["N", "DDDKK", "100AA"],    // American Samoa
  AT: ["OE-"],                    // Austria
  AU: ["VH-"],                    // Australia
  AW: ["P4-"],                    // Aruba
  AZ: ["4K-AZ", "DDD", "100"],    // Azerbaijan
  BA: ["E7-"],                    // Bosnia & Herzegovina
  BB: ["8P-"],                    // Barbados
  BD: ["S2-"],                    // Bangladesh
  BE: ["OO-"],                    // Belgium
  BF: ["XT-"],                    // Burkina Faso
  BG: ["LZ-"],                    // Bulgaria
  BH: ["A9C-", "LL"],             // Bahrain
  BI: ["9U-"],                    // Burundi
  BJ: ["TY-"],                    // Benin
  BL: ["F-O"],                    // St. Barthélemy
  BM: ["VP-B", "LL"],             // Bermuda
  BN: ["V8-"],                    // Brunei
  BO: ["CP-", "DDDD", "1000"],    // Bolivia
  BQ: ["PJ-"],                    // Caribbean Netherlands
  BR: ["PR-"],                    // Brazil
  BS: ["C6-"],                    // Bahamas
  BT: ["A5-"],                    // Bhutan
  BW: ["A2-"],                    // Botswana
  BY: ["EW-", "DDDLL", "100AA"],  // Belarus
  BZ: ["V3-"],                    // Belize
  CA: ["C-F"],                    // Canada
  CC: ["VH-"],                    // Cocos (Keeling) Islands
  CD: ["9Q-"],                    // Congo - Kinshasa
  CF: ["TL-"],                    // Central African Republic
  CG: ["TN-"],                    // Congo - Brazzaville
  CH: ["HB-"],                    // Switzerland
  CI: ["TU-"],                    // Côte d’Ivoire
  CK: ["E5-"],                    // Cook Islands
  CL: ["CC-"],                    // Chile
  CM: ["TJ-"],                    // Cameroon
  CN: ["B-", "DDDD", "1001"],     // China
  CO: ["HK-", "DDDD", "1000"],    // Colombia
  CR: ["TI-"],                    // Costa Rica
  CU: ["CU-T", "DDDD", "1000"],   // Cuba
  CV: ["D4-"],                    // Cape Verde
  CW: ["PJ-"],                    // Curaçao
  CX: ["VH-"],                    // Christmas Island
  CY: ["5B-"],                    // Cyprus
  CZ: ["OK-"],                    // Czechia
  DE: ["D-A"],                    // Germany
  DJ: ["J2-"],                    // Djibouti
  DK: ["OY-"],                    // Denmark
  DM: ["J7-"],                    // Dominica
  DO: ["HI", "DDDD", "1000"],     // Dominican Republic
  DZ: ["7T-V", "LL"],             // Algeria
  EC: ["HC-"],                    // Ecuador
  EE: ["ES-"],                    // Estonia
  EG: ["SU-"],                    // Egypt
  EH: ["CN-"],                    // Western Sahara
  ER: ["E3-"],                    // Eritrea
  ES: ["EC-"],                    // Spain
  ET: ["ET-"],                    // Ethiopia
  FI: ["OH-"],                    // Finland
  FJ: ["DQ-"],                    // Fiji
  FK: ["VP-F", "LL"],             // Falkland Islands
  FM: ["V6-"],                    // Micronesia
  FO: ["OY-"],                    // Faroe Islands
  FR: ["F-G"],                    // France
  GA: ["TR-"],                    // Gabon
  GB: ["G-", "LLLL"],             // United Kingdom
  GD: ["J3-"],                    // Grenada
  GE: ["4L-"],                    // Georgia
  GF: ["F-O"],                    // French Guiana
  GG: ["2-", "LLLL"],             // Guernsey
  GH: ["9G-"],                    // Ghana
  GI: ["VP-G", "LL"],             // Gibraltar
  GL: ["OY-H", "LL"],             // Greenland
  GM: ["C5-"],                    // Gambia
  GN: ["3X-"],                    // Guinea
  GP: ["F-O"],                    // Guadeloupe
  GQ: ["3C-"],                    // Equatorial Guinea
  GR: ["SX-"],                    // Greece
  GT: ["TG-"],                    // Guatemala
  GU: ["N", "DDDKK", "100AA"],    // Guam
  GW: ["J5-"],                    // Guinea-Bissau
  GY: ["8R-"],                    // Guyana
  HK: ["B-H", "LL"],              // Hong Kong SAR China
  HN: ["HR-"],                    // Honduras
  HR: ["9A-"],                    // Croatia
  HT: ["HH-"],                    // Haiti
  HU: ["HA-"],                    // Hungary
  ID: ["PK-"],                    // Indonesia
  IE: ["EI-"],                    // Ireland
  IL: ["4X-"],                    // Israel
  IM: ["M-", "LLLL"],             // Isle of Man
  IN: ["VT-"],                    // India
  IQ: ["YI-"],                    // Iraq
  IR: ["EP-"],                    // Iran
  IS: ["TF-"],                    // Iceland
  IT: ["I-", "LLLL"],             // Italy
  JE: ["ZJ-"],                    // Jersey
  JM: ["6Y-"],                    // Jamaica
  JO: ["JY-"],                    // Jordan
  JP: ["JA", "DDDD", "0001"],     // Japan
  KE: ["5Y-"],                    // Kenya
  KG: ["EX-", "DDDDD", "10001"],  // Kyrgyzstan
  KH: ["XU-"],                    // Cambodia
  KI: ["T3-"],                    // Kiribati
  KM: ["D6-"],                    // Comoros
  KN: ["V4-"],                    // St. Kitts & Nevis
  KP: ["P-", "DDD", "600"],       // North Korea
  KR: ["HL", "DDDD", "7500"],     // South Korea
  KW: ["9K-"],                    // Kuwait
  KY: ["VP-C", "LL"],             // Cayman Islands
  KZ: ["UP-B", "DDDD", "1001"],   // Kazakhstan
  LA: ["RDPL-", "DDDDD", "34001"],// Laos
  LB: ["OD-"],                    // Lebanon
  LC: ["J6-"],                    // St. Lucia
  LK: ["4R-"],                    // Sri Lanka
  LR: ["EL-"],                    // Liberia
  LS: ["7P-"],                    // Lesotho
  LT: ["LY-"],                    // Lithuania
  LU: ["LX-"],                    // Luxembourg
  LV: ["YL-"],                    // Latvia
  LY: ["5A-"],                    // Libya
  MA: ["CN-"],                    // Morocco
  MD: ["ER-"],                    // Moldova
  ME: ["4O-"],                    // Montenegro
  MF: ["F-O"],                    // St. Martin
  MG: ["5R-"],                    // Madagascar
  MH: ["V7-"],                    // Marshall Islands
  MK: ["Z3-"],                    // North Macedonia
  ML: ["TZ-"],                    // Mali
  MM: ["XY-"],                    // Myanmar (Burma)
  MN: ["JU-", "DDDD", "1001"],    // Mongolia
  MO: ["B-M", "LL"],              // Macao SAR China
  MP: ["N", "DDDKK", "100AA"],    // Northern Mariana Islands
  MQ: ["F-O"],                    // Martinique
  MR: ["5T-"],                    // Mauritania
  MS: ["VP-M", "LL"],             // Montserrat
  MT: ["9H-"],                    // Malta
  MU: ["3B-"],                    // Mauritius
  MV: ["8Q-"],                    // Maldives
  MW: ["7Q-"],                    // Malawi
  MX: ["XA-"],                    // Mexico
  MY: ["9M-"],                    // Malaysia
  MZ: ["C9-"],                    // Mozambique
  NA: ["V5-"],                    // Namibia
  NC: ["F-O"],                    // New Caledonia
  NE: ["5U-"],                    // Niger
  NF: ["VH-"],                    // Norfolk Island
  NG: ["5N-"],                    // Nigeria
  NI: ["YN-"],                    // Nicaragua
  NL: ["PH-"],                    // Netherlands
  NO: ["LN-"],                    // Norway
  NP: ["9N-"],                    // Nepal
  NR: ["C2-"],                    // Nauru
  NU: ["E6-"],                    // Niue
  NZ: ["ZK-"],                    // New Zealand
  OM: ["A4O-", "LL"],             // Oman
  PA: ["HP-", "DDDD", "1000"],    // Panama
  PE: ["OB-", "DDDD", "1000"],    // Peru
  PF: ["F-O"],                    // French Polynesia
  PG: ["P2-"],                    // Papua New Guinea
  PH: ["RP-C", "DDDD", "1000"],   // Philippines
  PK: ["AP-"],                    // Pakistan
  PL: ["SP-"],                    // Poland
  PM: ["F-O"],                    // St. Pierre & Miquelon
  PR: ["N", "DDDKK", "100AA"],    // Puerto Rico
  PT: ["CS-"],                    // Portugal
  PW: ["T8A-", "LL"],             // Palau
  PY: ["ZP-"],                    // Paraguay
  QA: ["A7-"],                    // Qatar
  RE: ["F-O"],                    // Réunion
  RO: ["YR-"],                    // Romania
  RS: ["YU-"],                    // Serbia
  RU: ["RA-", "DDDDD", "10001"],  // Russia
  RW: ["9XR-", "LL"],             // Rwanda
  SA: ["HZ-"],                    // Saudi Arabia
  SB: ["H4-"],                    // Solomon Islands
  SC: ["S7-"],                    // Seychelles
  SD: ["ST-"],                    // Sudan
  SE: ["SE-"],                    // Sweden
  SG: ["9V-"],                    // Singapore
  SH: ["VQ-H", "LL"],             // St. Helena
  SI: ["S5-"],                    // Slovenia
  SK: ["OM-"],                    // Slovakia
  SL: ["9L-"],                    // Sierra Leone
  SN: ["6V-"],                    // Senegal
  SO: ["6O-"],                    // Somalia
  SR: ["PZ-"],                    // Suriname
  SS: ["Z8-"],                    // South Sudan
  ST: ["S9-"],                    // São Tomé & Príncipe
  SV: ["YS-"],                    // El Salvador
  SX: ["PJ-"],                    // Sint Maarten
  SY: ["YK-"],                    // Syria
  SZ: ["3D-"],                    // Eswatini
  TC: ["VQ-T", "LL"],             // Turks & Caicos Islands
  TD: ["TT-"],                    // Chad
  TG: ["5V-"],                    // Togo
  TH: ["HS-"],                    // Thailand
  TJ: ["EY-", "DDDDD", "10001"],  // Tajikistan
  TL: ["4W-"],                    // Timor-Leste
  TM: ["EZ-A", "DDD", "100"],     // Turkmenistan
  TN: ["TS-"],                    // Tunisia
  TO: ["A3-"],                    // Tonga
  TR: ["TC-"],                    // Türkiye
  TT: ["9Y-"],                    // Trinidad & Tobago
  TV: ["T2-"],                    // Tuvalu
  TW: ["B-", "DDDDD", "10001"],   // Taiwan
  TZ: ["5H-"],                    // Tanzania
  UA: ["UR-"],                    // Ukraine
  UG: ["5X-"],                    // Uganda
  UM: ["N", "DDDKK", "100AA"],    // U.S. Outlying Islands
  US: ["N", "DDDKK", "100AA"],    // United States
  UY: ["CX-"],                    // Uruguay
  UZ: ["UK-", "DDDDD", "32001"],  // Uzbekistan
  VC: ["J8-"],                    // St. Vincent & Grenadines
  VE: ["YV", "DDDD", "1000"],     // Venezuela
  VG: ["VP-L", "LL"],             // British Virgin Islands
  VI: ["N", "DDDKK", "100AA"],    // U.S. Virgin Islands
  VN: ["VN-A", "DDD", "100"],     // Vietnam
  VU: ["YJ-AV", "DD", "10"],      // Vanuatu
  WF: ["F-O"],                    // Wallis & Futuna
  WS: ["5W-"],                    // Samoa
  XK: ["Z6-"],                    // Kosovo
  XP: ["B-", "DDDD", "1001"],     // Woody Island (Paracel Islands), uses the Chinese marks
  YE: ["7O-"],                    // Yemen
  YT: ["F-O"],                    // Mayotte
  ZA: ["ZS-"],                    // South Africa
  ZM: ["9J-"],                    // Zambia
  ZW: ["Z-"],                     // Zimbabwe
};

// ---------- Making registrations ----------
const REGISTRATION_ALPHABETS = {
  L: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  K: "ABCDEFGHJKLMNPQRSTUVWXYZ",   // without I and O
  D: "0123456789",
};

function registrationSpec(countryCode) {
  return REGISTRATION_FORMATS[countryCode] || [`${countryCode}-`];
}

// The n-th registration of a format, counting from 0 (AAA, AAB, AAC ...)
function registrationFor(spec, n) {
  const prefix = spec[0];
  const pattern = spec[1] || "LLL";
  const alphabets = pattern.split("").map(letter => REGISTRATION_ALPHABETS[letter]);
  const first = spec[2] || alphabets.map(alphabet => alphabet[0]).join("");

  // The starting point as one number, then add n and turn it back into characters
  let value = 0;
  for (let i = 0; i < alphabets.length; i++) {
    value = value * alphabets[i].length + alphabets[i].indexOf(first[i]);
  }
  value += n;

  let text = "";
  for (let i = alphabets.length - 1; i >= 0; i--) {
    const base = alphabets[i].length;
    text = alphabets[i][value % base] + text;
    value = Math.floor(value / base);
  }
  // Out of numbers: add a number at the end so the registration stays unique
  return value > 0 ? `${prefix}${text}-${value + 1}` : prefix + text;
}

// Countries that share marks (the US territories, for example) share one counter
function registrationKey(spec) {
  return `${spec[0]}|${spec[1] || "LLL"}`;
}

// The registration the next plane delivered to this country would get
function peekRegistration(countryCode) {
  const spec = registrationSpec(countryCode);
  return registrationFor(spec, state.registrations[registrationKey(spec)] || 0);
}

// Hands out the next registration for a country
function issueRegistration(countryCode) {
  const spec = registrationSpec(countryCode);
  const key = registrationKey(spec);
  const n = state.registrations[key] || 0;
  state.registrations[key] = n + 1;
  return registrationFor(spec, n);
}

// The country new planes are delivered to
function deliveryCountry() {
  return AIRPORT_BY_ID[state.deliveryAirportId].country;
}

// Gives a plane from an older save a registration (delivered to the original delivery airport)
function ensureRegistration(plane) {
  if (plane.registration) return;
  const model = modelOf(plane);   // finds the model from the old name
  plane.modelName = model ? model.name : plane.name;
  plane.registration = issueRegistration(AIRPORT_BY_ID[CONFIG.deliveryAirportId].country);
  plane.name = plane.registration;
}

// ---------- The delivery setting in the shop ----------
function buildDelivery() {
  document.getElementById("delivery-select").addEventListener("change", event => {
    setDeliveryAirport(event.target.value);
  });
}

function renderDelivery() {
  const select = document.getElementById("delivery-select");
  const ids = Object.keys(state.hubs).sort();
  const signature = ids.map(id => id + state.hubs[id].level).join(",");
  if (select.dataset.signature !== signature) {   // only rebuild when the list changes
    select.dataset.signature = signature;
    select.innerHTML = "";
    ids.forEach(id => {
      const option = document.createElement("option");
      option.value = id;
      option.textContent = `${airportLabel(AIRPORT_BY_ID[id])} · ${HUB_TIERS[state.hubs[id].level].name}`;
      select.appendChild(option);
    });
  }
  select.value = state.deliveryAirportId;
  document.getElementById("delivery-reg").textContent =
    `Next registration: ${peekRegistration(AIRPORT_BY_ID[state.deliveryAirportId].country)}`;
}