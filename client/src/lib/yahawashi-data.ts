export type GenealogyPerson = {
  name: string;
  nameEs?: string;
  note?: string;
  noteEs?: string;
};

export type Prophecy = {
  title: string;
  titleEs: string;
  prophecy: string;
  fulfillment?: string;
  status: "Fulfilled" | "Unfulfilled" | "Partially Fulfilled";
  statusEs: string;
  category: "Birth" | "Ministry" | "Suffering" | "Death" | "Resurrection" | "Second Coming" | "Kingdom";
  categoryEs: string;
};

export type Teaching = {
  title: string;
  titleEs: string;
  scripture: string;
  summary: string;
  summaryEs: string;
  category: "Parable" | "Sermon" | "Discourse" | "Command" | "Prayer";
  categoryEs: string;
};

export type Miracle = {
  title: string;
  titleEs: string;
  scripture: string;
  category: "Healing" | "Nature" | "Resurrection" | "Deliverance" | "Provision";
  categoryEs: string;
};

export const GENEALOGY_MATTHEW: GenealogyPerson[] = [
  { name: "Abraham (Abaraham)", nameEs: "Abraham (Abaraham)", note: "Father of many nations", noteEs: "Padre de muchas naciones" },
  { name: "Isaac (Yatsachaq)", nameEs: "Isaac (Yatsachaq)", note: "Son of promise", noteEs: "Hijo de la promesa" },
  { name: "Jacob (Yaiqab)", nameEs: "Jacob (Yaiqab)", note: "Renamed Yasharahla", noteEs: "Renombrado Yasharahla" },
  { name: "Judah (Yahawadah)", nameEs: "Judá (Yahawadah)", note: "Tribe of the scepter", noteEs: "Tribu del cetro" },
  { name: "Perez (Parats)", nameEs: "Fares (Parats)" },
  { name: "Hezron (Chatsarawn)", nameEs: "Esrom (Chatsarawn)" },
  { name: "Ram (Rawm)", nameEs: "Aram (Rawm)" },
  { name: "Amminadab (Amaynadab)", nameEs: "Aminadab (Amaynadab)" },
  { name: "Nahshon (Nachashawn)", nameEs: "Naasón (Nachashawn)" },
  { name: "Salmon (Salmawn)", nameEs: "Salmón (Salmawn)" },
  { name: "Boaz (Baaz)", nameEs: "Booz (Baaz)", note: "Married Ruth the Moabitess", noteEs: "Se casó con Rut la moabita" },
  { name: "Obed (Awbad)", nameEs: "Obed (Awbad)" },
  { name: "Jesse (Yashay)", nameEs: "Isaí (Yashay)", note: "Father of David", noteEs: "Padre de David" },
  { name: "King David (Dawad)", nameEs: "Rey David (Dawad)", note: "The shepherd king", noteEs: "El rey pastor" },
  { name: "Solomon (Shalamah)", nameEs: "Salomón (Shalamah)", note: "Son of David and Bathsheba", noteEs: "Hijo de David y Betsabé" },
  { name: "Rehoboam (Rachabam)", nameEs: "Roboam (Rachabam)" },
  { name: "Abijah (Abayah)", nameEs: "Abías (Abayah)" },
  { name: "Asa (Asa)", nameEs: "Asa (Asa)" },
  { name: "Jehoshaphat (Yahawashapat)", nameEs: "Josafat (Yahawashapat)" },
  { name: "Joram (Yawram)", nameEs: "Joram (Yawram)" },
  { name: "Uzziah (Azayah)", nameEs: "Uzías (Azayah)" },
  { name: "Jotham (Yawtham)", nameEs: "Jotam (Yawtham)" },
  { name: "Ahaz (Achaz)", nameEs: "Acaz (Achaz)" },
  { name: "Hezekiah (Chazaqayah)", nameEs: "Ezequías (Chazaqayah)" },
  { name: "Manasseh (Manashah)", nameEs: "Manasés (Manashah)" },
  { name: "Amon (Amawn)", nameEs: "Amón (Amawn)" },
  { name: "Josiah (Yashayahaw)", nameEs: "Josías (Yashayahaw)" },
  { name: "Jeconiah (Yakanyah)", nameEs: "Jeconías (Yakanyah)", note: "Carried to Babylon", noteEs: "Llevado a Babilonia" },
  { name: "Shealtiel (Shalatayala)", nameEs: "Salatiel (Shalatayala)" },
  { name: "Zerubbabel (Zarababala)", nameEs: "Zorobabel (Zarababala)" },
  { name: "Abiud (Abayahad)", nameEs: "Abiud (Abayahad)" },
  { name: "Eliakim (Ahlayaqaym)", nameEs: "Eliaquim (Ahlayaqaym)" },
  { name: "Azor (Azawar)", nameEs: "Azor (Azawar)" },
  { name: "Zadok (Tsadawq)", nameEs: "Sadoc (Tsadawq)" },
  { name: "Achim (Akayam)", nameEs: "Aquim (Akayam)" },
  { name: "Eliud (Ahlayahad)", nameEs: "Eliud (Ahlayahad)" },
  { name: "Eleazar (Ahlazar)", nameEs: "Eleazar (Ahlazar)" },
  { name: "Matthan (Mathan)", nameEs: "Matán (Mathan)" },
  { name: "Jacob (Yaiqab)", nameEs: "Jacob (Yaiqab)" },
  { name: "Joseph (Yawasap)", nameEs: "José (Yawasap)", note: "Husband of Mariam", noteEs: "Esposo de Mariam" },
  { name: "Yahawashi HaMashiach", nameEs: "Yahawashi HaMashiach (Jesucristo)", note: "The Anointed One", noteEs: "El Ungido" },
];

