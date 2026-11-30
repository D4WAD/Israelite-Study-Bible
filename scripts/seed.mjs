import pg from "pg";

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// KJV Book ordering with testament classification
const BOOK_TESTAMENT = {
  "Genesis": "OT", "Exodus": "OT", "Leviticus": "OT", "Numbers": "OT", "Deuteronomy": "OT",
  "Joshua": "OT", "Judges": "OT", "Ruth": "OT", "1 Samuel": "OT", "2 Samuel": "OT",
  "1 Kings": "OT", "2 Kings": "OT", "1 Chronicles": "OT", "2 Chronicles": "OT",
  "Ezra": "OT", "Nehemiah": "OT", "Esther": "OT", "Job": "OT", "Psalms": "OT",
  "Proverbs": "OT", "Ecclesiastes": "OT", "Song of Solomon": "OT", "Isaiah": "OT",
  "Jeremiah": "OT", "Lamentations": "OT", "Ezekiel": "OT", "Daniel": "OT",
  "Hosea": "OT", "Joel": "OT", "Amos": "OT", "Obadiah": "OT", "Jonah": "OT",
  "Micah": "OT", "Nahum": "OT", "Habakkuk": "OT", "Zephaniah": "OT", "Haggai": "OT",
  "Zechariah": "OT", "Malachi": "OT",
  "Matthew": "NT", "Mark": "NT", "Luke": "NT", "John": "NT", "Acts": "NT",
  "Romans": "NT", "1 Corinthians": "NT", "2 Corinthians": "NT", "Galatians": "NT",
  "Ephesians": "NT", "Philippians": "NT", "Colossians": "NT", "1 Thessalonians": "NT",
  "2 Thessalonians": "NT", "1 Timothy": "NT", "2 Timothy": "NT", "Titus": "NT",
  "Philemon": "NT", "Hebrews": "NT", "James": "NT", "1 Peter": "NT", "2 Peter": "NT",
  "1 John": "NT", "2 John": "NT", "3 John": "NT", "Jude": "NT", "Revelation": "NT",
};

const KJV_BOOK_ORDER = Object.keys(BOOK_TESTAMENT);

