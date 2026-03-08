export type PaulMisinterpretation = {
  title: string;
  titleEs: string;
  misinterpretation: string;
  misinterpretationEs: string;
  actualMeaning: string;
  actualMeaningEs: string;
  paulScriptures: string[];
  yahawashiAlignment: string;
  yahawashiAlignmentEs: string;
  yahawashiScriptures: string[];
  torahAlignment: string;
  torahAlignmentEs: string;
  torahScriptures: string[];
  category: "Law" | "Grace" | "Salvation" | "Identity" | "Conduct" | "Dietary" | "Sabbath";
};

export type PaulTeaching = {
  title: string;
  titleEs: string;
  summary: string;
  summaryEs: string;
  scriptures: string[];
  yahawashiParallel: string;
  yahawashiParallelEs: string;
  yahawashiScriptures: string[];
  torahParallel: string;
  torahParallelEs: string;
  torahScriptures: string[];
  category: "Faith" | "Obedience" | "Prophecy" | "Repentance" | "Unity" | "Endurance";
};

export type PaulBio = {
  name: string;
  nameEs: string;
  sacredName: string;
  formerName: string;
  tribe: string;
  tribeEs: string;
  occupation: string;
  occupationEs: string;
  conversion: string;
  conversionEs: string;
  conversionScripture: string;
  mission: string;
  missionEs: string;
  epistles: string[];
  martyrdom: string;
  martyrdomEs: string;
  keyVerse: string;
  keyVerseText: string;
  keyVerseTextEs: string;
};

export const PAUL_BIO: PaulBio = {
  name: "Saul/Paul (Sha'ahwala/Inayawa)",
  nameEs: "Saulo/Pablo (Sha'ahwala/Inayawa)",
  sacredName: "Sha'ahwala/Inayawa",
  formerName: "Saul (Sha'ahwala) of Tarsus",
  tribe: "Tribe of Benjamin (Banyaman)",
  tribeEs: "Tribu de Benjamín (Banyaman)",
  occupation: "Pharisee, tentmaker, apostle to the nations",
  occupationEs: "Fariseo, fabricante de tiendas, apóstol a las naciones",
  conversion: "Encountered Yahawashi on the road to Damascus while persecuting believers. Was blinded for three days, then baptized by Ananias. Transformed from chief persecutor to chief apostle to the nations.",
  conversionEs: "Encontró a Yahawashi en el camino a Damasco mientras perseguía a los creyentes. Quedó ciego por tres días, luego fue bautizado por Ananías. Transformado del principal perseguidor al principal apóstol a las naciones.",
  conversionScripture: "Acts 9:1–19",
  mission: "Called to preach to the Gentile nations, but always went to the synagogue first. Established assemblies throughout Asia Minor, Greece, and Rome. Wrote 13 epistles that make up nearly half the New Testament.",
  missionEs: "Llamado a predicar a las naciones gentiles, pero siempre iba primero a la sinagoga. Estableció asambleas por toda Asia Menor, Grecia y Roma. Escribió 13 epístolas que componen casi la mitad del Nuevo Testamento.",
  epistles: ["Romans", "1 Corinthians", "2 Corinthians", "Galatians", "Ephesians", "Philippians", "Colossians", "1 Thessalonians", "2 Thessalonians", "1 Timothy", "2 Timothy", "Titus", "Philemon"],
  martyrdom: "Tradition holds he was beheaded in Rome under Emperor Nero, c. 64–67 AD",
  martyrdomEs: "La tradición sostiene que fue decapitado en Roma bajo el emperador Nerón, c. 64–67 d.C.",
  keyVerse: "2 Peter 3:15–16",
  keyVerseText: "Even as our beloved brother Paul also according to the wisdom given unto him hath written unto you; as also in all his epistles... in which are some things hard to be understood, which they that are unlearned and unstable wrest, as they do also the other scriptures, unto their own destruction.",
  keyVerseTextEs: "Como también nuestro amado hermano Pablo, según la sabiduría que le ha sido dada, os ha escrito... en las cuales hay algunas cosas difíciles de entender, las cuales los indoctos e inconstantes tuercen, como también las otras Escrituras, para su propia perdición.",
};

