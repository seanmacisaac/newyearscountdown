export type Continent =
  "Africa" | "Asia" | "Europe" | "North America" | "Oceania" | "South America";

export interface Zone {
  tz: string;
  /** Which part of the country this is, for countries with several time zones. */
  place?: string;
}

export interface Country {
  /** ISO 3166-1 alpha-2, which also names its files in public/flags. */
  code: string;
  name: string;
  continent: Continent;
  /**
   * The first one is when the whole country is celebrated. That's its earliest midnight, except in
   * New Zealand, where the Chathams (about 600 people) are 45 minutes ahead of the main islands.
   */
  zones: [Zone, ...Zone[]];
  /** Territories get celebrated too, but are left out of the "countries so far" tally. */
  territory?: true;
}

function parseZone(text: string): Zone {
  const [tz = "", place] = text.trim().split("=");
  return place ? { tz, place } : { tz };
}

const list = (continent: Continent, rows: string): Country[] =>
  rows
    .trim()
    .split("\n")
    .map((row) => {
      const [code = "", name = "", zones = "", kind] = row
        .split("|")
        .map((cell) => cell.trim());
      return {
        code,
        name,
        continent,
        zones: zones.split(";").map(parseZone) as Country["zones"],
        ...(kind === "territory" ? { territory: true as const } : {}),
      };
    });

