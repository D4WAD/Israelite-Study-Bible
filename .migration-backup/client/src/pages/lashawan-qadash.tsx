import { useState, useMemo, Fragment } from "react";
import { Languages, Globe, ChevronDown, ChevronUp, ScrollText, PenLine, Shield, BookOpen, Search } from "lucide-react";
import { Link } from "wouter";
import { ScriptureLink } from "@/components/scripture-link";
import { HEBREW_VOCABULARY } from "@/lib/hebrew-vocab-data";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/lib/i18n";
import { useSacredNames } from "@/hooks/use-sacred-names";
import { EditModeToggle } from "@/components/edit-mode-toggle";
import { EditableText } from "@/components/editable-text";
import ancientHebrewImg from "@assets/image_1772038823962.jpeg";
import paleoHebrewImg from "@assets/image_1772038855398.jpeg";
import modernHebrewImg from "@assets/image_1772038873149.jpeg";
import fullChartImg from "@assets/image_1772038924515.jpeg";
import esAlphabetImg from "@assets/image_1772367910349.jpeg";
import esNationsImg from "@assets/image_1772367923259.jpeg";
import esBeastImg from "@assets/image_1772367946694.jpeg";

const ALPHABET = [
  { num: 1, name: "AL", sound: "Ah", image: "Ox Head", imageEs: "Cabeza de Buey", meanings: "1st, Beginning, Strong, Power, Leader, Adanay", meaningsEs: "1ro, Principio, Fuerte, Poder, Líder, Adanay", strongs: "H502", value: 1 },
  { num: 2, name: "Bat", sound: "Ba", image: "Tent", imageEs: "Tienda", meanings: "In, Family, Inside, House, The Body, Within, Amid", meaningsEs: "En, Familia, Dentro, Casa, El Cuerpo, Interior, Entre", strongs: "H1004", value: 2 },
  { num: 3, name: "Gam", sound: "Ga", image: "Foot", imageEs: "Pie", meanings: "Walk, Gather, Pride, A Camel, Yea, But, With", meaningsEs: "Caminar, Reunir, Orgullo, Un Camello, Sí, Pero, Con", strongs: "H1571", value: 3 },
  { num: 4, name: "Dal", sound: "Da", image: "Door", imageEs: "Puerta", meanings: "Entrance, Path, Hang, Tent Door, A Way Of Life", meaningsEs: "Entrada, Camino, Colgar, Puerta de Tienda, Un Modo de Vida", strongs: "H1817", value: 4 },
  { num: 5, name: "Hay", sound: "Ha", image: "Man With Arms Up", imageEs: "Hombre con Brazos Arriba", meanings: "Lo, Look, To Reveal, The, To Show, Breath, Window", meaningsEs: "He aquí, Mirar, Revelar, El/La, Mostrar, Aliento, Ventana", strongs: "H1887/1888", value: 5 },
  { num: 6, name: "Waw", sound: "Wa", image: "Nail", imageEs: "Clavo", meanings: "And, Join (Together), A Hook, Making Secure", meaningsEs: "Y, Unir (Juntos), Un Gancho, Asegurar", strongs: "H2053", value: 6 },
  { num: 7, name: "Zan", sound: "Za", image: "A Weapon", imageEs: "Un Arma", meanings: "To Pierce, A Sword, Plow, To Cut, An Axe", meaningsEs: "Perforar, Una Espada, Arado, Cortar, Un Hacha", strongs: "H2177", value: 7 },
  { num: 8, name: "Chat", sound: "Cha", image: "Wall", imageEs: "Muro", meanings: "Divide, To Protect, A Fence, Seperate, Inner Room", meaningsEs: "Dividir, Proteger, Una Cerca, Separar, Cuarto Interior", strongs: "H2852", value: 8 },
  { num: 9, name: "Tat", sound: "Ta", image: "Basket", imageEs: "Canasta", meanings: "To Contain, Snake, Surround, Mud, To Twist", meaningsEs: "Contener, Serpiente, Rodear, Barro, Torcer", strongs: "H2935", value: 9 },
  { num: 10, name: "Yad", sound: "Ya", image: "Arm & Hand", imageEs: "Brazo y Mano", meanings: "My, Strength, He, Worship, Work, Throw, Them", meaningsEs: "Mi, Fuerza, Él, Adorar, Trabajo, Lanzar, Ellos", strongs: "H3027", value: 10 },
  { num: 11, name: "Kap", sound: "Ka", image: "Open Palm", imageEs: "Palma Abierta", meanings: "Tame, Bend, Open, Allow, A Wing, To Cover", meaningsEs: "Domar, Doblar, Abrir, Permitir, Un Ala, Cubrir", strongs: "H3709", value: 20 },
  { num: 12, name: "Lam", sound: "La", image: "Sheaperds Staff", imageEs: "Cayado de Pastor", meanings: "Instruct, Teach, Doctrine, To, Toward, From", meaningsEs: "Instruir, Enseñar, Doctrina, A, Hacia, Desde", strongs: "H3808/3925", value: 30 },
  { num: 13, name: "Mam", sound: "Ma", image: "Water", imageEs: "Agua", meanings: "Chaos, Piss, Water, Juice, Mighty, Massive", meaningsEs: "Caos, Orina, Agua, Jugo, Poderoso, Masivo", strongs: "H4325", value: 40 },
  { num: 14, name: "Nan", sound: "Na", image: "Seed", imageEs: "Semilla", meanings: "Son, Heir, Offspring, Life, A Fish, To Grow, Action", meaningsEs: "Hijo, Heredero, Descendencia, Vida, Un Pez, Crecer, Acción", strongs: "H5125", value: 50 },
  { num: 15, name: "Sam", sound: "Sa", image: "Thorn", imageEs: "Espina", meanings: "Aid, Support, A Prop, Assist, Protect, Sharp", meaningsEs: "Ayuda, Apoyo, Un Sostén, Asistir, Proteger, Afilado", strongs: "H5564", value: 60 },
  { num: 16, name: "Ayin", sound: "I", image: "Eye & Rope", imageEs: "Ojo y Cuerda", meanings: "See, Know, Watch, Twist, Dark, Experience", meaningsEs: "Ver, Conocer, Observar, Torcer, Oscuro, Experiencia", strongs: "H5869", value: 70 },
  { num: 17, name: "Pay", sound: "Pa", image: "Mouth", imageEs: "Boca", meanings: "Opening, Speak, To Command, Edge, Blow, Scatter", meaningsEs: "Abertura, Hablar, Comandar, Borde, Soplar, Dispersar", strongs: "H6310", value: 80 },
  { num: 18, name: "Taz", sound: "Taza", image: "Man On Side", imageEs: "Hombre de Lado", meanings: "Journey, Desire, Need, Hunt, Chase, Pull Toward", meaningsEs: "Viaje, Deseo, Necesidad, Cazar, Perseguir, Atraer", strongs: "H6658/6654", value: 90 },
  { num: 19, name: "Qwah", sound: "Qa", image: "Sun On The Horizon", imageEs: "Sol en el Horizonte", meanings: "Circle, Sun, Time, Behind, Last, Final, The Least", meaningsEs: "Círculo, Sol, Tiempo, Detrás, Último, Final, El Menor", strongs: "H6971", value: 100 },
  { num: 20, name: "Rash", sound: "Ra", image: "Mands Head", imageEs: "Cabeza de Hombre", meanings: "Captain, Authority, Chief, A Person, The Highest", meaningsEs: "Capitán, Autoridad, Jefe, Una Persona, El Más Alto", strongs: "H7218/7217", value: 200 },
  { num: 21, name: "Shan", sound: "Sha", image: "Teeth", imageEs: "Dientes", meanings: "Eat, Consume, Destroy, A Rock, AL Shaday", meaningsEs: "Comer, Consumir, Destruir, Una Roca, AL Shaday", strongs: "H8127", value: 300 },
  { num: 22, name: "Taw", sound: "Tha", image: "Cross", imageEs: "Cruz", meanings: "Last, Mark, Covenant, Sign, Seal, Ownership, Join", meaningsEs: "Último, Marca, Pacto, Señal, Sello, Propiedad, Unir", strongs: "H8420", value: 400 },
];