export const MISINTERPRETATIONS: PaulMisinterpretation[] = [
  {
    title: "\"The Law Is Abolished\"",
    titleEs: "\"La Ley Fue Abolida\"",
    misinterpretation: "Paul taught that the Law of Moses is done away with and Christians are no longer under any obligation to keep it.",
    misinterpretationEs: "Pablo enseñó que la Ley de Moisés fue eliminada y los cristianos ya no tienen obligación de guardarla.",
    actualMeaning: "Paul taught that we are no longer under the CURSE of the law (condemnation for sin) because Yahawashi redeemed us. The law itself remains holy, just, and good. Paul kept the law himself and taught others to uphold it. 'Do we then make void the law through faith? God (Ahlahayam) forbid: yea, we establish the law.' (Romans 3:31)",
    actualMeaningEs: "Pablo enseñó que ya no estamos bajo la MALDICIÓN de la ley (condenación por el pecado) porque Yahawashi nos redimió. La ley misma sigue siendo santa, justa y buena. Pablo guardaba la ley él mismo y enseñaba a otros a mantenerla. '¿Luego por la fe invalidamos la ley? En ninguna manera, sino que confirmamos la ley.' (Romanos 3:31)",
    paulScriptures: ["Romans 3:31", "Romans 7:12", "Romans 7:22", "Galatians 3:13", "Acts 21:24", "Acts 24:14"],
    yahawashiAlignment: "Yahawashi explicitly said he did NOT come to destroy the law. Not one jot or tittle would pass until all is fulfilled. Anyone who breaks the least commandment and teaches others to do so will be called least in the kingdom.",
    yahawashiAlignmentEs: "Yahawashi dijo explícitamente que NO vino a destruir la ley. Ni una jota ni una tilde pasaría hasta que todo se cumpla. Cualquiera que quebrante el menor mandamiento y enseñe a otros a hacerlo será llamado el menor en el reino.",
    yahawashiScriptures: ["Matthew 5:17–19", "Matthew 23:1–3", "Luke 16:17"],
    torahAlignment: "The Torah itself declares that Yahawah's commandments are everlasting statutes — for all generations. Moses prophesied that the law would never be abolished.",
    torahAlignmentEs: "La Torá misma declara que los mandamientos de Yahawah son estatutos eternos — para todas las generaciones. Moisés profetizó que la ley nunca sería abolida.",
    torahScriptures: ["Deuteronomy 4:2", "Deuteronomy 29:29", "Psalms 111:7–8", "Psalms 119:44", "Psalms 119:160"],
    category: "Law",
  },
  {
    title: "\"Saved by Grace Alone, Works Don't Matter\"",
    titleEs: "\"Salvos Solo por Gracia, las Obras No Importan\"",
    misinterpretation: "Paul taught that since we are saved by grace through faith, our actions and obedience to God (Ahlahayam)'s commandments are irrelevant.",
    misinterpretationEs: "Pablo enseñó que como somos salvos por gracia mediante la fe, nuestras acciones y obediencia a los mandamientos de Dios (Ahlahayam) son irrelevantes.",
    actualMeaning: "Paul taught that we cannot EARN salvation through works — it is a gift. But he equally taught that saving faith PRODUCES obedience. 'Shall we continue in sin, that grace may abound? God (Ahlahayam) forbid.' Faith without obedience is dead. Grace teaches us to deny ungodliness and live righteously.",
    actualMeaningEs: "Pablo enseñó que no podemos GANAR la salvación por obras — es un regalo. Pero igualmente enseñó que la fe salvadora PRODUCE obediencia. '¿Perseveraremos en el pecado para que la gracia abunde? En ninguna manera.' La fe sin obediencia está muerta. La gracia nos enseña a negar la impiedad y vivir justamente.",
    paulScriptures: ["Ephesians 2:8–10", "Romans 6:1–2", "Romans 6:15", "Titus 2:11–14", "Philippians 2:12–13"],
    yahawashiAlignment: "Yahawashi taught that those who love him keep his commandments. He warned that not everyone who says 'Lord, Lord' will enter the kingdom — only those who DO the will of the Father.",
    yahawashiAlignmentEs: "Yahawashi enseñó que los que lo aman guardan sus mandamientos. Advirtió que no todo el que dice 'Señor, Señor' entrará en el reino — solo los que HACEN la voluntad del Padre.",
    yahawashiScriptures: ["John 14:15", "John 14:21", "Matthew 7:21–23", "Matthew 19:17", "Revelation 22:14"],
    torahAlignment: "Moses taught that loving Yahawah IS keeping His commandments. Obedience brings blessings, disobedience brings curses. The law was given as the standard of righteousness.",
    torahAlignmentEs: "Moisés enseñó que amar a Yahawah ES guardar Sus mandamientos. La obediencia trae bendiciones, la desobediencia trae maldiciones. La ley fue dada como el estándar de justicia.",
    torahScriptures: ["Deuteronomy 6:5–6", "Deuteronomy 11:26–28", "Deuteronomy 30:15–20"],
    category: "Grace",
  },
  {
    title: "\"You Can Eat Whatever You Want\"",
    titleEs: "\"Puedes Comer Lo Que Quieras\"",
    misinterpretation: "Paul taught in Romans 14 and 1 Corinthians 10 that all foods are clean and dietary laws are abolished.",
    misinterpretationEs: "Pablo enseñó en Romanos 14 y 1 Corintios 10 que todos los alimentos son limpios y las leyes alimentarias fueron abolidas.",
    actualMeaning: "Romans 14 is about FASTING disputes and food offered to idols — not about clean vs. unclean animals. The 'weak in faith' were those who ate only vegetables for fear of accidentally eating idol meat. Paul never called unclean animals 'food.' In context, 'food' meant clean food. He taught 'whether you eat or drink, do all to the glory of God (Ahlahayam).'",
    actualMeaningEs: "Romanos 14 trata sobre disputas de AYUNO y comida ofrecida a ídolos — no sobre animales limpios vs. inmundos. Los 'débiles en la fe' eran los que comían solo vegetales por temor a comer accidentalmente carne de ídolos. Pablo nunca llamó 'comida' a los animales inmundos. En contexto, 'comida' significaba comida limpia. Enseñó 'ya sea que coman o beban, háganlo todo para la gloria de Dios (Ahlahayam).'",
    paulScriptures: ["Romans 14:1–3", "Romans 14:14–15", "1 Corinthians 8:1–13", "1 Corinthians 10:25–31", "1 Timothy 4:1–5"],
    yahawashiAlignment: "Yahawashi never declared unclean animals clean. Mark 7 is about HANDWASHING traditions, not dietary laws. Yahawashi kept the dietary laws perfectly as a Torah-observant Israelite.",
    yahawashiAlignmentEs: "Yahawashi nunca declaró limpios a los animales inmundos. Marcos 7 trata sobre tradiciones de LAVARSE LAS MANOS, no leyes alimentarias. Yahawashi guardó las leyes alimentarias perfectamente como israelita observante de la Torá.",
    yahawashiScriptures: ["Mark 7:1–23", "Matthew 15:1–20"],
    torahAlignment: "Leviticus 11 and Deuteronomy 14 give clear, eternal dietary instructions. These were never repealed. Yahawah calls them 'an abomination' — this language indicates permanence, not a temporary rule.",
    torahAlignmentEs: "Levítico 11 y Deuteronomio 14 dan instrucciones dietéticas claras y eternas. Estas nunca fueron revocadas. Yahawah las llama 'abominación' — este lenguaje indica permanencia, no una regla temporal.",
    torahScriptures: ["Leviticus 11:1–47", "Deuteronomy 14:3–21", "Isaiah 66:15–17"],
    category: "Dietary",
  },
  {
    title: "\"The Sabbath Is No Longer Required\"",
    titleEs: "\"El Sábado Ya No Es Requerido\"",
    misinterpretation: "Paul taught in Colossians 2:16 and Romans 14:5 that sabbath-keeping is optional and Christians can worship on any day.",
    misinterpretationEs: "Pablo enseñó en Colosenses 2:16 y Romanos 14:5 que guardar el sábado es opcional y los cristianos pueden adorar cualquier día.",
    actualMeaning: "Colossians 2:16–17 says 'Let no man JUDGE YOU' for keeping sabbaths and feasts — Paul was defending sabbath-keepers from judgment by pagan converts, not telling them to stop. He kept the sabbath himself in every city he visited. Romans 14:5 is about extra fasting days, not the weekly Sabbath commandment.",
    actualMeaningEs: "Colosenses 2:16–17 dice 'Nadie os JUZGUE' por guardar sábados y fiestas — Pablo estaba defendiendo a los guardadores del sábado del juicio de los conversos paganos, no diciéndoles que pararan. Él mismo guardaba el sábado en cada ciudad que visitaba. Romanos 14:5 es sobre días extra de ayuno, no el mandamiento semanal del Sábado.",
    paulScriptures: ["Colossians 2:16–17", "Romans 14:5–6", "Acts 13:14", "Acts 13:42–44", "Acts 17:2", "Acts 18:4"],
    yahawashiAlignment: "Yahawashi kept the Sabbath, taught in the synagogue every Sabbath, and declared himself Lord OF the Sabbath — not Lord who abolished it. He taught the proper way to keep it, not that it was done away with.",
    yahawashiAlignmentEs: "Yahawashi guardaba el Sábado, enseñaba en la sinagoga cada Sábado, y se declaró Señor DEL Sábado — no Señor que lo abolió. Enseñó la forma correcta de guardarlo, no que fue eliminado.",
    yahawashiScriptures: ["Mark 2:27–28", "Luke 4:16", "Matthew 12:1–12", "Matthew 24:20"],
    torahAlignment: "The Sabbath is the 4th commandment — a perpetual covenant and sign between Yahawah and His people forever. It was established at creation before Moses, before Israel.",
    torahAlignmentEs: "El Sábado es el 4to mandamiento — un pacto perpetuo y señal entre Yahawah y Su pueblo para siempre. Fue establecido en la creación antes de Moisés, antes de Israel.",
    torahScriptures: ["Exodus 20:8–11", "Exodus 31:13–17", "Genesis 2:2–3", "Isaiah 58:13–14", "Isaiah 66:23"],
    category: "Sabbath",
  },
  {
    title: "\"Circumcision Is Completely Unnecessary\"",
    titleEs: "\"La Circuncisión Es Completamente Innecesaria\"",
    misinterpretation: "Paul was against circumcision entirely and taught that it has no value at all.",
    misinterpretationEs: "Pablo estaba completamente en contra de la circuncisión y enseñó que no tiene valor alguno.",
    actualMeaning: "Paul taught that circumcision alone does not save — you cannot be justified by the physical act without faith. But he affirmed circumcision has value: 'What advantage then hath the Jew? Much every way: chiefly, because that unto them were committed the oracles of God (Ahlahayam).' He circumcised Timothy himself! His argument was against those who said circumcision was REQUIRED for salvation, not against the practice itself.",
    actualMeaningEs: "Pablo enseñó que la circuncisión sola no salva — no puedes ser justificado por el acto físico sin fe. Pero afirmó que la circuncisión tiene valor: '¿Qué ventaja tiene el judío? Mucho, en todas maneras: primero, que les ha sido confiada la palabra de Dios (Ahlahayam).' ¡Él mismo circuncidó a Timoteo! Su argumento era contra los que decían que la circuncisión era REQUERIDA para la salvación, no contra la práctica misma.",
    paulScriptures: ["Romans 3:1–2", "Romans 2:25", "Acts 16:1–3", "Galatians 5:6", "1 Corinthians 7:19"],
    yahawashiAlignment: "Yahawashi was circumcised on the eighth day according to the law. He never spoke against circumcision. He said salvation is of the Israelites.",
    yahawashiAlignmentEs: "Yahawashi fue circuncidado al octavo día según la ley. Nunca habló en contra de la circuncisión. Dijo que la salvación viene de los israelitas.",
    yahawashiScriptures: ["Luke 2:21", "John 4:22", "John 7:22–23"],
    torahAlignment: "Circumcision is an everlasting covenant given to Abraham (Abaraham) and his seed. It was never rescinded. Moses also commanded both circumcision of flesh and heart.",
    torahAlignmentEs: "La circuncisión es un pacto eterno dado a Abraham (Abaraham) y su descendencia. Nunca fue rescindido. Moisés también ordenó la circuncisión de la carne y del corazón.",
    torahScriptures: ["Genesis 17:9–14", "Deuteronomy 10:16", "Deuteronomy 30:6"],
    category: "Law",
  },
  {
    title: "\"The Law Was Only for Jews\"",
    titleEs: "\"La Ley Era Solo para los Judíos\"",
    misinterpretation: "Paul taught that Gentile believers do not need to follow the Torah — the law was only for Israel.",
    misinterpretationEs: "Pablo enseñó que los creyentes gentiles no necesitan seguir la Torá — la ley era solo para Israel.",
    actualMeaning: "Paul taught that believing Gentiles are GRAFTED INTO Israel and become part of the commonwealth. They are not exempt from the law — they are now part of the covenant people. 'There is neither Jew nor Greek... for ye are all one in HaMashiach Yahawashi.' The 'one law for the native and the stranger' principle applies.",
    actualMeaningEs: "Pablo enseñó que los creyentes gentiles son INJERTADOS EN Israel y se convierten en parte de la comunidad. No están exentos de la ley — ahora son parte del pueblo del pacto. 'No hay judío ni griego... porque todos vosotros sois uno en HaMashiach Yahawashi.' El principio de 'una ley para el nativo y el extranjero' aplica.",
    paulScriptures: ["Romans 11:17–24", "Galatians 3:28–29", "Ephesians 2:11–19"],
    yahawashiAlignment: "Yahawashi said he was sent to the lost sheep of the house of Yasharahla (Israel). He commissioned his disciples to teach ALL nations to observe ALL things he commanded.",
    yahawashiAlignmentEs: "Yahawashi dijo que fue enviado a las ovejas perdidas de la casa de Yasharahla (Israel). Comisionó a sus discípulos a enseñar a TODAS las naciones a observar TODAS las cosas que él mandó.",
    yahawashiScriptures: ["Matthew 15:24", "Matthew 28:19–20", "John 10:16"],
    torahAlignment: "The Torah explicitly states that one law applies to both the native-born Israelite and the stranger (gentile) who dwells among them. There is no separate standard.",
    torahAlignmentEs: "La Torá declara explícitamente que una ley aplica tanto al israelita nativo como al extranjero (gentil) que habita entre ellos. No hay un estándar separado.",
    torahScriptures: ["Numbers 15:15–16", "Exodus 12:49", "Leviticus 24:22", "Isaiah 56:6–7"],
    category: "Identity",
  },
  {
    title: "\"We Are Under a New Covenant, Not the Old\"",
    titleEs: "\"Estamos Bajo un Nuevo Pacto, No el Antiguo\"",
    misinterpretation: "Paul taught that the new covenant replaced the old covenant entirely, making the Torah obsolete.",
    misinterpretationEs: "Pablo enseñó que el nuevo pacto reemplazó completamente al antiguo pacto, haciendo la Torá obsoleta.",
    actualMeaning: "Paul taught from Jeremiah 31 that the new covenant does not bring a NEW law — it writes the SAME law on our hearts. The 'old' that was fading was the Levitical priesthood system (mediator), not the commandments themselves. Yahawashi is the new high priest after the order of Melchizedek, making the PRIESTHOOD change, not the law.",
    actualMeaningEs: "Pablo enseñó de Jeremías 31 que el nuevo pacto no trae una ley NUEVA — escribe la MISMA ley en nuestros corazones. Lo 'antiguo' que se desvanecía era el sistema del sacerdocio levítico (mediador), no los mandamientos mismos. Yahawashi es el nuevo sumo sacerdote según el orden de Melquisedec, haciendo el cambio del SACERDOCIO, no de la ley.",
    paulScriptures: ["Hebrews 8:8–12", "Hebrews 7:12", "2 Corinthians 3:3–6", "Romans 8:3–4"],
    yahawashiAlignment: "Yahawashi established the new covenant in his blood at the Last Supper. He said the law and prophets hang on two commandments (love God and neighbor) — both from the Torah itself. The new covenant fulfills, not abolishes.",
    yahawashiAlignmentEs: "Yahawashi estableció el nuevo pacto en su sangre en la Última Cena. Dijo que la ley y los profetas dependen de dos mandamientos (amar a Dios y al prójimo) — ambos de la Torá misma. El nuevo pacto cumple, no abolece.",
    yahawashiScriptures: ["Luke 22:20", "Matthew 22:36–40", "Matthew 5:17"],
    torahAlignment: "Jeremiah 31:31–33 explicitly defines the new covenant: 'I will put my law in their inward parts, and write it in their hearts.' The SAME Torah, internalized — not a different law.",
    torahAlignmentEs: "Jeremías 31:31–33 define explícitamente el nuevo pacto: 'Daré mi ley en su mente, y la escribiré en su corazón.' La MISMA Torá, internalizada — no una ley diferente.",
    torahScriptures: ["Jeremiah 31:31–33", "Ezekiel 36:26–27", "Deuteronomy 30:6"],
    category: "Law",
  },
  {
    title: "\"Faith Replaces Obedience\"",
    titleEs: "\"La Fe Reemplaza la Obediencia\"",
    misinterpretation: "Paul taught that since we are justified by faith, obedience to God (Ahlahayam)'s commandments is legalism and bondage.",
    misinterpretationEs: "Pablo enseñó que como somos justificados por la fe, la obediencia a los mandamientos de Dios (Ahlahayam) es legalismo y esclavitud.",
    actualMeaning: "Paul taught the 'obedience of faith' — true faith leads to obedience. He called disobedience to the law 'sin' (Romans 7:7). He kept the commandments himself and taught others to do the same. What Paul opposed was trying to earn salvation by works WITHOUT faith, not obedience itself.",
    actualMeaningEs: "Pablo enseñó la 'obediencia de la fe' — la verdadera fe lleva a la obediencia. Llamó a la desobediencia de la ley 'pecado' (Romanos 7:7). Guardaba los mandamientos él mismo y enseñaba a otros a hacer lo mismo. Lo que Pablo se oponía era tratar de ganar la salvación por obras SIN fe, no la obediencia misma.",
    paulScriptures: ["Romans 1:5", "Romans 16:26", "Romans 7:7", "Romans 7:12", "Romans 3:31", "1 Corinthians 7:19"],
    yahawashiAlignment: "Yahawashi said 'If ye love me, keep my commandments.' He said those who practice lawlessness will be rejected: 'Depart from me, ye that work iniquity (lawlessness).'",
    yahawashiAlignmentEs: "Yahawashi dijo 'Si me amáis, guardad mis mandamientos.' Dijo que los que practican la iniquidad serán rechazados: 'Apartaos de mí, hacedores de maldad (iniquidad).'",
    yahawashiScriptures: ["John 14:15", "Matthew 7:21–23", "John 15:10", "1 John 2:3–4"],
    torahAlignment: "Moses constantly taught that loving Yahawah means obeying His voice and keeping His commandments. Faith and obedience were never separated in the Torah.",
    torahAlignmentEs: "Moisés constantemente enseñó que amar a Yahawah significa obedecer Su voz y guardar Sus mandamientos. La fe y la obediencia nunca fueron separadas en la Torá.",
    torahScriptures: ["Deuteronomy 6:5–9", "Deuteronomy 10:12–13", "Deuteronomy 13:4"],
    category: "Salvation",
  },
];

