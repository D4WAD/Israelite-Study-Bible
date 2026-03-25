export interface SectionHeading {
  verse: number;
  heading: string;
}

export type ChapterHeadings = Record<number, SectionHeading[]>;
export type BookHeadings = Record<number, ChapterHeadings>;

const headings: BookHeadings = {
  1: { // Genesis
    1: [
      { verse: 1, heading: "The Creation of the World" },
      { verse: 6, heading: "The Second Day: The Firmament" },
      { verse: 9, heading: "The Third Day: Land and Vegetation" },
      { verse: 14, heading: "The Fourth Day: Sun, Moon, and Stars" },
      { verse: 20, heading: "The Fifth Day: Sea Creatures and Birds" },
      { verse: 24, heading: "The Sixth Day: Land Animals and Man" },
    ],
    2: [
      { verse: 1, heading: "The Seventh Day: Rest" },
      { verse: 4, heading: "The Garden of Eden" },
      { verse: 18, heading: "The Creation of Woman" },
    ],
    3: [
      { verse: 1, heading: "The Fall of Man" },
      { verse: 8, heading: "The Judgment" },
      { verse: 20, heading: "Expulsion from Eden" },
    ],
    4: [
      { verse: 1, heading: "Cain and Abel" },
      { verse: 9, heading: "The Curse of Cain" },
      { verse: 17, heading: "The Line of Cain" },
      { verse: 25, heading: "The Birth of Seth" },
    ],
    5: [
      { verse: 1, heading: "The Generations of Adam" },
    ],
    6: [
      { verse: 1, heading: "The Wickedness of Mankind" },
      { verse: 9, heading: "Noah Builds the Ark" },
    ],
    7: [
      { verse: 1, heading: "The Great Flood" },
      { verse: 17, heading: "The Waters Prevail" },
    ],
    8: [
      { verse: 1, heading: "The Flood Recedes" },
      { verse: 15, heading: "Noah Leaves the Ark" },
      { verse: 20, heading: "Noah's Offering" },
    ],
    9: [
      { verse: 1, heading: "The Covenant with Noah" },
      { verse: 18, heading: "Noah's Descendants" },
    ],
    10: [
      { verse: 1, heading: "The Table of Nations" },
    ],
    11: [
      { verse: 1, heading: "The Tower of Babel" },
      { verse: 10, heading: "The Generations of Shem" },
      { verse: 27, heading: "The Family of Terah" },
    ],
    12: [
      { verse: 1, heading: "The Call of Abram" },
      { verse: 10, heading: "Abram in Egypt" },
    ],
    13: [
      { verse: 1, heading: "Abram and Lot Separate" },
      { verse: 14, heading: "The Promise Renewed" },
    ],
    14: [
      { verse: 1, heading: "The War of the Kings" },
      { verse: 17, heading: "Abram Meets Melchizedek" },
    ],
    15: [
      { verse: 1, heading: "The Covenant with Abram" },
    ],
    16: [
      { verse: 1, heading: "Sarai and Hagar" },
      { verse: 7, heading: "The Birth of Ishmael" },
    ],
    17: [
      { verse: 1, heading: "The Covenant of Circumcision" },
      { verse: 15, heading: "The Promise of Isaac" },
    ],
    18: [
      { verse: 1, heading: "The Three Visitors" },
      { verse: 16, heading: "Abraham Intercedes for Sodom" },
    ],
    19: [
      { verse: 1, heading: "The Destruction of Sodom and Gomorrah" },
      { verse: 30, heading: "Lot and His Daughters" },
    ],
    20: [
      { verse: 1, heading: "Abraham and Abimelech" },
    ],
    21: [
      { verse: 1, heading: "The Birth of Isaac" },
      { verse: 8, heading: "Hagar and Ishmael Sent Away" },
      { verse: 22, heading: "The Treaty at Beersheba" },
    ],
    22: [
      { verse: 1, heading: "The Binding of Isaac" },
      { verse: 20, heading: "The Children of Nahor" },
    ],
    23: [
      { verse: 1, heading: "The Death and Burial of Sarah" },
    ],
    24: [
      { verse: 1, heading: "A Wife for Isaac" },
      { verse: 62, heading: "Isaac and Rebekah" },
    ],
    25: [
      { verse: 1, heading: "Abraham's Later Years and Death" },
      { verse: 12, heading: "The Descendants of Ishmael" },
      { verse: 19, heading: "The Birth of Esau and Jacob" },
      { verse: 29, heading: "Esau Sells His Birthright" },
    ],
    26: [
      { verse: 1, heading: "Isaac and Abimelech" },
      { verse: 23, heading: "The Covenant at Beersheba" },
    ],
    27: [
      { verse: 1, heading: "Jacob Steals the Blessing" },
      { verse: 30, heading: "Esau's Anguish" },
      { verse: 41, heading: "Jacob Flees to Laban" },
    ],
    28: [
      { verse: 1, heading: "Jacob Sent to Laban" },
      { verse: 10, heading: "Jacob's Dream at Bethel" },
    ],
    29: [
      { verse: 1, heading: "Jacob Meets Rachel" },
      { verse: 15, heading: "Jacob Marries Leah and Rachel" },
      { verse: 31, heading: "The Sons of Jacob" },
    ],
    30: [
      { verse: 1, heading: "The Birth of More Sons" },
      { verse: 25, heading: "Jacob's Flocks Increase" },
    ],
    31: [
      { verse: 1, heading: "Jacob Flees from Laban" },
      { verse: 22, heading: "Laban Pursues Jacob" },
      { verse: 43, heading: "The Covenant at Mizpah" },
    ],
    32: [
      { verse: 1, heading: "Jacob Prepares to Meet Esau" },
      { verse: 22, heading: "Jacob Wrestles with the Angel" },
    ],
    33: [
      { verse: 1, heading: "Jacob Meets Esau" },
      { verse: 18, heading: "Jacob Settles Near Shechem" },
    ],
    34: [
      { verse: 1, heading: "The Defilement of Dinah" },
      { verse: 25, heading: "Simeon and Levi's Revenge" },
    ],
    35: [
      { verse: 1, heading: "Jacob Returns to Bethel" },
      { verse: 16, heading: "The Birth of Benjamin and Death of Rachel" },
      { verse: 27, heading: "The Death of Isaac" },
    ],
    36: [
      { verse: 1, heading: "The Descendants of Esau" },
    ],
    37: [
      { verse: 1, heading: "Joseph's Dreams" },
      { verse: 12, heading: "Joseph Sold into Slavery" },
    ],
    38: [
      { verse: 1, heading: "Judah and Tamar" },
    ],
    39: [
      { verse: 1, heading: "Joseph in Potiphar's House" },
      { verse: 7, heading: "Joseph and Potiphar's Wife" },
      { verse: 19, heading: "Joseph in Prison" },
    ],
    40: [
      { verse: 1, heading: "The Dreams of the Butler and Baker" },
    ],
    41: [
      { verse: 1, heading: "Pharaoh's Dreams" },
      { verse: 25, heading: "Joseph Interprets the Dreams" },
      { verse: 37, heading: "Joseph Made Ruler of Egypt" },
      { verse: 53, heading: "The Seven Years of Famine Begin" },
    ],
    42: [
      { verse: 1, heading: "Joseph's Brothers Go to Egypt" },
      { verse: 18, heading: "Simeon Held as a Hostage" },
    ],
    43: [
      { verse: 1, heading: "The Second Journey to Egypt" },
      { verse: 26, heading: "Joseph Hosts His Brothers" },
    ],
    44: [
      { verse: 1, heading: "Joseph's Silver Cup" },
      { verse: 14, heading: "Judah's Plea" },
    ],
    45: [
      { verse: 1, heading: "Joseph Reveals Himself" },
      { verse: 16, heading: "Pharaoh Invites Jacob's Family" },
    ],
    46: [
      { verse: 1, heading: "Jacob Goes to Egypt" },
    ],
    47: [
      { verse: 1, heading: "Jacob's Family Settles in Goshen" },
      { verse: 13, heading: "Joseph's Land Policy" },
      { verse: 27, heading: "Jacob's Last Days in Egypt" },
    ],
    48: [
      { verse: 1, heading: "Jacob Blesses Ephraim and Manasseh" },
    ],
    49: [
      { verse: 1, heading: "Jacob Blesses His Twelve Sons" },
      { verse: 29, heading: "The Death of Jacob" },
    ],
    50: [
      { verse: 1, heading: "The Burial of Jacob" },
      { verse: 15, heading: "Joseph Reassures His Brothers" },
      { verse: 22, heading: "The Death of Joseph" },
    ],
  },
  2: { // Exodus
    1: [
      { verse: 1, heading: "Israel's Suffering in Egypt" },
      { verse: 15, heading: "The Hebrew Midwives" },
    ],
    2: [
      { verse: 1, heading: "The Birth of Moses" },
      { verse: 11, heading: "Moses Flees to Midian" },
    ],
    3: [
      { verse: 1, heading: "The Burning Bush" },
      { verse: 13, heading: "The Name of the Most High" },
    ],
    4: [
      { verse: 1, heading: "Signs for Moses" },
      { verse: 10, heading: "Aaron Appointed as Spokesman" },
      { verse: 18, heading: "Moses Returns to Egypt" },
    ],
    5: [
      { verse: 1, heading: "Moses Before Pharaoh" },
    ],
    6: [
      { verse: 1, heading: "The Promise of Deliverance" },
      { verse: 14, heading: "The Genealogy of Moses and Aaron" },
    ],
    7: [
      { verse: 1, heading: "Aaron's Rod" },
      { verse: 14, heading: "The First Plague: Water Turned to Blood" },
    ],
    8: [
      { verse: 1, heading: "The Second Plague: Frogs" },
      { verse: 16, heading: "The Third Plague: Lice" },
      { verse: 20, heading: "The Fourth Plague: Flies" },
    ],
    9: [
      { verse: 1, heading: "The Fifth Plague: Livestock Disease" },
      { verse: 8, heading: "The Sixth Plague: Boils" },
      { verse: 13, heading: "The Seventh Plague: Hail" },
    ],
    10: [
      { verse: 1, heading: "The Eighth Plague: Locusts" },
      { verse: 21, heading: "The Ninth Plague: Darkness" },
    ],
    11: [
      { verse: 1, heading: "The Tenth Plague Announced" },
    ],
    12: [
      { verse: 1, heading: "The Passover Instituted" },
      { verse: 29, heading: "The Tenth Plague: Death of the Firstborn" },
      { verse: 37, heading: "The Exodus Begins" },
    ],
    13: [
      { verse: 1, heading: "Consecration of the Firstborn" },
      { verse: 17, heading: "The Pillar of Cloud and Fire" },
    ],
    14: [
      { verse: 1, heading: "Crossing the Red Sea" },
      { verse: 21, heading: "The Waters Divided" },
    ],
    15: [
      { verse: 1, heading: "The Song of Moses" },
      { verse: 22, heading: "Bitter Water Made Sweet" },
    ],
    16: [
      { verse: 1, heading: "Manna and Quail from Heaven" },
    ],
    17: [
      { verse: 1, heading: "Water from the Rock" },
      { verse: 8, heading: "The Battle with Amalek" },
    ],
    18: [
      { verse: 1, heading: "Jethro's Counsel" },
    ],
    19: [
      { verse: 1, heading: "Israel at Mount Sinai" },
    ],
    20: [
      { verse: 1, heading: "The Ten Commandments" },
      { verse: 18, heading: "The People's Fear" },
    ],
    21: [
      { verse: 1, heading: "Laws About Servants" },
      { verse: 12, heading: "Laws About Violence" },
    ],
    22: [
      { verse: 1, heading: "Laws About Restitution" },
      { verse: 16, heading: "Laws About Social Responsibility" },
    ],
    23: [
      { verse: 1, heading: "Laws About Justice and Mercy" },
      { verse: 14, heading: "The Three Annual Feasts" },
      { verse: 20, heading: "The Angel of the Presence" },
    ],
    24: [
      { verse: 1, heading: "The Covenant Confirmed" },
      { verse: 12, heading: "Moses on the Mountain" },
    ],
    25: [
      { verse: 1, heading: "Offerings for the Tabernacle" },
      { verse: 10, heading: "The Ark of the Covenant" },
      { verse: 23, heading: "The Table of Showbread" },
      { verse: 31, heading: "The Golden Lampstand" },
    ],
    26: [
      { verse: 1, heading: "The Tabernacle" },
    ],
    27: [
      { verse: 1, heading: "The Altar of Burnt Offering" },
      { verse: 9, heading: "The Court of the Tabernacle" },
    ],
    28: [
      { verse: 1, heading: "The Priestly Garments" },
    ],
    29: [
      { verse: 1, heading: "Consecration of the Priests" },
    ],
    30: [
      { verse: 1, heading: "The Altar of Incense" },
      { verse: 11, heading: "The Ransom Money" },
      { verse: 22, heading: "The Anointing Oil and Incense" },
    ],
    31: [
      { verse: 1, heading: "Bezalel and Oholiab" },
      { verse: 12, heading: "The Sabbath Law" },
    ],
    32: [
      { verse: 1, heading: "The Golden Calf" },
      { verse: 15, heading: "Moses' Anger" },
      { verse: 30, heading: "Moses Intercedes for Israel" },
    ],
    33: [
      { verse: 1, heading: "The Command to Leave Sinai" },
      { verse: 7, heading: "The Tent of Meeting" },
      { verse: 12, heading: "Moses Sees the Glory of the Most High" },
    ],
    34: [
      { verse: 1, heading: "New Stone Tablets" },
      { verse: 10, heading: "The Covenant Renewed" },
      { verse: 29, heading: "The Shining Face of Moses" },
    ],
    35: [
      { verse: 1, heading: "Sabbath Regulations" },
      { verse: 4, heading: "Materials for the Tabernacle" },
    ],
    36: [
      { verse: 1, heading: "Building the Tabernacle" },
    ],
    37: [
      { verse: 1, heading: "Making the Ark and Furnishings" },
    ],
    38: [
      { verse: 1, heading: "The Altar and the Court" },
    ],
    39: [
      { verse: 1, heading: "Making the Priestly Garments" },
    ],
    40: [
      { verse: 1, heading: "Setting Up the Tabernacle" },
      { verse: 34, heading: "The Glory Fills the Tabernacle" },
    ],
  },
  3: { // Leviticus
    1: [{ verse: 1, heading: "The Burnt Offering" }],
    2: [{ verse: 1, heading: "The Grain Offering" }],
    3: [{ verse: 1, heading: "The Peace Offering" }],
    4: [{ verse: 1, heading: "The Sin Offering" }],
    5: [{ verse: 1, heading: "The Trespass Offering" }],
    6: [{ verse: 1, heading: "Laws for the Offerings" }],
    7: [{ verse: 1, heading: "The Trespass and Peace Offerings" }],
    8: [{ verse: 1, heading: "The Consecration of Aaron and His Sons" }],
    9: [{ verse: 1, heading: "Aaron's First Sacrifices" }],
    10: [
      { verse: 1, heading: "The Death of Nadab and Abihu" },
      { verse: 8, heading: "Laws for Priests" },
    ],
    11: [
      { verse: 1, heading: "Clean and Unclean Animals" },
      { verse: 24, heading: "Laws About Uncleanness" },
    ],
    12: [{ verse: 1, heading: "Purification After Childbirth" }],
    13: [{ verse: 1, heading: "Laws About Skin Diseases" }],
    14: [{ verse: 1, heading: "Cleansing from Skin Diseases" }],
    15: [{ verse: 1, heading: "Laws About Bodily Discharges" }],
    16: [{ verse: 1, heading: "The Day of Atonement" }],
    17: [{ verse: 1, heading: "The Sacredness of Blood" }],
    18: [{ verse: 1, heading: "Unlawful Sexual Relations" }],
    19: [{ verse: 1, heading: "Laws of Holiness and Justice" }],
    20: [{ verse: 1, heading: "Punishments for Sin" }],
    21: [{ verse: 1, heading: "Rules for Priests" }],
    22: [{ verse: 1, heading: "Holy Offerings" }],
    23: [
      { verse: 1, heading: "The Appointed Feasts" },
      { verse: 4, heading: "The Passover and Unleavened Bread" },
      { verse: 9, heading: "The Feast of Firstfruits" },
      { verse: 15, heading: "The Feast of Weeks (Pentecost)" },
      { verse: 23, heading: "The Feast of Trumpets" },
      { verse: 26, heading: "The Day of Atonement" },
      { verse: 33, heading: "The Feast of Tabernacles" },
    ],
    24: [
      { verse: 1, heading: "The Lampstand and Showbread" },
      { verse: 10, heading: "The Blasphemer Stoned" },
    ],
    25: [
      { verse: 1, heading: "The Sabbath Year" },
      { verse: 8, heading: "The Year of Jubilee" },
    ],
    26: [
      { verse: 1, heading: "Blessings for Obedience" },
      { verse: 14, heading: "Punishments for Disobedience" },
      { verse: 40, heading: "The Promise of Restoration" },
    ],
    27: [{ verse: 1, heading: "Laws About Vows and Dedications" }],
  },
  39: { // Matthew
    1: [
      { verse: 1, heading: "The Genealogy of Yahawashi" },
      { verse: 18, heading: "The Birth of the Messiah" },
    ],
    2: [
      { verse: 1, heading: "The Visit of the Wise Men" },
      { verse: 13, heading: "The Flight to Egypt" },
      { verse: 16, heading: "The Slaughter of the Innocents" },
      { verse: 19, heading: "The Return to Nazareth" },
    ],
    3: [
      { verse: 1, heading: "John the Baptist Prepares the Way" },
      { verse: 13, heading: "The Baptism of Yahawashi" },
    ],
    4: [
      { verse: 1, heading: "The Temptation in the Wilderness" },
      { verse: 12, heading: "The Beginning of Ministry in Galilee" },
      { verse: 18, heading: "The Calling of the First Disciples" },
      { verse: 23, heading: "Teaching and Healing Throughout Galilee" },
    ],
    5: [
      { verse: 1, heading: "The Sermon on the Mount" },
      { verse: 3, heading: "The Beatitudes" },
      { verse: 13, heading: "Salt and Light" },
      { verse: 17, heading: "The Fulfillment of the Law" },
      { verse: 21, heading: "Anger and Reconciliation" },
      { verse: 27, heading: "Adultery and Lust" },
      { verse: 33, heading: "Oaths" },
      { verse: 38, heading: "Retaliation and Love for Enemies" },
    ],
    6: [
      { verse: 1, heading: "Giving to the Needy" },
      { verse: 5, heading: "How to Pray" },
      { verse: 9, heading: "The Model Prayer" },
      { verse: 16, heading: "Fasting" },
      { verse: 19, heading: "Treasures in Heaven" },
      { verse: 25, heading: "Do Not Worry" },
    ],
    7: [
      { verse: 1, heading: "Judging Others" },
      { verse: 7, heading: "Ask, Seek, Knock" },
      { verse: 13, heading: "The Narrow Gate" },
      { verse: 15, heading: "A Tree Known by Its Fruit" },
      { verse: 21, heading: "True Discipleship" },
      { verse: 24, heading: "The Wise and Foolish Builders" },
    ],
    8: [
      { verse: 1, heading: "The Healing of a Leper" },
      { verse: 5, heading: "The Centurion's Faith" },
      { verse: 14, heading: "Many Healed" },
      { verse: 18, heading: "The Cost of Following" },
      { verse: 23, heading: "The Calming of the Storm" },
      { verse: 28, heading: "The Demoniacs of the Gadarenes" },
    ],
    9: [
      { verse: 1, heading: "The Healing of a Paralytic" },
      { verse: 9, heading: "The Calling of Matthew" },
      { verse: 14, heading: "The Question About Fasting" },
      { verse: 18, heading: "A Ruler's Daughter and a Sick Woman" },
      { verse: 27, heading: "Two Blind Men Healed" },
      { verse: 35, heading: "The Harvest Is Plentiful" },
    ],
    10: [
      { verse: 1, heading: "The Twelve Apostles Sent Out" },
      { verse: 16, heading: "Persecution Foretold" },
      { verse: 26, heading: "Fear the Most High, Not Man" },
      { verse: 34, heading: "Division, Not Peace" },
    ],
    11: [
      { verse: 1, heading: "Messengers from John the Baptist" },
      { verse: 20, heading: "Woe to Unrepentant Cities" },
      { verse: 25, heading: "Rest for the Weary" },
    ],
    12: [
      { verse: 1, heading: "Lord of the Sabbath" },
      { verse: 9, heading: "The Man with a Withered Hand" },
      { verse: 22, heading: "A House Divided" },
      { verse: 38, heading: "The Sign of Jonah" },
      { verse: 46, heading: "The True Family" },
    ],
    13: [
      { verse: 1, heading: "The Parable of the Sower" },
      { verse: 24, heading: "The Parable of the Wheat and Tares" },
      { verse: 31, heading: "The Mustard Seed and the Leaven" },
      { verse: 44, heading: "Parables of the Hidden Treasure and the Pearl" },
      { verse: 53, heading: "Rejected at Nazareth" },
    ],
    14: [
      { verse: 1, heading: "The Death of John the Baptist" },
      { verse: 13, heading: "Feeding the Five Thousand" },
      { verse: 22, heading: "Walking on Water" },
    ],
    15: [
      { verse: 1, heading: "Traditions and Commandments" },
      { verse: 10, heading: "What Defiles a Person" },
      { verse: 21, heading: "The Canaanite Woman's Faith" },
      { verse: 32, heading: "Feeding the Four Thousand" },
    ],
    16: [
      { verse: 1, heading: "The Demand for a Sign" },
      { verse: 13, heading: "Peter's Confession" },
      { verse: 21, heading: "The Messiah Foretells His Death" },
      { verse: 24, heading: "Take Up Your Cross" },
    ],
    17: [
      { verse: 1, heading: "The Transfiguration" },
      { verse: 14, heading: "The Healing of a Boy with a Demon" },
      { verse: 22, heading: "The Second Prediction of Death" },
      { verse: 24, heading: "The Temple Tax" },
    ],
    18: [
      { verse: 1, heading: "Who Is the Greatest?" },
      { verse: 7, heading: "Temptations to Sin" },
      { verse: 10, heading: "The Parable of the Lost Sheep" },
      { verse: 15, heading: "If Your Brother Sins Against You" },
      { verse: 21, heading: "The Parable of the Unforgiving Servant" },
    ],
    19: [
      { verse: 1, heading: "Teaching About Divorce" },
      { verse: 13, heading: "Let the Little Children Come" },
      { verse: 16, heading: "The Rich Young Man" },
    ],
    20: [
      { verse: 1, heading: "The Parable of the Workers in the Vineyard" },
      { verse: 17, heading: "The Third Prediction of Death" },
      { verse: 20, heading: "A Mother's Request" },
      { verse: 29, heading: "Two Blind Men Receive Sight" },
    ],
    21: [
      { verse: 1, heading: "The Triumphal Entry" },
      { verse: 12, heading: "Cleansing the Temple" },
      { verse: 18, heading: "The Fig Tree Withered" },
      { verse: 23, heading: "The Authority of the Messiah Questioned" },
      { verse: 28, heading: "The Parable of the Two Sons" },
      { verse: 33, heading: "The Parable of the Wicked Tenants" },
    ],
    22: [
      { verse: 1, heading: "The Parable of the Wedding Feast" },
      { verse: 15, heading: "Paying Taxes to Caesar" },
      { verse: 23, heading: "Marriage at the Resurrection" },
      { verse: 34, heading: "The Greatest Commandment" },
      { verse: 41, heading: "Whose Son Is the Messiah?" },
    ],
    23: [
      { verse: 1, heading: "Woes to the Scribes and Pharisees" },
      { verse: 37, heading: "Lament over Jerusalem" },
    ],
    24: [
      { verse: 1, heading: "Signs of the End of the Age" },
      { verse: 15, heading: "The Abomination of Desolation" },
      { verse: 29, heading: "The Coming of the Son of Man" },
      { verse: 36, heading: "No One Knows the Day or Hour" },
      { verse: 45, heading: "The Faithful and Wicked Servant" },
    ],
    25: [
      { verse: 1, heading: "The Parable of the Ten Virgins" },
      { verse: 14, heading: "The Parable of the Talents" },
      { verse: 31, heading: "The Final Judgment" },
    ],
    26: [
      { verse: 1, heading: "The Plot to Kill the Messiah" },
      { verse: 6, heading: "The Anointing at Bethany" },
      { verse: 14, heading: "Judas Agrees to Betray" },
      { verse: 17, heading: "The Last Supper" },
      { verse: 36, heading: "The Garden of Gethsemane" },
      { verse: 47, heading: "The Betrayal and Arrest" },
      { verse: 57, heading: "Before the High Priest" },
      { verse: 69, heading: "Peter's Denial" },
    ],
    27: [
      { verse: 1, heading: "Delivered to Pilate" },
      { verse: 3, heading: "The Death of Judas" },
      { verse: 11, heading: "Before Pilate" },
      { verse: 27, heading: "The Soldiers Mock the Messiah" },
      { verse: 32, heading: "The Crucifixion" },
      { verse: 45, heading: "The Death of the Messiah" },
      { verse: 57, heading: "The Burial" },
      { verse: 62, heading: "The Guard at the Tomb" },
    ],
    28: [
      { verse: 1, heading: "The Resurrection" },
      { verse: 11, heading: "The Report of the Guard" },
      { verse: 16, heading: "The Great Commission" },
    ],
  },
  40: { // Mark
    1: [
      { verse: 1, heading: "John the Baptist Prepares the Way" },
      { verse: 9, heading: "The Baptism of the Messiah" },
      { verse: 12, heading: "The Temptation" },
      { verse: 14, heading: "The Beginning of the Galilean Ministry" },
      { verse: 16, heading: "The First Disciples Called" },
      { verse: 21, heading: "Authority Over Unclean Spirits" },
      { verse: 29, heading: "Many Healed" },
      { verse: 40, heading: "A Leper Cleansed" },
    ],
    2: [
      { verse: 1, heading: "The Paralytic Healed" },
      { verse: 13, heading: "The Call of Levi" },
      { verse: 18, heading: "The Question About Fasting" },
      { verse: 23, heading: "Lord of the Sabbath" },
    ],
    3: [
      { verse: 1, heading: "The Man with the Withered Hand" },
      { verse: 7, heading: "Crowds Follow the Messiah" },
      { verse: 13, heading: "The Twelve Chosen" },
      { verse: 20, heading: "A House Divided Cannot Stand" },
      { verse: 31, heading: "The True Family" },
    ],
    4: [
      { verse: 1, heading: "The Parable of the Sower" },
      { verse: 21, heading: "A Lamp Under a Basket" },
      { verse: 26, heading: "The Parable of the Growing Seed" },
      { verse: 30, heading: "The Parable of the Mustard Seed" },
      { verse: 35, heading: "The Calming of the Storm" },
    ],
    5: [
      { verse: 1, heading: "The Demon-Possessed Man Healed" },
      { verse: 21, heading: "Jairus' Daughter and the Woman with the Issue of Blood" },
    ],
    6: [
      { verse: 1, heading: "Rejected at Nazareth" },
      { verse: 7, heading: "The Twelve Sent Out" },
      { verse: 14, heading: "The Death of John the Baptist" },
      { verse: 30, heading: "Feeding the Five Thousand" },
      { verse: 45, heading: "Walking on Water" },
    ],
    7: [
      { verse: 1, heading: "Traditions of the Elders" },
      { verse: 14, heading: "What Defiles a Person" },
      { verse: 24, heading: "The Syrophoenician Woman's Faith" },
      { verse: 31, heading: "The Deaf and Mute Man Healed" },
    ],
    8: [
      { verse: 1, heading: "Feeding the Four Thousand" },
      { verse: 11, heading: "The Leaven of the Pharisees" },
      { verse: 22, heading: "The Blind Man at Bethsaida" },
      { verse: 27, heading: "Peter's Confession" },
      { verse: 31, heading: "The Messiah Foretells His Death" },
    ],
    9: [
      { verse: 1, heading: "The Transfiguration" },
      { verse: 14, heading: "A Boy with an Unclean Spirit" },
      { verse: 30, heading: "The Second Prediction of Death" },
      { verse: 33, heading: "Who Is the Greatest?" },
    ],
    10: [
      { verse: 1, heading: "Teaching About Divorce" },
      { verse: 13, heading: "Let the Children Come" },
      { verse: 17, heading: "The Rich Young Man" },
      { verse: 32, heading: "The Third Prediction of Death" },
      { verse: 35, heading: "The Request of James and John" },
      { verse: 46, heading: "Blind Bartimaeus" },
    ],
    11: [
      { verse: 1, heading: "The Triumphal Entry" },
      { verse: 12, heading: "The Fig Tree Cursed" },
      { verse: 15, heading: "Cleansing the Temple" },
      { verse: 27, heading: "The Authority of the Messiah Questioned" },
    ],
    12: [
      { verse: 1, heading: "The Parable of the Wicked Tenants" },
      { verse: 13, heading: "Paying Taxes to Caesar" },
      { verse: 18, heading: "Marriage at the Resurrection" },
      { verse: 28, heading: "The Greatest Commandment" },
      { verse: 35, heading: "Whose Son Is the Messiah?" },
      { verse: 38, heading: "Warning Against the Scribes" },
      { verse: 41, heading: "The Widow's Offering" },
    ],
    13: [
      { verse: 1, heading: "Signs of the End of the Age" },
      { verse: 14, heading: "The Abomination of Desolation" },
      { verse: 24, heading: "The Coming of the Son of Man" },
      { verse: 32, heading: "No One Knows the Day or Hour" },
    ],
    14: [
      { verse: 1, heading: "The Plot Against the Messiah" },
      { verse: 3, heading: "The Anointing at Bethany" },
      { verse: 10, heading: "Judas' Betrayal" },
      { verse: 12, heading: "The Last Supper" },
      { verse: 32, heading: "The Garden of Gethsemane" },
      { verse: 43, heading: "The Arrest" },
      { verse: 53, heading: "Before the High Priest" },
      { verse: 66, heading: "Peter's Denial" },
    ],
    15: [
      { verse: 1, heading: "Before Pilate" },
      { verse: 6, heading: "Barabbas Released" },
      { verse: 16, heading: "The Soldiers Mock the Messiah" },
      { verse: 21, heading: "The Crucifixion" },
      { verse: 33, heading: "The Death of the Messiah" },
      { verse: 42, heading: "The Burial" },
    ],
    16: [
      { verse: 1, heading: "The Resurrection" },
      { verse: 9, heading: "Appearances After the Resurrection" },
      { verse: 14, heading: "The Great Commission" },
      { verse: 19, heading: "The Ascension" },
    ],
  },
  42: { // John
    1: [
      { verse: 1, heading: "The Word Became Flesh" },
      { verse: 6, heading: "The Testimony of John the Baptist" },
      { verse: 14, heading: "The Incarnation" },
      { verse: 19, heading: "John's Witness" },
      { verse: 29, heading: "The Lamb of the Most High" },
      { verse: 35, heading: "The First Disciples" },
      { verse: 43, heading: "Philip and Nathanael Called" },
    ],
    2: [
      { verse: 1, heading: "The Wedding at Cana" },
      { verse: 13, heading: "Cleansing the Temple" },
    ],
    3: [
      { verse: 1, heading: "You Must Be Born Again" },
      { verse: 16, heading: "For the Most High So Loved the World" },
      { verse: 22, heading: "John the Baptist's Final Testimony" },
    ],
    4: [
      { verse: 1, heading: "The Woman at the Well" },
      { verse: 27, heading: "The Fields Are White for Harvest" },
      { verse: 43, heading: "The Official's Son Healed" },
    ],
    5: [
      { verse: 1, heading: "The Healing at the Pool of Bethesda" },
      { verse: 16, heading: "The Authority of the Son" },
      { verse: 30, heading: "Witnesses to the Messiah" },
    ],
    6: [
      { verse: 1, heading: "Feeding the Five Thousand" },
      { verse: 16, heading: "Walking on Water" },
      { verse: 22, heading: "The Bread of Life" },
      { verse: 60, heading: "Many Disciples Turn Away" },
    ],
    7: [
      { verse: 1, heading: "At the Feast of Tabernacles" },
      { verse: 14, heading: "Teaching in the Temple" },
      { verse: 37, heading: "Rivers of Living Water" },
      { verse: 45, heading: "Division Over the Messiah" },
    ],
    8: [
      { verse: 1, heading: "The Woman Caught in Adultery" },
      { verse: 12, heading: "The Light of the World" },
      { verse: 31, heading: "The Truth Shall Make You Free" },
      { verse: 48, heading: "Before Abraham Was, I Am" },
    ],
    9: [
      { verse: 1, heading: "The Healing of the Man Born Blind" },
      { verse: 13, heading: "The Pharisees Investigate" },
      { verse: 35, heading: "Spiritual Blindness" },
    ],
    10: [
      { verse: 1, heading: "The Good Shepherd" },
      { verse: 22, heading: "I and My Father Are One" },
    ],
    11: [
      { verse: 1, heading: "The Death of Lazarus" },
      { verse: 17, heading: "I Am the Resurrection and the Life" },
      { verse: 38, heading: "Lazarus Raised from the Dead" },
      { verse: 45, heading: "The Plot to Kill the Messiah" },
    ],
    12: [
      { verse: 1, heading: "The Anointing at Bethany" },
      { verse: 12, heading: "The Triumphal Entry" },
      { verse: 20, heading: "The Hour Has Come" },
      { verse: 37, heading: "The Unbelief of the People" },
    ],
    13: [
      { verse: 1, heading: "The Washing of the Disciples' Feet" },
      { verse: 18, heading: "The Betrayal Foretold" },
      { verse: 31, heading: "A New Commandment" },
      { verse: 36, heading: "Peter's Denial Foretold" },
    ],
    14: [
      { verse: 1, heading: "I Am the Way, the Truth, and the Life" },
      { verse: 15, heading: "The Promise of the Holy Spirit" },
      { verse: 25, heading: "My Peace I Give to You" },
    ],
    15: [
      { verse: 1, heading: "I Am the True Vine" },
      { verse: 9, heading: "Abide in My Love" },
      { verse: 18, heading: "The World's Hatred" },
    ],
    16: [
      { verse: 1, heading: "The Work of the Holy Spirit" },
      { verse: 16, heading: "Sorrow Turned to Joy" },
      { verse: 25, heading: "I Have Overcome the World" },
    ],
    17: [
      { verse: 1, heading: "The High Priestly Prayer" },
      { verse: 6, heading: "Prayer for the Disciples" },
      { verse: 20, heading: "Prayer for All Believers" },
    ],
    18: [
      { verse: 1, heading: "The Betrayal and Arrest" },
      { verse: 12, heading: "Before the High Priest" },
      { verse: 15, heading: "Peter's Denial" },
      { verse: 28, heading: "Before Pilate" },
    ],
    19: [
      { verse: 1, heading: "The Messiah Scourged and Mocked" },
      { verse: 16, heading: "The Crucifixion" },
      { verse: 28, heading: "The Death of the Messiah" },
      { verse: 38, heading: "The Burial" },
    ],
    20: [
      { verse: 1, heading: "The Empty Tomb" },
      { verse: 11, heading: "The Messiah Appears to Mary Magdalene" },
      { verse: 19, heading: "The Messiah Appears to the Disciples" },
      { verse: 24, heading: "Thomas Believes" },
    ],
    21: [
      { verse: 1, heading: "The Messiah Appears at the Sea of Galilee" },
      { verse: 15, heading: "Feed My Sheep" },
      { verse: 20, heading: "The Beloved Disciple" },
    ],
  },
  65: { // Revelation
    1: [
      { verse: 1, heading: "The Revelation of the Messiah" },
      { verse: 9, heading: "Vision of the Son of Man" },
    ],
    2: [
      { verse: 1, heading: "To the Assembly in Ephesus" },
      { verse: 8, heading: "To the Assembly in Smyrna" },
      { verse: 12, heading: "To the Assembly in Pergamos" },
      { verse: 18, heading: "To the Assembly in Thyatira" },
    ],
    3: [
      { verse: 1, heading: "To the Assembly in Sardis" },
      { verse: 7, heading: "To the Assembly in Philadelphia" },
      { verse: 14, heading: "To the Assembly in Laodicea" },
    ],
    4: [
      { verse: 1, heading: "The Throne in Heaven" },
    ],
    5: [
      { verse: 1, heading: "The Scroll and the Lamb" },
    ],
    6: [
      { verse: 1, heading: "The Six Seals Opened" },
      { verse: 12, heading: "The Sixth Seal: Cosmic Disturbances" },
    ],
    7: [
      { verse: 1, heading: "The 144,000 Sealed" },
      { verse: 9, heading: "The Great Multitude" },
    ],
    8: [
      { verse: 1, heading: "The Seventh Seal and the Golden Censer" },
      { verse: 6, heading: "The First Four Trumpets" },
    ],
    9: [
      { verse: 1, heading: "The Fifth Trumpet: The Locusts" },
      { verse: 13, heading: "The Sixth Trumpet: The Army" },
    ],
    10: [
      { verse: 1, heading: "The Angel and the Little Book" },
    ],
    11: [
      { verse: 1, heading: "The Two Witnesses" },
      { verse: 15, heading: "The Seventh Trumpet" },
    ],
    12: [
      { verse: 1, heading: "The Woman and the Dragon" },
      { verse: 7, heading: "War in Heaven" },
    ],
    13: [
      { verse: 1, heading: "The Beast from the Sea" },
      { verse: 11, heading: "The Beast from the Earth" },
    ],
    14: [
      { verse: 1, heading: "The Lamb and the 144,000" },
      { verse: 6, heading: "The Three Angels' Messages" },
      { verse: 14, heading: "The Harvest of the Earth" },
    ],
    15: [
      { verse: 1, heading: "The Seven Angels with Seven Plagues" },
    ],
    16: [
      { verse: 1, heading: "The Seven Bowls of Wrath" },
    ],
    17: [
      { verse: 1, heading: "The Great Harlot" },
    ],
    18: [
      { verse: 1, heading: "The Fall of Babylon" },
    ],
    19: [
      { verse: 1, heading: "Rejoicing in Heaven" },
      { verse: 6, heading: "The Marriage Supper of the Lamb" },
      { verse: 11, heading: "The Rider on the White Horse" },
    ],
    20: [
      { verse: 1, heading: "The Thousand Years" },
      { verse: 7, heading: "Satan's Final Defeat" },
      { verse: 11, heading: "The Great White Throne Judgment" },
    ],
    21: [
      { verse: 1, heading: "The New Heaven and New Earth" },
      { verse: 9, heading: "The New Jerusalem" },
    ],
    22: [
      { verse: 1, heading: "The River of Life" },
      { verse: 6, heading: "Behold, I Come Quickly" },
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