export const GENEALOGY_LUKE: GenealogyPerson[] = [
  { name: "God (Ahlahayam)", nameEs: "Dios (Ahlahayam)", note: "The Creator", noteEs: "El Creador" },
  { name: "Adam (Adam)", nameEs: "Adán (Adam)", note: "First man", noteEs: "Primer hombre" },
  { name: "Seth (Shath)", nameEs: "Set (Shath)" },
  { name: "Enosh (Anawash)", nameEs: "Enós (Anawash)" },
  { name: "Kenan (Qaynan)", nameEs: "Cainán (Qaynan)" },
  { name: "Mahalaleel (Mahalalahla)", nameEs: "Mahalaleel (Mahalalahla)" },
  { name: "Jared (Yarad)", nameEs: "Jared (Yarad)" },
  { name: "Enoch (Chanawk)", nameEs: "Enoc (Chanawk)", note: "Walked with God", noteEs: "Caminó con Dios" },
  { name: "Methuselah (Mathawashalach)", nameEs: "Matusalén (Mathawashalach)", note: "Longest lived man", noteEs: "El hombre más longevo" },
  { name: "Lamech (Lamak)", nameEs: "Lamec (Lamak)" },
  { name: "Noah (Nach)", nameEs: "Noé (Nach)", note: "Survived the flood", noteEs: "Sobrevivió al diluvio" },
  { name: "Shem (Sham)", nameEs: "Sem (Sham)", note: "Father of the Shemites", noteEs: "Padre de los semitas" },
  { name: "Arphaxad (Arpakashad)", nameEs: "Arfaxad (Arpakashad)" },
  { name: "Cainan (Qaynan)", nameEs: "Cainán (Qaynan)" },
  { name: "Shelah (Shalach)", nameEs: "Sala (Shalach)" },
  { name: "Eber (Abar)", nameEs: "Heber (Abar)", note: "Father of the Hebrews", noteEs: "Padre de los hebreos" },
  { name: "Peleg (Palag)", nameEs: "Peleg (Palag)" },
  { name: "Reu (Raaw)", nameEs: "Ragau (Raaw)" },
  { name: "Serug (Sarawg)", nameEs: "Serug (Sarawg)" },
  { name: "Nahor (Nachawar)", nameEs: "Nacor (Nachawar)" },
  { name: "Terah (Tarach)", nameEs: "Taré (Tarach)" },
  { name: "Abraham (Abaraham)", nameEs: "Abraham (Abaraham)", note: "Father of many nations", noteEs: "Padre de muchas naciones" },
  { name: "Isaac (Yatsachaq)", nameEs: "Isaac (Yatsachaq)", note: "Son of promise", noteEs: "Hijo de la promesa" },
  { name: "Jacob (Yaiqab)", nameEs: "Jacob (Yaiqab)", note: "Renamed Yasharahla", noteEs: "Renombrado Yasharahla" },
  { name: "Judah (Yahawadah)", nameEs: "Judá (Yahawadah)", note: "Tribe of the scepter", noteEs: "Tribu del cetro" },
  { name: "Perez (Parats)", nameEs: "Fares (Parats)" },
  { name: "Hezron (Chatsarawn)", nameEs: "Esrom (Chatsarawn)" },
  { name: "Ram (Rawm)", nameEs: "Aram (Rawm)" },
  { name: "Amminadab (Amaynadab)", nameEs: "Aminadab (Amaynadab)" },
  { name: "Nahshon (Nachashawn)", nameEs: "Naasón (Nachashawn)" },
  { name: "Salmon (Salmawn)", nameEs: "Salmón (Salmawn)" },
  { name: "Boaz (Baaz)", nameEs: "Booz (Baaz)", note: "Married Ruth the Moabitess", noteEs: "Se casó con Rut la moabita" },
  { name: "Obed (Awbad)", nameEs: "Obed (Awbad)" },
  { name: "Jesse (Yashay)", nameEs: "Isaí (Yashay)", note: "Father of David", noteEs: "Padre de David" },
  { name: "King David (Dawad)", nameEs: "Rey David (Dawad)", note: "The shepherd king", noteEs: "El rey pastor" },
  { name: "Nathan (Nathan)", nameEs: "Natán (Nathan)", note: "Son of David", noteEs: "Hijo de David" },
  { name: "Mattatha (Matatha)", nameEs: "Matata (Matatha)" },
  { name: "Menna (Mayna)", nameEs: "Mainán (Mayna)" },
  { name: "Melea (Malaya)", nameEs: "Melea (Malaya)" },
  { name: "Eliakim (Ahlayaqaym)", nameEs: "Eliaquim (Ahlayaqaym)" },
  { name: "Jonam (Yawnam)", nameEs: "Jonán (Yawnam)" },
  { name: "Joseph (Yawasap)", nameEs: "José (Yawasap)" },
  { name: "Judah (Yahawadah)", nameEs: "Judá (Yahawadah)" },
  { name: "Simeon (Shamaawn)", nameEs: "Simeón (Shamaawn)" },
  { name: "Levi (Laaway)", nameEs: "Leví (Laaway)" },
  { name: "Matthat (Mathat)", nameEs: "Matat (Mathat)" },
  { name: "Jorim (Yawraym)", nameEs: "Jorim (Yawraym)" },
  { name: "Eliezer (Ahlayazar)", nameEs: "Eliezer (Ahlayazar)" },
  { name: "Joshua (Yahawasha)", nameEs: "Josué (Yahawasha)" },
  { name: "Er (Ar)", nameEs: "Er (Ar)" },
  { name: "Elmadam (Almadam)", nameEs: "Elmadam (Almadam)" },
  { name: "Cosam (Qawsam)", nameEs: "Cosam (Qawsam)" },
  { name: "Addi (Aday)", nameEs: "Adi (Aday)" },
  { name: "Melchi (Malkay)", nameEs: "Melqui (Malkay)" },
  { name: "Neri (Naray)", nameEs: "Neri (Naray)" },
  { name: "Shealtiel (Shalatayala)", nameEs: "Salatiel (Shalatayala)" },
  { name: "Zerubbabel (Zarababala)", nameEs: "Zorobabel (Zarababala)" },
  { name: "Rhesa (Rasa)", nameEs: "Resa (Rasa)" },
  { name: "Joanan (Yawchanan)", nameEs: "Joanán (Yawchanan)" },
  { name: "Joda (Yawda)", nameEs: "Judá (Yawda)" },
  { name: "Josech (Yawsak)", nameEs: "Josec (Yawsak)" },
  { name: "Semein (Shamayn)", nameEs: "Semeí (Shamayn)" },
  { name: "Mattathias (Matathayah)", nameEs: "Matatías (Matathayah)" },
  { name: "Maath (Maath)", nameEs: "Maat (Maath)" },
  { name: "Naggai (Nagay)", nameEs: "Nagai (Nagay)" },
  { name: "Hesli (Chaslay)", nameEs: "Esli (Chaslay)" },
  { name: "Nahum (Nachawm)", nameEs: "Nahum (Nachawm)" },
  { name: "Amos (Amaws)", nameEs: "Amós (Amaws)" },
  { name: "Mattathias (Matathayah)", nameEs: "Matatías (Matathayah)" },
  { name: "Joseph (Yawasap)", nameEs: "José (Yawasap)" },
  { name: "Jannai (Yanay)", nameEs: "Janai (Yanay)" },
  { name: "Melchi (Malkay)", nameEs: "Melqui (Malkay)" },
  { name: "Levi (Laaway)", nameEs: "Leví (Laaway)" },
  { name: "Matthat (Mathat)", nameEs: "Matat (Mathat)" },
  { name: "Heli (Alay)", nameEs: "Elí (Alay)", note: "Father of Mariam", noteEs: "Padre de Mariam" },
  { name: "Joseph (Yawasap)", nameEs: "José (Yawasap)", note: "Husband of Mariam", noteEs: "Esposo de Mariam" },
  { name: "Yahawashi HaMashiach", nameEs: "Yahawashi HaMashiach (Jesucristo)", note: "The Anointed One", noteEs: "El Ungido" },
];

