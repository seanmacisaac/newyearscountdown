export interface CountryFacts {
  capital: string;
  population: string;
  language: string;
  /** "Happy New Year" as you might hear it there. */
  greeting: string;
  animalEmoji: string;
  animal: string;
  facts: string[];
  /** The facts that fit no other country on the same continent. */
  quizFacts: string[];
}

/** Marks a fact that a neighbour could also claim, so the quiz never asks about it. */
const SHARED = "~";

const ROWS = `
AU | Canberra | 28 million | English | Happy New Year! | 🦘 | Red kangaroo | Kangaroos outnumber people here. | The Great Barrier Reef is the biggest living structure on Earth.
FJ | Suva | 930,000 | Fijian, Hindi, English | Marautaka na Yabaki Vou! | 🦎 | Crested iguana | Fiji is made of more than 300 islands. | Fiji won its first ever Olympic medal, a gold, in rugby sevens in 2016.
FM | Palikir | 110,000 | English | Happy New Year! | 🦈 | Reef shark | Its 600 islands are scattered across about 2,700 km of ocean. | Nan Madol is an ancient city built on nearly 100 tiny artificial islands.
KI | South Tarawa | 135,000 | Gilbertese, English | Tekeraoi n te Ririki ae e Boou! | 🐦 | Great frigatebird | It is the only country with land in all four hemispheres. | Kiribati bent the International Date Line in 1995, so it gets the new day first.
MH | Majuro | 36,000 | Marshallese, English | Happy New Year! | 🐢 | Sea turtle | Sailors made maps of the ocean swells out of sticks and shells. | ~Most of the land is less than 2 metres above the sea.
NR | Yaren (unofficial) | 12,000 | Nauruan, English | Happy New Year! | 🐦 | Great frigatebird | It is the smallest island country: one road loops the whole country in about 19 km. | It is the only republic with no official capital city.
NZ | Wellington | 5.3 million | English, Māori | Ngā mihi o te Tau Hou! | 🐦 | Kiwi | Sheep outnumber people by more than four to one. | In 1893 it became the first country where women could vote for parliament.
PG | Port Moresby | 10.5 million | Tok Pisin, English, Hiri Motu | Hepi Niu Yia! | 🐦 | Raggiana bird-of-paradise | More than 800 languages are spoken here, more than anywhere else. | The hooded pitohui, a bird that lives here, has poisonous feathers.
PW | Ngerulmud | 18,000 | Palauan, English | Ungil Beches er a Rak! | 🪼 | Golden jellyfish | You can swim with millions of nearly stingless jellyfish in Jellyfish Lake. | In 2009 it created the world's first shark sanctuary.
SB | Honiara | 820,000 | English, Pijin | Hapi Niu Yia! | 🐊 | Saltwater crocodile | About one in ten people here has naturally blond hair. | Shell money is still used for special occasions.
TO | Nukuʻalofa | 105,000 | Tongan, English | Ta'u Fo'ou Monū'ia! | 🐋 | Humpback whale | It is the only kingdom left in the Pacific. | ~Humpback whales come here every winter to have their babies.
TV | Funafuti | 10,000 | Tuvaluan, English | Manuia te Tausaga Fou! | 🐟 | Flying fish | Tuvalu earns money from its internet address ending: .tv | When no planes are due, the airport runway becomes a playground.
VU | Port Vila | 335,000 | Bislama, English, French | Hapi Niu Yia! | 🐗 | Tusked pig | People here jumped from towers with vines on their ankles long before bungee jumping. | You can post a waterproof postcard at an underwater post office.
WS | Apia | 220,000 | Samoan, English | Ia Manuia le Tausaga Fou! | 🕊️ | Tooth-billed pigeon | Samoa skipped 30 December 2011 entirely by hopping over the date line. | The tooth-billed pigeon is a close living relative of the dodo.
AS | Pago Pago | 46,000 | Samoan, English | Ia Manuia le Tausaga Fou! | 🦇 | Samoan flying fox | It is among the last places on Earth to reach the new year. | It is the only US national park site south of the equator.
CK | Avarua | 15,000 | Cook Islands Māori, English | Ia Manuia te Mataiti Ou! | 🐋 | Humpback whale | All 15 islands together are smaller than many cities. | Its $3 note showed a woman riding a shark.
GU | Hagåtña | 170,000 | English, Chamorro | Felis Añu Nuebu! | 🐦 | Guam kingfisher | Its slogan is "Where America's Day Begins". | The deepest place in the ocean, Challenger Deep, is about 300 km away.
NC | Nouméa | 265,000 | French | Bonne année ! | 🐦 | Kagu | The kagu is a flightless grey bird that barks like a dog. | ~It has one of the largest lagoons in the world.
NU | Alofi | 1,700 | Niuean, English | Monuina e Tau Foou! | 🦀 | Coconut crab | It is one of the largest raised coral islands on Earth, nicknamed "The Rock". | The whole country is a Dark Sky Place, perfect for stargazing.
PF | Papeete | 280,000 | French, Tahitian | Ia orana i te matahiti api! | 🐟 | Black-tip reef shark | Its islands are spread over an area about as large as Western Europe. | The word "tattoo" comes from Tahitian.
AE | Abu Dhabi | 11 million | Arabic | Sana saeeda! | 🦌 | Arabian oryx | The Burj Khalifa is so tall you can see the sunset twice: at the bottom, then the top. | Robots ride the camels in camel races.
AF | Kabul | 43 million | Pashto, Dari | Nawi kaal mo mubarak sha! | 🐆 | Snow leopard | Its national sport, buzkashi, is played on horseback. | Lapis lazuli from here coloured King Tut's mask.
AM | Yerevan | 3 million | Armenian | Shnorhavor Nor Tari! | 🦅 | Golden eagle | Chess is a school subject for children here. | In 301 it became the first country to make Christianity its official religion.
AZ | Baku | 10 million | Azerbaijani | Yeni iliniz mübarək! | 🐎 | Karabakh horse | It has hundreds of mud volcanoes, more than any other country. | At Yanar Dag a hillside has been on fire for decades.
BD | Dhaka | 174 million | Bengali | Shubho Noboborsho! | 🐅 | Royal Bengal tiger | The Sundarbans is the biggest mangrove forest, and its tigers can swim. | ~It is one of the most crowded countries on Earth, criss-crossed by about 700 rivers.
BH | Manama | 1.6 million | Arabic | Sana saeeda! | 🦌 | Arabian oryx | The Tree of Life has stood alone in the desert for about 400 years. | It is an archipelago: its name means "two seas".
BN | Bandar Seri Begawan | 460,000 | Malay | Selamat Tahun Baru! | 🐒 | Proboscis monkey | The Sultan's palace has 1,788 rooms. | Thousands of people live in Kampong Ayer, a village on stilts over the water.
BT | Thimphu | 790,000 | Dzongkha | Tashi Delek! | 🐐 | Takin | It measures Gross National Happiness. | The capital has no traffic lights: police officers direct cars by hand.
CN | Beijing | 1.4 billion | Mandarin Chinese | Xīnnián kuàilè! | 🐼 | Giant panda | It is as wide as five time zones, but the whole country uses just one. | Fireworks were invented here over a thousand years ago.
GE | Tbilisi | 3.7 million | Georgian | Gilotsavt akhal tsels! | 🐺 | Grey wolf | People have been making wine here for 8,000 years. | Its curly alphabet is used almost nowhere else.
HK | Hong Kong | 7.5 million | Cantonese, English | San nin faai lok! | 🐬 | Chinese white dolphin | It has more skyscrapers than any other city in the world. | About 40% of the land is country park.
ID | Jakarta | 285 million | Indonesian | Selamat Tahun Baru! | 🦎 | Komodo dragon | It has more than 17,000 islands. | It is home to the biggest lizards on Earth, and more than 100 active volcanoes.
IL | Jerusalem | 10 million | Hebrew | Shana ezrahit tova! | 🐦 | Hoopoe | ~Everyone floats in the Dead Sea, which is almost ten times saltier than the ocean. | ~Around 500 million birds fly over it every year.
IN | New Delhi | 1.46 billion | Hindi, English and many more | Naya saal mubarak ho! | 🐅 | Bengal tiger | More people live here than in any other country. | Chess began here as a game called chaturanga.
IQ | Baghdad | 47 million | Arabic, Kurdish | Sana saeeda! | 🦌 | Goitered gazelle | Writing and some of the first cities began here, in ancient Mesopotamia. | We have 60 seconds in a minute because the Babylonians counted in 60s.
IR | Tehran | 92 million | Persian | Sāl-e no mobārak! | 🐆 | Asiatic cheetah | It is home to the last wild Asiatic cheetahs. | It grows most of the world's saffron, the most expensive spice.
JO | Amman | 11.5 million | Arabic | Sana saeeda! | 🦌 | Arabian oryx | Petra is a city carved into pink rock over 2,000 years ago. | ~The shore of the Dead Sea is the lowest land on Earth.
JP | Tokyo | 123 million | Japanese | Akemashite omedetō! | 🐒 | Japanese macaque | Temple bells ring 108 times on New Year's Eve. | Snow monkeys here warm up in hot springs.
KG | Bishkek | 7.2 million | Kyrgyz, Russian | Jangy jylyngyzdar menen! | 🐆 | Snow leopard | The Epic of Manas is a poem with around half a million lines. | Issyk-Kul is a huge mountain lake that never freezes.
KH | Phnom Penh | 17.8 million | Khmer | Rikreay chnam thmey! | 🐂 | Kouprey | Angkor Wat is the largest religious monument on Earth, and it is on the flag. | ~Trained rats sniff out landmines to keep people safe.
KP | Pyongyang | 26 million | Korean | Saehae bok mani badeuseyo! | 🐎 | Chollima (winged horse) | Its national animal is a mythical flying horse. | Mount Paektu, a volcano with a lake at the top, is on its border with China.
KR | Seoul | 52 million | Korean | Saehae bok mani badeuseyo! | 🐅 | Siberian tiger | Koreans eat rice-cake soup, tteokguk, for the new year. | King Sejong created the Korean alphabet, Hangul, in the 1440s.
KW | Kuwait City | 5 million | Arabic | Sana saeeda! | 🐪 | Camel | In 2016 it hit 53.9°C, one of the hottest temperatures ever measured. | ~It has no permanent rivers, so it makes drinking water from the sea.
KZ | Astana | 20.8 million | Kazakh, Russian | Zhanga zhylynyzben! | 🐆 | Snow leopard | It is the biggest country with no ocean coast. | The first human in space, Yuri Gagarin, blasted off from here.
LA | Vientiane | 7.9 million | Lao | Sabaidee pi mai! | 🐘 | Asian elephant | Its old name means "Land of a Million Elephants". | The Plain of Jars has thousands of giant ancient stone jars.
LB | Beirut | 5.8 million | Arabic | Sana saeeda! | 🐾 | Striped hyena | The cedar tree on its flag can live for well over a thousand years. | Byblos has been lived in for more than 7,000 years.
LK | Sri Jayawardenepura Kotte, Colombo | 22 million | Sinhala, Tamil | Suba nawa wasarak wewa! | 🐘 | Sri Lankan elephant | An ancient palace sits on top of Sigiriya, a 180-metre rock. | True cinnamon comes from here.
MM | Naypyidaw | 55 million | Burmese | Hnit thit ku mingalaba! | 🐘 | White elephant | Bagan has more than 2,000 ancient temples on one plain. | ~Its New Year festival in April is a giant water fight.
MN | Ulaanbaatar | 3.5 million | Mongolian | Shine jiliin mend khürgeye! | 🐎 | Przewalski's horse | It is the least crowded country in the world, with more livestock than people. | The first dinosaur eggs known to science were identified in the Gobi Desert.
MV | Malé | 530,000 | Dhivehi | Ufaaveri aa aharakah edhen! | 🐟 | Yellowfin tuna | It is the flattest country: its highest natural point is about 2.4 metres. | The government once held a meeting underwater in scuba gear.
MY | Kuala Lumpur | 36 million | Malay | Selamat Tahun Baru! | 🐅 | Malayan tiger | The Petronas Towers are the tallest twin towers in the world. | ~It is home to rafflesia, the biggest flowers on Earth, which smell of rotten meat.
NP | Kathmandu | 30 million | Nepali | Naya barsa ko shubhakamana! | 🐄 | Cow | It has the only national flag that isn't a rectangle or square. | Eight of the world's ten tallest mountains are here, including Everest.
OM | Muscat | 5.5 million | Arabic | Sana saeeda! | 🦌 | Arabian oryx | ~Green sea turtles nest on its beaches by the thousand. | ~Frankincense trees have made it famous since ancient times.
PH | Manila | 116 million | Filipino, English | Manigong Bagong Taon! | 🦅 | Philippine eagle | People wear polka dots at New Year because round shapes bring luck. | It has more than 7,600 islands, and the tiny tarsier has eyes as big as its brain.
PK | Islamabad | 255 million | Urdu, English | Naya saal mubarak! | 🐐 | Markhor | K2, the second-tallest mountain in the world, is on its border with China. | The markhor, a wild goat, has corkscrew horns up to 1.6 metres long.
PS | Ramallah (administrative), East Jerusalem (claimed) | 5.5 million | Arabic | Kul 'am wa antum bikhair! | 🐦 | Palestine sunbird | Jericho is one of the oldest cities on Earth, about 11,000 years old. | Olive trees near Bethlehem may be thousands of years old.
QA | Doha | 3 million | Arabic | Sana saeeda! | 🦌 | Arabian oryx | It hosted the 2022 football World Cup in November and December to avoid the heat. | Its flag is the widest of any country: over twice as long as it is tall.
SA | Riyadh | 35 million | Arabic | Sana saeeda! | 🐪 | Camel | It is the biggest country in the world without a single river. | ~Its flag is never flown at half-mast.
SG | Singapore | 6 million | English, Malay, Mandarin, Tamil | Happy New Year! | 🦁 | Merlion (half lion, half fish) | It is a city, an island and a country all at once. | An indoor waterfall 40 metres tall is inside its airport.
SY | Damascus | 25 million | Arabic | Kul 'am wa antum bikhair! | 🐹 | Syrian hamster | Pet golden hamsters come from a family found near Aleppo. | Damascus is one of the oldest cities people have never stopped living in.
TH | Bangkok | 72 million | Thai | Sawasdee pi mai! | 🐘 | Thai elephant | Bangkok's full ceremonial name is the longest city name in the world. | ~The bumblebee bat, among the smallest mammals on Earth, lives here.
TJ | Dushanbe | 10.7 million | Tajik | Soli nav muborak! | 🐏 | Marco Polo sheep | ~Mountains cover more than 90% of the country. | ~Marco Polo sheep have horns that can grow longer than you are tall.
TL | Dili | 1.4 million | Tetum, Portuguese | Feliz Ano Novo! | 🐊 | Saltwater crocodile | Legend says the island was once a crocodile who befriended a boy. | It became independent in 2002, the first new country of this century.
TM | Ashgabat | 7.6 million | Turkmen | Täze ýylyňyz gutly bolsun! | 🐎 | Akhal-Teke horse | A gas crater nicknamed the "Door to Hell" has burned for over 50 years, but is now fading. | Its golden Akhal-Teke horses have a metallic shine.
TR | Ankara | 86 million | Turkish | Mutlu yıllar! | 🐺 | Grey wolf | Istanbul sits on two continents, Europe and Asia. | Göbekli Tepe's carved pillars are about 6,000 years older than Stonehenge.
TW | Taipei | 23 million | Mandarin Chinese | Xīnnián kuàilè! | 🐻 | Formosan black bear | The Taipei 101 skyscraper launches fireworks from its sides at midnight. | Bubble tea was invented here in the 1980s.
UZ | Tashkent | 37 million | Uzbek | Yangi yilingiz bilan! | 🐦 | Khumo (mythical bird) | You must cross at least two countries to reach the sea from here. | Samarkand was a dazzling stop on the Silk Road.
VN | Hanoi | 101 million | Vietnamese | Chúc mừng năm mới! | 🐃 | Water buffalo | Sơn Đoòng, the biggest known cave passage, has its own jungle inside. | It grows more coffee than any country except Brazil.
YE | Sana'a (constitutional) | 41 million | Arabic | Sana saeeda! | 🐆 | Arabian leopard | Socotra's dragon blood trees look like umbrellas and have red sap. | Shibam's mud-brick towers earned it the nickname "Manhattan of the Desert".
AD | Andorra la Vella | 88,000 | Catalan | Feliç any nou! | 🐐 | Pyrenean chamois | It has two heads of state: a bishop in Spain and the president of France. | ~It has no airport, so visitors arrive by road or helicopter.
AL | Tirana | 2.4 million | Albanian | Gëzuar Vitin e Ri! | 🦅 | Golden eagle | Over 170,000 concrete bunkers were built here. | Albanians call their country Shqipëri, often said to mean "Land of the Eagles".
AT | Vienna | 9.2 million | German | Prosit Neujahr! | 🐎 | Lipizzaner horse | Millions of people watch Vienna's New Year's concert on TV. | Vienna's zoo opened in 1752 and is the oldest still running.
BA | Sarajevo | 3.2 million | Bosnian, Croatian, Serbian | Sretna Nova godina! | 🐕 | Tornjak dog | Mostar's old bridge is famous for divers who leap 24 metres into the river. | Sarajevo hosted the 1984 Winter Olympics.
BE | Brussels | 11.8 million | Dutch, French, German | Gelukkig Nieuwjaar! Bonne année ! | 🦁 | Lion | ~The saxophone was invented by a Belgian, Adolphe Sax. | ~Belgians have more than 1,500 kinds of beer and invented the praline.
BG | Sofia | 6.4 million | Bulgarian | Chestita Nova Godina! | 🦁 | Lion | Children tap people with decorated sticks for luck on New Year's Day. | ~Nodding can mean "no" here, and shaking your head can mean "yes".
BY | Minsk | 9.1 million | Belarusian, Russian | Z Novym hodam! | 🦬 | European bison | ~Its forests shelter some of the last European bison. | ~It has around 11,000 lakes.
CH | Bern (federal city) | 9 million | German, French, Italian, Romansh | Es guets Neus! | 🐄 | Cow | ~Its flag is a perfect square. | There are enough bunkers to shelter everyone in the country.
CY | Nicosia | 1.3 million | Greek, Turkish | Kali Chronia! | 🐏 | Cypriot mouflon | It is the only country with its own map on its flag, apart from Kosovo. | A 9,500-year-old grave here held a person buried with a pet cat.
CZ | Prague | 10.9 million | Czech | Šťastný nový rok! | 🦁 | Two-tailed lion | Prague Castle is the largest ancient castle in the world. | The word "robot" comes from a Czech play.
DE | Berlin | 84 million | German | Frohes neues Jahr! | 🦅 | Federal eagle | ~Germans watch the same funny British sketch, "Dinner for One", every New Year's Eve. | It has around 3,000 kinds of bread.
DK | Copenhagen | 6 million | Danish | Godt nytår! | 🦢 | Mute swan | People jump off chairs at midnight to leap into the new year. | The LEGO company started here in 1932.
EE | Tallinn | 1.4 million | Estonian | Head uut aastat! | 🐦 | Barn swallow | ~About half the country is forest. | Skype was first built here.
ES | Madrid | 49 million | Spanish | ¡Feliz Año Nuevo! | 🐂 | Bull | People eat 12 grapes, one for each chime at midnight. | Its national anthem has no official words.
FI | Helsinki | 5.6 million | Finnish, Swedish | Hyvää uutta vuotta! | 🐻 | Brown bear | It has more than 3 million saunas for 5.6 million people. | It has about 188,000 lakes.
FR | Paris | 69 million | French | Bonne année ! | 🐓 | Gallic rooster | Counting its islands overseas, it covers more time zones than any other country. | It is the most visited country in the world.
GB | London | 69 million | English | Happy New Year! | 🦁 | Lion | Big Ben is the name of the bell, not the tower. | Scotland's national animal is the unicorn.
GR | Athens | 10.4 million | Greek | Kali Chronia! | 🐬 | Dolphin | Whoever finds the coin in the vasilopita cake has a lucky year. | The first Olympic Games were held here in 776 BC.
HR | Zagreb | 3.9 million | Croatian | Sretna Nova godina! | 🐾 | Pine marten | Neckties come from Croatia. | Dalmatian dogs are named after its coast.
HU | Budapest | 9.6 million | Hungarian | Boldog új évet! | 🐦 | Turul (mythical falcon) | The Rubik's Cube was invented here. | Budapest is famous for its hot spring baths.
IE | Dublin | 5.4 million | Irish, English | Athbhliain faoi mhaise duit! | 🦌 | Red deer | It is the only country with a musical instrument, the harp, as its national emblem. | Halloween began here as a festival called Samhain.
IS | Reykjavík | 390,000 | Icelandic | Gleðilegt nýtt ár! | 🐦 | Puffin | Icelanders set off hundreds of tonnes of fireworks on New Year's Eve. | It uses hot water from underground volcanoes to heat homes.
IT | Rome | 59 million | Italian | Buon anno! | 🐺 | Italian wolf | People eat lentils at New Year because they look like little coins. | It has more World Heritage Sites than any other country.
LI | Vaduz | 40,000 | German | Es guets Neus! | 🦅 | Golden eagle | ~You can walk across the whole country in a day. | You need to cross two countries to reach the sea from here.
LT | Vilnius | 2.9 million | Lithuanian | Laimingų Naujųjų metų! | 🐦 | White stork | It had the last pagan rulers in Europe. | Lithuanian is one of the oldest-sounding living languages in Europe.
LU | Luxembourg City | 680,000 | Luxembourgish, French, German | E schéint neit Joer! | 🦁 | Red lion | Buses, trams and ordinary train seats are free for everyone. | It is the world's only grand duchy.
LV | Riga | 1.8 million | Latvian | Laimīgu Jauno gadu! | 🐦 | White wagtail | Riga claims the first decorated Christmas tree, in 1510. | ~Its flag is one of the oldest in the world.
MC | Monaco | 39,000 | French | Bonne année ! | 🦔 | Hedgehog | ~It is smaller than New York's Central Park. | Formula 1 cars race through its city streets.
MD | Chișinău | 2.4 million | Romanian | La mulți ani! | 🐂 | Aurochs | Its underground wine cellars run for about 200 km. | The head of an extinct wild ox is on its flag.
ME | Podgorica | 620,000 | Montenegrin | Srećna Nova godina! | 🦅 | Golden eagle | ~The Tara River Canyon is one of the deepest in Europe. | It holds a playful contest to see who can lie down the longest.
MK | Skopje | 1.8 million | Macedonian, Albanian | Srekjna Nova Godina! | 🐾 | Balkan lynx | ~Lake Ohrid is one of the oldest lakes in Europe. | Mother Teresa was born in Skopje.
MT | Valletta | 560,000 | Maltese, English | Is-Sena t-Tajba! | 🐕 | Pharaoh hound | Its stone temples are older than the pyramids of Egypt. | Pharaoh hounds are said to blush when they are happy.
NL | Amsterdam | 18 million | Dutch | Gelukkig Nieuwjaar! | 🦁 | Lion | ~Thousands of people run into the freezing sea on New Year's Day. | ~There are more bicycles than people.
NO | Oslo | 5.6 million | Norwegian | Godt nytt år! | 🫎 | Moose | A penguin named Sir Nils Olav is a member of the King's Guard. | ~In the far north the sun doesn't set for weeks in summer.
PL | Warsaw | 37 million | Polish | Szczęśliwego Nowego Roku! | 🦅 | White-tailed eagle | Marie Curie, who won two Nobel Prizes, was born here. | The Wieliczka salt mine has a chapel carved from salt.
PT | Lisbon | 10.7 million | Portuguese | Feliz Ano Novo! | 🐓 | Rooster of Barcelos | About half of the world's cork comes from here. | ~Its border is among the oldest in Europe.
RO | Bucharest | 19 million | Romanian | La mulți ani! | 🐾 | Lynx | ~People dress up as dancing bears to chase away bad spirits at New Year. | Bran Castle is known as Dracula's castle.
RS | Belgrade | 6.6 million | Serbian | Srećna Nova godina! | 🐺 | Grey wolf | ~It is one of the world's biggest growers of raspberries. | ~Many people celebrate a second New Year on 14 January.
RU | Moscow | 144 million | Russian | S Novym godom! | 🐻 | Brown bear | It is the biggest country on Earth and celebrates New Year 11 times. | Lake Baikal is the deepest lake and holds about a fifth of the world's fresh surface water.
SE | Stockholm | 10.6 million | Swedish | Gott nytt år! | 🫎 | Moose | It has more islands than any other country. | A hotel here is rebuilt from ice every winter.
SI | Ljubljana | 2.1 million | Slovene | Srečno novo leto! | 🐉 | Olm ("baby dragon") | ~Olms are blind cave salamanders that can go years without food. | ~More than half of the country is forest.
SK | Bratislava | 5.4 million | Slovak | Šťastný nový rok! | 🐐 | Tatra chamois | ~It has more castles per person than almost anywhere else. | Its capital touches two other countries, Austria and Hungary.
SM | San Marino | 34,000 | Italian | Buon anno! | 🐺 | Wolf | It says it is the world's oldest republic, founded in the year 301. | It has two heads of state at once, and they change every six months.
UA | Kyiv | 38 million | Ukrainian | Z Novym rokom! | 🐦 | Common nightingale | Its flag shows blue sky over golden wheat. | Kyiv's Arsenalna is one of the deepest metro stations in the world.
VA | Vatican City | 900 | Italian, Latin | Felix sit annus novus! | 🕊️ | Dove | It is the smallest country in the world. | Its cash machines have offered instructions in Latin.
XK | Pristina | 1.6 million | Albanian, Serbian | Gëzuar Vitin e Ri! | 🦅 | Golden eagle | It is one of the youngest countries: it declared independence in 2008. | ~Its flag shows the country's own shape.
AO | Luanda | 39 million | Portuguese | Feliz Ano Novo! | 🦌 | Giant sable antelope | The giant sable antelope was feared extinct until hidden cameras photographed it in 2005. | Kalandula Falls is one of the largest waterfalls in Africa.
BF | Ouagadougou | 24 million | Mooré, Dioula, Fula | Bonne année ! | 🐎 | White stallion | Its name means "Land of Honest People". | It hosts Africa's biggest film festival.
BI | Gitega | 14 million | Kirundi, French, English | Umwaka mwiza! | 🦛 | Hippopotamus | Its royal drummers leap and dance while drumming on huge drums. | ~Lake Tanganyika, on its border, is the longest freshwater lake in the world.
BJ | Porto-Novo | 14.8 million | French | Bonne année ! | 🐆 | Leopard | Ganvie is a whole town on stilts in the middle of a lake. | It was home to the Agojie, an army of women warriors.
BW | Gaborone | 2.6 million | English, Setswana | Ngwaga o mosha o o itumelelang! | 🦓 | Zebra | It has more elephants than any other country. | ~The Okavango is a river that ends in a desert instead of the sea.
CD | Kinshasa | 113 million | French, Lingala, Swahili | Mbula ya sika ya malamu! | 🦒 | Okapi | The okapi looks like a zebra but is the giraffe's closest relative. | The Congo is the deepest river in the world.
CF | Bangui | 5.5 million | Sango, French | Bonne année ! | 🐘 | Forest elephant | Forest elephants gather in a clearing called Dzanga Bai. | ~It is almost exactly in the middle of Africa.
CG | Brazzaville | 6.5 million | French, Lingala, Kituba | Bonne année ! | 🦍 | Western lowland gorilla | ~Its capital looks across a river at another country's capital. | ~Tens of thousands of gorillas live in its forests.
CI | Yamoussoukro | 32 million | French | Bonne année ! | 🐘 | African elephant | It grows more cocoa for chocolate than any other country. | Its capital has one of the largest churches in the world.
CM | Yaoundé | 30 million | French, English | Bonne année ! Happy New Year! | 🦁 | Lion | It is nicknamed "Africa in miniature" for its beaches, deserts, forests and mountains. | ~The goliath frog, the biggest frog in the world, lives here.
CV | Praia | 525,000 | Portuguese, Cape Verdean Creole | Feliz Ano Novo! | 🐢 | Loggerhead turtle | Nobody lived on these islands until the 1460s. | ~It is one of the most important loggerhead turtle nesting places.
DJ | Djibouti | 1.2 million | French, Arabic | Bonne année ! | 🦈 | Whale shark | Lake Assal is the lowest point in Africa and saltier than the sea. | ~Young whale sharks visit its coast every winter.
DZ | Algiers | 47 million | Arabic, Berber | Sana saeeda! | 🦊 | Fennec fox | It is the biggest country in Africa, and most of it is the Sahara. | ~The fennec has the biggest ears of any fox for its size.
EG | Cairo | 118 million | Arabic | Sana saeeda! | 🦅 | Steppe eagle | The Great Pyramid was the tallest building on Earth for about 3,800 years. | Ancient Egyptians shaved off their eyebrows when a pet cat died.
ER | Asmara | 3.6 million | Tigrinya, Arabic, English | Ruhus Hadush Amet! | 🐪 | Camel | Asmara has a petrol station shaped like an aeroplane. | A camel is on its national emblem.
ET | Addis Ababa | 135 million | Amharic and others | Melkam Addis Amet! | 🦁 | Lion | Its calendar has 13 months and is seven to eight years behind most others. | Coffee was first discovered here, legend says by a dancing goat.
GA | Libreville | 2.6 million | French | Bonne année ! | 🐆 | Black panther | ~About 85% of the country is rainforest. | A natural nuclear reactor ran underground here 1.7 billion years ago.
GH | Accra | 35 million | English | Afehyia pa! | 🦅 | Tawny eagle | Lake Volta is one of the biggest human-made lakes in the world. | ~Many children are named after the day of the week they were born.
GM | Banjul | 2.8 million | English | Happy New Year! | 🦁 | Lion | It is the smallest country on mainland Africa, wrapped around one river. | Visitors can pat the crocodiles at the Kachikally pool.
GN | Conakry | 15 million | French | Bonne année ! | 🐘 | Elephant | The Niger River begins here. | Chimpanzees at Bossou became famous for cracking nuts with stone hammers.
GQ | Ciudad de la Paz (moving from Malabo) | 1.9 million | Spanish, French, Portuguese | ¡Feliz Año Nuevo! | 🐒 | Drill monkey | It is the only African country with Spanish as an official language. | ~Despite its name, the equator doesn't cross its land.
GW | Bissau | 2.2 million | Portuguese, Crioulo | Feliz Ano Novo! | 🦛 | Saltwater hippo | ~Hippos here swim in the sea. | Around 88 islands lie off its coast, and most have no people.
KE | Nairobi | 57 million | Swahili, English | Heri ya Mwaka Mpya! | 🦁 | Lion | Huge herds of wildebeest cross the Maasai Mara every year. | Nairobi has a national park with wild lions inside the city limits.
KM | Moroni | 880,000 | Comorian, French, Arabic | Bonne année ! | 🐟 | Coelacanth | ~Coelacanths, fish thought to be extinct for 66 million years, live here. | ~It is a top grower of ylang-ylang flowers for perfume.
LR | Monrovia | 5.7 million | English | Happy New Year! | 🦛 | Pygmy hippo | It is home to most of the world's wild pygmy hippos. | Its capital is named after US president James Monroe.
LS | Maseru | 2.3 million | Sesotho, English | Selemo se setjha se monate! | 🐎 | Basotho pony | It is completely surrounded by one other country, South Africa. | It is the only country entirely above 1,000 metres.
LY | Tripoli | 7.4 million | Arabic | Sana saeeda! | 🦅 | Hawk | ~Over 90% of the country is desert. | ~Cave paintings show that giraffes and crocodiles once lived in its Sahara.
MA | Rabat | 38 million | Arabic, Berber | Sana saeeda! | 🦁 | Barbary lion | Goats climb argan trees here to eat the fruit. | A university in Fez has been teaching since the year 859.
MG | Antananarivo | 33 million | Malagasy, French | Tratry ny taona! | 🐒 | Ring-tailed lemur | Lemurs evolved here and nowhere else. | About half of all chameleon species live here.
ML | Bamako | 25 million | Bambara and 12 others | Aw ni san kura! | 🐎 | Horse | The Great Mosque of Djenné is the largest mud-brick building in the world. | Its emperor Mansa Musa may have been the richest person ever.
MR | Nouakchott | 5.3 million | Arabic | Sana saeeda! | 🐪 | Camel | The Eye of the Sahara is a 40 km circle you can see from space. | Its iron ore trains are among the longest in the world.
MU | Port Louis | 1.3 million | English, French, Mauritian Creole | Bonn ane! | 🦤 | Dodo | It was the only home of the dodo. | From the air, sand makes it look like there is a waterfall under the sea.
MW | Lilongwe | 22 million | English, Chichewa | Chaka chatsopano chabwino! | 🐟 | Cichlid | Lake Malawi has more kinds of fish than any other lake. | Its nickname is "The Warm Heart of Africa".
MZ | Maputo | 35 million | Portuguese | Feliz Ano Novo! | 🐘 | African elephant | ~Dugongs, the "sea cows" behind mermaid stories, live along its coast. | ~People in some areas follow wild birds that lead them to honey.
NA | Windhoek | 3.1 million | English | Happy New Year! | 🐆 | Cheetah | ~The Namib is one of the oldest deserts on Earth. | It has more wild cheetahs than any other country.
NE | Niamey | 28 million | Hausa, French | Barka da sabuwar shekara! | 🦒 | West African giraffe | The last West African giraffes live here. | Nigersaurus, a dinosaur with 500 teeth, was found here.
NG | Abuja | 237 million | English | Happy New Year! | 🦅 | Eagle | It has the most people of any country in Africa. | More than 500 languages are spoken here.
RW | Kigali | 14.5 million | Kinyarwanda, English, French, Swahili | Umwaka mushya muhire! | 🦍 | Mountain gorilla | Baby gorillas get a naming ceremony every year. | ~Everyone helps clean up their neighbourhood on the last Saturday of each month.
SC | Victoria | 130,000 | Seychellois Creole, English, French | Bonn ane! | 🐢 | Giant tortoise | Coco de mer palms grow the biggest seeds in the world. | Jonathan, a Seychelles giant tortoise living on Saint Helena, hatched around 1832.
SD | Khartoum | 51 million | Arabic, English | Sana saeeda! | 🐦 | Secretary bird | It has more ancient pyramids than Egypt. | The Blue Nile and the White Nile meet in its capital.
SL | Freetown | 8.8 million | English, Krio | Hapi Nyu Ia! | 🐒 | Chimpanzee | The chimpanzee was made its national animal in 2019. | ~One of the largest diamonds ever found came from here.
SN | Dakar | 18.9 million | French, Wolof | Dewenati! | 🦁 | Lion | Lake Retba sometimes turns bright pink. | Its African Renaissance statue is taller than the Statue of Liberty.
SO | Mogadishu | 19.6 million | Somali, Arabic | Sannad wanaagsan! | 🐆 | Leopard | It has the longest coastline of mainland Africa. | ~It has more camels than almost any other country.
SS | Juba | 12 million | English | Happy New Year! | 🦅 | African fish eagle | It is the newest country in the world, born in 2011. | Its antelope migration is the biggest land mammal migration known.
ST | São Tomé | 240,000 | Portuguese | Feliz Ano Novo! | 🦜 | African grey parrot | One of its islands lies right on the equator. | Pico Cão Grande is a needle of volcanic rock over 300 metres tall.
SZ | Mbabane, Lobamba | 1.3 million | Swazi, English | Umnyaka lomusha lomuhle! | 🦁 | Lion | It changed its name from Swaziland in 2018. | ~It is one of the last countries ruled by a king with full power.
TD | N'Djamena | 21 million | French, Arabic | Bonne année ! | 🦁 | Goat and lion | Desert crocodiles live in a hidden Sahara canyon here. | Its flag looks almost exactly like Romania's.
TG | Lomé | 9.7 million | French | Bonne année ! | 🦛 | Hippopotamus | ~At its narrowest it is only about 50 km wide at the coast. | ~The Batammariba people build houses that look like little mud castles.
TN | Tunis | 12.3 million | Arabic | Sana saeeda! | 🐘 | Lion and elephant | Luke Skywalker's home in Star Wars was filmed here. | Hannibal, who crossed the Alps with elephants, came from Carthage.
TZ | Dodoma | 70 million | Swahili, English | Heri ya Mwaka Mpya! | 🦒 | Maasai giraffe | Kilimanjaro is the highest mountain in Africa. | Lions here are known for climbing trees at Lake Manyara.
UG | Kampala | 51 million | English, Swahili | Happy New Year! | 🐦 | Grey crowned crane | ~About half of the world's mountain gorillas live here. | ~You can stand with one foot in each half of the world on the equator.
ZA | Pretoria, Cape Town, Bloemfontein | 64 million | Zulu, Xhosa, Afrikaans, English and 8 more | Gelukkige Nuwejaar! | 🦌 | Springbok | It has three capital cities and 12 official languages. | African penguins live on its beaches.
ZM | Lusaka | 22 million | English | Happy New Year! | 🦅 | African fish eagle | Its side of Victoria Falls has a natural pool right at the edge. | Around ten million fruit bats gather in Kasanka every year.
ZW | Harare | 17 million | Shona, Ndebele, English and 13 more | Goredzva rakanaka! | 🦌 | Sable antelope | It has 16 official languages. | It once printed a 100 trillion dollar banknote.
AG | St. John's | 94,000 | English | Happy New Year! | 🦌 | European fallow deer | It says it has 365 beaches, one for each day of the year. | A frigatebird colony on Barbuda is one of the largest anywhere.
BB | Bridgetown | 280,000 | English | Happy New Year! | 🐟 | Flying fish | Grapefruit first grew here. | Rihanna is one of its National Heroes.
BS | Nassau | 400,000 | English | Happy New Year! | 🦩 | American flamingo | Swimming pigs live on one of its islands. | ~A huge Junkanoo parade fills the streets early on New Year's Day.
BZ | Belmopan | 420,000 | English | Happy New Year! | 🐾 | Baird's tapir | The Great Blue Hole is a giant circle you can see from space. | It is the only country in Central America where English is the official language.
CA | Ottawa | 41 million | English, French | Happy New Year! Bonne année ! | 🦫 | Beaver | It has more lakes than the rest of the world put together. | It has the longest coastline of any country.
CR | San José | 5.2 million | Spanish | ¡Feliz Año Nuevo! | 🦥 | Sloth | It has had no army since the 1940s. | ~About 5% of all the species on Earth live here.
CU | Havana | 10 million | Spanish | ¡Feliz Año Nuevo! | 🐦 | Cuban trogon | The bee hummingbird, the smallest bird in the world, lives only here. | ~Some people throw a bucket of water out of the door to wash away the old year.
DM | Roseau | 66,000 | English | Happy New Year! | 🦜 | Sisserou parrot | It has a boiling lake. | The purple on its flag is a parrot.
DO | Santo Domingo | 11.5 million | Spanish | ¡Feliz Año Nuevo! | 🐦 | Palmchat | It shares the island of Hispaniola with Haiti. | Its flag has a picture of a Bible on it.
GD | St. George's | 117,000 | English | Happy New Year! | 🕊️ | Grenada dove | It is called the "Spice Isle", and there is a nutmeg on its flag. | ~It has an underwater sculpture park.
GT | Guatemala City | 18.7 million | Spanish | ¡Feliz Año Nuevo! | 🐦 | Resplendent quetzal | Its money is named after a bird, the quetzal. | Tikal was a huge Maya city with pyramids in the jungle.
HN | Tegucigalpa | 11 million | Spanish | ¡Feliz Año Nuevo! | 🦜 | Scarlet macaw | People tell of fish raining from the sky in the town of Yoro. | Copán's stairway holds the longest known Maya inscription.
HT | Port-au-Prince | 11.9 million | Haitian Creole, French | Bòn ane! | 🐦 | Hispaniolan trogon | New Year's Day is also its Independence Day, celebrated with pumpkin soup. | It was the first country founded by people who had freed themselves from slavery.
JM | Kingston | 2.8 million | English | Happy New Year! | 🐦 | Red-billed streamertail | Its flag is the only one with no red, white or blue. | Usain Bolt, the fastest person ever, is from here.
KN | Basseterre | 47,000 | English | Happy New Year! | 🐦 | Brown pelican | It is the smallest country in the Americas. | There may be more vervet monkeys than people.
LC | Castries | 180,000 | English | Happy New Year! | 🦜 | Saint Lucia parrot | It is the only country named after a woman from history. | You can drive right up to its steaming volcano.
MX | Mexico City | 132 million | Spanish | ¡Feliz Año Nuevo! | 🦅 | Golden eagle | It has the largest pyramid in the world by volume, at Cholula. | Millions of monarch butterflies spend the winter here.
NI | Managua | 7 million | Spanish | ¡Feliz Año Nuevo! | 🐦 | Turquoise-browed motmot | You can sandboard down an active volcano. | Bull sharks swim in its biggest lake.
PA | Panama City | 4.6 million | Spanish | ¡Feliz Año Nuevo! | 🦅 | Harpy eagle | Ships cross between two oceans through its canal. | You can watch the sun rise over the Pacific here.
SV | San Salvador | 6.4 million | Spanish | ¡Feliz Año Nuevo! | 🐦 | Turquoise-browed motmot | It is the smallest country on mainland America. | An ancient village here was preserved by volcanic ash, like Pompeii.
TT | Port of Spain | 1.5 million | English | Happy New Year! | 🐦 | Scarlet ibis | The steel drum was invented here. | It has a natural lake of tar you can walk on.
US | Washington, D.C. | 347 million | English | Happy New Year! | 🦅 | Bald eagle | A giant glittering ball drops in Times Square at midnight. | Alaska has the northernmost, westernmost and, across the 180° line, easternmost points.
VC | Kingstown | 100,000 | English | Happy New Year! | 🦜 | Saint Vincent parrot | ~Many scenes from Pirates of the Caribbean were filmed here. | Its botanical garden, opened in 1765, is among the oldest in the Americas.
AW | Oranjestad | 108,000 | Dutch, Papiamento | Bon Aña! | 🦉 | Aruban burrowing owl | Its burrowing owl, the shoco, lives underground. | ~Flamingos stroll along one of its beaches.
BM | Hamilton | 64,000 | English | Happy New Year! | 🐦 | Bermuda petrel | The cahow was thought extinct for 300 years before it was found again. | ~Some of its beaches have pink sand.
GL | Nuuk | 57,000 | Greenlandic | Ukiortaami pilluarit! | 🐻‍❄️ | Polar bear | It is the biggest island in the world, and most of it is covered in ice. | No roads connect its towns.
PR | San Juan | 3.2 million | Spanish, English | ¡Feliz Año Nuevo! | 🐸 | Coquí frog | The tiny coquí frog sings its own name all night long. | It has the brightest glowing bay in the world.
AR | Buenos Aires | 46 million | Spanish | ¡Feliz Año Nuevo! | 🐦 | Rufous hornero | Some of the biggest dinosaurs ever were found here. | ~Office workers used to throw shredded paper out of windows to end the year.
BO | Sucre (constitutional), La Paz (government) | 12.6 million | Spanish, Quechua, Aymara and 34 more | ¡Feliz Año Nuevo! | 🦙 | Llama | The Salar de Uyuni salt flat becomes the world's biggest mirror when it rains. | People get around La Paz by cable car.
BR | Brasília | 213 million | Portuguese | Feliz Ano Novo! | 🐆 | Jaguar | People wear white and jump over seven waves at midnight. | It has won the men's football World Cup five times.
CL | Santiago | 19.8 million | Spanish | ¡Feliz Año Nuevo! | 🦅 | Andean condor | It is about 4,300 km long but on average only about 180 km wide. | ~The Atacama is the driest desert outside the poles.
CO | Bogotá | 53 million | Spanish | ¡Feliz Año Nuevo! | 🦅 | Andean condor | ~People run around the block with an empty suitcase to bring travel in the new year. | It has more kinds of birds than any other country.
EC | Quito | 18 million | Spanish | ¡Feliz Año Nuevo! | 🐢 | Galápagos tortoise | ~People burn paper dummies at midnight to say goodbye to the old year. | The top of Chimborazo is the point farthest from the centre of the Earth.
GY | Georgetown | 830,000 | English | Happy New Year! | 🐦 | Hoatzin | Kaieteur Falls is about four times as high as Niagara Falls. | It is the only country in South America with English as its official language.
PE | Lima | 34 million | Spanish, Quechua, Aymara | ¡Feliz Año Nuevo! | 🦙 | Vicuña | Machu Picchu was built by the Inca high in the Andes. | ~It grows thousands of kinds of potato.
PY | Asunción | 7 million | Spanish, Guaraní | ¡Feliz Año Nuevo! | 🦊 | Pampas fox | Its flag has a different picture on each side. | Most people here speak Guaraní, an Indigenous language.
SR | Paramaribo | 640,000 | Dutch | Gelukkig Nieuwjaar! | 🐸 | Blue poison dart frog | ~More than 90% of the country is forest. | It sets off very, very long ribbons of firecrackers on New Year's Eve.
UY | Montevideo | 3.4 million | Spanish | ¡Feliz Año Nuevo! | 🐦 | Southern lapwing | It won the very first football World Cup, in 1930. | There are more than three cows for every person.
VE | Caracas | 28.5 million | Spanish | ¡Feliz Año Nuevo! | 🐦 | Venezuelan troupial | Angel Falls is the tallest waterfall in the world. | Lightning flashes over Lake Maracaibo more often than anywhere else.
`;

export const FACTS = new Map<string, CountryFacts>(
  ROWS.trim()
    .split("\n")
    .map((row) => {
      const [
        code = "",
        capital = "",
        population = "",
        language = "",
        greeting = "",
        animalEmoji = "",
        animal = "",
        ...facts
      ] = row.split("|").map((cell) => cell.trim());
      return [
        code,
        {
          capital,
          population,
          language,
          greeting,
          animalEmoji,
          animal,
          facts: facts.map((fact) => fact.replace(SHARED, "")),
          quizFacts: facts.filter((fact) => !fact.startsWith(SHARED)),
        },
      ];
    }),
);