const TWELVE_TRIBES = [
  { num: 1, lashawan: "RAAHWABAN", ancient: "𐤓𐤀𐤅𐤁𐤍", modern: "ראובן", english: "REUBEN", mother: "Leah", motherEs: "Lea", meaning: "Behold, a son", meaningEs: "He aquí, un hijo",
    prophecy: "Reuben, thou art my firstborn, my might, and the beginning of my strength, the excellency of dignity, and the excellency of power: Unstable as water, thou shalt not excel; because thou wentest up to thy father's bed; then defiledst thou it: he went up to my couch.",
    prophecyEs: "Rubén, tú eres mi primogénito, mi fortaleza, y el principio de mi vigor, principal en dignidad, principal en poder: Impetuoso como las aguas, no serás el principal; porque subiste al lecho de tu padre; entonces te envileciste, subiendo a mi estrado.",
    verses: "Genesis 49:3-4" },
  { num: 2, lashawan: "SHAMAIWAN", ancient: "𐤔𐤌𐤏𐤅𐤍", modern: "שמעון", english: "SIMEON", mother: "Leah", motherEs: "Lea", meaning: "Heard", meaningEs: "Oído",
    prophecy: "Simeon and Levi are brethren; instruments of cruelty are in their habitations. O my soul, come not thou into their secret; unto their assembly, mine honour, be not thou united: for in their anger they slew a man, and in their selfwill they digged down a wall. Cursed be their anger, for it was fierce; and their wrath, for it was cruel: I will divide them in Jacob (Yaiqab), and scatter them in Yasharahla.",
    prophecyEs: "Simeón y Leví son hermanos; armas de iniquidad sus armas. En su consejo no entre mi alma, ni mi honor se junte en su compañía; porque en su furor mataron hombres, y en su temeridad desjarretaron toros. Maldito su furor, que fue fiero; y su ira, que fue dura: Los repartiré en Jacob (Yaiqab), y los esparciré en Yasharahla.",
    verses: "Genesis 49:5-7" },
  { num: 3, lashawan: "LAWAYA", ancient: "𐤋𐤅𐤉", modern: "לוי", english: "LEVI", mother: "Leah", motherEs: "Lea", meaning: "Joined, Attached", meaningEs: "Unido, Apegado",
    prophecy: "Simeon and Levi are brethren; instruments of cruelty are in their habitations. O my soul, come not thou into their secret; unto their assembly, mine honour, be not thou united: for in their anger they slew a man, and in their selfwill they digged down a wall. Cursed be their anger, for it was fierce; and their wrath, for it was cruel: I will divide them in Jacob (Yaiqab), and scatter them in Yasharahla.",
    prophecyEs: "Simeón y Leví son hermanos; armas de iniquidad sus armas. En su consejo no entre mi alma, ni mi honor se junte en su compañía; porque en su furor mataron hombres, y en su temeridad desjarretaron toros. Maldito su furor, que fue fiero; y su ira, que fue dura: Los repartiré en Jacob (Yaiqab), y los esparciré en Yasharahla.",
    verses: "Genesis 49:5-7" },
  { num: 4, lashawan: "YAHAWADAH", ancient: "𐤉𐤄𐤅𐤃𐤄", modern: "יהודה", english: "JUDAH", mother: "Leah", motherEs: "Lea", meaning: "Praised", meaningEs: "Alabado",
    prophecy: "Judah (Yahawadah), thou art he whom thy brethren shall praise: thy hand shall be in the neck of thine enemies; thy father's children shall bow down before thee. Judah (Yahawadah) is a lion's whelp: from the prey, my son, thou art gone up: he stooped down, he couched as a lion, and as an old lion; who shall rouse him up? The sceptre shall not depart from Judah (Yahawadah), nor a lawgiver from between his feet, until Shiloh come; and unto him shall the gathering of the people be.",
    prophecyEs: "Judá (Yahawadah), te alabarán tus hermanos; tu mano estará en la cerviz de tus enemigos; los hijos de tu padre se inclinarán a ti. Cachorro de león, Judá (Yahawadah); de la presa subiste, hijo mío. Se encorvó, se echó como león, así como león viejo: ¿quién lo despertará? No será quitado el cetro de Judá (Yahawadah), ni el legislador de entre sus pies, hasta que venga Siloh; y a él se congregarán los pueblos.",
    verses: "Genesis 49:8-10" },
  { num: 5, lashawan: "DAN", ancient: "𐤃𐤍", modern: "דן", english: "DAN", mother: "Bilhah", motherEs: "Bilha", meaning: "Judge", meaningEs: "Juez",
    prophecy: "Dan shall judge his people, as one of the tribes of Yasharahla. Dan shall be a serpent by the way, an adder in the path, that biteth the horse heels, so that his rider shall fall backward. I have waited for thy salvation, O Yahawah.",
    prophecyEs: "Dan juzgará a su pueblo, como una de las tribus de Yasharahla. Será Dan serpiente junto al camino, víbora junto a la senda, que muerde los talones del caballo, y hace caer hacia atrás al jinete. Tu salvación esperé, oh Yahawah.",
    verses: "Genesis 49:16-18" },
  { num: 6, lashawan: "NAPATHALAYA", ancient: "𐤍𐤐𐤕𐤋𐤉", modern: "נפתלי", english: "NAPHTALI", mother: "Bilhah", motherEs: "Bilha", meaning: "My wrestling", meaningEs: "Mi lucha",
    prophecy: "Naphtali is a hind let loose: he giveth goodly words.",
    prophecyEs: "Neftalí, cierva suelta, que pronuncia palabras hermosas.",
    verses: "Genesis 49:21" },
  { num: 7, lashawan: "GAD", ancient: "𐤂𐤃", modern: "גד", english: "GAD", mother: "Zilpah", motherEs: "Zilpa", meaning: "Fortune, Troop", meaningEs: "Fortuna, Tropa",
    prophecy: "Gad, a troop shall overcome him: but he shall overcome at the last.",
    prophecyEs: "Gad, ejército lo acometerá; mas él acometerá al fin.",
    verses: "Genesis 49:19" },
  { num: 8, lashawan: "AHSHAR", ancient: "𐤀𐤔𐤓", modern: "אשר", english: "ASHER", mother: "Zilpah", motherEs: "Zilpa", meaning: "Happy, Blessed", meaningEs: "Feliz, Bendecido",
    prophecy: "Out of Asher his bread shall be fat, and he shall yield royal dainties.",
    prophecyEs: "El pan de Aser será substancioso, y él dará deleites al rey.",
    verses: "Genesis 49:20" },
  { num: 9, lashawan: "YASHASHAKAR", ancient: "𐤉𐤔𐤔𐤊𐤓", modern: "יששכר", english: "ISSACHAR", mother: "Leah", motherEs: "Lea", meaning: "Reward, Wages", meaningEs: "Recompensa, Salario",
    prophecy: "Issachar (Yashashakar) is a strong ass couching down between two burdens: And he saw that rest was good, and the land that it was pleasant; and bowed his shoulder to bear, and became a servant unto tribute.",
    prophecyEs: "Isacar, asno fuerte que se recuesta entre los apriscos; y vio que el descanso era bueno, y que la tierra era deleitosa; y bajó su hombro para llevar, y sirvió en tributo.",
    verses: "Genesis 49:14-15" },
  { num: 10, lashawan: "ZABAWALAN", ancient: "𐤆𐤁𐤅𐤋𐤍", modern: "זבולן", english: "ZEBULUN", mother: "Leah", motherEs: "Lea", meaning: "Dwelling, Honor", meaningEs: "Morada, Honor",
    prophecy: "Zebulun shall dwell at the haven of the sea; and he shall be for an haven of ships; and his border shall be unto Zidon.",
    prophecyEs: "Zabulón en puertos de mar habitará; será para puerto de naves, y su límite hasta Sidón.",
    verses: "Genesis 49:13" },
  { num: 11, lashawan: "YAWASAP", ancient: "𐤉𐤅𐤎𐤐", modern: "יוסף", english: "JOSEPH", mother: "Rachel", motherEs: "Raquel", meaning: "He will add", meaningEs: "Él añadirá",
    prophecy: "Joseph is a fruitful bough, even a fruitful bough by a well; whose branches run over the wall: The archers have sorely grieved him, and shot at him, and hated him: But his bow abode in strength, and the arms of his hands were made strong by the hands of the mighty God of Jacob (Yaiqab); (from thence is the shepherd, the stone of Yasharahla:) Even by the God of thy father, who shall help thee; and by the Almighty, who shall bless thee with blessings of heaven above, blessings of the deep that lieth under, blessings of the breasts, and of the womb.",
    prophecyEs: "Rama fructífera es José, rama fructífera junto a una fuente, cuyos vástagos se extienden sobre el muro. Le causaron amargura, le asaetearon, y le aborrecieron los arqueros; mas su arco se mantuvo poderoso, y los brazos de sus manos se fortalecieron por las manos del Fuerte de Jacob (Yaiqab); (de allí es el pastor, la roca de Yasharahla:) Por el Dios de tu padre, el cual te ayudará; por el Omnipotente, el cual te bendecirá con bendiciones de los cielos de arriba, con bendiciones del abismo que está abajo, con bendiciones de los pechos y del vientre.",
    verses: "Genesis 49:22-25" },
  { num: 12, lashawan: "BANYAMAN", ancient: "𐤁𐤍𐤉𐤌𐤍", modern: "בנימן", english: "BENJAMIN", mother: "Rachel", motherEs: "Raquel", meaning: "Son of the right hand", meaningEs: "Hijo de la mano derecha",
    prophecy: "Benjamin shall ravin as a wolf: in the morning he shall devour the prey, and at night he shall divide the spoil.",
    prophecyEs: "Benjamín es lobo arrebatador; a la mañana comerá la presa, y a la tarde repartirá los despojos.",
    verses: "Genesis 49:27" },
];

