import { sendPushToUser } from "./push";
import { storage } from "./storage";

const VOTD_VERSES = [
  { book: "Genesis", chapter: 1, verse: 1, text: "In the beginning God (Ahlahayam) created the heaven and the earth." },
  { book: "Psalms", chapter: 23, verse: 1, text: "The LORD is my shepherd; I shall not want." },
  { book: "Psalms", chapter: 27, verse: 1, text: "The LORD is my light and my salvation; whom shall I fear?" },
  { book: "Psalms", chapter: 46, verse: 1, text: "God (Ahlahayam) is our refuge and strength, a very present help in trouble." },
  { book: "Psalms", chapter: 119, verse: 105, text: "Thy word is a lamp unto my feet, and a light unto my path." },
  { book: "Psalms", chapter: 37, verse: 4, text: "Delight thyself also in the LORD; and he shall give thee the desires of thine heart." },
  { book: "Psalms", chapter: 91, verse: 1, text: "He that dwelleth in the secret place of the most High shall abide under the shadow of the Almighty." },
  { book: "Psalms", chapter: 34, verse: 8, text: "O taste and see that the LORD is good: blessed is the man that trusteth in him." },
  { book: "Psalms", chapter: 18, verse: 2, text: "The LORD is my rock, and my fortress, and my deliverer." },
  { book: "Psalms", chapter: 121, verse: 1, text: "I will lift up mine eyes unto the hills, from whence cometh my help." },
  { book: "Psalms", chapter: 1, verse: 1, text: "Blessed is the man that walketh not in the counsel of the ungodly." },
  { book: "Psalms", chapter: 51, verse: 10, text: "Create in me a clean heart, O God (Ahlahayam); and renew a right spirit within me." },
  { book: "Psalms", chapter: 103, verse: 1, text: "Bless the LORD, O my soul: and all that is within me, bless his holy name." },
  { book: "Psalms", chapter: 150, verse: 6, text: "Let every thing that hath breath praise the LORD." },
  { book: "Proverbs", chapter: 3, verse: 5, text: "Trust in the LORD with all thine heart; and lean not unto thine own understanding." },
  { book: "Proverbs", chapter: 3, verse: 6, text: "In all thy ways acknowledge him, and he shall direct thy paths." },
  { book: "Proverbs", chapter: 4, verse: 7, text: "Wisdom is the principal thing; therefore get wisdom: and with all thy getting get understanding." },
  { book: "Proverbs", chapter: 22, verse: 6, text: "Train up a child in the way he should go: and when he is old, he will not depart from it." },
  { book: "Proverbs", chapter: 16, verse: 3, text: "Commit thy works unto the LORD, and thy thoughts shall be established." },
  { book: "Proverbs", chapter: 1, verse: 7, text: "The fear of the LORD is the beginning of knowledge." },
  { book: "Isaiah", chapter: 40, verse: 31, text: "But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles." },
  { book: "Isaiah", chapter: 41, verse: 10, text: "Fear thou not; for I am with thee: be not dismayed; for I am thy God (Ahlahayam)." },
  { book: "Isaiah", chapter: 53, verse: 5, text: "But he was wounded for our transgressions, he was bruised for our iniquities." },
  { book: "Isaiah", chapter: 55, verse: 6, text: "Seek ye the LORD while he may be found, call ye upon him while he is near." },
  { book: "Isaiah", chapter: 26, verse: 3, text: "Thou wilt keep him in perfect peace, whose mind is stayed on thee." },
  { book: "Jeremiah", chapter: 29, verse: 11, text: "For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil." },
  { book: "Jeremiah", chapter: 33, verse: 3, text: "Call unto me, and I will answer thee, and shew thee great and mighty things." },
  { book: "Lamentations", chapter: 3, verse: 22, text: "It is of the LORD's mercies that we are not consumed, because his compassions fail not." },
  { book: "Lamentations", chapter: 3, verse: 23, text: "They are new every morning: great is thy faithfulness." },
  { book: "Deuteronomy", chapter: 28, verse: 1, text: "If thou shalt hearken diligently unto the voice of the LORD thy God (Ahlahayam), the LORD thy God (Ahlahayam) will set thee on high above all nations." },
  { book: "Deuteronomy", chapter: 31, verse: 6, text: "Be strong and of a good courage; for the LORD thy God (Ahlahayam), he it is that doth go with thee." },
  { book: "Joshua", chapter: 1, verse: 9, text: "Be strong and of a good courage; be not afraid, for the LORD thy God (Ahlahayam) is with thee whithersoever thou goest." },
  { book: "Ecclesiastes", chapter: 12, verse: 13, text: "Fear God (Ahlahayam), and keep his commandments: for this is the whole duty of man." },
  { book: "Micah", chapter: 6, verse: 8, text: "What doth the LORD require of thee, but to do justly, and to love mercy, and to walk humbly with thy God (Ahlahayam)?" },
  { book: "Habakkuk", chapter: 2, verse: 4, text: "The just shall live by his faith." },
  { book: "Exodus", chapter: 14, verse: 14, text: "The LORD shall fight for you, and ye shall hold your peace." },
  { book: "Matthew", chapter: 5, verse: 14, text: "Ye are the light of the world. A city that is set on an hill cannot be hid." },
  { book: "Matthew", chapter: 6, verse: 33, text: "Seek ye first the kingdom of God (Ahlahayam), and his righteousness; and all these things shall be added unto you." },
  { book: "Matthew", chapter: 7, verse: 7, text: "Ask, and it shall be given you; seek, and ye shall find; knock, and it shall be opened unto you." },
  { book: "Matthew", chapter: 11, verse: 28, text: "Come unto me, all ye that labour and are heavy laden, and I will give you rest." },
  { book: "John", chapter: 3, verse: 16, text: "For God (Ahlahayam) so loved the world, that he gave his only begotten Son." },
  { book: "John", chapter: 8, verse: 32, text: "And ye shall know the truth, and the truth shall make you free." },
  { book: "John", chapter: 14, verse: 27, text: "Peace I leave with you, my peace I give unto you." },
  { book: "John", chapter: 16, verse: 33, text: "In the world ye shall have tribulation: but be of good cheer; I have overcome the world." },
  { book: "Romans", chapter: 8, verse: 28, text: "All things work together for good to them that love God (Ahlahayam)." },
  { book: "Romans", chapter: 8, verse: 31, text: "If God (Ahlahayam) be for us, who can be against us?" },
  { book: "Romans", chapter: 12, verse: 2, text: "Be not conformed to this world: but be ye transformed by the renewing of your mind." },
  { book: "Galatians", chapter: 5, verse: 22, text: "The fruit of the Spirit is love, joy, peace, longsuffering, gentleness, goodness, faith." },
  { book: "Ephesians", chapter: 6, verse: 11, text: "Put on the whole armour of God (Ahlahayam), that ye may be able to stand against the wiles of the devil." },
  { book: "Philippians", chapter: 4, verse: 6, text: "Be careful for nothing; but in every thing by prayer and supplication let your requests be made known unto God (Ahlahayam)." },
  { book: "Philippians", chapter: 4, verse: 13, text: "I can do all things through Christ which strengtheneth me." },
  { book: "2 Timothy", chapter: 1, verse: 7, text: "God (Ahlahayam) hath not given us the spirit of fear; but of power, and of love, and of a sound mind." },
  { book: "Hebrews", chapter: 11, verse: 1, text: "Now faith is the substance of things hoped for, the evidence of things not seen." },
  { book: "James", chapter: 1, verse: 5, text: "If any of you lack wisdom, let him ask of God (Ahlahayam), that giveth to all men liberally." },
  { book: "1 Peter", chapter: 5, verse: 7, text: "Casting all your care upon him; for he careth for you." },
  { book: "1 John", chapter: 4, verse: 8, text: "He that loveth not knoweth not God (Ahlahayam); for God (Ahlahayam) is love." },
  { book: "Revelation", chapter: 21, verse: 4, text: "God (Ahlahayam) shall wipe away all tears from their eyes; and there shall be no more death." },
  { book: "Wisdom of Solomon", chapter: 3, verse: 1, text: "The souls of the righteous are in the hand of God (Ahlahayam), and there shall no torment touch them." },
  { book: "Sirach", chapter: 2, verse: 1, text: "My son, if thou come to serve the Lord, prepare thy soul for temptation." },
  { book: "Leviticus", chapter: 19, verse: 18, text: "Thou shalt love thy neighbour as thyself: I am the LORD." },
  { book: "Numbers", chapter: 6, verse: 24, text: "The LORD bless thee, and keep thee." },
  { book: "Daniel", chapter: 2, verse: 21, text: "He changeth the times and the seasons: he giveth wisdom unto the wise." },
  { book: "Joel", chapter: 2, verse: 28, text: "I will pour out my spirit upon all flesh; and your sons and daughters shall prophesy." },
  { book: "Malachi", chapter: 3, verse: 6, text: "For I am the LORD, I change not; therefore ye sons of Jacob are not consumed." },
  { book: "Colossians", chapter: 3, verse: 23, text: "Whatsoever ye do, do it heartily, as to the Lord, and not unto men." },
  { book: "2 Timothy", chapter: 3, verse: 16, text: "All scripture is given by inspiration of God (Ahlahayam), and is profitable for doctrine." },
];