export const PAUL_TEACHINGS: PaulTeaching[] = [
  {
    title: "The Obedience of Faith",
    titleEs: "La Obediencia de la Fe",
    summary: "Paul's central message was the 'obedience of faith' — that true faith in Yahawashi produces a life of obedience to Yahawah's commandments. He bookended the entire book of Romans with this phrase.",
    summaryEs: "El mensaje central de Pablo fue la 'obediencia de la fe' — que la verdadera fe en Yahawashi produce una vida de obediencia a los mandamientos de Yahawah. Enmarcó todo el libro de Romanos con esta frase.",
    scriptures: ["Romans 1:5", "Romans 16:26", "Romans 6:16–18"],
    yahawashiParallel: "Yahawashi taught that hearing AND doing is the foundation of true discipleship. The wise man builds on the rock by doing what Yahawashi commands.",
    yahawashiParallelEs: "Yahawashi enseñó que oír Y hacer es el fundamento del verdadero discipulado. El hombre sabio construye sobre la roca haciendo lo que Yahawashi manda.",
    yahawashiScriptures: ["Matthew 7:24–27", "Luke 6:46", "John 14:15"],
    torahParallel: "Moses told Israel that if they would obey Yahawah's voice and keep His covenant, they would be His treasured people above all nations.",
    torahParallelEs: "Moisés dijo a Israel que si obedecían la voz de Yahawah y guardaban Su pacto, serían Su pueblo preciado sobre todas las naciones.",
    torahScriptures: ["Exodus 19:5–6", "Deuteronomy 28:1–2"],
    category: "Obedience",
  },
  {
    title: "Justification by Faith",
    titleEs: "Justificación por la Fe",
    summary: "Paul taught that no man is justified by the deeds of the law alone — but by faith in Yahawashi HaMashiach. This does not nullify the law but establishes it. Abraham (Abaraham) was counted righteous by faith BEFORE the law was given, proving faith was always the foundation.",
    summaryEs: "Pablo enseñó que ningún hombre es justificado solo por las obras de la ley — sino por la fe en Yahawashi HaMashiach. Esto no anula la ley sino que la establece. Abraham (Abaraham) fue contado justo por la fe ANTES de que la ley fuera dada, probando que la fe siempre fue el fundamento.",
    scriptures: ["Romans 3:28–31", "Romans 4:1–5", "Galatians 2:16", "Galatians 3:6–9"],
    yahawashiParallel: "Yahawashi commended great faith wherever he found it and connected faith with healing and salvation. He also said 'Thy faith hath saved thee.'",
    yahawashiParallelEs: "Yahawashi elogió la gran fe dondequiera que la encontró y conectó la fe con la sanidad y la salvación. También dijo 'Tu fe te ha salvado.'",
    yahawashiScriptures: ["Matthew 9:22", "Matthew 8:10–13", "Luke 7:50", "Mark 5:34"],
    torahParallel: "Abraham (Abaraham) 'believed in Yahawah; and he counted it to him for righteousness.' The Torah records this faith-based righteousness as the pattern from the very beginning.",
    torahParallelEs: "Abraham (Abaraham) 'creyó a Yahawah, y le fue contado por justicia.' La Torá registra esta justicia basada en la fe como el patrón desde el principio.",
    torahScriptures: ["Genesis 15:6", "Habakkuk 2:4"],
    category: "Faith",
  },
  {
    title: "The Resurrection of the Dead",
    titleEs: "La Resurrección de los Muertos",
    summary: "Paul taught extensively about the bodily resurrection — that Yahawashi was raised from the dead as the firstfruits, and that all believers will be resurrected at his return. Without the resurrection, our faith is in vain.",
    summaryEs: "Pablo enseñó extensamente sobre la resurrección corporal — que Yahawashi fue resucitado de entre los muertos como las primicias, y que todos los creyentes serán resucitados en su regreso. Sin la resurrección, nuestra fe es en vano.",
    scriptures: ["1 Corinthians 15:1–22", "1 Corinthians 15:42–55", "1 Thessalonians 4:13–18", "Philippians 3:20–21"],
    yahawashiParallel: "Yahawashi himself taught the resurrection: 'I am the resurrection and the life.' He raised Lazarus and prophesied his own resurrection on the third day.",
    yahawashiParallelEs: "Yahawashi mismo enseñó la resurrección: 'Yo soy la resurrección y la vida.' Resucitó a Lázaro y profetizó su propia resurrección al tercer día.",
    yahawashiScriptures: ["John 11:25–26", "John 5:28–29", "Matthew 16:21"],
    torahParallel: "The prophets foretold the resurrection. Daniel prophesied that many who sleep in the dust shall awake. Isaiah spoke of Yahawah swallowing up death in victory.",
    torahParallelEs: "Los profetas predijeron la resurrección. Daniel profetizó que muchos de los que duermen en el polvo despertarán. Isaías habló de Yahawah tragando la muerte en victoria.",
    torahScriptures: ["Daniel 12:2–3", "Isaiah 25:8", "Isaiah 26:19", "Hosea 13:14"],
    category: "Prophecy",
  },
  {
    title: "Grafted Into Israel",
    titleEs: "Injertados en Israel",
    summary: "Paul used the olive tree metaphor to explain that believing Gentiles are grafted into the commonwealth of Israel — they do not replace Israel but join the covenant people. Natural branches (unbelieving Israelites) can be grafted back in.",
    summaryEs: "Pablo usó la metáfora del olivo para explicar que los gentiles creyentes son injertados en la comunidad de Israel — no reemplazan a Israel sino que se unen al pueblo del pacto. Las ramas naturales (israelitas incrédulos) pueden ser injertadas de nuevo.",
    scriptures: ["Romans 11:17–27", "Ephesians 2:11–19", "Galatians 3:28–29"],
    yahawashiParallel: "Yahawashi said he had 'other sheep' not of this fold who must also be brought in. He was sent first to the lost sheep of Israel but his redemption extends to all who believe.",
    yahawashiParallelEs: "Yahawashi dijo que tenía 'otras ovejas' que no eran de este redil que también debían ser traídas. Fue enviado primero a las ovejas perdidas de Israel pero su redención se extiende a todos los que creen.",
    yahawashiScriptures: ["John 10:16", "Matthew 15:24", "Matthew 28:19–20"],
    torahParallel: "The Torah always made provision for the stranger (ger) to join Israel and keep the same laws. Ruth the Moabitess is the model — she joined Israel and kept Israel's laws.",
    torahParallelEs: "La Torá siempre hizo provisión para que el extranjero (ger) se uniera a Israel y guardara las mismas leyes. Rut la moabita es el modelo — se unió a Israel y guardó las leyes de Israel.",
    torahScriptures: ["Numbers 15:15–16", "Ruth 1:16–17", "Isaiah 56:6–8", "Exodus 12:48–49"],
    category: "Unity",
  },
  {
    title: "Put On the Whole Armor of God (Ahlahayam)",
    titleEs: "Vestíos de Toda la Armadura de Dios (Ahlahayam)",
    summary: "Paul taught believers to stand firm against spiritual warfare by putting on the full armor of Yahawah — truth, righteousness, the gospel of peace, faith, salvation, and the word of God (Ahlahayam) (the sword of the Spirit).",
    summaryEs: "Pablo enseñó a los creyentes a mantenerse firmes contra la guerra espiritual poniéndose toda la armadura de Yahawah — verdad, justicia, el evangelio de paz, fe, salvación y la palabra de Dios (Ahlahayam) (la espada del Espíritu).",
    scriptures: ["Ephesians 6:10–18", "2 Corinthians 10:3–5", "2 Timothy 4:7–8"],
    yahawashiParallel: "Yahawashi defeated the devil by quoting scripture (the Torah). He told his disciples that in the world they would have tribulation, but to be of good cheer because he has overcome the world.",
    yahawashiParallelEs: "Yahawashi derrotó al diablo citando las escrituras (la Torá). Dijo a sus discípulos que en el mundo tendrían tribulación, pero que tuvieran ánimo porque él ha vencido al mundo.",
    yahawashiScriptures: ["Matthew 4:1–11", "John 16:33", "Luke 10:19"],
    torahParallel: "Moses told Israel to be strong and courageous, for Yahawah fights for them. The Torah is the foundation of every piece of spiritual armor Paul describes.",
    torahParallelEs: "Moisés dijo a Israel que fueran fuertes y valientes, porque Yahawah pelea por ellos. La Torá es el fundamento de cada pieza de la armadura espiritual que Pablo describe.",
    torahScriptures: ["Deuteronomy 31:6", "Deuteronomy 20:1–4", "Isaiah 59:17"],
    category: "Endurance",
  },
  {
    title: "Repentance and Turning from Sin",
    titleEs: "Arrepentimiento y Apartarse del Pecado",
    summary: "Paul preached repentance to every audience — Jews and Gentiles alike. He taught that the goodness of God (Ahlahayam) leads to repentance, and called all men everywhere to repent and turn to Yahawah, doing works worthy of repentance.",
    summaryEs: "Pablo predicó el arrepentimiento a toda audiencia — judíos y gentiles por igual. Enseñó que la bondad de Dios (Ahlahayam) lleva al arrepentimiento, y llamó a todos los hombres en todas partes a arrepentirse y volverse a Yahawah, haciendo obras dignas de arrepentimiento.",
    scriptures: ["Acts 17:30–31", "Acts 26:20", "Romans 2:4", "2 Corinthians 7:10"],
    yahawashiParallel: "Yahawashi's very first message was 'Repent, for the kingdom of heaven is at hand.' He came to call sinners to repentance.",
    yahawashiParallelEs: "El primer mensaje de Yahawashi fue 'Arrepentíos, porque el reino de los cielos se ha acercado.' Vino a llamar a los pecadores al arrepentimiento.",
    yahawashiScriptures: ["Matthew 4:17", "Mark 1:15", "Luke 5:32", "Luke 13:3"],
    torahParallel: "Moses taught that when Israel turns back to Yahawah with all their heart and soul, He will restore them. Repentance and return to the commandments was always the path back.",
    torahParallelEs: "Moisés enseñó que cuando Israel regrese a Yahawah con todo su corazón y alma, Él los restaurará. El arrepentimiento y el regreso a los mandamientos siempre fue el camino de vuelta.",
    torahScriptures: ["Deuteronomy 30:1–10", "2 Chronicles 7:14", "Ezekiel 18:30–32"],
    category: "Repentance",
  },
];