async function seed() {
  const client = await pool.connect();
  try {
    console.log("Starting seed...");

    // Load KJV data
    const { createRequire } = await import('module');
    const require = createRequire(import.meta.url);
    const versesData = require('../node_modules/kjv/json/verses-1769.json');

    // Parse all verses
    const verseEntries = Object.entries(versesData);
    console.log(`Loaded ${verseEntries.length} verses`);

    // Extract unique books in order
    const bookSet = new Set();
    for (const [ref] of verseEntries) {
      const parts = ref.split(' ');
      // Book name is everything except the last "Chapter:Verse" part
      const chapterVerse = parts[parts.length - 1];
      const bookName = parts.slice(0, parts.length - 1).join(' ');
      bookSet.add(bookName);
    }

    // Sort books in canonical order
    const allBooks = [...bookSet].sort((a, b) => {
      const idxA = KJV_BOOK_ORDER.indexOf(a);
      const idxB = KJV_BOOK_ORDER.indexOf(b);
      if (idxA === -1 && idxB === -1) return 0;
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });

    console.log(`Found ${allBooks.length} books`);

    // Clear existing data
    await client.query('TRUNCATE crudens, dictionary, strongs, verses, books RESTART IDENTITY CASCADE');
    console.log("Cleared existing data");

    // Insert books
    const bookIdMap = {};
    for (const bookName of allBooks) {
      const testament = BOOK_TESTAMENT[bookName] || 'OT';
      const result = await client.query(
        'INSERT INTO books (name, testament) VALUES ($1, $2) RETURNING id',
        [bookName, testament]
      );
      bookIdMap[bookName] = result.rows[0].id;
    }
    console.log(`Inserted ${allBooks.length} books`);

    // Insert verses in batches
    let verseCount = 0;
    const BATCH_SIZE = 500;
    let batch = [];

    for (const [ref, text] of verseEntries) {
      const parts = ref.split(' ');
      const chapterVerse = parts[parts.length - 1];
      const bookName = parts.slice(0, parts.length - 1).join(' ');
      const [chapterStr, verseStr] = chapterVerse.split(':');
      const chapter = parseInt(chapterStr);
      const verse = parseInt(verseStr);
      const bookId = bookIdMap[bookName];

      if (!bookId) continue;

      batch.push([bookId, chapter, verse, text]);

      if (batch.length >= BATCH_SIZE) {
        const valuePlaceholders = batch.map((_, i) => `($${i * 4 + 1}, $${i * 4 + 2}, $${i * 4 + 3}, $${i * 4 + 4})`).join(',');
        await client.query(
          `INSERT INTO verses (book_id, chapter, verse, text) VALUES ${valuePlaceholders}`,
          batch.flat()
        );
        verseCount += batch.length;
        batch = [];
        process.stdout.write(`\rInserted ${verseCount} verses...`);
      }
    }

    if (batch.length > 0) {
      const valuePlaceholders = batch.map((_, i) => `($${i * 4 + 1}, $${i * 4 + 2}, $${i * 4 + 3}, $${i * 4 + 4})`).join(',');
      await client.query(
        `INSERT INTO verses (book_id, chapter, verse, text) VALUES ${valuePlaceholders}`,
        batch.flat()
      );
      verseCount += batch.length;
    }
    console.log(`\nInserted ${verseCount} verses`);

    // Insert Strong's entries (representative Hebrew and Greek entries)
    const strongsEntries = [
      ['H1', 'אָב', "Father. Derived from a primitive root meaning to bear. Used of God as Father of the nation of Israel, or in a more intimate sense. See Gen 2:24, Exod 4:22."],
      ['H7225', 'רֵאשִׁית', "Beginning, first, chief. From rosh (head). Used in Genesis 1:1 'In the beginning God created.' Indicates the absolute start of time and creation."],
      ['H430', 'אֱלֹהִים', "God, gods. Plural form of eloah. The most common Hebrew word for God. Used over 2,600 times in the OT. Denotes divine majesty and fullness of power."],
      ['H3068', 'יְהוָה', "LORD (Yahweh). The personal covenant name of God. Occurs nearly 7,000 times. Derived from the verb 'to be' (hayah), meaning the Self-Existent One. See Exod 3:14."],
      ['H2617', 'חֶסֶד', "Lovingkindness, mercy, steadfast love. A rich Hebrew word encompassing loyalty, faithfulness, and covenant love. Used frequently in the Psalms."],
      ['H539', 'אָמַן', "To confirm, support, believe. Root of amen. Implies faithfulness and trustworthiness. Used in Num 12:7 of Moses as faithful in all God's house."],
      ['H7965', 'שָׁלוֹם', "Peace, completeness, soundness, welfare. Encompasses well-being in all areas of life — health, prosperity, safety, and right relationship with God and man."],
      ['H3820', 'לֵב', "Heart, mind, inner man. Used over 800 times. In Hebrew thought the heart is the seat of thinking, feeling, and willing. See Prov 4:23."],
      ['H571', 'אֱמֶת', "Truth, faithfulness, reliability. Used of God's character and word. See Psalm 31:5; John 17:17 (Greek equivalent aletheia)."],
      ['H8416', 'תְּהִלָּה', "Praise, song of praise. From halal. The title of the book of Psalms in Hebrew (Tehillim). Used in Ps 22:3, God is enthroned on the praises of Israel."],
      ['G2316', 'θεός', "God, god. The standard Greek word for God in the New Testament. Used over 1,300 times. Appears in John 1:1 'and the Word was God.'"],
      ['G5547', 'Χριστός', "Christ, Anointed One. The Greek translation of the Hebrew Meshiach (Messiah). Used as a title and proper name for Jesus throughout the NT."],
      ['G26', 'ἀγάπη', "Love. The highest form of love in Greek — selfless, unconditional, sacrificial love. Used in John 3:16 and 1 Corinthians 13. Distinct from eros (romantic) and philia (friendship)."],
      ['G4102', 'πίστις', "Faith, belief, trust. From peitho, to persuade. Used in Hebrews 11:1, 'Faith is the substance of things hoped for.' Central concept in Paul's letters."],
      ['G5485', 'χάρις', "Grace, favor. Unmerited, undeserved favor from God. Key word in Paul's theology. See Ephesians 2:8, 'For by grace you have been saved through faith.'"],
      ['G3056', 'λόγος', "Word, reason, logic. In John 1:1 refers to the eternal Son of God: 'In the beginning was the Word.' Carried philosophical weight in Greek thought as the rational principle."],
      ['G1515', 'εἰρήνη', "Peace. The Greek equivalent of Hebrew shalom. Used in John 14:27, 'Peace I leave with you, my peace I give to you.' Also used of right relationship with God (Rom 5:1)."],
      ['G3340', 'μετανοέω', "To repent, to change the mind. Literally 'to think differently afterward.' More than remorse — it means a turning of the whole person toward God. See Luke 13:3."],
      ['G4151', 'πνεῦμα', "Spirit, wind, breath. Used of the Holy Spirit, the human spirit, and supernatural spirits. Occurs over 400 times in the NT. See John 3:8 and Acts 2."],
      ['G166', 'αἰώνιος', "Eternal, everlasting. Used in John 3:16 and John 17:3. Refers not just to endless duration but to a quality of life belonging to the age to come."],
    ];

    for (const [strongsNumber, originalWord, definition] of strongsEntries) {
      await client.query(
        'INSERT INTO strongs (strongs_number, original_word, definition) VALUES ($1, $2, $3) ON CONFLICT (strongs_number) DO NOTHING',
        [strongsNumber, originalWord, definition]
      );
    }
    console.log(`Inserted ${strongsEntries.length} Strong's entries`);

    // Insert Dictionary entries (Zondervan-style Bible Dictionary)
    const dictionaryEntries = [
      ['Jerusalem', "The holy city and capital of Israel, situated on a plateau in the Judean hills about 2,500 feet above sea level. First mentioned in the Bible as Salem (Gen 14:18), ruled by the priest-king Melchizedek. David captured the city from the Jebusites around 1004 BC and made it his capital (2 Sam 5:6-9). Solomon built the First Temple there. Jerusalem was destroyed by Nebuchadnezzar in 586 BC and later rebuilt. In the New Testament it is the site of Jesus's triumphal entry, crucifixion, and resurrection. The city holds profound significance for Judaism, Christianity, and Islam."],
      ['Moses', "The great lawgiver and prophet of Israel, born in Egypt to Levite parents Amram and Jochebed (Exod 6:20). Hidden in a basket on the Nile to escape Pharaoh's decree, he was found and raised by Pharaoh's daughter. After killing an Egyptian he fled to Midian, where God appeared to him in a burning bush (Exod 3). He led the Israelites out of Egypt through the Exodus and received the Ten Commandments at Mount Sinai. He led the Israelites for forty years in the wilderness. God spoke with him 'face to face, as a man speaks to his friend' (Exod 33:11). He died on Mount Nebo at age 120, in sight of the Promised Land."],
      ['Grace', "The free and unmerited favor of God toward sinful humanity. In the OT, grace (Hebrew: chen, hesed) is expressed through God's covenant love and deliverance of Israel. In the NT (Greek: charis), Paul develops the doctrine that salvation comes entirely by God's grace through faith in Christ, not by human works (Eph 2:8-9; Rom 3:24). Grace is contrasted with law (John 1:17; Rom 6:14). It is not merely God's attitude but His active power working in and through believers (1 Cor 15:10). John Newton's hymn 'Amazing Grace' captures its transforming character."],
      ['Covenant', "A solemn, binding agreement between God and humanity, fundamental to the structure of both Testaments. Major biblical covenants include: the Noahic (Gen 9), the Abrahamic (Gen 12, 15, 17), the Mosaic/Sinai (Exod 19-24), the Davidic (2 Sam 7), and the New Covenant (Jer 31:31-34; Luke 22:20). Each covenant involves promises, obligations, and often a sign (rainbow, circumcision, the Sabbath, etc.). The New Covenant, inaugurated by Jesus, fulfills and supersedes the Mosaic covenant, offering forgiveness of sins and the indwelling of the Holy Spirit."],
      ['Baptism', "A rite of initiation involving water, practiced in the NT by John the Baptist and continued by the church. John's baptism was one of repentance (Mark 1:4). Jesus himself was baptized by John, which inaugurated his public ministry (Matt 3:13-17). Christian baptism is performed 'in the name of the Father and of the Son and of the Holy Spirit' (Matt 28:19). Paul connects baptism with union with Christ's death and resurrection (Rom 6:3-4). Views on its mode (immersion, pouring, sprinkling) and subjects (adults only or also infants) differ among Christian traditions."],
      ['Sabbath', "The seventh day of the week, set apart for rest and worship. God rested on the seventh day of creation (Gen 2:2-3), establishing the pattern. The Sabbath commandment is one of the Ten Commandments (Exod 20:8-11). Jesus regularly taught in synagogues on the Sabbath and engaged in controversies about permissible Sabbath activities (Mark 2:23-3:6). The early church gradually shifted corporate worship to Sunday, the Lord's Day, commemorating the resurrection. Some traditions (Seventh-day Adventists) continue to observe the Saturday Sabbath."],
      ['Faith', "Trust, belief, and confident reliance upon God and His promises. In the OT, faith is expressed through trust in God's word and obedience to His commands. Hebrews 11 lists heroes of faith — Abraham, Moses, Rahab — who acted on God's promises. Paul's letters emphasize that justification before God comes through faith in Jesus Christ, not works of the law (Rom 3:28; Gal 2:16). James emphasizes that genuine faith is evidenced by works (Jas 2:14-26). Faith is both a gift of God (Eph 2:8) and a human act of trust and commitment."],
      ['Prophet', "One who speaks on behalf of God, declaring His message to His people. OT prophets such as Isaiah, Jeremiah, and Ezekiel proclaimed divine oracles, called the people to repentance, and foretold future events. Moses is described as the greatest prophet (Deut 34:10). John the Baptist is the last of the OT-style prophets, preparing the way for Jesus. Jesus himself is recognized as a prophet (Matt 21:11) and ultimately the fulfillment of all prophecy. In the NT church, prophets are listed among the gifts of the Spirit (1 Cor 12:28; Eph 4:11)."],
      ['Resurrection', "The bodily rising from the dead, central to Christian faith. The OT contains hints of resurrection belief (Job 19:25-27; Dan 12:2). Jesus raised individuals such as Lazarus (John 11), but supremely was himself raised from the dead on the third day after his crucifixion. Paul argues the resurrection is the foundation of the gospel — without it, faith is futile (1 Cor 15:14-17). The resurrection body is transformed and glorious yet physical and recognizable. Believers are promised future bodily resurrection at Christ's return (1 Thess 4:13-18; Rev 20:4-6)."],
      ['Temple', "The central place of worship in ancient Israel, located on Mount Moriah in Jerusalem. Solomon built the First Temple around 960 BC (1 Kings 6-8), destroyed by Nebuchadnezzar in 586 BC. The Second Temple was built under Zerubbabel after the return from exile (Ezra 3:8-13) and later magnificently expanded by Herod the Great. Jesus regularly taught in Herod's Temple and cleansed it of commercial activity (John 2:13-22). He predicted its destruction, which occurred in AD 70 under Rome. In NT theology, the church (1 Cor 3:16-17) and individual believers (1 Cor 6:19-20) are called temples of the Holy Spirit."],
      ['Prayer', "Communication with God — adoration, confession, thanksgiving, and supplication. The OT records many prayers, from Abraham's intercession for Sodom (Gen 18) to the Psalms as a whole. Jesus modeled and taught prayer, giving the Lord's Prayer as a pattern (Matt 6:9-13). He often withdrew to pray alone (Luke 5:16) and prayed intensely in Gethsemane (Luke 22:39-46). Paul exhorts believers to 'pray without ceasing' (1 Thess 5:17) and lists prayer as a key element of spiritual warfare (Eph 6:18). The Holy Spirit helps believers pray (Rom 8:26-27)."],
      ['Atonement', "The means by which sin is covered or removed, restoring the relationship between God and humanity. In the OT, atonement was made through animal sacrifice, particularly on the Day of Atonement (Yom Kippur, Lev 16). The concept involves substitution — an innocent life given in place of the guilty. In the NT, Jesus is the ultimate atoning sacrifice (1 John 2:2; 4:10; Rom 3:25). Hebrews explains that his sacrifice was once-for-all, unlike the repeated OT sacrifices (Heb 9:26; 10:10). Various theories of the atonement emphasize different aspects: substitution, moral example, ransom, or Christus Victor."],
      ['Pentecost', "Originally the Feast of Weeks (Shavuot), celebrated fifty days after Passover, offering the first fruits of the harvest (Lev 23:15-21; Deut 16:9-12). In the NT, the term refers to the day when the Holy Spirit was poured out on the gathered disciples in Jerusalem, fifty days after the resurrection (Acts 2). This event empowered the church for mission, with speaking in tongues and bold proclamation. Peter's sermon resulted in 3,000 conversions. Pentecost is often called the 'birthday of the church.' The Pentecostal and Charismatic movements emphasize the Spirit's gifts given at this event."],
    ];

    for (const [word, definition] of dictionaryEntries) {
      await client.query(
        'INSERT INTO dictionary (word, definition) VALUES ($1, $2) ON CONFLICT (word) DO NOTHING',
        [word, definition]
      );
    }
    console.log(`Inserted ${dictionaryEntries.length} dictionary entries`);

    // Insert Cruden's Concordance entries (references to Apocrypha)
    const crudensEntries = [
      ['Wisdom', "The personification of divine wisdom appears throughout the Apocrypha. Wisdom of Solomon 7:22-8:1 gives an extended meditation on Wisdom's nature and attributes, describing her as 'a breath of the power of God, and a pure emanation of the glory of the Almighty.' See also Sir 1:1-10; 24:1-22; Bar 3:9-4:4; Wis 6:12-25; 7:7-12; 9:1-18; 10:1-21."],
      ['Prayer', "Prayer appears throughout the Apocrypha as a central act of piety. Notable prayers include: Tobit's prayer in affliction (Tob 3:2-6); Judith's prayer before her mission (Jdt 9:2-14); Manasseh's prayer of penitence (The Prayer of Manasseh); Daniel's companions in the furnace (Song of the Three Young Men in the Greek Daniel); and the prayer of Azariah (Pr Azar). See also Sir 39:5-6; 2 Macc 1:24-29."],
      ['Temple', "The Jerusalem Temple features prominently in the Apocrypha, particularly in relation to its desecration and rededication. 1 Maccabees 1:20-64 describes Antiochus Epiphanes plundering and desecrating the Temple. Its purification by Judas Maccabeus is recounted in 1 Macc 4:36-59 and 2 Macc 10:1-8, establishing the festival of Hanukkah. See also 2 Macc 3:1-40 (Heliodorus); Sir 50:1-21 (Simon the High Priest); Jdt 16:18-20."],
      ['Righteousness', "A dominant theme in the Apocryphal writings. The Wisdom of Solomon contrasts the fate of the righteous and the wicked at length (Wis 1-5). Tobit exemplifies righteous living through almsgiving and burial of the dead. Sirach repeatedly enjoins righteous conduct and the keeping of the commandments (Sir 27:8; 44:10). See also Bar 5:2-4; 2 Esdras 7:17; 1 Macc 2:29; Wis 3:1-9."],
      ['Judith', "The heroine of the deuterocanonical Book of Judith. A devout Jewish widow of Bethulia, she saved her people from Holofernes, the Assyrian general besieging the city. Through her courage and cunning she gained access to his tent, killed him with his own sword, and returned with his head (Jdt 10-13). The book celebrates faithful piety overcoming military might. Her song of praise (Jdt 16) echoes the Song of Deborah (Judg 5). See Jdt 8:1-8; 10:1-5; 12:10-13:10."],
      ['Tobit', "The central figure of the deuterocanonical Book of Tobit. An Israelite of the tribe of Naphtali exiled to Nineveh, he practiced righteousness — especially giving alms and burying the dead — despite persecution. Blinded by accident, he sent his son Tobias to retrieve silver from a kinsman in Media. The angel Raphael accompanied Tobias, who married Sarah and healed his father's blindness using the fish's gall (Tob 6:16-18; 11:7-13). See Tob 1:1-2:10; 3:16-17; 12:6-15 (Raphael's revelation)."],
      ['Maccabees', "The Maccabees (or Hasmoneans) were the priestly family who led the Jewish revolt against the Seleucid empire under Antiochus IV Epiphanes (175-164 BC). Mattathias began the revolt (1 Macc 2:1-28) and his son Judas Maccabeus led military campaigns to recapture and rededicate the Temple (1 Macc 3-4). The books of 1 and 2 Maccabees record this period. Key passages: 1 Macc 1:41-64 (persecution); 2:1-70 (Mattathias); 4:36-59 (Hanukkah); 2 Macc 7 (martyrdom of mother and seven sons); 12:43-45 (prayer for the dead)."],
      ['Angel', "Angels serve as messengers and agents of God throughout the Apocrypha. Raphael is introduced as 'one of the seven angels who stand ready and enter before the glory of the Lord' (Tob 12:15), sent to heal Tobit and Tobias. The angel who rescues Shadrach, Meshach, and Abednego from the furnace appears in the Greek additions to Daniel (Song of Three; Pr Azar 1:26). See also Tob 3:17; 5:4-9; 12:11-22; 2 Macc 3:24-26; 10:29-30; 11:8."],
      ['Sirach', "Also called Ecclesiasticus or the Wisdom of Jesus son of Sirach. Written c. 180 BC in Hebrew by a Jerusalem scribe named Ben Sira, translated into Greek by his grandson c. 132 BC. A wisdom book in the tradition of Proverbs, it covers ethical conduct, family life, worship, friendship, and the praise of famous men (chapters 44-50). Key passages: Sir 1:1-10 (the source of wisdom); 24:1-22 (Wisdom's self-praise); 38:24-39:11 (the scribe's vocation); 44:1-50:21 (Praise of the Fathers). Widely quoted in early Christian literature."],
      ['Almsgiving', "The practice of charitable giving is one of the most emphasized virtues in the Apocrypha. Tobit is held up as the exemplar of generous almsgiving (Tob 1:16-17; 4:7-11). Sirach frequently commends the practice (Sir 3:30; 7:10; 29:12; 35:2). The Wisdom of Solomon warns against the wealth gained at the expense of the poor (Wis 2:6-9). See also Tob 12:8-9, where Raphael says 'almsgiving saves from death and purges away every sin'; Sir 29:8-13; 2 Macc 1:14."],
    ];

    for (const [word, references] of crudensEntries) {
      await client.query(
        'INSERT INTO crudens (word, "references") VALUES ($1, $2) ON CONFLICT (word) DO NOTHING',
        [word, references]
      );
    }
    console.log(`Inserted ${crudensEntries.length} Cruden's entries`);

    console.log("\n✅ Seed complete!");
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