type Verse = { book: string; chapter: number; verse: number; text: string };

const FEAST_VERSES: Record<string, Verse[]> = {
  "passover": [
    { book: "Exodus", chapter: 12, verse: 13, text: "And the blood shall be to you for a token upon the houses where ye are: and when I see the blood, I will pass over you." },
    { book: "1 Corinthians", chapter: 5, verse: 7, text: "For even Christ our passover is sacrificed for us." },
    { book: "Exodus", chapter: 12, verse: 11, text: "It is the LORD's passover." },
    { book: "John", chapter: 1, verse: 29, text: "Behold the Lamb of God (Ahlahayam), which taketh away the sin of the world." },
    { book: "Exodus", chapter: 12, verse: 14, text: "And this day shall be unto you for a memorial; and ye shall keep it a feast to the LORD throughout your generations." },
  ],
  "unleavened-bread": [
    { book: "Exodus", chapter: 12, verse: 15, text: "Seven days shall ye eat unleavened bread; even the first day ye shall put away leaven out of your houses." },
    { book: "1 Corinthians", chapter: 5, verse: 8, text: "Therefore let us keep the feast, not with old leaven, neither with the leaven of malice and wickedness; but with the unleavened bread of sincerity and truth." },
    { book: "Leviticus", chapter: 23, verse: 6, text: "And on the fifteenth day of the same month is the feast of unleavened bread unto the LORD: seven days ye must eat unleavened bread." },
    { book: "Deuteronomy", chapter: 16, verse: 3, text: "Thou shalt eat no leavened bread with it; seven days shalt thou eat unleavened bread therewith, even the bread of affliction." },
    { book: "Exodus", chapter: 13, verse: 7, text: "Unleavened bread shall be eaten seven days; and there shall no leavened bread be seen with thee." },
  ],
  "firstfruits": [
    { book: "Leviticus", chapter: 23, verse: 10, text: "When ye be come into the land which I give unto you, and shall reap the harvest thereof, then ye shall bring a sheaf of the firstfruits of your harvest unto the priest." },
    { book: "1 Corinthians", chapter: 15, verse: 20, text: "But now is Christ risen from the dead, and become the firstfruits of them that slept." },
    { book: "1 Corinthians", chapter: 15, verse: 23, text: "But every man in his own order: Christ the firstfruits; afterward they that are Christ's at his coming." },
    { book: "Romans", chapter: 8, verse: 23, text: "We ourselves groan within ourselves, waiting for the adoption, to wit, the redemption of our body." },
    { book: "James", chapter: 1, verse: 18, text: "Of his own will begat he us with the word of truth, that we should be a kind of firstfruits of his creatures." },
  ],
  "pentecost": [
    { book: "Leviticus", chapter: 23, verse: 16, text: "Even unto the morrow after the seventh sabbath shall ye number fifty days; and ye shall offer a new meat offering unto the LORD." },
    { book: "Acts", chapter: 2, verse: 4, text: "And they were all filled with the Holy Ghost, and began to speak with other tongues, as the Spirit gave them utterance." },
    { book: "Acts", chapter: 2, verse: 1, text: "And when the day of Pentecost was fully come, they were all with one accord in one place." },
    { book: "Deuteronomy", chapter: 16, verse: 10, text: "And thou shalt keep the feast of weeks unto the LORD thy God (Ahlahayam) with a tribute of a freewill offering of thine hand." },
    { book: "Joel", chapter: 2, verse: 28, text: "I will pour out my spirit upon all flesh; and your sons and daughters shall prophesy." },
  ],
  "trumpets": [
    { book: "Leviticus", chapter: 23, verse: 24, text: "In the seventh month, in the first day of the month, shall ye have a sabbath, a memorial of blowing of trumpets, an holy convocation." },
    { book: "Numbers", chapter: 29, verse: 1, text: "And in the seventh month, on the first day of the month, ye shall have an holy convocation; ye shall do no servile work: it is a day of blowing the trumpets unto you." },
    { book: "1 Thessalonians", chapter: 4, verse: 16, text: "For the Lord himself shall descend from heaven with a shout, with the voice of the archangel, and with the trump of God (Ahlahayam)." },
    { book: "Psalms", chapter: 81, verse: 3, text: "Blow up the trumpet in the new moon, in the time appointed, on our solemn feast day." },
    { book: "1 Corinthians", chapter: 15, verse: 52, text: "In a moment, in the twinkling of an eye, at the last trump: for the trumpet shall sound, and the dead shall be raised incorruptible." },
  ],
  "atonement": [
    { book: "Leviticus", chapter: 23, verse: 27, text: "Also on the tenth day of this seventh month there shall be a day of atonement: it shall be an holy convocation unto you; and ye shall afflict your souls." },
    { book: "Leviticus", chapter: 16, verse: 30, text: "For on that day shall the priest make an atonement for you, to cleanse you, that ye may be clean from all your sins before the LORD." },
    { book: "Hebrews", chapter: 9, verse: 28, text: "So Christ was once offered to bear the sins of many; and unto them that look for him shall he appear the second time without sin unto salvation." },
    { book: "Isaiah", chapter: 58, verse: 5, text: "Is it such a fast that I have chosen? a day for a man to afflict his soul?" },
    { book: "Leviticus", chapter: 16, verse: 34, text: "And this shall be an everlasting statute unto you, to make an atonement for the children of Israel for all their sins once a year." },
  ],
  "tabernacles": [
    { book: "Leviticus", chapter: 23, verse: 42, text: "Ye shall dwell in booths seven days; all that are Israelites born shall dwell in booths." },
    { book: "Leviticus", chapter: 23, verse: 34, text: "The fifteenth day of this seventh month shall be the feast of tabernacles for seven days unto the LORD." },
    { book: "John", chapter: 7, verse: 37, text: "In the last day, that great day of the feast, Yahawashi (Jesus) stood and cried, saying, If any man thirst, let him come unto me, and drink." },
    { book: "Zechariah", chapter: 14, verse: 16, text: "Every one that is left of all the nations shall even go up from year to year to worship the King, the LORD of hosts, and to keep the feast of tabernacles." },
    { book: "Deuteronomy", chapter: 16, verse: 13, text: "Thou shalt observe the feast of tabernacles seven days, after that thou hast gathered in thy corn and thy wine." },
  ],
  "last-great-day": [
    { book: "John", chapter: 7, verse: 37, text: "In the last day, that great day of the feast, Yahawashi (Jesus) stood and cried, saying, If any man thirst, let him come unto me, and drink." },
    { book: "Leviticus", chapter: 23, verse: 36, text: "On the eighth day shall be an holy convocation unto you; it is a solemn assembly; and ye shall do no servile work therein." },
    { book: "Revelation", chapter: 21, verse: 6, text: "I will give unto him that is athirst of the fountain of the water of life freely." },
    { book: "Numbers", chapter: 29, verse: 35, text: "On the eighth day ye shall have a solemn assembly: ye shall do no servile work therein." },
    { book: "Revelation", chapter: 20, verse: 12, text: "And I saw the dead, small and great, stand before God (Ahlahayam); and the books were opened." },
  ],
  "feast-of-dedication": [
    { book: "John", chapter: 10, verse: 22, text: "And it was at Jerusalem the feast of the dedication, and it was winter." },
    { book: "John", chapter: 10, verse: 28, text: "And I give unto them eternal life; and they shall never perish, neither shall any man pluck them out of my hand." },
    { book: "Psalms", chapter: 30, verse: 1, text: "I will extol thee, O LORD; for thou hast lifted me up, and hast not made my foes to rejoice over me." },
    { book: "1 Maccabees", chapter: 4, verse: 59, text: "Moreover Judas and his brethren with the whole congregation of Israel ordained, that the days of the dedication of the altar should be kept in their season." },
    { book: "Daniel", chapter: 3, verse: 17, text: "Our God (Ahlahayam) whom we serve is able to deliver us from the burning fiery furnace." },
  ],
};