export const PROPHECIES: Prophecy[] = [
  {
    title: "Born of a virgin",
    titleEs: "Nacido de una virgen",
    prophecy: "Isaiah 7:14",
    fulfillment: "Matthew 1:18-23",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Birth",
    categoryEs: "Nacimiento",
  },
  {
    title: "Born in Bethlehem",
    titleEs: "Nacido en Belén",
    prophecy: "Micah 5:2",
    fulfillment: "Matthew 2:1-6",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Birth",
    categoryEs: "Nacimiento",
  },
  {
    title: "Of the seed of Abraham",
    titleEs: "De la simiente de Abraham",
    prophecy: "Genesis 12:3; 22:18",
    fulfillment: "Matthew 1:1; Galatians 3:16",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Birth",
    categoryEs: "Nacimiento",
  },
  {
    title: "Of the tribe of Judah",
    titleEs: "De la tribu de Judá",
    prophecy: "Genesis 49:10",
    fulfillment: "Matthew 1:2-3; Luke 3:33",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Birth",
    categoryEs: "Nacimiento",
  },
  {
    title: "Of the house of David",
    titleEs: "De la casa de David",
    prophecy: "2 Samuel 7:12-16; Jeremiah 23:5",
    fulfillment: "Matthew 1:1; Luke 1:32-33",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Birth",
    categoryEs: "Nacimiento",
  },
  {
    title: "Called out of Egypt",
    titleEs: "Llamado de Egipto",
    prophecy: "Hosea 11:1",
    fulfillment: "Matthew 2:14-15",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Birth",
    categoryEs: "Nacimiento",
  },
  {
    title: "Massacre of innocents",
    titleEs: "Masacre de los inocentes",
    prophecy: "Jeremiah 31:15",
    fulfillment: "Matthew 2:16-18",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Birth",
    categoryEs: "Nacimiento",
  },
  {
    title: "Preceded by a messenger",
    titleEs: "Precedido por un mensajero",
    prophecy: "Isaiah 40:3; Malachi 3:1",
    fulfillment: "Matthew 3:1-3; Mark 1:2-4",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Ministry",
    categoryEs: "Ministerio",
  },
  {
    title: "Ministry begins in Galilee",
    titleEs: "El ministerio comienza en Galilea",
    prophecy: "Isaiah 9:1-2",
    fulfillment: "Matthew 4:12-16",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Ministry",
    categoryEs: "Ministerio",
  },
  {
    title: "Speaks in parables",
    titleEs: "Habla en parábolas",
    prophecy: "Psalms 78:2",
    fulfillment: "Matthew 13:34-35",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Ministry",
    categoryEs: "Ministerio",
  },
  {
    title: "A prophet like Moses",
    titleEs: "Un profeta como Moisés",
    prophecy: "Deuteronomy 18:15-19",
    fulfillment: "Acts 3:20-22; John 6:14",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Ministry",
    categoryEs: "Ministerio",
  },
  {
    title: "Performs miracles",
    titleEs: "Realiza milagros",
    prophecy: "Isaiah 35:5-6",
    fulfillment: "Matthew 11:4-6; John 11:47",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Ministry",
    categoryEs: "Ministerio",
  },
  {
    title: "Enters Jerusalem on a donkey",
    titleEs: "Entra a Jerusalén en un burro",
    prophecy: "Zechariah 9:9",
    fulfillment: "Matthew 21:1-9; John 12:12-16",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Suffering",
    categoryEs: "Sufrimiento",
  },
  {
    title: "Betrayed by a friend",
    titleEs: "Traicionado por un amigo",
    prophecy: "Psalms 41:9; Zechariah 11:12-13",
    fulfillment: "Matthew 26:14-16, 47-50",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Suffering",
    categoryEs: "Sufrimiento",
  },
  {
    title: "Sold for 30 pieces of silver",
    titleEs: "Vendido por 30 piezas de plata",
    prophecy: "Zechariah 11:12",
    fulfillment: "Matthew 26:15; 27:3-10",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Suffering",
    categoryEs: "Sufrimiento",
  },
  {
    title: "Silent before accusers",
    titleEs: "Silencioso ante sus acusadores",
    prophecy: "Isaiah 53:7",
    fulfillment: "Matthew 27:12-14; Mark 15:4-5",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Suffering",
    categoryEs: "Sufrimiento",
  },
  {
    title: "Wounded and bruised",
    titleEs: "Herido y golpeado",
    prophecy: "Isaiah 53:5",
    fulfillment: "Matthew 27:26-30",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Suffering",
    categoryEs: "Sufrimiento",
  },
  {
    title: "Hands and feet pierced",
    titleEs: "Manos y pies traspasados",
    prophecy: "Psalms 22:16; Zechariah 12:10",
    fulfillment: "John 19:34, 37; 20:25-27",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Death",
    categoryEs: "Muerte",
  },
  {
    title: "Crucified with transgressors",
    titleEs: "Crucificado con transgresores",
    prophecy: "Isaiah 53:12",
    fulfillment: "Matthew 27:38; Mark 15:27-28",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Death",
    categoryEs: "Muerte",
  },
  {
    title: "Garments divided by lots",
    titleEs: "Vestiduras repartidas por suertes",
    prophecy: "Psalms 22:18",
    fulfillment: "John 19:23-24",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Death",
    categoryEs: "Muerte",
  },
  {
    title: "Given vinegar to drink",
    titleEs: "Le dieron vinagre de beber",
    prophecy: "Psalms 69:21",
    fulfillment: "Matthew 27:34, 48; John 19:28-30",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Death",
    categoryEs: "Muerte",
  },
  {
    title: "No bones broken",
    titleEs: "Ningún hueso quebrado",
    prophecy: "Psalms 34:20; Exodus 12:46",
    fulfillment: "John 19:32-36",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Death",
    categoryEs: "Muerte",
  },
  {
    title: "Buried in a rich man's tomb",
    titleEs: "Sepultado en la tumba de un hombre rico",
    prophecy: "Isaiah 53:9",
    fulfillment: "Matthew 27:57-60",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Death",
    categoryEs: "Muerte",
  },
  {
    title: "Resurrection from the dead",
    titleEs: "Resurrección de entre los muertos",
    prophecy: "Psalms 16:10; Isaiah 53:10-11",
    fulfillment: "Matthew 28:5-9; Acts 2:31-32",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Resurrection",
    categoryEs: "Resurrección",
  },
  {
    title: "Ascension to the right hand of Yahawah",
    titleEs: "Ascensión a la diestra de Yahawah",
    prophecy: "Psalms 68:18; 110:1",
    fulfillment: "Acts 1:9-11; Mark 16:19",
    status: "Fulfilled",
    statusEs: "Cumplida",
    category: "Resurrection",
    categoryEs: "Resurrección",
  },
  {
    title: "Returns in glory to judge the nations",
    titleEs: "Regresa en gloria para juzgar las naciones",
    prophecy: "Daniel 7:13-14; Zechariah 14:4",
    status: "Unfulfilled",
    statusEs: "No cumplida",
    category: "Second Coming",
    categoryEs: "Segunda Venida",
  },
  {
    title: "Every knee shall bow",
    titleEs: "Toda rodilla se doblará",
    prophecy: "Isaiah 45:23; Philippians 2:10-11",
    status: "Unfulfilled",
    statusEs: "No cumplida",
    category: "Second Coming",
    categoryEs: "Segunda Venida",
  },
  {
    title: "Gathers the scattered tribes of Yasharahla",
    titleEs: "Reúne las tribus dispersas de Yasharahla",
    prophecy: "Isaiah 11:11-12; Ezekiel 37:21-22",
    status: "Unfulfilled",
    statusEs: "No cumplida",
    category: "Second Coming",
    categoryEs: "Segunda Venida",
  },
  {
    title: "Reigns as King forever on David's throne",
    titleEs: "Reina como Rey para siempre en el trono de David",
    prophecy: "Isaiah 9:6-7; Luke 1:32-33",
    status: "Unfulfilled",
    statusEs: "No cumplida",
    category: "Kingdom",
    categoryEs: "Reino",
  },
  {
    title: "Establishes everlasting kingdom of peace",
    titleEs: "Establece un reino eterno de paz",
    prophecy: "Daniel 2:44; Isaiah 2:2-4",
    status: "Unfulfilled",
    statusEs: "No cumplida",
    category: "Kingdom",
    categoryEs: "Reino",
  },
  {
    title: "New covenant written on hearts",
    titleEs: "Nuevo pacto escrito en los corazones",
    prophecy: "Jeremiah 31:31-34",
    fulfillment: "Hebrews 8:8-12",
    status: "Partially Fulfilled",
    statusEs: "Parcialmente cumplida",
    category: "Kingdom",
    categoryEs: "Reino",
  },
];