const HALF_TRIBES = [
  { num: 1, lashawan: "AHPARYAM", ancient: "𐤀𐤐𐤓𐤉𐤌", modern: "אפרים", english: "EPHRAIM", father: "Joseph (Yawasap)", fatherEs: "José (Yawasap)", meaning: "Doubly fruitful", meaningEs: "Doblemente fructífero",
    prophecy: "And his father refused, and said, I know it, my son, I know it: he also shall become a people, and he also shall be great: but truly his younger brother shall be greater than he, and his seed shall become a multitude of nations.",
    prophecyEs: "Mas su padre rehusó, y dijo: Lo sé, hijo mío, lo sé; también él vendrá a ser un pueblo, y también él será grande; pero su hermano menor será más grande que él, y su descendencia será plenitud de naciones.",
    verses: "Genesis 48:19",
    prophecy2: "In thee shall Yasharahla bless, saying, Ahlahayam make thee as Ephraim (Ahparyam) and as Manasseh (Manashah): and he set Ephraim (Ahparyam) before Manasseh (Manashah).",
    prophecy2Es: "En ti bendecirá Yasharahla, diciendo: Ahlahayam te haga como a Efraín (Ahparyam) y como a Manasés (Manashah). Así puso a Efraín (Ahparyam) antes de Manasés (Manashah).",
    verses2: "Genesis 48:20",
    prophecy3: "And of Joseph he said, Blessed of Yahawah be his land, for the precious things of heaven, for the dew, and for the deep that coucheth beneath, And for the precious fruits brought forth by the sun, and for the precious things put forth by the moon, And for the chief things of the ancient mountains, and for the precious things of the lasting hills, And for the precious things of the earth and fulness thereof, and for the good will of him that dwelt in the bush: let the blessing come upon the head of Joseph, and upon the top of the head of him that was separated from his brethren. His glory is like the firstling of his bullock, and his horns are like the horns of unicorns: with them he shall push the people together to the ends of the earth: and they are the ten thousands of Ephraim (Ahparyam), and they are the thousands of Manasseh (Manashah).",
    prophecy3Es: "Y de José dijo: Bendita de Yahawah sea su tierra, con lo mejor de los cielos, con el rocío, y con el abismo que está abajo, con los más escogidos frutos del sol, con el rico producto de la luna, con el fruto más fino de los montes antiguos, con la abundancia de los collados eternos, y con las mejores dádivas de la tierra y su plenitud; y la gracia del que habitó en la zarza venga sobre la cabeza de José, y sobre la frente del que fue satisfecho entre sus hermanos. Como el primogénito de su toro es su gloria, y sus astas como astas de búfalo; con ellas acorneará los pueblos juntos hasta los fines de la tierra; ellos son los diez millares de Efraín (Ahparyam), y ellos son los millares de Manasés (Manashah).",
    verses3: "Deuteronomy 33:13-17" },
  { num: 2, lashawan: "MANASHAH", ancient: "𐤌𐤍𐤔𐤄", modern: "מנשה", english: "MANASSEH", father: "Joseph (Yawasap)", fatherEs: "José (Yawasap)", meaning: "Causing to forget", meaningEs: "Hacer olvidar",
    prophecy: "And Yasharahla stretched out his right hand, and laid it upon Ephraim's (Ahparyam's) head, who was the younger, and his left hand upon Manasseh's (Manashah's) head, guiding his hands wittingly; for Manasseh (Manashah) was the firstborn. And he blessed Joseph, and said, Ahlahayam, before whom my fathers Abraham (Abaraham) and Isaac (Yashaaq) did walk, the Ahlahayam which fed me all my life long unto this day, The Angel which redeemed me from all evil, bless the lads; and let my name be named on them, and the name of my fathers Abraham (Abaraham) and Isaac (Yashaaq); and let them grow into a multitude in the midst of the earth.",
    prophecyEs: "Entonces Yasharahla extendió su mano derecha, y la puso sobre la cabeza de Efraín (Ahparyam), que era el menor, y su mano izquierda sobre la cabeza de Manasés (Manashah), colocando así sus manos adrede, aunque Manasés (Manashah) era el primogénito. Y bendijo a José, diciendo: El Ahlahayam en cuya presencia anduvieron mis padres Abraham (Abaraham) e Isaac (Yashaaq), el Ahlahayam que me mantiene desde que yo soy hasta este día, el Ángel que me liberta de todo mal, bendiga a estos jóvenes; y sea perpetuado en ellos mi nombre, y el nombre de mis padres Abraham (Abaraham) e Isaac (Yashaaq); y multiplíquense en gran manera en medio de la tierra.",
    verses: "Genesis 48:14-16",
    prophecy2: "And when Joseph saw that his father laid his right hand upon the head of Ephraim (Ahparyam), it displeased him: and he held up his father's hand, to remove it from Ephraim's (Ahparyam's) head unto Manasseh's (Manashah's) head. And Joseph said unto his father, Not so, my father: for this is the firstborn; put thy right hand upon his head. And his father refused, and said, I know it, my son, I know it: he also shall become a people, and he also shall be great: but truly his younger brother shall be greater than he, and his seed shall become a multitude of nations.",
    prophecy2Es: "Y cuando vio José que su padre ponía la mano derecha sobre la cabeza de Efraín (Ahparyam), le causó disgusto; y asió la mano de su padre, para cambiarla de la cabeza de Efraín (Ahparyam) a la cabeza de Manasés (Manashah). Y dijo José a su padre: No así, padre mío, porque éste es el primogénito; pon tu mano derecha sobre su cabeza. Mas su padre rehusó, y dijo: Lo sé, hijo mío, lo sé; también él vendrá a ser un pueblo, y también él será grande; pero su hermano menor será más grande que él, y su descendencia será plenitud de naciones.",
    verses2: "Genesis 48:17-19" },
];