export type LocalizedMisinterpretation = {
  slug: string;
  title: string;
  misinterpretation: string;
  actualMeaning: string;
  paulScriptures: string[];
  yahawashiAlignment: string;
  yahawashiScriptures: string[];
  torahAlignment: string;
  torahScriptures: string[];
  category: string;
};

export type LocalizedTeaching = {
  slug: string;
  title: string;
  summary: string;
  scriptures: string[];
  yahawashiParallel: string;
  yahawashiScriptures: string[];
  torahParallel: string;
  torahScriptures: string[];
  category: string;
};

export function getLocalizedMisinterpretations(language: string): LocalizedMisinterpretation[] {
  return MISINTERPRETATIONS.map(m => ({
    slug: m.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    title: language === "es" ? m.titleEs : m.title,
    misinterpretation: language === "es" ? m.misinterpretationEs : m.misinterpretation,
    actualMeaning: language === "es" ? m.actualMeaningEs : m.actualMeaning,
    paulScriptures: m.paulScriptures,
    yahawashiAlignment: language === "es" ? m.yahawashiAlignmentEs : m.yahawashiAlignment,
    yahawashiScriptures: m.yahawashiScriptures,
    torahAlignment: language === "es" ? m.torahAlignmentEs : m.torahAlignment,
    torahScriptures: m.torahScriptures,
    category: m.category,
  }));
}

