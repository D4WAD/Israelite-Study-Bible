export interface SectionHeading {
  verse: number;
  heading: string;
}

export type ChapterHeadings = Record<number, SectionHeading[]>;
export type BookHeadings = Record<number, ChapterHeadings>;

const headings: BookHeadings = {
  1: { // Genesis
    1: [
      { verse: 1, heading: "The Creation (Job 38:4-7; Psa. 33:6-9; John 1:1-3; Heb. 11:3)" },
      { verse: 6, heading: "The Second Day: The Firmament" },
      { verse: 9, heading: "The Third Day: Dry Land and Vegetation" },
      { verse: 14, heading: "The Fourth Day: Sun, Moon, and Stars" },
      { verse: 20, heading: "The Fifth Day: Fish and Fowl" },
      { verse: 24, heading: "The Sixth Day: Beasts and Man (Gen. 2:7; 1 Cor. 15:45)" },
      { verse: 26, heading: "Man Created in the Image of God (Ahlahayam) (Gen. 5:1; 9:6; 1 Cor. 11:7; Col. 3:10)" },
    ],
    2: [
      { verse: 1, heading: "The Seventh Day: God (Ahlahayam) Resteth (Exod. 20:8-11; Heb. 4:4)" },
      { verse: 4, heading: "The Garden of Eden (Gen. 3:23-24)" },
      { verse: 7, heading: "The Formation of Man (1 Cor. 15:45-47)" },
      { verse: 18, heading: "The Making of Woman (1 Cor. 11:8-9; 1 Tim. 2:13)" },
      { verse: 24, heading: "The Institution of Marriage (Matt. 19:5; Mark 10:7-8; Eph. 5:31)" },
    ],
    3: [
      { verse: 1, heading: "The Temptation and the Fall (2 Cor. 11:3; 1 Tim. 2:14; Rev. 12:9)" },
      { verse: 8, heading: "The Judgment of Yahawah upon the Serpent, the Woman, and the Man" },
      { verse: 15, heading: "The First Promise of a Redeemer (Rom. 16:20; Gal. 4:4; Rev. 12:17)" },
      { verse: 21, heading: "The Expulsion from Eden" },
    ],
    4: [
      { verse: 1, heading: "Cain and Abel (Heb. 11:4; 1 John 3:12; Jude 1:11)" },
      { verse: 9, heading: "The Curse upon Cain" },
      { verse: 17, heading: "The Generations of Cain" },
      { verse: 25, heading: "The Birth of Seth (Gen. 5:3)" },
    ],
    5: [
      { verse: 1, heading: "The Generations of Adam (1 Chr. 1:1-4; Luke 3:36-38)" },
      { verse: 21, heading: "Enoch Walked with God (Ahlahayam) (Heb. 11:5; Jude 1:14)" },
    ],
    6: [
      { verse: 1, heading: "The Wickedness of Man (Matt. 24:37-39; Luke 17:26-27; 1 Pet. 3:20)" },
      { verse: 8, heading: "Noah (Nawach) Findeth Grace (Gen. 7:1; Heb. 11:7; 2 Pet. 2:5)" },
      { verse: 14, heading: "The Ark Commanded to Be Built" },
    ],
    7: [
      { verse: 1, heading: "The Flood (Matt. 24:38-39; Luke 17:27; 1 Pet. 3:20; 2 Pet. 2:5)" },
      { verse: 11, heading: "The Fountains of the Great Deep Broken Up" },
      { verse: 17, heading: "The Waters Prevail upon the Earth" },
    ],
    8: [
      { verse: 1, heading: "God (Ahlahayam) Remembereth Noah (Nawach) (Gen. 7:24)" },
      { verse: 4, heading: "The Ark Resteth upon Ararat" },
      { verse: 15, heading: "Noah (Nawach) Goeth Forth from the Ark" },
      { verse: 20, heading: "Noah's (Nawach's) Sacrifice and Yahawah's Promise" },
    ],
    9: [
      { verse: 1, heading: "God's (Ahlahayam's) Covenant with Noah (Nawach) (Gen. 8:21-22; Isa. 54:9)" },
      { verse: 12, heading: "The Rainbow — Token of the Covenant" },
      { verse: 18, heading: "Noah (Nawach) and His Sons" },
      { verse: 20, heading: "Noah's (Nawach's) Nakedness and the Curse upon Canaan" },
    ],
    10: [
      { verse: 1, heading: "The Generations of the Sons of Noah (Nawach) (1 Chr. 1:5-23)" },
      { verse: 2, heading: "The Sons of Japheth" },
      { verse: 6, heading: "The Sons of Ham" },
      { verse: 21, heading: "The Sons of Shem" },
    ],
    11: [
      { verse: 1, heading: "The Tower of Babel" },
      { verse: 10, heading: "The Generations of Shem (1 Chr. 1:17-27; Luke 3:34-36)" },
      { verse: 27, heading: "The Generations of Terah: Abram's (Abaraham's) Family" },
    ],
    12: [
      { verse: 1, heading: "The Call of Abram (Abaraham) (Acts 7:2-4; Heb. 11:8)" },
      { verse: 4, heading: "Abram (Abaraham) Departeth from Haran" },
      { verse: 7, heading: "Yahawah's Promise of the Land (Gen. 13:15; 15:18; Gal. 3:16)" },
      { verse: 10, heading: "Abram (Abaraham) Goeth Down into Egypt" },
    ],
    13: [
      { verse: 1, heading: "Abram (Abaraham) and Lot Separate" },
      { verse: 14, heading: "Yahawah Reneweth His Promise to Abram (Abaraham) (Gen. 12:7; 15:18)" },
    ],
    14: [
      { verse: 1, heading: "The War of the Kings and the Captivity of Lot" },
      { verse: 13, heading: "Abram (Abaraham) Rescueth Lot" },
      { verse: 18, heading: "Melchizedek Blesseth Abram (Abaraham) (Psa. 110:4; Heb. 5:6-10; 7:1-17)" },
    ],
    15: [
      { verse: 1, heading: "Yahawah's Covenant with Abram (Abaraham) (Rom. 4:3, 18-22; Gal. 3:6; Heb. 11:12)" },
      { verse: 12, heading: "The Prophecy of Israel's Bondage in Egypt (Exod. 12:40; Acts 7:6)" },
    ],
    16: [
      { verse: 1, heading: "Sarai and Hagar (Gal. 4:22-25)" },
      { verse: 7, heading: "The Angel of Yahawah Findeth Hagar" },
      { verse: 15, heading: "The Birth of Ishmael" },
    ],
    17: [
      { verse: 1, heading: "The Covenant of Circumcision (Acts 7:8; Rom. 4:11)" },
      { verse: 5, heading: "Abram's Name Changed to Abraham (Abaraham) (Rom. 4:17)" },
      { verse: 15, heading: "Sarai's Name Changed to Sarah; Isaac Promised (Gen. 18:10; 21:1-2; Rom. 9:9)" },
    ],
    18: [
      { verse: 1, heading: "Abraham (Abaraham) Entertaineth Three Angels (Heb. 13:2)" },
      { verse: 9, heading: "The Promise of Isaac Renewed (Gen. 17:19; 21:1-2)" },
      { verse: 16, heading: "Abraham (Abaraham) Intercedeth for Sodom" },
    ],
    19: [
      { verse: 1, heading: "The Destruction of Sodom and Gomorrah (Deut. 29:23; Isa. 13:19; Luke 17:28-29; 2 Pet. 2:6; Jude 1:7)" },
      { verse: 15, heading: "Lot Delivered Out of Sodom (2 Pet. 2:7)" },
      { verse: 26, heading: "Lot's Wife Looketh Back (Luke 17:32)" },
      { verse: 30, heading: "Lot and His Daughters" },
    ],
    20: [
      { verse: 1, heading: "Abraham (Abaraham) and Abimelech" },
    ],
    21: [
      { verse: 1, heading: "The Birth of Isaac (Gen. 17:19; 18:10; Gal. 4:22-23; Heb. 11:11)" },
      { verse: 8, heading: "Hagar and Ishmael Cast Out (Gal. 4:29-30)" },
      { verse: 22, heading: "Abraham's (Abaraham's) Covenant with Abimelech at Beer-sheba" },
    ],
    22: [
      { verse: 1, heading: "The Offering of Isaac (Heb. 11:17-19; James 2:21)" },
      { verse: 15, heading: "Yahawah's Oath to Bless Abraham (Abaraham) (Gen. 12:2-3; 26:4; Heb. 6:13-14)" },
      { verse: 20, heading: "The Children of Nahor" },
    ],
    23: [
      { verse: 1, heading: "The Death and Burial of Sarah" },
    ],
    24: [
      { verse: 1, heading: "A Wife for Isaac — Abraham (Abaraham) Sendeth His Servant" },
      { verse: 15, heading: "Rebekah at the Well" },
      { verse: 50, heading: "Rebekah Consenteth to Go" },
      { verse: 62, heading: "Isaac and Rebekah Meet" },
    ],
    25: [
      { verse: 1, heading: "Abraham's (Abaraham's) Latter Days and Death (1 Chr. 1:32-33)" },
      { verse: 12, heading: "The Generations of Ishmael (1 Chr. 1:29-31)" },
      { verse: 19, heading: "The Birth of Esau and Jacob (Yaiqab) (Rom. 9:10-13; Heb. 12:16)" },
      { verse: 29, heading: "Esau Selleth His Birthright (Heb. 12:16)" },
    ],
    26: [
      { verse: 1, heading: "Isaac and Abimelech — Yahawah's Promise Renewed (Gen. 22:17-18)" },
      { verse: 12, heading: "Isaac's Wells" },
      { verse: 26, heading: "The Covenant at Beer-sheba" },
    ],
    27: [
      { verse: 1, heading: "Jacob (Yaiqab) Obtaineth the Blessing by Deceit (Heb. 11:20)" },
      { verse: 30, heading: "Esau's Sorrow (Heb. 12:17)" },
      { verse: 41, heading: "Jacob (Yaiqab) Sent Away to Laban" },
    ],
    28: [
      { verse: 1, heading: "Isaac Sendeth Jacob (Yaiqab) to Padan-aram" },
      { verse: 10, heading: "Jacob's (Yaiqab's) Vision at Bethel (Gen. 35:1-7; John 1:51)" },
    ],
    29: [
      { verse: 1, heading: "Jacob (Yaiqab) Meeteth Rachel" },
      { verse: 15, heading: "Jacob (Yaiqab) Serveth for Rachel and Leah" },
      { verse: 31, heading: "The Children of Jacob (Yaiqab)" },
    ],
    30: [
      { verse: 1, heading: "The Birth of More Sons unto Jacob (Yaiqab)" },
      { verse: 25, heading: "Jacob's (Yaiqab's) Flocks Increase" },
    ],
    31: [
      { verse: 1, heading: "Jacob (Yaiqab) Fleeth from Laban" },
      { verse: 22, heading: "Laban Pursueth Jacob (Yaiqab)" },
      { verse: 43, heading: "The Covenant at Mizpah" },
    ],
    32: [
      { verse: 1, heading: "Jacob (Yaiqab) Prepareth to Meet Esau" },
      { verse: 9, heading: "Jacob's (Yaiqab's) Prayer" },
      { verse: 22, heading: "Jacob (Yaiqab) Wrestleth with the Angel (Hos. 12:3-4)" },
      { verse: 28, heading: "Jacob's Name Changed to Israel (Yasharala)" },
    ],
    33: [
      { verse: 1, heading: "The Meeting of Jacob (Yaiqab) and Esau" },
      { verse: 18, heading: "Jacob (Yaiqab) Cometh to Shechem" },
    ],
    34: [
      { verse: 1, heading: "The Defilement of Dinah" },
      { verse: 25, heading: "Simeon and Levi's Revenge (Gen. 49:5-7)" },
    ],
    35: [
      { verse: 1, heading: "Jacob (Yaiqab) Returneth to Bethel (Gen. 28:19)" },
      { verse: 9, heading: "God (Ahlahayam) Reneweth the Covenant with Jacob (Yaiqab)" },
      { verse: 16, heading: "The Birth of Benjamin and Death of Rachel" },
      { verse: 27, heading: "The Death of Isaac" },
    ],
    36: [
      { verse: 1, heading: "The Generations of Esau (1 Chr. 1:35-54)" },
    ],
    37: [
      { verse: 1, heading: "Joseph's Dreams (Gen. 42:6, 9)" },
      { verse: 12, heading: "Joseph Sold by His Brethren (Acts 7:9)" },
    ],
    38: [
      { verse: 1, heading: "Judah and Tamar (Matt. 1:3)" },
    ],
    39: [
      { verse: 1, heading: "Joseph in Potiphar's House (Acts 7:9-10)" },
      { verse: 7, heading: "Joseph and Potiphar's Wife" },
      { verse: 19, heading: "Joseph Cast into Prison" },
    ],
    40: [
      { verse: 1, heading: "The Dreams of the Butler and the Baker" },
    ],
    41: [
      { verse: 1, heading: "Pharaoh's Dreams" },
      { verse: 25, heading: "Joseph Interpreteth the Dreams" },
      { verse: 37, heading: "Joseph Made Ruler over Egypt (Psa. 105:21; Acts 7:10)" },
      { verse: 53, heading: "The Famine Beginneth" },
    ],
    42: [
      { verse: 1, heading: "Joseph's Brethren Go Down to Egypt (Acts 7:11-12)" },
      { verse: 18, heading: "Simeon Kept as Hostage" },
      { verse: 29, heading: "The Brethren Return to Jacob (Yaiqab)" },
    ],
    43: [
      { verse: 1, heading: "The Second Journey to Egypt with Benjamin" },
      { verse: 26, heading: "Joseph Entertaineth His Brethren" },
    ],
    44: [
      { verse: 1, heading: "Joseph's Silver Cup Found in Benjamin's Sack" },
      { verse: 14, heading: "Judah's Plea for Benjamin" },
    ],
    45: [
      { verse: 1, heading: "Joseph Maketh Himself Known (Acts 7:13)" },
      { verse: 16, heading: "Pharaoh Inviteth Jacob's (Yaiqab's) Family" },
      { verse: 25, heading: "Jacob (Yaiqab) Heareth That Joseph Is Alive" },
    ],
    46: [
      { verse: 1, heading: "Jacob (Yaiqab) Goeth Down to Egypt (Acts 7:15)" },
      { verse: 8, heading: "Those Who Went into Egypt (Exod. 1:1-5)" },
      { verse: 28, heading: "Jacob (Yaiqab) and Joseph Reunited" },
    ],
    47: [
      { verse: 1, heading: "Jacob's (Yaiqab's) Family Settles in Goshen" },
      { verse: 13, heading: "Joseph's Land Policy in the Famine" },
      { verse: 27, heading: "Jacob's (Yaiqab's) Last Days in Egypt (Heb. 11:21)" },
    ],
    48: [
      { verse: 1, heading: "Jacob (Yaiqab) Blesseth Ephraim and Manasseh (Heb. 11:21)" },
    ],
    49: [
      { verse: 1, heading: "Jacob (Yaiqab) Blesseth His Twelve Sons (Deut. 33)" },
      { verse: 10, heading: "The Sceptre Shall Not Depart from Judah (Num. 24:17; Rev. 5:5)" },
      { verse: 29, heading: "The Death and Burial of Jacob (Yaiqab) (Gen. 50:12-13)" },
    ],
    50: [
      { verse: 1, heading: "The Burial of Jacob (Yaiqab) in Canaan" },
      { verse: 15, heading: "Joseph Reassureth His Brethren" },
      { verse: 22, heading: "The Death of Joseph (Heb. 11:22)" },
    ],
  },
  2: { // Exodus
    1: [
      { verse: 1, heading: "Israel's Increase and Bondage in Egypt (Acts 7:17-19)" },
      { verse: 15, heading: "The Hebrew Midwives Defy Pharaoh" },
    ],
    2: [
      { verse: 1, heading: "The Birth of Moses (Mashah) (Acts 7:20-22; Heb. 11:23)" },
      { verse: 11, heading: "Moses (Mashah) Fleeth to Midian (Acts 7:23-29; Heb. 11:24-27)" },
      { verse: 23, heading: "God (Ahlahayam) Heareth Israel's Groaning (Acts 7:34)" },
    ],
    3: [
      { verse: 1, heading: "The Burning Bush (Acts 7:30-34)" },
      { verse: 13, heading: "The Name of God (Ahlahayam) Revealed: I AM THAT I AM (John 8:58)" },
    ],
    4: [
      { verse: 1, heading: "Signs Given to Moses (Mashah)" },
      { verse: 10, heading: "Aaron (Aharawan) Made Moses' (Mashah's) Spokesman" },
      { verse: 18, heading: "Moses (Mashah) Returneth to Egypt" },
    ],
    5: [
      { verse: 1, heading: "Moses (Mashah) and Aaron (Aharawan) Before Pharaoh" },
      { verse: 6, heading: "Pharaoh Increaseth Israel's Burdens" },
    ],
    6: [
      { verse: 1, heading: "Yahawah Reneweth His Promise of Deliverance (Gen. 15:13-14)" },
      { verse: 14, heading: "The Genealogy of Moses (Mashah) and Aaron (Aharawan)" },
    ],
    7: [
      { verse: 1, heading: "Moses (Mashah) and Aaron (Aharawan) Before Pharaoh Again" },
      { verse: 8, heading: "Aaron's (Aharawan's) Rod Becometh a Serpent" },
      { verse: 14, heading: "The First Plague: Water Turned to Blood (Psa. 78:44; 105:29)" },
    ],
    8: [
      { verse: 1, heading: "The Second Plague: Frogs (Psa. 78:45; 105:30)" },
      { verse: 16, heading: "The Third Plague: Lice (Psa. 105:31)" },
      { verse: 20, heading: "The Fourth Plague: Flies (Psa. 78:45; 105:31)" },
    ],
    9: [
      { verse: 1, heading: "The Fifth Plague: Murrain upon the Cattle (Psa. 78:50)" },
      { verse: 8, heading: "The Sixth Plague: Boils (Deut. 28:27)" },
      { verse: 13, heading: "The Seventh Plague: Hail (Psa. 78:47-48; 105:32)" },
    ],
    10: [
      { verse: 1, heading: "The Eighth Plague: Locusts (Psa. 78:46; 105:34)" },
      { verse: 21, heading: "The Ninth Plague: Darkness (Psa. 105:28)" },
    ],
    11: [
      { verse: 1, heading: "The Tenth Plague Foretold: Death of the Firstborn (Psa. 78:51; 105:36)" },
    ],
    12: [
      { verse: 1, heading: "The Passover Instituted (Lev. 23:5; Num. 9:1-5; Deut. 16:1-8; 1 Cor. 5:7)" },
      { verse: 29, heading: "The Tenth Plague: The Firstborn Slain (Psa. 78:51; 105:36; 136:10)" },
      { verse: 37, heading: "The Departure out of Egypt (Num. 33:3-5; Acts 7:36)" },
    ],
    13: [
      { verse: 1, heading: "The Firstborn Sanctified (Exod. 34:19-20; Num. 3:13; Luke 2:23)" },
      { verse: 17, heading: "The Pillar of Cloud and the Pillar of Fire (Exod. 14:19-20; Num. 14:14; Neh. 9:12)" },
    ],
    14: [
      { verse: 1, heading: "Pharaoh Pursueth Israel" },
      { verse: 13, heading: "Moses (Mashah) Stretcheth Out His Hand" },
      { verse: 21, heading: "The Crossing of the Red Sea (Psa. 66:6; 106:9-11; 136:13-15; Heb. 11:29)" },
    ],
    15: [
      { verse: 1, heading: "The Song of Moses (Mashah) and of Israel (Rev. 15:3)" },
      { verse: 20, heading: "The Song of Miriam" },
      { verse: 22, heading: "The Bitter Waters of Marah Made Sweet" },
    ],
    16: [
      { verse: 1, heading: "The Giving of Manna and Quails (Num. 11:7-9; Psa. 78:24-25; John 6:31)" },
    ],
    17: [
      { verse: 1, heading: "Water from the Rock at Horeb (Num. 20:2-13; Psa. 78:15-16; 1 Cor. 10:4)" },
      { verse: 8, heading: "The Battle with Amalek (Deut. 25:17-19; 1 Sam. 15:2)" },
    ],
    18: [
      { verse: 1, heading: "Jethro's Visit and Counsel to Moses (Mashah) (Deut. 1:9-18)" },
    ],
    19: [
      { verse: 1, heading: "Israel at Mount Sinai (Deut. 4:10-13; Heb. 12:18-20)" },
      { verse: 16, heading: "Yahawah Descendeth upon the Mount" },
    ],
    20: [
      { verse: 1, heading: "The Ten Commandments (Deut. 5:6-21; Matt. 19:18-19; Rom. 13:9)" },
      { verse: 18, heading: "The People Fear (Deut. 5:22-27; Heb. 12:18-19)" },
      { verse: 22, heading: "Laws Concerning Idolatry and the Altar" },
    ],
    21: [
      { verse: 1, heading: "Laws Concerning Servants (Deut. 15:12-18)" },
      { verse: 12, heading: "Laws Concerning Violence" },
    ],
    22: [
      { verse: 1, heading: "Laws Concerning Theft and Restitution" },
      { verse: 16, heading: "Laws of Social Responsibility" },
    ],
    23: [
      { verse: 1, heading: "Laws Concerning Justice and Mercy" },
      { verse: 14, heading: "The Three Annual Feasts (Exod. 34:18-23; Deut. 16:1-17)" },
      { verse: 20, heading: "The Angel Sent Before Israel (Exod. 33:2)" },
    ],
    24: [
      { verse: 1, heading: "The Covenant Confirmed by Blood (Heb. 9:19-20)" },
      { verse: 12, heading: "Moses (Mashah) on the Mount Forty Days (Exod. 34:28; Deut. 9:9)" },
    ],
    25: [
      { verse: 1, heading: "Offerings for the Tabernacle (Exod. 35:4-9)" },
      { verse: 10, heading: "The Ark of the Testimony (Exod. 37:1-9; Heb. 9:4)" },
      { verse: 23, heading: "The Table of Shewbread (Exod. 37:10-16; Lev. 24:5-6)" },
      { verse: 31, heading: "The Golden Candlestick (Exod. 37:17-24)" },
    ],
    26: [
      { verse: 1, heading: "The Tabernacle: Curtains, Boards, and Veil (Exod. 36:8-38)" },
    ],
    27: [
      { verse: 1, heading: "The Brasen Altar (Exod. 38:1-7)" },
      { verse: 9, heading: "The Court of the Tabernacle (Exod. 38:9-20)" },
      { verse: 20, heading: "The Oil for the Lamp (Lev. 24:2-4)" },
    ],
    28: [
      { verse: 1, heading: "The Priestly Garments of Aaron (Aharawan) and His Sons (Exod. 39:1-31)" },
      { verse: 15, heading: "The Breastplate of Judgment" },
      { verse: 31, heading: "The Robe of the Ephod" },
    ],
    29: [
      { verse: 1, heading: "The Consecration of Aaron (Aharawan) and His Sons (Lev. 8)" },
      { verse: 38, heading: "The Continual Burnt Offering (Num. 28:3-8)" },
    ],
    30: [
      { verse: 1, heading: "The Altar of Incense (Exod. 37:25-28; Luke 1:10; Rev. 8:3)" },
      { verse: 11, heading: "The Atonement Money (Matt. 17:24)" },
      { verse: 17, heading: "The Brasen Laver (Exod. 38:8)" },
      { verse: 22, heading: "The Holy Anointing Oil and the Incense" },
    ],
    31: [
      { verse: 1, heading: "Bezaleel and Aholiab Called (Exod. 35:30-35)" },
      { verse: 12, heading: "The Sabbath a Sign of the Covenant (Exod. 35:2-3; Ezek. 20:12)" },
      { verse: 18, heading: "The Two Tables of Testimony (Exod. 32:15-16; 34:1; Deut. 9:10)" },
    ],
    32: [
      { verse: 1, heading: "The Golden Calf (Deut. 9:7-21; Acts 7:39-41; 1 Cor. 10:7)" },
      { verse: 15, heading: "Moses (Mashah) Breaketh the Tables" },
      { verse: 30, heading: "Moses (Mashah) Intercedeth for Israel (Deut. 9:25-29)" },
    ],
    33: [
      { verse: 1, heading: "Yahawah Commandeth Israel to Depart from Sinai" },
      { verse: 7, heading: "The Tabernacle of the Congregation" },
      { verse: 12, heading: "Moses (Mashah) Desireth to See the Glory of Yahawah" },
    ],
    34: [
      { verse: 1, heading: "The Second Tables of Stone (Deut. 10:1-4)" },
      { verse: 5, heading: "Yahawah Proclaimeth His Name (Exod. 33:19; Num. 14:18; Psa. 86:15)" },
      { verse: 10, heading: "The Covenant Renewed" },
      { verse: 29, heading: "The Shining Face of Moses (Mashah) (2 Cor. 3:7-16)" },
    ],
    35: [
      { verse: 1, heading: "Sabbath Regulations" },
      { verse: 4, heading: "Freewill Offerings for the Tabernacle (Exod. 25:1-7)" },
      { verse: 30, heading: "The Workmen Called: Bezaleel and Aholiab" },
    ],
    36: [
      { verse: 1, heading: "The Building of the Tabernacle" },
    ],
    37: [
      { verse: 1, heading: "The Making of the Ark, the Table, and the Candlestick" },
    ],
    38: [
      { verse: 1, heading: "The Brasen Altar, the Laver, and the Court (Exod. 27:1-19)" },
      { verse: 21, heading: "The Sum of the Tabernacle's Metals" },
    ],
    39: [
      { verse: 1, heading: "The Making of the Priestly Garments (Exod. 28)" },
      { verse: 32, heading: "The Work of the Tabernacle Finished" },
    ],
    40: [
      { verse: 1, heading: "The Tabernacle Reared Up and Anointed" },
      { verse: 34, heading: "The Glory of Yahawah Filleth the Tabernacle (1 Kgs. 8:10-11; 2 Chr. 5:13-14)" },
    ],
  },
  3: { // Leviticus
    1: [{ verse: 1, heading: "The Law of the Burnt Offering (Lev. 6:8-13)" }],
    2: [{ verse: 1, heading: "The Law of the Meat Offering (Lev. 6:14-18)" }],
    3: [{ verse: 1, heading: "The Law of the Peace Offering (Lev. 7:11-34)" }],
    4: [{ verse: 1, heading: "The Law of the Sin Offering (Lev. 6:24-30; Heb. 13:11)" }],
    5: [
      { verse: 1, heading: "The Trespass Offering (Lev. 7:1-7)" },
      { verse: 14, heading: "Trespasses Against Yahawah" },
    ],
    6: [
      { verse: 1, heading: "Trespasses Against a Neighbour (Num. 5:5-8)" },
      { verse: 8, heading: "The Law of the Burnt Offering Continued" },
      { verse: 14, heading: "The Law of the Meat Offering" },
      { verse: 24, heading: "The Law of the Sin Offering" },
    ],
    7: [
      { verse: 1, heading: "The Law of the Trespass Offering" },
      { verse: 11, heading: "The Law of the Peace Offering" },
      { verse: 28, heading: "The Priest's Portion" },
    ],
    8: [
      { verse: 1, heading: "The Consecration of Aaron (Aharawan) and His Sons (Exod. 29)" },
    ],
    9: [
      { verse: 1, heading: "The First Offerings of Aaron (Aharawan)" },
      { verse: 23, heading: "The Glory of Yahawah Appeareth" },
    ],
    10: [
      { verse: 1, heading: "The Death of Nadab and Abihu (Num. 3:4; 26:61)" },
      { verse: 8, heading: "Statutes for the Priests" },
    ],
    11: [
      { verse: 1, heading: "Clean and Unclean Animals (Deut. 14:3-20; Acts 10:12-15)" },
      { verse: 24, heading: "Laws of Uncleanness by Carcases" },
    ],
    12: [{ verse: 1, heading: "Purification After Childbirth (Luke 2:22)" }],
    13: [{ verse: 1, heading: "The Law of Leprosy: Diagnosis (Matt. 8:2-4; Luke 17:14)" }],
    14: [
      { verse: 1, heading: "The Law of Cleansing the Leper (Matt. 8:4; Mark 1:44; Luke 5:14)" },
      { verse: 33, heading: "Leprosy in a House" },
    ],
    15: [{ verse: 1, heading: "Laws Concerning Bodily Issues" }],
    16: [
      { verse: 1, heading: "The Day of Atonement (Lev. 23:26-32; Num. 29:7-11; Heb. 9:7-12)" },
      { verse: 20, heading: "The Scapegoat" },
    ],
    17: [
      { verse: 1, heading: "The Eating of Blood Forbidden (Gen. 9:4; Deut. 12:16, 23; Acts 15:29)" },
    ],
    18: [{ verse: 1, heading: "Unlawful Marriages and Relations (1 Cor. 5:1)" }],
    19: [
      { verse: 1, heading: "Laws of Holiness and Justice — Ye Shall Be Holy (1 Pet. 1:15-16)" },
      { verse: 18, heading: "Love Thy Neighbour as Thyself (Matt. 19:19; 22:39; Rom. 13:9; Gal. 5:14; James 2:8)" },
    ],
    20: [{ verse: 1, heading: "Penalties for Disobedience and Abominations" }],
    21: [{ verse: 1, heading: "Regulations for the Priests (Ezek. 44:25)" }],
    22: [
      { verse: 1, heading: "Holy Things and Holy Offerings" },
      { verse: 17, heading: "Offerings Without Blemish (Deut. 15:21; 17:1; Mal. 1:8)" },
    ],
    23: [
      { verse: 1, heading: "The Feasts of Yahawah (Deut. 16)" },
      { verse: 3, heading: "The Sabbath" },
      { verse: 4, heading: "The Passover and Unleavened Bread (Exod. 12:1-20; Num. 28:16-25; Deut. 16:1-8)" },
      { verse: 9, heading: "The Feast of Firstfruits (1 Cor. 15:20)" },
      { verse: 15, heading: "The Feast of Weeks — Pentecost (Exod. 34:22; Num. 28:26-31; Deut. 16:9-12; Acts 2:1)" },
      { verse: 23, heading: "The Feast of Trumpets (Num. 29:1-6)" },
      { verse: 26, heading: "The Day of Atonement (Lev. 16; Num. 29:7-11)" },
      { verse: 33, heading: "The Feast of Tabernacles (Num. 29:12-40; Deut. 16:13-15; John 7:2)" },
    ],
    24: [
      { verse: 1, heading: "The Oil for the Lamps and the Shewbread (Exod. 27:20-21; 25:30)" },
      { verse: 10, heading: "The Blasphemer Stoned" },
    ],
    25: [
      { verse: 1, heading: "The Sabbatical Year (Exod. 23:10-11; Deut. 15:1-11)" },
      { verse: 8, heading: "The Year of Jubilee" },
      { verse: 25, heading: "Redemption of Property and Persons" },
    ],
    26: [
      { verse: 1, heading: "Blessings for Obedience (Deut. 7:12-24; 28:1-14)" },
      { verse: 14, heading: "Punishments for Disobedience (Deut. 28:15-68)" },
      { verse: 40, heading: "Repentance and Restoration (Deut. 30:1-10; 1 Kgs. 8:33-34)" },
    ],
    27: [{ verse: 1, heading: "Laws Concerning Vows and Tithes (Deut. 23:21-23)" }],
  },
  39: { // Matthew
    1: [
      { verse: 1, heading: "The Genealogy of Yahawashi the Messiah (Luke 3:23-38)" },
      { verse: 18, heading: "The Birth of Yahawashi the Messiah (Luke 2:1-7)" },
    ],
    2: [
      { verse: 1, heading: "The Visit of the Wise Men" },
      { verse: 13, heading: "The Flight into Egypt" },
      { verse: 16, heading: "Herod Slayeth the Children (Jer. 31:15)" },
      { verse: 19, heading: "The Return to Nazareth" },
    ],
    3: [
      { verse: 1, heading: "The Ministry of John the Baptist (Mark 1:1-8; Luke 3:1-18; John 1:19-28)" },
      { verse: 13, heading: "The Baptism of Yahawashi (Mark 1:9-11; Luke 3:21-22; John 1:32-34)" },
    ],
    4: [
      { verse: 1, heading: "The Temptation of Yahawashi (Mark 1:12-13; Luke 4:1-13)" },
      { verse: 12, heading: "Yahawashi Beginneth His Ministry in Galilee (Mark 1:14-15; Luke 4:14-15)" },
      { verse: 18, heading: "The Calling of the First Disciples (Mark 1:16-20; Luke 5:1-11)" },
      { verse: 23, heading: "Yahawashi Healeth and Teacheth Throughout Galilee (Mark 1:35-39; Luke 4:42-44)" },
    ],
    5: [
      { verse: 1, heading: "The Sermon on the Mount (Luke 6:20-49)" },
      { verse: 3, heading: "The Beatitudes (Luke 6:20-23)" },
      { verse: 13, heading: "The Salt of the Earth and the Light of the World (Mark 9:50; Luke 14:34-35)" },
      { verse: 17, heading: "Yahawashi and the Law (Luke 16:17; Rom. 3:31)" },
      { verse: 21, heading: "Teaching on Anger and Reconciliation (1 John 3:15)" },
      { verse: 27, heading: "Teaching on Adultery (Exod. 20:14; Deut. 5:18)" },
      { verse: 31, heading: "Teaching on Divorce (Matt. 19:9; Mark 10:11-12; Luke 16:18)" },
      { verse: 33, heading: "Teaching on Oaths (James 5:12)" },
      { verse: 38, heading: "Teaching on Retaliation (Luke 6:29-30)" },
      { verse: 43, heading: "Love Your Enemies (Luke 6:27-28, 32-36)" },
    ],
    6: [
      { verse: 1, heading: "Teaching on Almsgiving" },
      { verse: 5, heading: "Teaching on Prayer (Luke 11:1-4)" },
      { verse: 9, heading: "The Model Prayer (Luke 11:2-4)" },
      { verse: 16, heading: "Teaching on Fasting" },
      { verse: 19, heading: "Treasures in Heaven (Luke 12:33-34)" },
      { verse: 25, heading: "Take No Thought for Your Life (Luke 12:22-31)" },
    ],
    7: [
      { verse: 1, heading: "Judge Not (Luke 6:37-42)" },
      { verse: 7, heading: "Ask, Seek, Knock (Luke 11:9-13)" },
      { verse: 12, heading: "The Golden Rule (Luke 6:31)" },
      { verse: 13, heading: "The Strait Gate and the Narrow Way (Luke 13:24)" },
      { verse: 15, heading: "Beware of False Prophets (Luke 6:43-44)" },
      { verse: 21, heading: "Not Every One That Saith Lord, Lord (Luke 6:46; 13:25-27)" },
      { verse: 24, heading: "The Wise Man and the Foolish Man (Luke 6:47-49)" },
    ],
    8: [
      { verse: 1, heading: "A Leper Cleansed (Mark 1:40-45; Luke 5:12-16)" },
      { verse: 5, heading: "The Centurion's Servant Healed (Luke 7:1-10; John 4:46-54)" },
      { verse: 14, heading: "Peter's Wife's Mother Healed; Many Others (Mark 1:29-34; Luke 4:38-41)" },
      { verse: 18, heading: "The Cost of Following Yahawashi (Luke 9:57-62)" },
      { verse: 23, heading: "Yahawashi Calmeth the Tempest (Mark 4:35-41; Luke 8:22-25)" },
      { verse: 28, heading: "The Gadarene Demoniacs (Mark 5:1-20; Luke 8:26-39)" },
    ],
    9: [
      { verse: 1, heading: "A Paralytic Healed (Mark 2:1-12; Luke 5:17-26)" },
      { verse: 9, heading: "The Calling of Matthew (Mark 2:13-17; Luke 5:27-32)" },
      { verse: 14, heading: "The Question About Fasting (Mark 2:18-22; Luke 5:33-39)" },
      { verse: 18, heading: "Jairus' Daughter and the Woman with an Issue of Blood (Mark 5:21-43; Luke 8:40-56)" },
      { verse: 27, heading: "Two Blind Men Healed" },
      { verse: 35, heading: "The Harvest Is Plenteous (Luke 10:2)" },
    ],
    10: [
      { verse: 1, heading: "The Twelve Apostles Sent Forth (Mark 3:13-19; 6:7-13; Luke 6:12-16; 9:1-6)" },
      { verse: 16, heading: "Persecution Foretold (Mark 13:9-13; Luke 21:12-17)" },
      { verse: 26, heading: "Fear Not Them Which Kill the Body (Luke 12:2-9)" },
      { verse: 34, heading: "Yahawashi Bringeth Not Peace, but a Sword (Luke 12:51-53)" },
    ],
    11: [
      { verse: 1, heading: "John the Baptist Sendeth to Yahawashi (Luke 7:18-35)" },
      { verse: 20, heading: "Woe unto the Unrepentant Cities (Luke 10:13-15)" },
      { verse: 25, heading: "Come unto Me, All Ye That Labour" },
    ],
    12: [
      { verse: 1, heading: "Lord of the Sabbath (Mark 2:23-28; Luke 6:1-5)" },
      { verse: 9, heading: "A Withered Hand Healed on the Sabbath (Mark 3:1-6; Luke 6:6-11)" },
      { verse: 22, heading: "A House Divided Against Itself (Mark 3:22-30; Luke 11:14-23)" },
      { verse: 38, heading: "The Sign of Jonah (Luke 11:29-32)" },
      { verse: 46, heading: "The Mother and Brethren of Yahawashi (Mark 3:31-35; Luke 8:19-21)" },
    ],
    13: [
      { verse: 1, heading: "The Parable of the Sower (Mark 4:1-20; Luke 8:4-15)" },
      { verse: 24, heading: "The Parable of the Tares" },
      { verse: 31, heading: "The Parables of the Mustard Seed and the Leaven (Mark 4:30-32; Luke 13:18-21)" },
      { verse: 44, heading: "The Parables of the Hid Treasure, the Pearl, and the Net" },
      { verse: 53, heading: "Yahawashi Rejected at Nazareth (Mark 6:1-6; Luke 4:16-30)" },
    ],
    14: [
      { verse: 1, heading: "The Death of John the Baptist (Mark 6:14-29; Luke 9:7-9)" },
      { verse: 13, heading: "The Feeding of the Five Thousand (Mark 6:30-44; Luke 9:10-17; John 6:1-14)" },
      { verse: 22, heading: "Yahawashi Walketh on the Sea (Mark 6:45-52; John 6:15-21)" },
    ],
    15: [
      { verse: 1, heading: "The Tradition of the Elders (Mark 7:1-23)" },
      { verse: 10, heading: "That Which Defileth a Man (Mark 7:14-23)" },
      { verse: 21, heading: "The Canaanitish Woman's Faith (Mark 7:24-30)" },
      { verse: 32, heading: "The Feeding of the Four Thousand (Mark 8:1-10)" },
    ],
    16: [
      { verse: 1, heading: "The Pharisees Seek a Sign (Mark 8:11-13; Luke 12:54-56)" },
      { verse: 5, heading: "The Leaven of the Pharisees and Sadducees (Mark 8:14-21)" },
      { verse: 13, heading: "Peter's Confession of the Messiah (Mark 8:27-30; Luke 9:18-21)" },
      { verse: 21, heading: "Yahawashi Foretelleth His Death and Resurrection (Mark 8:31-33; Luke 9:22)" },
      { verse: 24, heading: "Take Up Thy Cross (Mark 8:34-38; Luke 9:23-27)" },
    ],
    17: [
      { verse: 1, heading: "The Transfiguration (Mark 9:2-13; Luke 9:28-36; 2 Pet. 1:16-18)" },
      { verse: 14, heading: "A Lunatic Boy Healed (Mark 9:14-29; Luke 9:37-43)" },
      { verse: 22, heading: "Yahawashi Again Foretelleth His Death (Mark 9:30-32; Luke 9:43-45)" },
      { verse: 24, heading: "The Tribute Money" },
    ],
    18: [
      { verse: 1, heading: "Who Is Greatest in the Kingdom? (Mark 9:33-37; Luke 9:46-48)" },
      { verse: 7, heading: "Woe unto the World Because of Offences (Mark 9:42-48; Luke 17:1-2)" },
      { verse: 10, heading: "The Parable of the Lost Sheep (Luke 15:3-7)" },
      { verse: 15, heading: "If Thy Brother Trespass Against Thee (Luke 17:3-4)" },
      { verse: 21, heading: "The Parable of the Unmerciful Servant" },
    ],
    19: [
      { verse: 1, heading: "Teaching on Divorce (Mark 10:1-12)" },
      { verse: 13, heading: "Yahawashi Blesseth the Little Children (Mark 10:13-16; Luke 18:15-17)" },
      { verse: 16, heading: "The Rich Young Man (Mark 10:17-31; Luke 18:18-30)" },
    ],
    20: [
      { verse: 1, heading: "The Parable of the Labourers in the Vineyard" },
      { verse: 17, heading: "Yahawashi Again Foretelleth His Death (Mark 10:32-34; Luke 18:31-34)" },
      { verse: 20, heading: "The Request of Zebedee's Sons (Mark 10:35-45)" },
      { verse: 29, heading: "Two Blind Men Healed Near Jericho (Mark 10:46-52; Luke 18:35-43)" },
    ],
    21: [
      { verse: 1, heading: "The Triumphal Entry into Jerusalem (Mark 11:1-11; Luke 19:28-40; John 12:12-19)" },
      { verse: 12, heading: "The Cleansing of the Temple (Mark 11:15-19; Luke 19:45-48; John 2:13-17)" },
      { verse: 18, heading: "The Barren Fig Tree Cursed (Mark 11:12-14, 20-24)" },
      { verse: 23, heading: "The Authority of Yahawashi Questioned (Mark 11:27-33; Luke 20:1-8)" },
      { verse: 28, heading: "The Parable of the Two Sons" },
      { verse: 33, heading: "The Parable of the Wicked Husbandmen (Mark 12:1-12; Luke 20:9-19)" },
    ],
    22: [
      { verse: 1, heading: "The Parable of the Marriage Feast (Luke 14:15-24)" },
      { verse: 15, heading: "Render unto Caesar (Mark 12:13-17; Luke 20:20-26)" },
      { verse: 23, heading: "The Sadducees and the Resurrection (Mark 12:18-27; Luke 20:27-40)" },
      { verse: 34, heading: "The Great Commandment (Mark 12:28-34)" },
      { verse: 41, heading: "Whose Son Is the Messiah? (Mark 12:35-37; Luke 20:41-44)" },
    ],
    23: [
      { verse: 1, heading: "Woes unto the Scribes and Pharisees (Mark 12:38-40; Luke 11:37-54; 20:45-47)" },
      { verse: 37, heading: "Yahawashi Lamenteth over Jerusalem (Luke 13:34-35)" },
    ],
    24: [
      { verse: 1, heading: "Yahawashi Foretelleth the Destruction of the Temple (Mark 13:1-37; Luke 21:5-36)" },
      { verse: 4, heading: "Signs of the End of the Age (Mark 13:3-13; Luke 21:7-19)" },
      { verse: 15, heading: "The Abomination of Desolation (Dan. 9:27; 12:11; Mark 13:14-23)" },
      { verse: 29, heading: "The Coming of the Son of Man (Mark 13:24-27; Luke 21:25-28; Rev. 1:7)" },
      { verse: 36, heading: "No Man Knoweth the Day nor the Hour (Mark 13:32-37; Acts 1:7; 1 Thess. 5:1-2)" },
      { verse: 45, heading: "The Faithful and Wise Servant (Luke 12:42-48)" },
    ],
    25: [
      { verse: 1, heading: "The Parable of the Ten Virgins" },
      { verse: 14, heading: "The Parable of the Talents (Luke 19:11-27)" },
      { verse: 31, heading: "The Judgment of the Nations" },
    ],
    26: [
      { verse: 1, heading: "The Conspiracy Against Yahawashi (Mark 14:1-2; Luke 22:1-2; John 11:45-53)" },
      { verse: 6, heading: "The Anointing at Bethany (Mark 14:3-9; John 12:1-8)" },
      { verse: 14, heading: "Judas Covenanteth to Betray Yahawashi (Mark 14:10-11; Luke 22:3-6)" },
      { verse: 17, heading: "The Last Supper (Mark 14:12-26; Luke 22:7-23; John 13:21-30; 1 Cor. 11:23-26)" },
      { verse: 36, heading: "The Agony in the Garden of Gethsemane (Mark 14:32-42; Luke 22:39-46)" },
      { verse: 47, heading: "The Betrayal and Arrest (Mark 14:43-52; Luke 22:47-53; John 18:1-12)" },
      { verse: 57, heading: "Yahawashi Before the High Priest (Mark 14:53-65; Luke 22:54, 63-71; John 18:12-24)" },
      { verse: 69, heading: "Peter's Denial (Mark 14:66-72; Luke 22:55-62; John 18:15-18, 25-27)" },
    ],
    27: [
      { verse: 1, heading: "Yahawashi Delivered to Pontius Pilate (Mark 15:1; Luke 23:1; John 18:28)" },
      { verse: 3, heading: "The Death of Judas (Acts 1:18-19)" },
      { verse: 11, heading: "Yahawashi Before Pilate (Mark 15:2-15; Luke 23:2-25; John 18:29–19:16)" },
      { verse: 27, heading: "The Soldiers Mock Yahawashi (Mark 15:16-20; John 19:2-3)" },
      { verse: 32, heading: "The Crucifixion (Mark 15:21-32; Luke 23:26-43; John 19:17-27)" },
      { verse: 45, heading: "The Death of Yahawashi (Mark 15:33-41; Luke 23:44-49; John 19:28-37)" },
      { verse: 57, heading: "The Burial of Yahawashi (Mark 15:42-47; Luke 23:50-56; John 19:38-42)" },
      { verse: 62, heading: "The Guard at the Sepulchre" },
    ],
    28: [
      { verse: 1, heading: "The Resurrection (Mark 16:1-8; Luke 24:1-12; John 20:1-10)" },
      { verse: 11, heading: "The Report of the Watch" },
      { verse: 16, heading: "The Great Commission (Mark 16:15-18; Luke 24:44-49; Acts 1:8)" },
    ],
  },
  40: { // Mark
    1: [
      { verse: 1, heading: "The Ministry of John the Baptist (Matt. 3:1-12; Luke 3:1-18; John 1:19-28)" },
      { verse: 9, heading: "The Baptism of Yahawashi (Matt. 3:13-17; Luke 3:21-22)" },
      { verse: 12, heading: "The Temptation (Matt. 4:1-11; Luke 4:1-13)" },
      { verse: 14, heading: "Yahawashi Beginneth His Ministry in Galilee (Matt. 4:12-17; Luke 4:14-15)" },
      { verse: 16, heading: "The First Disciples Called (Matt. 4:18-22; Luke 5:1-11)" },
      { verse: 21, heading: "A Man with an Unclean Spirit Healed (Luke 4:31-37)" },
      { verse: 29, heading: "Peter's Wife's Mother and Many Others Healed (Matt. 8:14-17; Luke 4:38-41)" },
      { verse: 40, heading: "A Leper Cleansed (Matt. 8:1-4; Luke 5:12-16)" },
    ],
    2: [
      { verse: 1, heading: "A Man Sick of the Palsy Healed (Matt. 9:1-8; Luke 5:17-26)" },
      { verse: 13, heading: "The Calling of Levi (Matt. 9:9-13; Luke 5:27-32)" },
      { verse: 18, heading: "The Question About Fasting (Matt. 9:14-17; Luke 5:33-39)" },
      { verse: 23, heading: "The Son of Man Is Lord Also of the Sabbath (Matt. 12:1-8; Luke 6:1-5)" },
    ],
    3: [
      { verse: 1, heading: "A Withered Hand Healed on the Sabbath (Matt. 12:9-14; Luke 6:6-11)" },
      { verse: 7, heading: "Great Multitudes Follow Yahawashi" },
      { verse: 13, heading: "The Twelve Chosen (Matt. 10:1-4; Luke 6:12-16)" },
      { verse: 20, heading: "A House Divided Cannot Stand (Matt. 12:22-32; Luke 11:14-23)" },
      { verse: 31, heading: "The Mother and Brethren of Yahawashi (Matt. 12:46-50; Luke 8:19-21)" },
    ],
    4: [
      { verse: 1, heading: "The Parable of the Sower (Matt. 13:1-23; Luke 8:4-15)" },
      { verse: 21, heading: "A Candle Under a Bushel (Luke 8:16-18)" },
      { verse: 26, heading: "The Parable of the Seed Growing Secretly" },
      { verse: 30, heading: "The Parable of the Mustard Seed (Matt. 13:31-32; Luke 13:18-19)" },
      { verse: 35, heading: "Yahawashi Calmeth the Tempest (Matt. 8:23-27; Luke 8:22-25)" },
    ],
    5: [
      { verse: 1, heading: "The Gadarene Demoniac Healed (Matt. 8:28-34; Luke 8:26-39)" },
      { verse: 21, heading: "Jairus' Daughter and the Woman with an Issue of Blood (Matt. 9:18-26; Luke 8:40-56)" },
    ],
    6: [
      { verse: 1, heading: "Yahawashi Rejected at Nazareth (Matt. 13:53-58; Luke 4:16-30)" },
      { verse: 7, heading: "The Twelve Sent Out (Matt. 10:1, 5-15; Luke 9:1-6)" },
      { verse: 14, heading: "The Death of John the Baptist (Matt. 14:1-12; Luke 9:7-9)" },
      { verse: 30, heading: "The Feeding of the Five Thousand (Matt. 14:13-21; Luke 9:10-17; John 6:1-14)" },
      { verse: 45, heading: "Yahawashi Walketh on the Sea (Matt. 14:22-33; John 6:15-21)" },
    ],
    7: [
      { verse: 1, heading: "The Tradition of the Elders (Matt. 15:1-9)" },
      { verse: 14, heading: "That Which Defileth a Man (Matt. 15:10-20)" },
      { verse: 24, heading: "The Syrophenician Woman's Faith (Matt. 15:21-28)" },
      { verse: 31, heading: "A Deaf Man Healed" },
    ],
    8: [
      { verse: 1, heading: "The Feeding of the Four Thousand (Matt. 15:32-39)" },
      { verse: 11, heading: "The Pharisees Seek a Sign (Matt. 16:1-4)" },
      { verse: 14, heading: "The Leaven of the Pharisees (Matt. 16:5-12)" },
      { verse: 22, heading: "A Blind Man Healed at Bethsaida" },
      { verse: 27, heading: "Peter's Confession (Matt. 16:13-20; Luke 9:18-21)" },
      { verse: 31, heading: "Yahawashi Foretelleth His Death (Matt. 16:21-23; Luke 9:22)" },
      { verse: 34, heading: "Take Up Thy Cross (Matt. 16:24-28; Luke 9:23-27)" },
    ],
    9: [
      { verse: 2, heading: "The Transfiguration (Matt. 17:1-13; Luke 9:28-36)" },
      { verse: 14, heading: "A Boy with an Unclean Spirit (Matt. 17:14-21; Luke 9:37-43)" },
      { verse: 30, heading: "Yahawashi Again Foretelleth His Death (Matt. 17:22-23; Luke 9:43-45)" },
      { verse: 33, heading: "Who Is the Greatest? (Matt. 18:1-5; Luke 9:46-48)" },
      { verse: 42, heading: "Offences (Matt. 18:6-9; Luke 17:1-2)" },
    ],
    10: [
      { verse: 1, heading: "Teaching on Divorce (Matt. 19:1-12)" },
      { verse: 13, heading: "Yahawashi Blesseth the Children (Matt. 19:13-15; Luke 18:15-17)" },
      { verse: 17, heading: "The Rich Young Man (Matt. 19:16-30; Luke 18:18-30)" },
      { verse: 32, heading: "Yahawashi Again Foretelleth His Death (Matt. 20:17-19; Luke 18:31-34)" },
      { verse: 35, heading: "The Request of James and John (Matt. 20:20-28)" },
      { verse: 46, heading: "Blind Bartimaeus Healed (Matt. 20:29-34; Luke 18:35-43)" },
    ],
    11: [
      { verse: 1, heading: "The Triumphal Entry (Matt. 21:1-11; Luke 19:28-40; John 12:12-19)" },
      { verse: 12, heading: "The Fig Tree Cursed (Matt. 21:18-22)" },
      { verse: 15, heading: "The Cleansing of the Temple (Matt. 21:12-17; Luke 19:45-48; John 2:13-17)" },
      { verse: 27, heading: "The Authority of Yahawashi Questioned (Matt. 21:23-27; Luke 20:1-8)" },
    ],
    12: [
      { verse: 1, heading: "The Parable of the Wicked Husbandmen (Matt. 21:33-46; Luke 20:9-19)" },
      { verse: 13, heading: "Render unto Caesar (Matt. 22:15-22; Luke 20:20-26)" },
      { verse: 18, heading: "The Sadducees and the Resurrection (Matt. 22:23-33; Luke 20:27-40)" },
      { verse: 28, heading: "The Great Commandment (Matt. 22:34-40)" },
      { verse: 35, heading: "Whose Son Is the Messiah? (Matt. 22:41-46; Luke 20:41-44)" },
      { verse: 38, heading: "Beware of the Scribes (Matt. 23:1-36; Luke 20:45-47)" },
      { verse: 41, heading: "The Widow's Two Mites (Luke 21:1-4)" },
    ],
    13: [
      { verse: 1, heading: "Yahawashi Foretelleth the Destruction of the Temple (Matt. 24:1-2; Luke 21:5-6)" },
      { verse: 3, heading: "Signs of the End (Matt. 24:3-14; Luke 21:7-19)" },
      { verse: 14, heading: "The Abomination of Desolation (Matt. 24:15-28; Dan. 9:27; Luke 21:20-24)" },
      { verse: 24, heading: "The Coming of the Son of Man (Matt. 24:29-31; Luke 21:25-28)" },
      { verse: 32, heading: "No Man Knoweth the Day nor the Hour (Matt. 24:36-44)" },
    ],
    14: [
      { verse: 1, heading: "The Conspiracy Against Yahawashi (Matt. 26:1-5; Luke 22:1-2)" },
      { verse: 3, heading: "The Anointing at Bethany (Matt. 26:6-13; John 12:1-8)" },
      { verse: 10, heading: "Judas Covenanteth to Betray (Matt. 26:14-16; Luke 22:3-6)" },
      { verse: 12, heading: "The Last Supper (Matt. 26:17-30; Luke 22:7-23; 1 Cor. 11:23-26)" },
      { verse: 32, heading: "The Agony in Gethsemane (Matt. 26:36-46; Luke 22:39-46)" },
      { verse: 43, heading: "The Betrayal and Arrest (Matt. 26:47-56; Luke 22:47-53; John 18:1-12)" },
      { verse: 53, heading: "Yahawashi Before the High Priest (Matt. 26:57-68; Luke 22:54, 63-71; John 18:12-24)" },
      { verse: 66, heading: "Peter's Denial (Matt. 26:69-75; Luke 22:55-62; John 18:15-18, 25-27)" },
    ],
    15: [
      { verse: 1, heading: "Yahawashi Before Pilate (Matt. 27:1-2, 11-26; Luke 23:1-25; John 18:28–19:16)" },
      { verse: 6, heading: "Barabbas Released" },
      { verse: 16, heading: "The Soldiers Mock Yahawashi (Matt. 27:27-31; John 19:2-3)" },
      { verse: 21, heading: "The Crucifixion (Matt. 27:32-44; Luke 23:26-43; John 19:17-27)" },
      { verse: 33, heading: "The Death of Yahawashi (Matt. 27:45-56; Luke 23:44-49; John 19:28-37)" },
      { verse: 42, heading: "The Burial (Matt. 27:57-61; Luke 23:50-56; John 19:38-42)" },
    ],
    16: [
      { verse: 1, heading: "The Resurrection (Matt. 28:1-10; Luke 24:1-12; John 20:1-10)" },
      { verse: 9, heading: "Yahawashi Appeareth After the Resurrection (Luke 24:13-43; John 20:11-23)" },
      { verse: 14, heading: "The Great Commission (Matt. 28:16-20)" },
      { verse: 19, heading: "The Ascension (Luke 24:50-53; Acts 1:9-11)" },
    ],
  },
  42: { // John
    1: [
      { verse: 1, heading: "In the Beginning Was the Word (Gen. 1:1; 1 John 1:1; Rev. 19:13)" },
      { verse: 6, heading: "The Witness of John the Baptist (Matt. 3:1-12; Mark 1:1-8; Luke 3:1-18)" },
      { verse: 14, heading: "The Word Made Flesh (1 Tim. 3:16; Heb. 2:14)" },
      { verse: 19, heading: "John's Testimony: I Am Not the Messiah (Matt. 3:11; Mark 1:7-8; Luke 3:15-17)" },
      { verse: 29, heading: "Behold the Lamb of God (Ahlahayam) (John 1:36; Isa. 53:7; 1 Pet. 1:19; Rev. 5:6)" },
      { verse: 35, heading: "The First Disciples Follow Yahawashi" },
      { verse: 43, heading: "Philip and Nathanael Called" },
    ],
    2: [
      { verse: 1, heading: "The Marriage at Cana — Water Turned to Wine" },
      { verse: 13, heading: "Yahawashi Cleanseth the Temple (Matt. 21:12-13; Mark 11:15-17; Luke 19:45-46)" },
    ],
    3: [
      { verse: 1, heading: "Nicodemus — Ye Must Be Born Again (John 7:50; 19:39)" },
      { verse: 14, heading: "As Moses (Mashah) Lifted Up the Serpent (Num. 21:8-9)" },
      { verse: 16, heading: "For God (Ahlahayam) So Loved the World (Rom. 5:8; 1 John 4:9)" },
      { verse: 22, heading: "John the Baptist's Final Testimony" },
    ],
    4: [
      { verse: 1, heading: "The Woman of Samaria at the Well" },
      { verse: 27, heading: "The Fields Are White Already to Harvest" },
      { verse: 43, heading: "The Nobleman's Son Healed (Matt. 8:5-13; Luke 7:1-10)" },
    ],
    5: [
      { verse: 1, heading: "The Impotent Man Healed at the Pool of Bethesda" },
      { verse: 16, heading: "The Authority of the Son (John 3:35-36)" },
      { verse: 30, heading: "Witnesses Concerning Yahawashi" },
    ],
    6: [
      { verse: 1, heading: "The Feeding of the Five Thousand (Matt. 14:13-21; Mark 6:30-44; Luke 9:10-17)" },
      { verse: 16, heading: "Yahawashi Walketh on the Sea (Matt. 14:22-33; Mark 6:45-52)" },
      { verse: 22, heading: "I Am the Bread of Life (John 6:48, 51)" },
      { verse: 60, heading: "Many Disciples Go Back" },
      { verse: 66, heading: "Peter's Confession: Thou Art the Messiah (Matt. 16:16; Mark 8:29; Luke 9:20)" },
    ],
    7: [
      { verse: 1, heading: "Yahawashi at the Feast of Tabernacles (Lev. 23:34; Deut. 16:13)" },
      { verse: 14, heading: "Yahawashi Teacheth in the Temple" },
      { verse: 37, heading: "Rivers of Living Water (Isa. 55:1; 58:11; John 4:14)" },
      { verse: 40, heading: "Division Among the People Concerning Yahawashi" },
    ],
    8: [
      { verse: 1, heading: "The Woman Taken in Adultery" },
      { verse: 12, heading: "I Am the Light of the World (John 9:5; 12:46; Isa. 42:6)" },
      { verse: 31, heading: "The Truth Shall Make You Free" },
      { verse: 48, heading: "Before Abraham Was, I Am (Exod. 3:14; John 17:5; Col. 1:17)" },
    ],
    9: [
      { verse: 1, heading: "Yahawashi Healeth a Man Born Blind" },
      { verse: 13, heading: "The Pharisees Investigate the Healing" },
      { verse: 35, heading: "Spiritual Blindness" },
    ],
    10: [
      { verse: 1, heading: "I Am the Good Shepherd (Psa. 23:1; Isa. 40:11; Heb. 13:20; 1 Pet. 2:25)" },
      { verse: 22, heading: "I and My Father Are One (John 17:11, 22)" },
    ],
    11: [
      { verse: 1, heading: "The Sickness and Death of Lazarus" },
      { verse: 17, heading: "I Am the Resurrection and the Life (John 5:21; 6:39-40)" },
      { verse: 38, heading: "Yahawashi Raiseth Lazarus from the Dead" },
      { verse: 45, heading: "The Plot to Kill Yahawashi (Matt. 26:1-5; Mark 14:1-2; Luke 22:1-2)" },
    ],
    12: [
      { verse: 1, heading: "Mary Anointeth Yahawashi at Bethany (Matt. 26:6-13; Mark 14:3-9)" },
      { verse: 12, heading: "The Triumphal Entry (Matt. 21:1-11; Mark 11:1-11; Luke 19:28-40)" },
      { verse: 20, heading: "Certain Greeks Seek Yahawashi — The Hour Is Come" },
      { verse: 37, heading: "The Unbelief of the People (Isa. 53:1; 6:10; Rom. 10:16)" },
    ],
    13: [
      { verse: 1, heading: "Yahawashi Washeth the Disciples' Feet" },
      { verse: 18, heading: "Yahawashi Foretelleth His Betrayal (Matt. 26:20-25; Mark 14:17-21; Luke 22:21-23)" },
      { verse: 31, heading: "A New Commandment: Love One Another (John 15:12, 17; 1 John 3:23; 2 John 1:5)" },
      { verse: 36, heading: "Peter's Denial Foretold (Matt. 26:31-35; Mark 14:27-31; Luke 22:31-34)" },
    ],
    14: [
      { verse: 1, heading: "I Am the Way, the Truth, and the Life (John 11:25; Heb. 10:19-20)" },
      { verse: 15, heading: "The Promise of the Comforter — The Holy Spirit (John 15:26; 16:7; Acts 1:4-5)" },
      { verse: 27, heading: "My Peace I Give unto You (John 16:33; Phil. 4:7)" },
    ],
    15: [
      { verse: 1, heading: "I Am the True Vine (Isa. 5:1-7)" },
      { verse: 9, heading: "Abide in My Love (John 14:15; 1 John 2:24)" },
      { verse: 18, heading: "The Hatred of the World (John 17:14; 1 John 3:13)" },
      { verse: 26, heading: "The Testimony of the Comforter (John 14:26; 16:7-14)" },
    ],
    16: [
      { verse: 1, heading: "The Work of the Holy Spirit (John 14:16-17, 26; 15:26)" },
      { verse: 16, heading: "Your Sorrow Shall Be Turned into Joy" },
      { verse: 25, heading: "Be of Good Cheer; I Have Overcome the World" },
    ],
    17: [
      { verse: 1, heading: "The High Priestly Prayer of Yahawashi" },
      { verse: 6, heading: "Yahawashi Prayeth for His Disciples" },
      { verse: 20, heading: "Yahawashi Prayeth for All Believers (Rom. 8:34; Heb. 7:25)" },
    ],
    18: [
      { verse: 1, heading: "The Betrayal and Arrest (Matt. 26:47-56; Mark 14:43-52; Luke 22:47-53)" },
      { verse: 12, heading: "Yahawashi Before the High Priest (Matt. 26:57-68; Mark 14:53-65; Luke 22:54)" },
      { verse: 15, heading: "Peter's Denial (Matt. 26:69-75; Mark 14:66-72; Luke 22:55-62)" },
      { verse: 28, heading: "Yahawashi Before Pilate (Matt. 27:11-26; Mark 15:1-15; Luke 23:1-25)" },
    ],
    19: [
      { verse: 1, heading: "Yahawashi Scourged and Crowned with Thorns (Matt. 27:27-31; Mark 15:16-20)" },
      { verse: 16, heading: "The Crucifixion (Matt. 27:32-44; Mark 15:21-32; Luke 23:26-43)" },
      { verse: 28, heading: "The Death of Yahawashi (Matt. 27:45-56; Mark 15:33-41; Luke 23:44-49)" },
      { verse: 38, heading: "The Burial of Yahawashi (Matt. 27:57-61; Mark 15:42-47; Luke 23:50-56)" },
    ],
    20: [
      { verse: 1, heading: "The Resurrection — The Empty Tomb (Matt. 28:1-10; Mark 16:1-8; Luke 24:1-12)" },
      { verse: 11, heading: "Yahawashi Appeareth to Mary Magdalene (Mark 16:9-11)" },
      { verse: 19, heading: "Yahawashi Appeareth to the Disciples (Luke 24:36-43)" },
      { verse: 24, heading: "Thomas Seeth and Believeth" },
    ],
    21: [
      { verse: 1, heading: "Yahawashi Appeareth at the Sea of Tiberias" },
      { verse: 15, heading: "Feed My Sheep (Acts 20:28; 1 Pet. 5:2)" },
      { verse: 20, heading: "The Beloved Disciple" },
    ],
  },
  65: { // Revelation
    1: [
      { verse: 1, heading: "The Revelation of Yahawashi the Messiah (Rev. 22:16)" },
      { verse: 4, heading: "John's Greeting to the Seven Assemblies" },
      { verse: 9, heading: "The Vision of the Son of Man (Dan. 7:13; 10:5-6)" },
    ],
    2: [
      { verse: 1, heading: "Unto the Assembly in Ephesus (Acts 19:1-41)" },
      { verse: 8, heading: "Unto the Assembly in Smyrna" },
      { verse: 12, heading: "Unto the Assembly in Pergamos" },
      { verse: 18, heading: "Unto the Assembly in Thyatira" },
    ],
    3: [
      { verse: 1, heading: "Unto the Assembly in Sardis" },
      { verse: 7, heading: "Unto the Assembly in Philadelphia" },
      { verse: 14, heading: "Unto the Assembly in Laodicea" },
    ],
    4: [
      { verse: 1, heading: "The Throne Set in Heaven (Isa. 6:1-4; Ezek. 1:26-28)" },
    ],
    5: [
      { verse: 1, heading: "The Book with Seven Seals and the Lamb (Rev. 6:1)" },
      { verse: 8, heading: "The Heavenly Worship of the Lamb" },
    ],
    6: [
      { verse: 1, heading: "The Opening of the Six Seals (Matt. 24:4-14)" },
      { verse: 12, heading: "The Sixth Seal: A Great Earthquake and Signs in Heaven (Joel 2:30-31; Matt. 24:29)" },
    ],
    7: [
      { verse: 1, heading: "The Sealing of the 144,000 of Israel (Yasharala) (Rev. 14:1-5)" },
      { verse: 9, heading: "The Great Multitude Before the Throne" },
    ],
    8: [
      { verse: 1, heading: "The Seventh Seal Opened — Silence in Heaven" },
      { verse: 2, heading: "The Seven Angels and the Seven Trumpets" },
      { verse: 6, heading: "The First Four Trumpets" },
    ],
    9: [
      { verse: 1, heading: "The Fifth Trumpet: The Locusts from the Bottomless Pit (Rev. 9:11)" },
      { verse: 13, heading: "The Sixth Trumpet: The Army of Two Hundred Thousand Thousand" },
    ],
    10: [
      { verse: 1, heading: "The Angel and the Little Book (Ezek. 2:9–3:3)" },
    ],
    11: [
      { verse: 1, heading: "The Two Witnesses (Zech. 4:11-14; Mal. 4:5)" },
      { verse: 15, heading: "The Seventh Trumpet: The Kingdoms of This World Become Yahawah's (Rev. 10:7; Dan. 2:44)" },
    ],
    12: [
      { verse: 1, heading: "The Woman Clothed with the Sun and the Dragon (Gen. 3:15; Isa. 66:7)" },
      { verse: 7, heading: "War in Heaven: Michael and His Angels (Dan. 12:1; Jude 1:9)" },
      { verse: 13, heading: "The Dragon Persecuteth the Woman" },
    ],
    13: [
      { verse: 1, heading: "The Beast Rising Out of the Sea (Dan. 7:3-8; Rev. 17:8)" },
      { verse: 11, heading: "The Beast Rising Out of the Earth — The False Prophet (Rev. 16:13; 19:20)" },
      { verse: 16, heading: "The Mark of the Beast (Rev. 14:9-11; 20:4)" },
    ],
    14: [
      { verse: 1, heading: "The Lamb and the 144,000 on Mount Sion (Rev. 7:4)" },
      { verse: 6, heading: "The Messages of the Three Angels (Rev. 18:2)" },
      { verse: 14, heading: "The Harvest of the Earth (Joel 3:13; Matt. 13:39)" },
    ],
    15: [
      { verse: 1, heading: "The Seven Angels with the Seven Last Plagues (Rev. 16)" },
      { verse: 3, heading: "The Song of Moses (Mashah) and of the Lamb (Exod. 15:1)" },
    ],
    16: [
      { verse: 1, heading: "The Seven Vials of the Wrath of God (Ahlahayam) Poured Out (Rev. 15:1)" },
      { verse: 13, heading: "The Gathering to Armageddon (Rev. 19:19)" },
      { verse: 17, heading: "The Seventh Vial: It Is Done" },
    ],
    17: [
      { verse: 1, heading: "The Great Whore That Sitteth upon Many Waters (Rev. 14:8; 18:2-3)" },
      { verse: 7, heading: "The Mystery of the Woman and the Beast" },
    ],
    18: [
      { verse: 1, heading: "The Fall of Babylon the Great (Isa. 21:9; Jer. 51:8; Rev. 14:8)" },
      { verse: 9, heading: "The Kings and Merchants Lament" },
      { verse: 21, heading: "Babylon Utterly Destroyed (Jer. 51:63-64)" },
    ],
    19: [
      { verse: 1, heading: "Hallelujah! The Rejoicing in Heaven" },
      { verse: 7, heading: "The Marriage Supper of the Lamb (Matt. 22:2; 25:10; Rev. 21:2)" },
      { verse: 11, heading: "The Rider on the White Horse — King of Kings (Rev. 17:14; 1 Tim. 6:15)" },
      { verse: 17, heading: "The Beast and the False Prophet Cast into the Lake of Fire (Rev. 20:10)" },
    ],
    20: [
      { verse: 1, heading: "Satan Bound a Thousand Years" },
      { verse: 4, heading: "The First Resurrection and the Reign of the Saints" },
      { verse: 7, heading: "Satan Loosed and Finally Defeated (Ezek. 38–39)" },
      { verse: 11, heading: "The Great White Throne Judgment (Dan. 7:9-10; Matt. 25:31-46)" },
    ],
    21: [
      { verse: 1, heading: "A New Heaven and a New Earth (Isa. 65:17; 66:22; 2 Pet. 3:13)" },
      { verse: 2, heading: "The Holy City, New Jerusalem, Coming Down from God (Ahlahayam) (Rev. 3:12; 21:10)" },
      { verse: 9, heading: "The Glory and Description of the New Jerusalem (Ezek. 48:30-35)" },
    ],
    22: [
      { verse: 1, heading: "The River of the Water of Life (Ezek. 47:1-12; Zech. 14:8)" },
      { verse: 6, heading: "Behold, I Come Quickly (Rev. 3:11; 22:12, 20)" },
      { verse: 18, heading: "The Final Warning and the Promise (Deut. 4:2; 12:32; Prov. 30:6)" },
    ],
  },
};

export function getChapterHeadings(bookId: number, chapter: number): SectionHeading[] {
  return headings[bookId]?.[chapter] ?? [];
}

export function getHeadingForVerse(bookId: number, chapter: number, verse: number): string | null {
  const ch = headings[bookId]?.[chapter];
  if (!ch) return null;
  const match = ch.find(h => h.verse === verse);
  return match?.heading ?? null;
}