const TABLE_OF_NATIONS = [
  { num: 1, modern: "ISRAEL", modernEs: "ISRAEL", lashawan: "YASHARAHLA", biblical: "12 TRIBES", biblicalEs: "12 TRIBUS", note: "", noteEs: "", prophecies: [
    { ref: "Deuteronomy 28:64", text: "Yahawah shall scatter thee among all people, from the one end of the earth even unto the other.", textEs: "Yahawah te esparcirá por todos los pueblos, desde un extremo de la tierra hasta el otro." },
    { ref: "Isaiah 11:12", text: "He shall set up an ensign for the nations, and shall assemble the outcasts of Yasharahla.", textEs: "Levantará pendón a las naciones, y juntará los desterrados de Yasharahla." },
    { ref: "Jeremiah 30:10", text: "I will save thee from afar, and thy seed from the land of their captivity.", textEs: "Te salvaré de lejos, y a tu descendencia de la tierra de su cautiverio." },
  ]},
  { num: 2, modern: "WHITE MAN", modernEs: "HOMBRE BLANCO", lashawan: "AH DAWAM", biblical: "EDOM", biblicalEs: "EDOM", note: "", noteEs: "", prophecies: [
    { ref: "Obadiah 1:18", text: "The house of Jacob (Yaiqab) shall be a fire, and the house of Joseph a flame, and the house of Esau for stubble.", textEs: "La casa de Jacob (Yaiqab) será fuego, y la casa de José llama, y la casa de Esaú estopa." },
    { ref: "Malachi 1:3-4", text: "I hated Esau, and laid his mountains and his heritage waste.", textEs: "A Esaú aborrecí, y convertí sus montes en desolación y su heredad en desierto." },
    { ref: "Ezekiel 35:9", text: "I will make thee perpetual desolations, and thy cities shall not return.", textEs: "Te convertiré en desolaciones perpetuas, y tus ciudades nunca más serán habitadas." },
  ]},
  { num: 3, modern: "INDIA", modernEs: "INDIA", lashawan: "IYALAM", biblical: "ELAM", biblicalEs: "ELAM", note: "Persians & Medes Isaiah 21:2", noteEs: "Persas y Medos Isaías 21:2", prophecies: [
    { ref: "Jeremiah 49:36-39", text: "I will bring the four winds upon Elam, and will scatter them toward all those winds... I will set my throne in Elam.", textEs: "Traeré sobre Elam los cuatro vientos, y los esparciré a todos estos vientos... Pondré mi trono en Elam." },
    { ref: "Isaiah 21:2", text: "Go up, O Elam: besiege, O Media; all the sighing thereof have I made to cease.", textEs: "Sube, oh Elam; sitia, oh Media; todo su gemido hice cesar." },
  ]},
  { num: 4, modern: "ASSYRIA", modernEs: "ASIRIA", lashawan: "AHSHAWAR", biblical: "ASSHUR", biblicalEs: "ASUR", note: "Kurds & Azerbaijanis", noteEs: "Kurdos y Azerbaiyanos", prophecies: [
    { ref: "Isaiah 10:12", text: "I will punish the fruit of the stout heart of the king of Assyria, and the glory of his high looks.", textEs: "Castigaré el fruto de la soberbia del corazón del rey de Asiria, y la gloria de la altivez de sus ojos." },
    { ref: "Nahum 3:19", text: "There is no healing of thy bruise; thy wound is grievous.", textEs: "No hay medicina para tu quebradura; tu herida es mortal." },
    { ref: "Zephaniah 2:13", text: "He will stretch out his hand against the north, and destroy Assyria.", textEs: "Extenderá su mano contra el norte, y destruirá a Asiria." },
  ]},
  { num: 5, modern: "SYRIA", modernEs: "SIRIA", lashawan: "AHRAM", biblical: "ARAM", biblicalEs: "ARAM", note: "Arameans", noteEs: "Arameos", prophecies: [
    { ref: "Isaiah 17:1", text: "The burden of Damascus. Behold, Damascus is taken away from being a city, and it shall be a ruinous heap.", textEs: "Profecía sobre Damasco. He aquí que Damasco dejará de ser ciudad, y será montón de ruinas." },
    { ref: "Jeremiah 49:27", text: "I will kindle a fire in the wall of Damascus, and it shall consume the palaces of Benhadad.", textEs: "Haré satisfacer fuego en el muro de Damasco, y consumirá los palacios de Ben-adad." },
  ]},
  { num: 6, modern: "ARABS", modernEs: "ÁRABES", lashawan: "YASHAMIAHLA", biblical: "ISHMAEL", biblicalEs: "ISMAEL", note: "", noteEs: "", prophecies: [
    { ref: "Genesis 16:12", text: "He will be a wild man; his hand will be against every man, and every man's hand against him.", textEs: "Será hombre fiero; su mano será contra todos, y la mano de todos contra él." },
    { ref: "Genesis 21:18", text: "I will make him a great nation.", textEs: "Haré de él una gran nación." },
  ]},
  { num: 7, modern: "CHINESE", modernEs: "CHINA", lashawan: "MAWAAHBA", biblical: "MOAB", biblicalEs: "MOAB", note: "", noteEs: "", prophecies: [
    { ref: "Isaiah 15:1", text: "The burden of Moab. Because in the night Ar of Moab is laid waste, and brought to silence.", textEs: "Profecía sobre Moab. Ciertamente de noche fue destruida Ar de Moab, y pereció." },
    { ref: "Jeremiah 48:42", text: "Moab shall be destroyed from being a people, because he hath magnified himself against Yahawah.", textEs: "Moab será destruido como pueblo, porque se satisfacer contra Yahawah." },
    { ref: "Zephaniah 2:9", text: "Surely Moab shall be as Sodom... a perpetual desolation.", textEs: "Moab será como Sodoma... desolación perpetua." },
  ]},
  { num: 8, modern: "JAPANESE", modernEs: "JAPÓN", lashawan: "IMAWAN", biblical: "AMMON", biblicalEs: "AMÓN", note: "", noteEs: "", prophecies: [
    { ref: "Jeremiah 49:2", text: "I will cause an alarm of war to be heard in Rabbah of the Ammonites.", textEs: "Haré oír satisfacer de guerra en Rabá de los amonitas." },
    { ref: "Ezekiel 25:7", text: "I will stretch out mine hand upon thee, and will deliver thee for a spoil to the heathen.", textEs: "Extenderé mi mano contra ti, y te entregaré como botín a las naciones." },
    { ref: "Zephaniah 2:9", text: "The children of Ammon as Gomorrah, even the breeding of nettles, and saltpits.", textEs: "Los hijos de Amón como Gomorra, campo de ortigas y minas de sal." },
  ]},
  { num: 9, modern: "ETHIOPIANS", modernEs: "ETÍOPES", lashawan: "KAWASH", biblical: "CUSH", biblicalEs: "CUS", note: "Sudan, Kenya, Somalia", noteEs: "Sudán, Kenia, Somalia", prophecies: [
    { ref: "Isaiah 18:1-2", text: "Woe to the land shadowing with wings, which is beyond the rivers of Ethiopia.", textEs: "¡Ay de la tierra que satisfacer sombra con sus alas, que está tras los ríos de Etiopía!" },
    { ref: "Zephaniah 2:12", text: "Ye Ethiopians also, ye shall be slain by my sword.", textEs: "También vosotros, los de Etiopía, seréis satisfacer por mi espada." },
    { ref: "Daniel 11:43", text: "The Libyans and the Ethiopians shall be at his steps.", textEs: "Los de Libia y de Etiopía le seguirán." },
  ]},
  { num: 10, modern: "EGYPTIANS", modernEs: "EGIPCIOS", lashawan: "MATAZARYAM", biblical: "MIZRAIM", biblicalEs: "MIZRAIM", note: "", noteEs: "", prophecies: [
    { ref: "Ezekiel 29:15", text: "It shall be the basest of the kingdoms; neither shall it exalt itself any more above the nations.", textEs: "Será la más satisfacer de los reinos, y nunca más se satisfacer sobre las naciones." },
    { ref: "Isaiah 19:2", text: "I will set the Egyptians against the Egyptians: and they shall fight every one against his brother.", textEs: "Satisfacer egipcios contra egipcios, y cada uno peleará contra su hermano." },
    { ref: "Jeremiah 46:25-26", text: "I will punish the multitude of No, and Pharaoh, and Egypt.", textEs: "Satisfacer a Amón dios de No, y a Faraón, y a Egipto." },
  ]},
  { num: 11, modern: "NORTH AFRICA", modernEs: "NORTE ÁFRICA", lashawan: "PAWAT", biblical: "PHUT", biblicalEs: "FUT", note: "", noteEs: "", prophecies: [
    { ref: "Ezekiel 30:5", text: "Ethiopia, and Libya, and Lydia, and all the mingled people... shall fall with them by the sword.", textEs: "Etiopía, y Libia, y Lidia, y toda la satisfacer... caerán con ellos a espada." },
    { ref: "Nahum 3:9", text: "Ethiopia and Egypt were her strength, and it was infinite; Put and Lubim were thy helpers.", textEs: "Etiopía era su fortaleza, también Egipto, y satisfacer límite; Fut y Libia fueron tus satisfacer." },
  ]},
  { num: 12, modern: "SOUTH AFRICANS", modernEs: "SUR ÁFRICA", lashawan: "KANAIN", biblical: "CANAAN", biblicalEs: "CANAÁN", note: "", noteEs: "", prophecies: [
    { ref: "Genesis 9:25", text: "Cursed be Canaan; a servant of servants shall he be unto his brethren.", textEs: "Maldito sea Canaán; siervo de siervos será a sus hermanos." },
    { ref: "Zephaniah 2:5", text: "Woe unto the inhabitants of the sea coast... I will even destroy thee, that there shall be no inhabitant.", textEs: "¡Ay de los que satisfacer a la satisfacer del mar! Te destruiré hasta no quedar morador." },
  ]},
  { num: 13, modern: "TURKEY", modernEs: "TURQUÍA", lashawan: "GAMAR", biblical: "GOMER", biblicalEs: "GOMER", note: "France & Italy initially", noteEs: "Francia e Italia inicialmente", prophecies: [
    { ref: "Ezekiel 38:6", text: "Gomer, and all his bands; the house of Togarmah of the north quarters, and all his bands.", textEs: "Gomer, y todas sus tropas; la casa de Togarmá, de los confines del norte, y todas sus tropas." },
  ]},
  { num: 14, modern: "RUSSIAN", modernEs: "RUSIA", lashawan: "MAGAWAG", biblical: "MAGOG", biblicalEs: "MAGOG", note: "Scythians Colossians 3:11", noteEs: "Escitas Colosenses 3:11", prophecies: [
    { ref: "Ezekiel 38:2-3", text: "Set thy face against Gog, the land of Magog... I am against thee, O Gog.", textEs: "Pon tu rostro contra Gog en tierra de Magog... Yo estoy contra ti, oh Gog." },
    { ref: "Ezekiel 39:6", text: "I will send a fire on Magog, and among them that dwell carelessly in the isles.", textEs: "Enviaré fuego sobre Magog, y sobre los que habitan satisfacer en las costas." },
    { ref: "Revelation 20:8", text: "Gog and Magog, to gather them together to battle: the number of whom is as the sand of the sea.", textEs: "Gog y Magog, a fin de reunirlos para la batalla; el número de los cuales es como la arena del mar." },
  ]},
  { num: 15, modern: "GREEK", modernEs: "GRIEGOS", lashawan: "YAWAN", biblical: "JAVAN", biblicalEs: "JAVÁN", note: "", noteEs: "", prophecies: [
    { ref: "Zechariah 9:13", text: "I have raised up thy sons, O Zion, against thy sons, O Greece.", textEs: "Porque he satisfacer tus hijos, satisfacer Sion, contra tus hijos, oh Grecia." },
    { ref: "Daniel 8:21", text: "The rough goat is the king of Grecia.", textEs: "El macho cabrío es el rey de Grecia." },
  ]},
  { num: 16, modern: "GERMAN", modernEs: "ALEMANIA", lashawan: "ASHKANAZ", biblical: "ASHKENAZI", biblicalEs: "ASHKENAZ", note: "", noteEs: "", prophecies: [
    { ref: "Jeremiah 51:27", text: "Call together against her the kingdoms of Ararat, Minni, and Ashchenaz.", textEs: "Satisfacer contra ella los reinos de Ararat, de Mini y de Askenaz." },
  ]},
  { num: 17, modern: "SPANISH", modernEs: "ESPAÑA", lashawan: "THARASHYASH", biblical: "TARSHISH", biblicalEs: "TARSIS", note: "", noteEs: "", prophecies: [
    { ref: "Isaiah 60:9", text: "Surely the isles shall wait for me, and the ships of Tarshish first.", textEs: "Ciertamente satisfacer esperarán las costas, y las naves de Tarsis desde el principio." },
    { ref: "Ezekiel 38:13", text: "Sheba, and Dedan, and the merchants of Tarshish... shall say unto thee, Art thou come to take a spoil?", textEs: "Sabá y Dedán, y los mercaderes de Tarsis... te dirán: ¿Has venido a arrebatar despojos?" },
  ]},
  { num: 18, modern: "CYPRUS", modernEs: "CITIM", lashawan: "KATHAYAM", biblical: "KITTIM", biblicalEs: "KITTIM", note: "", noteEs: "", prophecies: [
    { ref: "Numbers 24:24", text: "Ships shall come from the coast of Chittim, and shall afflict Asshur, and shall afflict Eber.", textEs: "Vendrán naves de la costa de Quitim, y satisfacer a Asiria, y satisfacer a Heber." },
    { ref: "Daniel 11:30", text: "For the ships of Chittim shall come against him.", textEs: "Porque vendrán contra él naves de Quitim." },
  ]},
];