export function getLocalizedTeachings(language: string): LocalizedTeaching[] {
  return PAUL_TEACHINGS.map(t => ({
    slug: t.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    title: language === "es" ? t.titleEs : t.title,
    summary: language === "es" ? t.summaryEs : t.summary,
    scriptures: t.scriptures,
    yahawashiParallel: language === "es" ? t.yahawashiParallelEs : t.yahawashiParallel,
    yahawashiScriptures: t.yahawashiScriptures,
    torahParallel: language === "es" ? t.torahParallelEs : t.torahParallel,
    torahScriptures: t.torahScriptures,
    category: t.category,
  }));
}

export function getLocalizedBio(language: string) {
  const b = PAUL_BIO;
  return {
    name: language === "es" ? b.nameEs : b.name,
    sacredName: b.sacredName,
    formerName: b.formerName,
    tribe: language === "es" ? b.tribeEs : b.tribe,
    occupation: language === "es" ? b.occupationEs : b.occupation,
    conversion: language === "es" ? b.conversionEs : b.conversion,
    conversionScripture: b.conversionScripture,
    mission: language === "es" ? b.missionEs : b.mission,
    epistles: b.epistles,
    martyrdom: language === "es" ? b.martyrdomEs : b.martyrdom,
    keyVerse: b.keyVerse,
    keyVerseText: language === "es" ? b.keyVerseTextEs : b.keyVerseText,
  };
}