export function getFeastVerse(feastId: string): Verse | null {
  const verses = FEAST_VERSES[feastId];
  if (!verses || verses.length === 0) return null;
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return verses[dayOfYear % verses.length];
}

export function getAllFeastVerses(): Record<string, Verse> {
  const result: Record<string, Verse> = {};
  for (const feastId of Object.keys(FEAST_VERSES)) {
    const v = getFeastVerse(feastId);
    if (v) result[feastId] = v;
  }
  return result;
}

export function getServerVotd(): typeof VOTD_VERSES[0] {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return VOTD_VERSES[dayOfYear % VOTD_VERSES.length];
}

export function startDailyVotdPush() {
  const check = async () => {
    const now = new Date();
    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    const hour = now.getHours();
    if (hour < 7) return;

    const lastPushDate = await storage.getAppSetting("votd_last_push_date");
    if (lastPushDate === todayKey) return;

    await storage.setAppSetting("votd_last_push_date", todayKey);

    const verse = getServerVotd();
    const allSubs = await storage.getAllPushSubscriptions();

    const uniqueUsers = [...new Set(allSubs.map(s => s.userId))];

    console.log(`[VOTD] Sending daily verse to ${uniqueUsers.length} users: ${verse.book} ${verse.chapter}:${verse.verse}`);

    for (const userId of uniqueUsers) {
      sendPushToUser(userId, {
        title: `Verse of the Day — ${verse.book} ${verse.chapter}:${verse.verse}`,
        body: verse.text,
        url: "/",
        icon: "/icon-192.png",
      }).catch(() => {});
    }
  };

  check();
  setInterval(check, 15 * 60 * 1000);
}