export const COUNTRIES: Country[] = [
  ...list(
    "Oceania",
    `
AU | Australia | Australia/Sydney=Sydney & Melbourne; Australia/Adelaide=Adelaide; Australia/Brisbane=Brisbane; Australia/Darwin=Darwin; Australia/Perth=Perth
FJ | Fiji | Pacific/Fiji
FM | Micronesia | Pacific/Pohnpei=Pohnpei & Kosrae; Pacific/Chuuk=Chuuk & Yap
KI | Kiribati | Pacific/Kiritimati=Kiritimati; Pacific/Kanton=Phoenix Islands; Pacific/Tarawa=Tarawa
MH | Marshall Islands | Pacific/Majuro
NR | Nauru | Pacific/Nauru
NZ | New Zealand | Pacific/Auckland=main islands; Pacific/Chatham=Chatham Islands
PG | Papua New Guinea | Pacific/Bougainville=Bougainville; Pacific/Port_Moresby=Port Moresby
PW | Palau | Pacific/Palau
SB | Solomon Islands | Pacific/Guadalcanal
TO | Tonga | Pacific/Tongatapu
TV | Tuvalu | Pacific/Funafuti
VU | Vanuatu | Pacific/Efate
WS | Samoa | Pacific/Apia
AS | American Samoa | Pacific/Pago_Pago | territory
CK | Cook Islands | Pacific/Rarotonga | territory
GU | Guam | Pacific/Guam | territory
NC | New Caledonia | Pacific/Noumea | territory
NU | Niue | Pacific/Niue | territory
PF | French Polynesia | Pacific/Gambier=Gambier Islands; Pacific/Marquesas=Marquesas; Pacific/Tahiti=Tahiti | territory
`,
  ),
  ...list(
    "Asia",
    `
AE | United Arab Emirates | Asia/Dubai
AF | Afghanistan | Asia/Kabul
AM | Armenia | Asia/Yerevan
AZ | Azerbaijan | Asia/Baku
BD | Bangladesh | Asia/Dhaka
BH | Bahrain | Asia/Bahrain
BN | Brunei | Asia/Brunei
BT | Bhutan | Asia/Thimphu
CN | China | Asia/Shanghai
GE | Georgia | Asia/Tbilisi
HK | Hong Kong | Asia/Hong_Kong | territory
ID | Indonesia | Asia/Jayapura=Papua; Asia/Makassar=Bali; Asia/Jakarta=Jakarta
IL | Israel | Asia/Jerusalem
IN | India | Asia/Kolkata
IQ | Iraq | Asia/Baghdad
IR | Iran | Asia/Tehran
JO | Jordan | Asia/Amman
JP | Japan | Asia/Tokyo
KG | Kyrgyzstan | Asia/Bishkek
KH | Cambodia | Asia/Phnom_Penh
KP | North Korea | Asia/Pyongyang
KR | South Korea | Asia/Seoul
KW | Kuwait | Asia/Kuwait
KZ | Kazakhstan | Asia/Almaty
LA | Laos | Asia/Vientiane
LB | Lebanon | Asia/Beirut
LK | Sri Lanka | Asia/Colombo
MM | Myanmar | Asia/Yangon
MN | Mongolia | Asia/Ulaanbaatar=Ulaanbaatar; Asia/Hovd=Khovd
MV | Maldives | Indian/Maldives
MY | Malaysia | Asia/Kuala_Lumpur
NP | Nepal | Asia/Kathmandu
OM | Oman | Asia/Muscat
PH | Philippines | Asia/Manila
PK | Pakistan | Asia/Karachi
PS | Palestine | Asia/Hebron
QA | Qatar | Asia/Qatar
SA | Saudi Arabia | Asia/Riyadh
SG | Singapore | Asia/Singapore
SY | Syria | Asia/Damascus
TH | Thailand | Asia/Bangkok
TJ | Tajikistan | Asia/Dushanbe
TL | Timor-Leste | Asia/Dili
TM | Turkmenistan | Asia/Ashgabat
TR | Türkiye | Europe/Istanbul
TW | Taiwan | Asia/Taipei
UZ | Uzbekistan | Asia/Tashkent
VN | Vietnam | Asia/Ho_Chi_Minh
YE | Yemen | Asia/Aden
`,
  ),
  ...list(
    "Europe",
    `
AD | Andorra | Europe/Andorra
AL | Albania | Europe/Tirane
AT | Austria | Europe/Vienna
BA | Bosnia and Herzegovina | Europe/Sarajevo
BE | Belgium | Europe/Brussels
BG | Bulgaria | Europe/Sofia
BY | Belarus | Europe/Minsk
CH | Switzerland | Europe/Zurich
CY | Cyprus | Asia/Nicosia
CZ | Czechia | Europe/Prague
DE | Germany | Europe/Berlin
DK | Denmark | Europe/Copenhagen
EE | Estonia | Europe/Tallinn
ES | Spain | Europe/Madrid=mainland; Atlantic/Canary=Canary Islands
FI | Finland | Europe/Helsinki
FR | France | Europe/Paris
GB | United Kingdom | Europe/London
GR | Greece | Europe/Athens
HR | Croatia | Europe/Zagreb
HU | Hungary | Europe/Budapest
IE | Ireland | Europe/Dublin
IS | Iceland | Atlantic/Reykjavik
IT | Italy | Europe/Rome
LI | Liechtenstein | Europe/Vaduz
LT | Lithuania | Europe/Vilnius
LU | Luxembourg | Europe/Luxembourg
LV | Latvia | Europe/Riga
MC | Monaco | Europe/Monaco
MD | Moldova | Europe/Chisinau
ME | Montenegro | Europe/Podgorica
MK | North Macedonia | Europe/Skopje
MT | Malta | Europe/Malta
NL | Netherlands | Europe/Amsterdam
NO | Norway | Europe/Oslo
PL | Poland | Europe/Warsaw
PT | Portugal | Europe/Lisbon=mainland; Atlantic/Azores=Azores
RO | Romania | Europe/Bucharest
RS | Serbia | Europe/Belgrade
RU | Russia | Asia/Kamchatka=Kamchatka; Asia/Magadan=Magadan; Asia/Vladivostok=Vladivostok; Asia/Yakutsk=Yakutsk; Asia/Irkutsk=Lake Baikal; Asia/Novosibirsk=Novosibirsk; Asia/Omsk=Omsk; Asia/Yekaterinburg=Ural Mountains; Europe/Samara=Samara; Europe/Moscow=Moscow; Europe/Kaliningrad=Kaliningrad
SE | Sweden | Europe/Stockholm
SI | Slovenia | Europe/Ljubljana
SK | Slovakia | Europe/Bratislava
SM | San Marino | Europe/San_Marino
UA | Ukraine | Europe/Kyiv
VA | Vatican City | Europe/Vatican
XK | Kosovo | Europe/Belgrade
`,
  ),
  ...list(
    "Africa",
    `
AO | Angola | Africa/Luanda
BF | Burkina Faso | Africa/Ouagadougou
BI | Burundi | Africa/Bujumbura
BJ | Benin | Africa/Porto-Novo
BW | Botswana | Africa/Gaborone
CD | DR Congo | Africa/Lubumbashi=Lubumbashi; Africa/Kinshasa=Kinshasa
CF | Central African Republic | Africa/Bangui
CG | Republic of the Congo | Africa/Brazzaville
CI | Côte d'Ivoire | Africa/Abidjan
CM | Cameroon | Africa/Douala
CV | Cabo Verde | Atlantic/Cape_Verde
DJ | Djibouti | Africa/Djibouti
DZ | Algeria | Africa/Algiers
EG | Egypt | Africa/Cairo
ER | Eritrea | Africa/Asmara
ET | Ethiopia | Africa/Addis_Ababa
GA | Gabon | Africa/Libreville
GH | Ghana | Africa/Accra
GM | The Gambia | Africa/Banjul
GN | Guinea | Africa/Conakry
GQ | Equatorial Guinea | Africa/Malabo
GW | Guinea-Bissau | Africa/Bissau
KE | Kenya | Africa/Nairobi
KM | Comoros | Indian/Comoro
LR | Liberia | Africa/Monrovia
LS | Lesotho | Africa/Maseru
LY | Libya | Africa/Tripoli
MA | Morocco | Africa/Casablanca
MG | Madagascar | Indian/Antananarivo
ML | Mali | Africa/Bamako
MR | Mauritania | Africa/Nouakchott
MU | Mauritius | Indian/Mauritius
MW | Malawi | Africa/Blantyre
MZ | Mozambique | Africa/Maputo
NA | Namibia | Africa/Windhoek
NE | Niger | Africa/Niamey
NG | Nigeria | Africa/Lagos
RW | Rwanda | Africa/Kigali
SC | Seychelles | Indian/Mahe
SD | Sudan | Africa/Khartoum
SL | Sierra Leone | Africa/Freetown
SN | Senegal | Africa/Dakar
SO | Somalia | Africa/Mogadishu
SS | South Sudan | Africa/Juba
ST | São Tomé and Príncipe | Africa/Sao_Tome
SZ | Eswatini | Africa/Mbabane
TD | Chad | Africa/Ndjamena
TG | Togo | Africa/Lome
TN | Tunisia | Africa/Tunis
TZ | Tanzania | Africa/Dar_es_Salaam
UG | Uganda | Africa/Kampala
ZA | South Africa | Africa/Johannesburg
ZM | Zambia | Africa/Lusaka
ZW | Zimbabwe | Africa/Harare
`,
  ),
  ...list(
    "North America",
    `
AG | Antigua and Barbuda | America/Antigua
BB | Barbados | America/Barbados
BS | The Bahamas | America/Nassau
BZ | Belize | America/Belize
CA | Canada | America/St_Johns=Newfoundland; America/Halifax=Atlantic Canada; America/Toronto=Ontario & Quebec; America/Winnipeg=Manitoba; America/Regina=Saskatchewan; America/Edmonton=Alberta; America/Vancouver=British Columbia; America/Whitehorse=Yukon
CR | Costa Rica | America/Costa_Rica
CU | Cuba | America/Havana
DM | Dominica | America/Dominica
DO | Dominican Republic | America/Santo_Domingo
GD | Grenada | America/Grenada
GT | Guatemala | America/Guatemala
HN | Honduras | America/Tegucigalpa
HT | Haiti | America/Port-au-Prince
JM | Jamaica | America/Jamaica
KN | Saint Kitts and Nevis | America/St_Kitts
LC | Saint Lucia | America/St_Lucia
MX | Mexico | America/Cancun=Cancún; America/Mexico_City=Mexico City; America/Mazatlan=Mazatlán; America/Tijuana=Tijuana
NI | Nicaragua | America/Managua
PA | Panama | America/Panama
SV | El Salvador | America/El_Salvador
TT | Trinidad and Tobago | America/Port_of_Spain
US | United States | America/New_York=Eastern; America/Chicago=Central; America/Denver=Mountain; America/Los_Angeles=Pacific; America/Anchorage=Alaska; Pacific/Honolulu=Hawaii
VC | Saint Vincent and the Grenadines | America/St_Vincent
AW | Aruba | America/Aruba | territory
BM | Bermuda | Atlantic/Bermuda | territory
GL | Greenland | America/Nuuk | territory
PR | Puerto Rico | America/Puerto_Rico | territory
`,
  ),
  ...list(
    "South America",
    `
AR | Argentina | America/Argentina/Buenos_Aires
BO | Bolivia | America/La_Paz
BR | Brazil | America/Noronha=Fernando de Noronha; America/Sao_Paulo=Rio & São Paulo; America/Manaus=Manaus; America/Rio_Branco=Acre
CL | Chile | America/Santiago=mainland; Pacific/Easter=Easter Island
CO | Colombia | America/Bogota
EC | Ecuador | America/Guayaquil=mainland; Pacific/Galapagos=Galápagos
GY | Guyana | America/Guyana
PE | Peru | America/Lima
PY | Paraguay | America/Asuncion
SR | Suriname | America/Paramaribo
UY | Uruguay | America/Montevideo
VE | Venezuela | America/Caracas
`,
  ),
];

export const COUNTRY_BY_CODE = new Map(
  COUNTRIES.map((country) => [country.code, country]),
);