export const TEACHINGS: Teaching[] = [
  {
    title: "The Sermon on the Mount",
    titleEs: "El Sermón del Monte",
    scripture: "Matthew 5:1–7:29",
    summary: "The foundational discourse on righteousness, including the Beatitudes, the law fulfilled, prayer, fasting, and the narrow gate.",
    summaryEs: "El discurso fundamental sobre la justicia, incluyendo las Bienaventuranzas, la ley cumplida, la oración, el ayuno y la puerta estrecha.",
    category: "Sermon",
    categoryEs: "Sermón",
  },
  {
    title: "The Lord's Prayer",
    titleEs: "La Oración del Señor",
    scripture: "Matthew 6:9-13",
    summary: "The model prayer taught to the disciples, addressing the Father's name, kingdom, will, provision, forgiveness, and deliverance.",
    summaryEs: "La oración modelo enseñada a los discípulos, dirigida al nombre del Padre, su reino, voluntad, provisión, perdón y liberación.",
    category: "Prayer",
    categoryEs: "Oración",
  },
  {
    title: "The Great Commandments",
    titleEs: "Los Grandes Mandamientos",
    scripture: "Matthew 22:36-40",
    summary: "Love Yahawah with all your heart, soul, and mind; and love your neighbor as yourself. All the law hangs on these.",
    summaryEs: "Ama a Yahawah con todo tu corazón, alma y mente; y ama a tu prójimo como a ti mismo. Toda la ley depende de estos.",
    category: "Command",
    categoryEs: "Mandamiento",
  },
  {
    title: "The Great Commission",
    titleEs: "La Gran Comisión",
    scripture: "Matthew 28:18-20",
    summary: "Go and teach all nations, baptizing them and teaching them to observe all commandments.",
    summaryEs: "Id y enseñad a todas las naciones, bautizándolos y enseñándoles a guardar todos los mandamientos.",
    category: "Command",
    categoryEs: "Mandamiento",
  },
  {
    title: "Parable of the Sower",
    titleEs: "Parábola del Sembrador",
    scripture: "Matthew 13:3-23",
    summary: "Four types of soil represent how people receive the word: wayside, stony, thorny, and good ground.",
    summaryEs: "Cuatro tipos de suelo representan cómo las personas reciben la palabra: junto al camino, pedregoso, espinoso y buena tierra.",
    category: "Parable",
    categoryEs: "Parábola",
  },
  {
    title: "Parable of the Wheat and Tares",
    titleEs: "Parábola del Trigo y la Cizaña",
    scripture: "Matthew 13:24-30, 36-43",
    summary: "The righteous and wicked grow together until the harvest at the end of the world, when the angels separate them.",
    summaryEs: "Los justos y los malvados crecen juntos hasta la cosecha al fin del mundo, cuando los ángeles los separan.",
    category: "Parable",
    categoryEs: "Parábola",
  },
  {
    title: "Parable of the Mustard Seed",
    titleEs: "Parábola del Grano de Mostaza",
    scripture: "Matthew 13:31-32",
    summary: "The kingdom of heaven is like a mustard seed — the smallest seed that grows into the greatest tree.",
    summaryEs: "El reino de los cielos es como un grano de mostaza — la semilla más pequeña que crece hasta ser el árbol más grande.",
    category: "Parable",
    categoryEs: "Parábola",
  },
  {
    title: "Parable of the Lost Sheep",
    titleEs: "Parábola de la Oveja Perdida",
    scripture: "Luke 15:3-7",
    summary: "A shepherd leaves ninety-nine sheep to find the one that is lost, rejoicing more over its recovery.",
    summaryEs: "Un pastor deja noventa y nueve ovejas para encontrar la que se perdió, regocijándose más por su recuperación.",
    category: "Parable",
    categoryEs: "Parábola",
  },
  {
    title: "Parable of the Prodigal Son",
    titleEs: "Parábola del Hijo Pródigo",
    scripture: "Luke 15:11-32",
    summary: "A wayward son squanders his inheritance but returns to his father, who receives him with open arms and celebration.",
    summaryEs: "Un hijo descarriado malgasta su herencia pero regresa a su padre, quien lo recibe con los brazos abiertos y celebración.",
    category: "Parable",
    categoryEs: "Parábola",
  },
  {
    title: "Parable of the Good Samaritan",
    titleEs: "Parábola del Buen Samaritano",
    scripture: "Luke 10:25-37",
    summary: "A Samaritan shows mercy to a beaten man ignored by a priest and Levite, teaching who is truly a neighbor.",
    summaryEs: "Un samaritano muestra misericordia a un hombre golpeado ignorado por un sacerdote y un levita, enseñando quién es verdaderamente un prójimo.",
    category: "Parable",
    categoryEs: "Parábola",
  },
  {
    title: "Parable of the Ten Virgins",
    titleEs: "Parábola de las Diez Vírgenes",
    scripture: "Matthew 25:1-13",
    summary: "Five wise virgins kept oil ready for the bridegroom; five foolish were unprepared and shut out. Watch and be ready.",
    summaryEs: "Cinco vírgenes prudentes mantuvieron aceite listo para el novio; cinco insensatas no estaban preparadas y fueron excluidas. Velad y estad preparados.",
    category: "Parable",
    categoryEs: "Parábola",
  },
  {
    title: "Parable of the Talents",
    titleEs: "Parábola de los Talentos",
    scripture: "Matthew 25:14-30",
    summary: "A master entrusts servants with talents; those who multiply are rewarded, the one who buries his is cast out.",
    summaryEs: "Un señor confía talentos a sus siervos; los que multiplican son recompensados, el que entierra el suyo es echado fuera.",
    category: "Parable",
    categoryEs: "Parábola",
  },
  {
    title: "Parable of the Rich Man and Lazarus",
    titleEs: "Parábola del Hombre Rico y Lázaro",
    scripture: "Luke 16:19-31",
    summary: "A rich man suffers in torment while poor Lazarus rests in Abraham's bosom, with a great gulf fixed between them.",
    summaryEs: "Un hombre rico sufre en tormento mientras el pobre Lázaro descansa en el seno de Abraham, con un gran abismo fijado entre ellos.",
    category: "Parable",
    categoryEs: "Parábola",
  },
  {
    title: "Parable of the Unforgiving Servant",
    titleEs: "Parábola del Siervo que No Perdonó",
    scripture: "Matthew 18:21-35",
    summary: "A servant forgiven a great debt refuses to forgive a small one, and is delivered to tormentors by his master.",
    summaryEs: "Un siervo perdonado de una gran deuda se niega a perdonar una pequeña, y es entregado a los verdugos por su señor.",
    category: "Parable",
    categoryEs: "Parábola",
  },
  {
    title: "Parable of the Wicked Husbandmen",
    titleEs: "Parábola de los Labradores Malvados",
    scripture: "Matthew 21:33-43",
    summary: "A householder lets out his vineyard to husbandmen who beat his servants and kill his son, the heir. The owner will destroy them and give the vineyard to a nation bringing forth fruit — the rejected stone becomes the head of the corner.",
    summaryEs: "Un padre de familia arrienda su viña a labradores que golpean a sus siervos y matan a su hijo, el heredero. El dueño los destruirá y dará la viña a una nación que produzca fruto — la piedra rechazada se convierte en cabeza del ángulo.",
    category: "Parable",
    categoryEs: "Parábola",
  },
  {
    title: "The Olivet Discourse",
    titleEs: "El Discurso del Monte de los Olivos",
    scripture: "Matthew 24:1-51",
    summary: "Prophecy of the destruction of the temple, signs of the end times, tribulation, and the coming of the Son of Man.",
    summaryEs: "Profecía de la destrucción del templo, señales de los últimos tiempos, tribulación y la venida del Hijo del Hombre.",
    category: "Discourse",
    categoryEs: "Discurso",
  },
  {
    title: "The Bread of Life Discourse",
    titleEs: "El Discurso del Pan de Vida",
    scripture: "John 6:26-59",
    summary: "Yahawashi declares himself the bread of life — whoever comes to him shall never hunger, whoever believes shall never thirst.",
    summaryEs: "Yahawashi se declara el pan de vida — quien viene a él nunca tendrá hambre, quien cree nunca tendrá sed.",
    category: "Discourse",
    categoryEs: "Discurso",
  },
  {
    title: "The Good Shepherd Discourse",
    titleEs: "El Discurso del Buen Pastor",
    scripture: "John 10:1-18",
    summary: "Yahawashi is the good shepherd who lays down his life for the sheep. He knows them and they know his voice.",
    summaryEs: "Yahawashi es el buen pastor que da su vida por las ovejas. Él las conoce y ellas conocen su voz.",
    category: "Discourse",
    categoryEs: "Discurso",
  },
  {
    title: "The Vine and the Branches",
    titleEs: "La Vid y las Ramas",
    scripture: "John 15:1-17",
    summary: "Yahawashi is the true vine; branches that abide in him bear fruit, those that do not are cut off.",
    summaryEs: "Yahawashi es la vid verdadera; las ramas que permanecen en él dan fruto, las que no son cortadas.",
    category: "Discourse",
    categoryEs: "Discurso",
  },
  {
    title: "Keeping the Commandments",
    titleEs: "Guardar los Mandamientos",
    scripture: "Matthew 5:17-20",
    summary: "He came not to destroy the law but to fulfill it. Not one jot or tittle shall pass until all is fulfilled.",
    summaryEs: "Él no vino a destruir la ley sino a cumplirla. Ni una jota ni una tilde pasará hasta que todo se cumpla.",
    category: "Command",
    categoryEs: "Mandamiento",
  },
  {
    title: "Parable of the Fig Tree",
    titleEs: "Parábola de la Higuera",
    scripture: "Luke 13:6-9",
    summary: "A fruitless fig tree is given one more year to bear fruit before being cut down — a call to repentance.",
    summaryEs: "Una higuera sin fruto recibe un año más para dar fruto antes de ser cortada — un llamado al arrepentimiento.",
    category: "Parable",
    categoryEs: "Parábola",
  },
];