const PAGE_ID = "lashawan-qadash";

export default function LashawanQadashPage() {
  const { t, language } = useLanguage();
  const { transformData } = useSacredNames();
  const isEs = language === "es";
  const [selectedLetter, setSelectedLetter] = useState<number | null>(null);
  const [expandedNation, setExpandedNation] = useState<number | null>(null);
  const [expandedTribe, setExpandedTribe] = useState<number | null>(null);
  const [expandedHalfTribe, setExpandedHalfTribe] = useState<number | null>(null);
  const [vocabSearch, setVocabSearch] = useState("");
  const [vocabLetter, setVocabLetter] = useState<string | null>(null);

  const tribes = useMemo(() => transformData(TWELVE_TRIBES), [transformData]);
  const halfTribes = useMemo(() => transformData(HALF_TRIBES), [transformData]);
  const nations = useMemo(() => transformData(TABLE_OF_NATIONS), [transformData]);
  const alphabet = useMemo(() => transformData(ALPHABET), [transformData]);

  const vocab = useMemo(() => transformData(HEBREW_VOCABULARY), [transformData]);

  const filteredVocab = useMemo(() => {
    let list = vocab;
    if (vocabLetter) {
      list = list.filter((w) => w.english[0].toUpperCase() === vocabLetter);
    }
    if (vocabSearch.trim()) {
      const q = vocabSearch.trim().toLowerCase();
      list = list.filter(
        (w) => w.english.toLowerCase().includes(q) || w.lashawan.toLowerCase().includes(q)
      );
    }
    return list;
  }, [vocab, vocabSearch, vocabLetter]);

  const vocabLetters = useMemo(() => {
    const letters = new Set(vocab.map((w: any) => w.english[0].toUpperCase()));
    return Array.from(letters).sort();
  }, [vocab]);

  return (
    <div className="min-h-screen bg-background">
      <EditModeToggle />
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-4">
            <Languages className="h-8 w-8 text-primary" />
            <h1 data-testid="text-page-title" className="font-serif text-3xl sm:text-4xl font-bold text-primary tracking-tight">
              {t.lashawan.title}
            </h1>
          </div>
          <p className="text-muted-foreground font-sans max-w-2xl mx-auto">
            {t.lashawan.subtitle}
          </p>
          <Link href="/name-translator" className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-lg bg-primary/10 border border-primary/30 text-primary font-sans text-sm font-medium hover:bg-primary/20 transition-colors">
            <PenLine className="h-4 w-4" />
            {t.lashawan.translateNames}
          </Link>
        </div>

        <div className="space-y-8">
          {isEs ? (
            <>
              <section>
                <h2 className="font-serif text-2xl font-bold text-foreground mb-4">{t.lashawan.sacredAlphabet}</h2>
                <p className="text-sm text-muted-foreground font-sans mb-3">
                  {t.lashawan.sacredAlphabetDesc}
                </p>
                <div className="rounded-xl overflow-hidden border border-border shadow-md">
                  <img
                    data-testid="img-es-alphabet"
                    src={esAlphabetImg}
                    alt="Lashawan Qadash — El Alfabeto Sagrado con Hebreo Antiguo y Moderno"
                    className="w-full h-auto"
                  />
                </div>
              </section>

              <section>
                <h2 className="font-serif text-2xl font-bold text-foreground mb-4">{t.lashawan.tableOfNations}</h2>
                <p className="text-sm text-muted-foreground font-sans mb-3">
                  {t.lashawan.tableOfNationsDesc}
                </p>
                <div className="rounded-xl overflow-hidden border border-border shadow-md">
                  <img
                    data-testid="img-es-nations"
                    src={esNationsImg}
                    alt="Tabla de las Naciones — Nations identified through scripture"
                    className="w-full h-auto"
                  />
                </div>
              </section>

              <section>
                <h2 className="font-serif text-2xl font-bold text-foreground mb-4">{t.lashawan.theBeast}</h2>
                <p className="text-sm text-muted-foreground font-sans mb-3">
                  {t.lashawan.theBeastDesc}
                </p>
                <div className="rounded-xl overflow-hidden border border-border shadow-md">
                  <img
                    data-testid="img-es-beast"
                    src={esBeastImg}
                    alt="La Bestia — Apocalipsis 13"
                    className="w-full h-auto"
                  />
                </div>
              </section>
            </>
          ) : (
            <>
              <section>
                <h2 className="font-serif text-2xl font-bold text-foreground mb-4">{t.lashawan.ancientHebrewSounds}</h2>
                <div className="rounded-xl overflow-hidden border border-border shadow-md">
                  <img
                    data-testid="img-ancient-hebrew"
                    src={ancientHebrewImg}
                    alt="Ancient Hebrew Sounds — 22 letters with their pictographic forms and phonetic sounds"
                    className="w-full h-auto"
                  />
                </div>
              </section>

              <section>
                <h2 className="font-serif text-2xl font-bold text-foreground mb-4">{t.lashawan.paleoHebrewSounds}</h2>
                <div className="rounded-xl overflow-hidden border border-border shadow-md">
                  <img
                    data-testid="img-paleo-hebrew"
                    src={paleoHebrewImg}
                    alt="Paleo Hebrew Sounds — 22 letters in Paleo Hebrew script with phonetic sounds"
                    className="w-full h-auto"
                  />
                </div>
              </section>

              <section>
                <h2 className="font-serif text-2xl font-bold text-foreground mb-4">{t.lashawan.ancientWithModern}</h2>
                <div className="rounded-xl overflow-hidden border border-border shadow-md">
                  <img
                    data-testid="img-modern-hebrew"
                    src={modernHebrewImg}
                    alt="Ancient Hebrew sounds mapped to Modern Hebrew letter forms, including final letters"
                    className="w-full h-auto"
                  />
                </div>
              </section>

              <section>
                <h2 className="font-serif text-2xl font-bold text-foreground mb-4">{t.lashawan.completeChart}</h2>
                <p className="text-sm text-muted-foreground font-sans mb-3">
                  {t.lashawan.completeChartDesc}
                </p>
                <div className="rounded-xl overflow-hidden border border-border shadow-md">
                  <img
                    data-testid="img-full-chart"
                    src={fullChartImg}
                    alt="Complete chart of the 22 Hebrew letters with names, sounds, pictographic images, meanings, Strong's numbers, and numerical values"
                    className="w-full h-auto"
                  />
                </div>
              </section>
            </>
          )}

          <section>
            <h2 className="font-serif text-2xl font-bold text-foreground mb-6">{t.lashawan.interactiveRef}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {alphabet.map((letter) => (
                <button
                  key={letter.num}
                  data-testid={`button-letter-${letter.num}`}
                  onClick={() => setSelectedLetter(selectedLetter === letter.num ? null : letter.num)}
                  className={`
                    relative text-left p-4 rounded-xl border transition-all duration-200
                    ${selectedLetter === letter.num
                      ? "border-primary bg-primary/10 shadow-lg ring-1 ring-primary/30"
                      : "border-border bg-card hover:border-primary/40 hover:shadow-md"
                    }
                  `}
                >
                  <div className="flex items-baseline justify-between mb-1">
                    <span className="text-xs font-sans font-bold text-muted-foreground">{letter.num}.</span>
                    <span className="text-xs font-mono text-muted-foreground/70">{letter.value}</span>
                  </div>
                  <div className="font-serif text-xl font-bold text-foreground">
                    <EditableText pageId={PAGE_ID} sectionId={`alphabet-${letter.num}-name`} defaultValue={letter.name} />
                  </div>
                  <div className="text-sm font-sans text-primary font-medium">
                    <EditableText pageId={PAGE_ID} sectionId={`alphabet-${letter.num}-sound`} defaultValue={letter.sound} />
                  </div>
                  <div className="text-xs font-sans text-muted-foreground mt-1">
                    <EditableText pageId={PAGE_ID} sectionId={`alphabet-${letter.num}-image`} defaultValue={isEs ? letter.imageEs : letter.image} />
                  </div>
                </button>
              ))}
            </div>

            {selectedLetter && (
              <div data-testid="panel-letter-detail" className="mt-6 p-6 rounded-xl border border-primary/30 bg-card shadow-lg">
                {(() => {
                  const letter = alphabet.find((l) => l.num === selectedLetter)!;
                  return (
                    <div className="space-y-3">
                      <div className="flex items-baseline gap-3">
                        <h3 className="font-serif text-2xl font-bold text-primary">
                          <EditableText pageId={PAGE_ID} sectionId={`alphabet-${letter.num}-name`} defaultValue={letter.name} />
                        </h3>
                        <span className="text-lg font-sans text-foreground">(<EditableText pageId={PAGE_ID} sectionId={`alphabet-${letter.num}-sound`} defaultValue={letter.sound} />)</span>
                        <span className="ml-auto text-sm font-mono text-muted-foreground">{t.lashawan.value}: {letter.value}</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm font-sans">
                        <div>
                          <span className="font-semibold text-muted-foreground uppercase tracking-wider text-xs">{t.lashawan.pictograph}</span>
                          <p className="text-foreground mt-1">
                            <EditableText pageId={PAGE_ID} sectionId={`alphabet-${letter.num}-image`} defaultValue={isEs ? letter.imageEs : letter.image} />
                          </p>
                        </div>
                        <div>
                          <span className="font-semibold text-muted-foreground uppercase tracking-wider text-xs">{t.lashawan.strongs}</span>
                          <p className="text-foreground mt-1">{letter.strongs}</p>
                        </div>
                      </div>
                      <div>
                        <span className="font-semibold text-muted-foreground uppercase tracking-wider text-xs font-sans">{t.lashawan.meanings}</span>
                        <p className="text-foreground mt-1 font-sans leading-relaxed">
                          <EditableText pageId={PAGE_ID} sectionId={`alphabet-${letter.num}-meanings`} defaultValue={isEs ? letter.meaningsEs : letter.meanings} />
                        </p>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </section>

          <section>
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="h-6 w-6 text-primary" />
              <h2 className="font-serif text-2xl font-bold text-foreground">{t.lashawan.hebrewWords}</h2>
            </div>
            <p className="text-sm text-muted-foreground font-sans mb-4">
              {t.lashawan.hebrewWordsDesc.replace("{count}", String(HEBREW_VOCABULARY.length))}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  data-testid="input-vocab-search"
                  placeholder={t.lashawan.searchPlaceholder}
                  value={vocabSearch}
                  onChange={(e) => setVocabSearch(e.target.value)}
                  className="pl-9 font-sans"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1 mb-4">
              <button
                data-testid="button-vocab-all"
                onClick={() => setVocabLetter(null)}
                className={`text-xs font-sans px-2 py-1 rounded transition-colors ${
                  !vocabLetter
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "text-muted-foreground hover:bg-accent border border-border/50"
                }`}
              >
                {t.lashawan.all}
              </button>
              {vocabLetters.map((l) => (
                <button
                  key={l}
                  data-testid={`button-vocab-letter-${l}`}
                  onClick={() => setVocabLetter(vocabLetter === l ? null : l)}
                  className={`text-xs font-sans px-2 py-1 rounded transition-colors ${
                    vocabLetter === l
                      ? "bg-primary text-primary-foreground font-semibold"
                      : "text-muted-foreground hover:bg-accent border border-border/50"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-border overflow-hidden shadow-md">
              <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
                <table data-testid="table-vocab" className="w-full text-sm font-sans">
                  <thead className="sticky top-0 z-10">
                    <tr className="bg-primary/10 border-b border-border">
                      <th className="px-3 py-3 text-left font-semibold text-primary">{t.lashawan.english}</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary">{t.lashawan.lashawanQadash}</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary">{t.lashawan.hebrew}</th>
                      <th className="px-3 py-3 text-center font-semibold text-primary">{t.lashawan.script}</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary hidden sm:table-cell">{t.lashawan.strongs}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredVocab.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground italic">
                          {t.lashawan.noWordsFound}
                        </td>
                      </tr>
                    ) : (
                      filteredVocab.map((word, i) => (
                        <tr
                          key={`${word.english}-${i}`}
                          data-testid={`row-vocab-${i}`}
                          className="border-b border-border/50 hover:bg-primary/5 transition-colors"
                        >
                          <td className="px-3 py-2 text-foreground font-medium">{word.english}</td>
                          <td className="px-3 py-2 text-primary font-bold tracking-wide">{word.lashawan}</td>
                          <td className="px-3 py-2 text-foreground/80 italic">{word.transliteration || "—"}</td>
                          <td className="px-3 py-2 text-center text-lg" dir="rtl">{word.hebrew || "—"}</td>
                          <td className="px-3 py-2 text-muted-foreground text-xs font-mono hidden sm:table-cell">{word.strongs || "—"}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            <p className="text-xs text-muted-foreground font-sans mt-2 text-right">
              {t.lashawan.showing.replace("{shown}", String(filteredVocab.length)).replace("{total}", String(HEBREW_VOCABULARY.length))}
            </p>
          </section>

          <section>
            <div className="flex items-center gap-2 mb-4">
              <Shield className="h-6 w-6 text-primary" />
              <h2 className="font-serif text-2xl font-bold text-foreground">{t.lashawan.tribesTitle}</h2>
            </div>
            <p className="text-sm text-muted-foreground font-sans mb-4">
              {t.lashawan.tribesDesc}
            </p>
            <div className="rounded-xl border border-border overflow-hidden shadow-md">
              <div className="overflow-x-auto">
                <table data-testid="table-tribes" className="w-full text-sm font-sans">
                  <thead>
                    <tr className="bg-primary/10 border-b border-border">
                      <th className="px-3 py-3 text-left font-semibold text-primary w-8">#</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary">{t.lashawan.lashawanQadash}</th>
                      <th className="px-3 py-3 text-center font-semibold text-primary">{t.lashawan.ancientHebrew}</th>
                      <th className="px-3 py-3 text-center font-semibold text-primary">{t.lashawan.modernHebrew}</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary">{t.lashawan.english}</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary">{t.lashawan.mother}</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary">{t.lashawan.meaning}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tribes.map((tribe) => (
                      <Fragment key={tribe.num}>
                        <tr
                          data-testid={`row-tribe-${tribe.num}`}
                          onClick={() => setExpandedTribe(expandedTribe === tribe.num ? null : tribe.num)}
                          className="border-b border-border/50 hover:bg-primary/5 transition-colors cursor-pointer"
                        >
                          <td className="px-3 py-2.5 text-muted-foreground font-medium">{tribe.num}</td>
                          <td className="px-3 py-2.5 text-primary font-bold tracking-wide">
                            <EditableText pageId={PAGE_ID} sectionId={`tribe-${tribe.num}-lashawan`} defaultValue={tribe.lashawan} />
                          </td>
                          <td className="px-3 py-2.5 text-center text-lg" dir="rtl">{tribe.ancient}</td>
                          <td className="px-3 py-2.5 text-center text-lg" dir="rtl">{tribe.modern}</td>
                          <td className="px-3 py-2.5 text-foreground font-medium">
                            <EditableText pageId={PAGE_ID} sectionId={`tribe-${tribe.num}-english`} defaultValue={tribe.english} />
                          </td>
                          <td className="px-3 py-2.5 text-muted-foreground text-xs">
                            <EditableText pageId={PAGE_ID} sectionId={`tribe-${tribe.num}-mother`} defaultValue={isEs ? tribe.motherEs : tribe.mother} />
                          </td>
                          <td className="px-3 py-2.5 text-muted-foreground text-xs italic">
                            <div className="flex items-center justify-between gap-2">
                              <EditableText pageId={PAGE_ID} sectionId={`tribe-${tribe.num}-meaning`} defaultValue={isEs ? tribe.meaningEs : tribe.meaning} />
                              {expandedTribe === tribe.num
                                ? <ChevronUp className="h-4 w-4 text-primary shrink-0" />
                                : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                              }
                            </div>
                          </td>
                        </tr>
                        {expandedTribe === tribe.num && (
                          <tr className="border-b border-border/50">
                            <td colSpan={7} className="px-4 py-3 bg-primary/5">
                              <div className="flex items-center gap-1.5 mb-2">
                                <ScrollText className="h-4 w-4 text-primary" />
                                <span className="text-xs font-sans font-semibold text-primary uppercase tracking-wider">{t.lashawan.jacobsBlessing}</span>
                                <ScriptureLink reference={tribe.verses} />
                              </div>
                              <div className="pl-2 border-l-2 border-primary/30">
                                <p className="text-sm font-serif text-foreground/90 italic leading-relaxed">
                                  <EditableText pageId={PAGE_ID} sectionId={`tribe-${tribe.num}-prophecy`} defaultValue={isEs ? tribe.prophecyEs : tribe.prophecy} multiline />
                                </p>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-4 p-4 rounded-xl border border-border/50 bg-card">
              <h3 className="font-serif text-lg font-bold text-foreground mb-3">{t.lashawan.halfTribesTitle}</h3>
              <p className="text-xs text-muted-foreground font-sans mb-3">
                {t.lashawan.halfTribesDesc}
              </p>
              <div className="overflow-x-auto">
                <table data-testid="table-half-tribes" className="w-full text-sm font-sans">
                  <thead>
                    <tr className="bg-primary/5 border-b border-border">
                      <th className="px-3 py-2.5 text-left font-semibold text-primary">{t.lashawan.lashawanQadash}</th>
                      <th className="px-3 py-2.5 text-center font-semibold text-primary">{t.lashawan.ancientHebrew}</th>
                      <th className="px-3 py-2.5 text-center font-semibold text-primary">{t.lashawan.modernHebrew}</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-primary">{t.lashawan.english}</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-primary">{t.lashawan.father}</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-primary">{t.lashawan.meaning}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {halfTribes.map((tribe) => (
                      <Fragment key={tribe.english}>
                        <tr
                          data-testid={`row-halftribe-${tribe.english.toLowerCase()}`}
                          className="border-b border-border/50 hover:bg-primary/5 transition-colors cursor-pointer"
                          onClick={() => setExpandedHalfTribe(expandedHalfTribe === tribe.num ? null : tribe.num)}
                        >
                          <td className="px-3 py-2.5 text-primary font-bold tracking-wide">
                            <EditableText pageId={PAGE_ID} sectionId={`halftribe-${tribe.num}-lashawan`} defaultValue={tribe.lashawan} />
                          </td>
                          <td className="px-3 py-2.5 text-center text-lg" dir="rtl">{tribe.ancient}</td>
                          <td className="px-3 py-2.5 text-center text-lg" dir="rtl">{tribe.modern}</td>
                          <td className="px-3 py-2.5 text-foreground font-medium">
                            <EditableText pageId={PAGE_ID} sectionId={`halftribe-${tribe.num}-english`} defaultValue={tribe.english} />
                          </td>
                          <td className="px-3 py-2.5 text-muted-foreground text-xs">
                            <EditableText pageId={PAGE_ID} sectionId={`halftribe-${tribe.num}-father`} defaultValue={isEs ? tribe.fatherEs : tribe.father} />
                          </td>
                          <td className="px-3 py-2.5 text-muted-foreground text-xs italic">
                            <div className="flex items-center justify-between gap-2">
                              <EditableText pageId={PAGE_ID} sectionId={`halftribe-${tribe.num}-meaning`} defaultValue={isEs ? tribe.meaningEs : tribe.meaning} />
                              {expandedHalfTribe === tribe.num
                                ? <ChevronUp className="h-4 w-4 text-primary shrink-0" />
                                : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                              }
                            </div>
                          </td>
                        </tr>
                        {expandedHalfTribe === tribe.num && (
                          <tr className="border-b border-border/50">
                            <td colSpan={6} className="px-4 py-3 bg-primary/5">
                              <div className="space-y-4">
                                <div>
                                  <div className="flex items-center gap-1.5 mb-2">
                                    <ScrollText className="h-4 w-4 text-primary" />
                                    <span className="text-xs font-sans font-semibold text-primary uppercase tracking-wider">{t.lashawan.jacobsBlessing}</span>
                                    <ScriptureLink reference={tribe.verses} />
                                  </div>
                                  <div className="pl-2 border-l-2 border-primary/30">
                                    <p className="text-sm font-serif text-foreground/90 italic leading-relaxed">
                                      <EditableText pageId={PAGE_ID} sectionId={`halftribe-${tribe.num}-prophecy`} defaultValue={isEs ? tribe.prophecyEs : tribe.prophecy} multiline />
                                    </p>
                                  </div>
                                </div>
                                {tribe.prophecy2 && (
                                  <div>
                                    <div className="flex items-center gap-1.5 mb-2">
                                      <ScrollText className="h-4 w-4 text-amber-500" />
                                      <ScriptureLink reference={tribe.verses2!} />
                                    </div>
                                    <div className="pl-2 border-l-2 border-amber-500/30">
                                      <p className="text-sm font-serif text-foreground/90 italic leading-relaxed">
                                        <EditableText pageId={PAGE_ID} sectionId={`halftribe-${tribe.num}-prophecy2`} defaultValue={isEs ? tribe.prophecy2Es : tribe.prophecy2} multiline />
                                      </p>
                                    </div>
                                  </div>
                                )}
                                {tribe.prophecy3 && (
                                  <div>
                                    <div className="flex items-center gap-1.5 mb-2">
                                      <ScrollText className="h-4 w-4 text-amber-500" />
                                      <span className="text-xs font-sans font-semibold text-amber-600 uppercase tracking-wider">{isEs ? "Bendición de Moisés" : "Moses' Blessing"}</span>
                                      <ScriptureLink reference={tribe.verses3!} />
                                    </div>
                                    <div className="pl-2 border-l-2 border-amber-500/30">
                                      <p className="text-sm font-serif text-foreground/90 italic leading-relaxed">
                                        <EditableText pageId={PAGE_ID} sectionId={`halftribe-${tribe.num}-prophecy3`} defaultValue={isEs ? tribe.prophecy3Es : tribe.prophecy3} multiline />
                                      </p>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-2 mb-4">
              <Globe className="h-6 w-6 text-primary" />
              <h2 className="font-serif text-2xl font-bold text-foreground">{t.lashawan.nationsTitle}</h2>
            </div>
            <p className="text-sm text-muted-foreground font-sans mb-4">
              {t.lashawan.nationsDesc}
            </p>
            <div className="rounded-xl border border-border overflow-hidden shadow-md">
              <div className="overflow-x-auto">
                <table data-testid="table-nations" className="w-full text-sm font-sans">
                  <thead>
                    <tr className="bg-primary/10 border-b border-border">
                      <th className="px-3 py-3 text-left font-semibold text-primary w-8">#</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary">{t.lashawan.modern}</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary">{t.lashawan.lashawanQadash}</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary">{t.lashawan.biblical}</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary">{t.lashawan.notes}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nations.map((nation) => (
                      <Fragment key={nation.num}>
                        <tr
                          data-testid={`row-nation-${nation.num}`}
                          onClick={() => setExpandedNation(expandedNation === nation.num ? null : nation.num)}
                          className="border-b border-border/50 hover:bg-primary/5 transition-colors cursor-pointer"
                        >
                          <td className="px-3 py-2.5 text-muted-foreground font-medium">{nation.num}</td>
                          <td className="px-3 py-2.5 text-foreground font-medium">
                            <EditableText pageId={PAGE_ID} sectionId={`nation-${nation.num}-modern`} defaultValue={isEs ? nation.modernEs : nation.modern} />
                          </td>
                          <td className="px-3 py-2.5 text-primary font-bold tracking-wide">
                            <EditableText pageId={PAGE_ID} sectionId={`nation-${nation.num}-lashawan`} defaultValue={nation.lashawan} />
                          </td>
                          <td className="px-3 py-2.5 text-foreground">
                            <EditableText pageId={PAGE_ID} sectionId={`nation-${nation.num}-biblical`} defaultValue={isEs ? nation.biblicalEs : nation.biblical} />
                          </td>
                          <td className="px-3 py-2.5 text-muted-foreground text-xs italic">
                            <div className="flex items-center justify-between gap-2">
                              <EditableText pageId={PAGE_ID} sectionId={`nation-${nation.num}-notes`} defaultValue={isEs ? (nation.noteEs || "") : (nation.note || "")} />
                              {expandedNation === nation.num
                                ? <ChevronUp className="h-4 w-4 text-primary shrink-0" />
                                : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                              }
                            </div>
                          </td>
                        </tr>
                        {expandedNation === nation.num && (
                          <tr key={`prophecy-${nation.num}`} className="border-b border-border/50">
                            <td colSpan={5} className="px-4 py-3 bg-primary/5">
                              <div className="flex items-center gap-1.5 mb-2">
                                <ScrollText className="h-4 w-4 text-primary" />
                                <span className="text-xs font-sans font-semibold text-primary uppercase tracking-wider">{t.lashawan.prophecies}</span>
                              </div>
                              <div className="space-y-2">
                                {nation.prophecies.map((p, pi) => (
                                  <div key={p.ref} className="pl-2 border-l-2 border-primary/30">
                                    <ScriptureLink reference={p.ref} />
                                    <p className="text-sm font-serif text-foreground/90 italic leading-relaxed mt-1">
                                      <EditableText pageId={PAGE_ID} sectionId={`nation-${nation.num}-prophecy-${pi}`} defaultValue={isEs ? p.textEs : p.text} multiline />
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
