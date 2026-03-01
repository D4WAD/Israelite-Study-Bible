import { sendPushToUser } from "./push";
import { storage } from "./storage";

const VOTD_VERSES = [
  { book: "Genesis", chapter: 1, verse: 1, text: "In the beginning Ahlahayam (God) created the heaven and the earth." },
  { book: "Psalms", chapter: 23, verse: 1, text: "The LORD is my shepherd; I shall not want." },
  { book: "Psalms", chapter: 27, verse: 1, text: "The LORD is my light and my salvation; whom shall I fear?" },
  { book: "Psalms", chapter: 46, verse: 1, text: "Ahlahayam (God) is our refuge and strength, a very present help in trouble." },
  { book: "Psalms", chapter: 119, verse: 105, text: "Thy word is a lamp unto my feet, and a light unto my path." },
  { book: "Psalms", chapter: 37, verse: 4, text: "Delight thyself also in the LORD; and he shall give thee the desires of thine heart." },
  { book: "Psalms", chapter: 91, verse: 1, text: "He that dwelleth in the secret place of the most High shall abide under the shadow of the Almighty." },
  { book: "Psalms", chapter: 34, verse: 8, text: "O taste and see that the LORD is good: blessed is the man that trusteth in him." },
  { book: "Psalms", chapter: 18, verse: 2, text: "The LORD is my rock, and my fortress, and my deliverer." },
  { book: "Psalms", chapter: 121, verse: 1, text: "I will lift up mine eyes unto the hills, from whence cometh my help." },
  { book: "Psalms", chapter: 1, verse: 1, text: "Blessed is the man that walketh not in the counsel of the ungodly." },
  { book: "Psalms", chapter: 51, verse: 10, text: "Create in me a clean heart, O Ahlahayam (God); and renew a right spirit within me." },
  { book: "Psalms", chapter: 103, verse: 1, text: "Bless the LORD, O my soul: and all that is within me, bless his holy name." },
  { book: "Psalms", chapter: 150, verse: 6, text: "Let every thing that hath breath praise the LORD." },
  { book: "Proverbs", chapter: 3, verse: 5, text: "Trust in the LORD with all thine heart; and lean not unto thine own understanding." },
  { book: "Proverbs", chapter: 3, verse: 6, text: "In all thy ways acknowledge him, and he shall direct thy paths." },
  { book: "Proverbs", chapter: 4, verse: 7, text: "Wisdom is the principal thing; therefore get wisdom: and with all thy getting get understanding." },
  { book: "Proverbs", chapter: 22, verse: 6, text: "Train up a child in the way he should go: and when he is old, he will not depart from it." },
  { book: "Proverbs", chapter: 16, verse: 3, text: "Commit thy works unto the LORD, and thy thoughts shall be established." },
  { book: "Proverbs", chapter: 1, verse: 7, text: "The fear of the LORD is the beginning of knowledge." },
  { book: "Isaiah", chapter: 40, verse: 31, text: "But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles." },
  { book: "Isaiah", chapter: 41, verse: 10, text: "Fear thou not; for I am with thee: be not dismayed; for I am thy Ahlahayam (God)." },
  { book: "Isaiah", chapter: 53, verse: 5, text: "But he was wounded for our transgressions, he was bruised for our iniquities." },
  { book: "Isaiah", chapter: 55, verse: 6, text: "Seek ye the LORD while he may be found, call ye upon him while he is near." },
  { book: "Isaiah", chapter: 26, verse: 3, text: "Thou wilt keep him in perfect peace, whose mind is stayed on thee." },
  { book: "Jeremiah", chapter: 29, verse: 11, text: "For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil." },
  { book: "Jeremiah", chapter: 33, verse: 3, text: "Call unto me, and I will answer thee, and shew thee great and mighty things." },
  { book: "Lamentations", chapter: 3, verse: 22, text: "It is of the LORD's mercies that we are not consumed, because his compassions fail not." },
  { book: "Lamentations", chapter: 3, verse: 23, text: "They are new every morning: great is thy faithfulness." },
  { book: "Deuteronomy", chapter: 28, verse: 1, text: "If thou shalt hearken diligently unto the voice of the LORD thy Ahlahayam (God), the LORD thy Ahlahayam (God) will set thee on high above all nations." },
  { book: "Deuteronomy", chapter: 31, verse: 6, text: "Be strong and of a good courage; for the LORD thy Ahlahayam (God), he it is that doth go with thee." },
  { book: "Joshua", chapter: 1, verse: 9, text: "Be strong and of a good courage; be not afraid, for the LORD thy Ahlahayam (God) is with thee whithersoever thou goest." },
  { book: "Ecclesiastes", chapter: 12, verse: 13, text: "Fear Ahlahayam (God), and keep his commandments: for this is the whole duty of man." },
  { book: "Micah", chapter: 6, verse: 8, text: "What doth the LORD require of thee, but to do justly, and to love mercy, and to walk humbly with thy Ahlahayam (God)?" },
  { book: "Habakkuk", chapter: 2, verse: 4, text: "The just shall live by his faith." },
  { book: "Exodus", chapter: 14, verse: 14, text: "The LORD shall fight for you, and ye shall hold your peace." },
  { book: "Matthew", chapter: 5, verse: 14, text: "Ye are the light of the world. A city that is set on an hill cannot be hid." },
  { book: "Matthew", chapter: 6, verse: 33, text: "Seek ye first the kingdom of Ahlahayam (God), and his righteousness; and all these things shall be added unto you." },
  { book: "Matthew", chapter: 7, verse: 7, text: "Ask, and it shall be given you; seek, and ye shall find; knock, and it shall be opened unto you." },
  { book: "Matthew", chapter: 11, verse: 28, text: "Come unto me, all ye that labour and are heavy laden, and I will give you rest." },
  { book: "John", chapter: 3, verse: 16, text: "For Ahlahayam (God) so loved the world, that he gave his only begotten Son." },
  { book: "John", chapter: 8, verse: 32, text: "And ye shall know the truth, and the truth shall make you free." },
  { book: "John", chapter: 14, verse: 27, text: "Peace I leave with you, my peace I give unto you." },
  { book: "John", chapter: 16, verse: 33, text: "In the world ye shall have tribulation: but be of good cheer; I have overcome the world." },
  { book: "Romans", chapter: 8, verse: 28, text: "All things work together for good to them that love Ahlahayam (God)." },
  { book: "Romans", chapter: 8, verse: 31, text: "If Ahlahayam (God) be for us, who can be against us?" },
  { book: "Romans", chapter: 12, verse: 2, text: "Be not conformed to this world: but be ye transformed by the renewing of your mind." },
  { book: "Galatians", chapter: 5, verse: 22, text: "The fruit of the Spirit is love, joy, peace, longsuffering, gentleness, goodness, faith." },
  { book: "Ephesians", chapter: 6, verse: 11, text: "Put on the whole armour of Ahlahayam (God), that ye may be able to stand against the wiles of the devil." },
  { book: "Philippians", chapter: 4, verse: 6, text: "Be careful for nothing; but in every thing by prayer and supplication let your requests be made known unto Ahlahayam (God)." },
  { book: "Philippians", chapter: 4, verse: 13, text: "I can do all things through Christ which strengtheneth me." },
  { book: "2 Timothy", chapter: 1, verse: 7, text: "Ahlahayam (God) hath not given us the spirit of fear; but of power, and of love, and of a sound mind." },
  { book: "Hebrews", chapter: 11, verse: 1, text: "Now faith is the substance of things hoped for, the evidence of things not seen." },
  { book: "James", chapter: 1, verse: 5, text: "If any of you lack wisdom, let him ask of Ahlahayam (God), that giveth to all men liberally." },
  { book: "1 Peter", chapter: 5, verse: 7, text: "Casting all your care upon him; for he careth for you." },
  { book: "1 John", chapter: 4, verse: 8, text: "He that loveth not knoweth not Ahlahayam (God); for Ahlahayam (God) is love." },
  { book: "Revelation", chapter: 21, verse: 4, text: "Ahlahayam (God) shall wipe away all tears from their eyes; and there shall be no more death." },
  { book: "Wisdom of Solomon", chapter: 3, verse: 1, text: "The souls of the righteous are in the hand of Ahlahayam (God), and there shall no torment touch them." },
  { book: "Sirach", chapter: 2, verse: 1, text: "My son, if thou come to serve the Lord, prepare thy soul for temptation." },
  { book: "Leviticus", chapter: 19, verse: 18, text: "Thou shalt love thy neighbour as thyself: I am the LORD." },
  { book: "Numbers", chapter: 6, verse: 24, text: "The LORD bless thee, and keep thee." },
  { book: "Daniel", chapter: 2, verse: 21, text: "He changeth the times and the seasons: he giveth wisdom unto the wise." },
  { book: "Joel", chapter: 2, verse: 28, text: "I will pour out my spirit upon all flesh; and your sons and daughters shall prophesy." },
  { book: "Malachi", chapter: 3, verse: 6, text: "For I am the LORD, I change not; therefore ye sons of Jacob are not consumed." },
  { book: "Colossians", chapter: 3, verse: 23, text: "Whatsoever ye do, do it heartily, as to the Lord, and not unto men." },
  { book: "2 Timothy", chapter: 3, verse: 16, text: "All scripture is given by inspiration of Ahlahayam (God), and is profitable for doctrine." },
];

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