export const MIRACLES: Miracle[] = [
  { title: "Water turned to wine", titleEs: "Agua convertida en vino", scripture: "John 2:1-11", category: "Provision", categoryEs: "Provisión" },
  { title: "Healing of the nobleman's son", titleEs: "Sanación del hijo del noble", scripture: "John 4:46-54", category: "Healing", categoryEs: "Sanación" },
  { title: "Healing of the man at Bethesda", titleEs: "Sanación del hombre en Betesda", scripture: "John 5:1-15", category: "Healing", categoryEs: "Sanación" },
  { title: "First miraculous catch of fish", titleEs: "Primera pesca milagrosa", scripture: "Luke 5:1-11", category: "Provision", categoryEs: "Provisión" },
  { title: "Casting out an unclean spirit", titleEs: "Expulsión de un espíritu inmundo", scripture: "Mark 1:23-28", category: "Deliverance", categoryEs: "Liberación" },
  { title: "Healing Peter's mother-in-law", titleEs: "Sanación de la suegra de Pedro", scripture: "Mark 1:29-31", category: "Healing", categoryEs: "Sanación" },
  { title: "Cleansing a leper", titleEs: "Limpieza de un leproso", scripture: "Mark 1:40-45", category: "Healing", categoryEs: "Sanación" },
  { title: "Healing the paralytic", titleEs: "Sanación del paralítico", scripture: "Mark 2:1-12", category: "Healing", categoryEs: "Sanación" },
  { title: "Healing the man with a withered hand", titleEs: "Sanación del hombre con la mano seca", scripture: "Mark 3:1-6", category: "Healing", categoryEs: "Sanación" },
  { title: "Calming the storm", titleEs: "Calmando la tempestad", scripture: "Mark 4:35-41", category: "Nature", categoryEs: "Naturaleza" },
  { title: "Casting out Legion (Gadarene demoniac)", titleEs: "Expulsión de Legión (endemoniado gadareno)", scripture: "Mark 5:1-20", category: "Deliverance", categoryEs: "Liberación" },
  { title: "Healing the woman with the issue of blood", titleEs: "Sanación de la mujer con flujo de sangre", scripture: "Mark 5:25-34", category: "Healing", categoryEs: "Sanación" },
  { title: "Raising Jairus' daughter", titleEs: "Resurrección de la hija de Jairo", scripture: "Mark 5:21-43", category: "Resurrection", categoryEs: "Resurrección" },
  { title: "Feeding the five thousand", titleEs: "Alimentación de los cinco mil", scripture: "Matthew 14:13-21", category: "Provision", categoryEs: "Provisión" },
  { title: "Walking on water", titleEs: "Caminando sobre el agua", scripture: "Matthew 14:22-33", category: "Nature", categoryEs: "Naturaleza" },
  { title: "Healing the Syrophoenician woman's daughter", titleEs: "Sanación de la hija de la mujer sirofenicia", scripture: "Mark 7:24-30", category: "Deliverance", categoryEs: "Liberación" },
  { title: "Healing the deaf and mute man", titleEs: "Sanación del hombre sordo y mudo", scripture: "Mark 7:31-37", category: "Healing", categoryEs: "Sanación" },
  { title: "Feeding the four thousand", titleEs: "Alimentación de los cuatro mil", scripture: "Matthew 15:32-39", category: "Provision", categoryEs: "Provisión" },
  { title: "Healing the blind man at Bethsaida", titleEs: "Sanación del ciego en Betsaida", scripture: "Mark 8:22-26", category: "Healing", categoryEs: "Sanación" },
  { title: "Healing the boy with an unclean spirit", titleEs: "Sanación del muchacho con espíritu inmundo", scripture: "Mark 9:14-29", category: "Deliverance", categoryEs: "Liberación" },
  { title: "Coin in the fish's mouth", titleEs: "Moneda en la boca del pez", scripture: "Matthew 17:24-27", category: "Provision", categoryEs: "Provisión" },
  { title: "Healing the man born blind", titleEs: "Sanación del hombre nacido ciego", scripture: "John 9:1-7", category: "Healing", categoryEs: "Sanación" },
  { title: "Healing the woman bent over 18 years", titleEs: "Sanación de la mujer encorvada por 18 años", scripture: "Luke 13:10-17", category: "Healing", categoryEs: "Sanación" },
  { title: "Healing the man with dropsy", titleEs: "Sanación del hombre con hidropesía", scripture: "Luke 14:1-6", category: "Healing", categoryEs: "Sanación" },
  { title: "Healing the ten lepers", titleEs: "Sanación de los diez leprosos", scripture: "Luke 17:11-19", category: "Healing", categoryEs: "Sanación" },
  { title: "Raising of Lazarus", titleEs: "Resurrección de Lázaro", scripture: "John 11:1-44", category: "Resurrection", categoryEs: "Resurrección" },
  { title: "Healing blind Bartimaeus", titleEs: "Sanación del ciego Bartimeo", scripture: "Mark 10:46-52", category: "Healing", categoryEs: "Sanación" },
  { title: "Cursing the fig tree", titleEs: "Maldición de la higuera", scripture: "Mark 11:12-25", category: "Nature", categoryEs: "Naturaleza" },
  { title: "Healing Malchus' ear", titleEs: "Sanación de la oreja de Malco", scripture: "Luke 22:50-51", category: "Healing", categoryEs: "Sanación" },
  { title: "Second miraculous catch of fish", titleEs: "Segunda pesca milagrosa", scripture: "John 21:1-14", category: "Provision", categoryEs: "Provisión" },
  { title: "Raising the widow's son at Nain", titleEs: "Resurrección del hijo de la viuda en Naín", scripture: "Luke 7:11-17", category: "Resurrection", categoryEs: "Resurrección" },
  { title: "Healing two blind men", titleEs: "Sanación de dos ciegos", scripture: "Matthew 9:27-31", category: "Healing", categoryEs: "Sanación" },
  { title: "Casting out a mute spirit", titleEs: "Expulsión de un espíritu mudo", scripture: "Matthew 9:32-34", category: "Deliverance", categoryEs: "Liberación" },
  { title: "The Transfiguration", titleEs: "La Transfiguración", scripture: "Matthew 17:1-8", category: "Nature", categoryEs: "Naturaleza" },
  { title: "His own resurrection from the dead", titleEs: "Su propia resurrección de entre los muertos", scripture: "Matthew 28:1-10", category: "Resurrection", categoryEs: "Resurrección" },
];

export type LocalizedGenealogyPerson = {
  name: string;
  note?: string;
};

export type LocalizedProphecy = {
  slug: string;
  title: string;
  prophecy: string;
  fulfillment?: string;
  status: Prophecy["status"];
  displayStatus: string;
  category: Prophecy["category"];
  displayCategory: string;
};

export type LocalizedTeaching = {
  slug: string;
  title: string;
  scripture: string;
  summary: string;
  category: Teaching["category"];
  displayCategory: string;
};

export type LocalizedMiracle = {
  slug: string;
  title: string;
  scripture: string;
  category: Miracle["category"];
  displayCategory: string;
};

export function getLocalizedYahawashi(language: string) {
  const isEs = language === "es";

  const localizeGenealogy = (list: GenealogyPerson[]): LocalizedGenealogyPerson[] =>
    list.map((p) => ({
      name: isEs ? (p.nameEs ?? p.name) : p.name,
      note: isEs ? (p.noteEs ?? p.note) : p.note,
    }));

  const genealogy = localizeGenealogy(GENEALOGY_MATTHEW);
  const genealogyLuke = localizeGenealogy(GENEALOGY_LUKE);

  const prophecies: LocalizedProphecy[] = PROPHECIES.map((p) => ({
    slug: p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    title: isEs ? p.titleEs : p.title,
    prophecy: p.prophecy,
    fulfillment: p.fulfillment,
    status: p.status,
    displayStatus: isEs ? (p.statusEs ?? p.status) : p.status,
    category: p.category,
    displayCategory: isEs ? (p.categoryEs ?? p.category) : p.category,
  }));

  const teachings: LocalizedTeaching[] = TEACHINGS.map((t) => ({
    slug: t.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    title: isEs ? t.titleEs : t.title,
    scripture: t.scripture,
    summary: isEs ? t.summaryEs : t.summary,
    category: t.category,
    displayCategory: isEs ? (t.categoryEs ?? t.category) : t.category,
  }));

  const miracles: LocalizedMiracle[] = MIRACLES.map((m) => ({
    slug: m.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    title: isEs ? m.titleEs : m.title,
    scripture: m.scripture,
    category: m.category,
    displayCategory: isEs ? (m.categoryEs ?? m.category) : m.category,
  }));

  return { genealogy, genealogyLuke, prophecies, teachings, miracles };
}
