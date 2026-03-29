import { sendPushToUser } from "./push";
import { storage } from "./storage";

const VOTD_VERSES = [
  { book: "Deuteronomy", chapter: 7, verse: 6, text: "For thou art an holy people unto Yahawah thy God (Ahlahayam): Yahawah thy God (Ahlahayam) hath chosen thee to be a special people unto himself, above all people that are upon the face of the earth." },
  { book: "Deuteronomy", chapter: 28, verse: 1, text: "And it shall come to pass, if thou shalt hearken diligently unto the voice of Yahawah thy God (Ahlahayam), to observe and to do all his commandments which I command thee this day, that Yahawah thy God (Ahlahayam) will set thee on high above all nations of the earth." },
  { book: "Deuteronomy", chapter: 28, verse: 15, text: "But it shall come to pass, if thou wilt not hearken unto the voice of Yahawah thy God (Ahlahayam), to observe to do all his commandments and his statutes which I command thee this day; that all these curses shall come upon thee, and overtake thee." },
  { book: "Deuteronomy", chapter: 30, verse: 1, text: "And it shall come to pass, when all these things are come upon thee, the blessing and the curse, which I have set before thee, and thou shalt call them to mind among all the nations, whither Yahawah thy God (Ahlahayam) hath driven thee." },
  { book: "Deuteronomy", chapter: 30, verse: 2, text: "And shalt return unto Yahawah thy God (Ahlahayam), and shalt obey his voice according to all that I command thee this day, thou and thy children, with all thine heart, and with all thy soul." },
  { book: "Deuteronomy", chapter: 6, verse: 4, text: "Hear, O Yasharahla: Yahawah our God (Ahlahayam) is one Yahawah." },
  { book: "Deuteronomy", chapter: 6, verse: 5, text: "And thou shalt love Yahawah thy God (Ahlahayam) with all thine heart, and with all thy soul, and with all thy might." },
  { book: "Deuteronomy", chapter: 6, verse: 6, text: "And these words, which I command thee this day, shall be in thine heart." },
  { book: "Deuteronomy", chapter: 6, verse: 7, text: "And thou shalt teach them diligently unto thy children, and shalt talk of them when thou sittest in thine house, and when thou walkest by the way, and when thou liest down, and when thou risest up." },
  { book: "Exodus", chapter: 19, verse: 5, text: "Now therefore, if ye will obey my voice indeed, and keep my covenant, then ye shall be a peculiar treasure unto me above all people: for all the earth is mine." },
  { book: "Exodus", chapter: 20, verse: 6, text: "And shewing mercy unto thousands of them that love me, and keep my commandments." },
  { book: "Leviticus", chapter: 26, verse: 3, text: "If ye walk in my statutes, and keep my commandments, and do them." },
  { book: "Leviticus", chapter: 26, verse: 44, text: "And yet for all that, when they be in the land of their enemies, I will not cast them away, neither will I abhor them, to destroy them utterly, and to break my covenant with them: for I am Yahawah their God (Ahlahayam)." },
  { book: "Leviticus", chapter: 19, verse: 18, text: "Thou shalt love thy neighbour as thyself: I am Yahawah." },
  { book: "Psalms", chapter: 147, verse: 19, text: "He sheweth his word unto Jacob (Yaiqab), his statutes and his judgments unto Yasharahla." },
  { book: "Psalms", chapter: 147, verse: 20, text: "He hath not dealt so with any nation: and as for his judgments, they have not known them. Praise ye Yahawah." },
  { book: "Psalms", chapter: 83, verse: 18, text: "That men may know that thou, whose name alone is Yahawah, art the most high over all the earth." },
  { book: "Psalms", chapter: 105, verse: 8, text: "He hath remembered his covenant for ever, the word which he commanded to a thousand generations." },
  { book: "Psalms", chapter: 119, verse: 105, text: "Thy word is a lamp unto my feet, and a light unto my path." },
  { book: "Psalms", chapter: 119, verse: 1, text: "Blessed are the undefiled in the way, who walk in the law of Yahawah." },
  { book: "Psalms", chapter: 119, verse: 44, text: "So shall I keep thy law continually for ever and ever." },
  { book: "Psalms", chapter: 119, verse: 142, text: "Thy righteousness is an everlasting righteousness, and thy law is the truth." },
  { book: "Psalms", chapter: 1, verse: 1, text: "Blessed is the man that walketh not in the counsel of the ungodly, nor standeth in the way of sinners, nor sitteth in the seat of the scornful." },
  { book: "Psalms", chapter: 1, verse: 2, text: "But his delight is in the law of Yahawah; and in his law doth he meditate day and night." },
  { book: "Psalms", chapter: 23, verse: 1, text: "Yahawah is my shepherd; I shall not want." },
  { book: "Psalms", chapter: 68, verse: 4, text: "Sing unto God (Ahlahayam), sing praises to his name: extol him that rideth upon the heavens by his name YAH, and rejoice before him." },
  { book: "Psalms", chapter: 91, verse: 1, text: "He that dwelleth in the secret place of the most High shall abide under the shadow of the Almighty." },
  { book: "Psalms", chapter: 37, verse: 29, text: "The righteous shall inherit the land, and dwell therein for ever." },
  { book: "Isaiah", chapter: 14, verse: 1, text: "For Yahawah will have mercy on Jacob (Yaiqab), and will yet choose Yasharahla, and set them in their own land." },
  { book: "Isaiah", chapter: 43, verse: 1, text: "But now thus saith Yahawah that created thee, O Jacob (Yaiqab), and he that formed thee, O Yasharahla, Fear not: for I have redeemed thee, I have called thee by thy name; thou art mine." },
  { book: "Isaiah", chapter: 44, verse: 21, text: "Remember these, O Jacob (Yaiqab) and Yasharahla; for thou art my servant: I have formed thee; thou art my servant: O Yasharahla, thou shalt not be forgotten of me." },
  { book: "Isaiah", chapter: 45, verse: 17, text: "But Yasharahla shall be saved in Yahawah with an everlasting salvation: ye shall not be ashamed nor confounded world without end." },
  { book: "Isaiah", chapter: 46, verse: 10, text: "Declaring the end from the beginning, and from ancient times the things that are not yet done, saying, My counsel shall stand, and I will do all my pleasure." },
  { book: "Isaiah", chapter: 48, verse: 17, text: "Thus saith Yahawah, thy Redeemer, the Holy One of Yasharahla; I am Yahawah thy God (Ahlahayam) which teacheth thee to profit, which leadeth thee by the way that thou shouldest go." },
  { book: "Isaiah", chapter: 49, verse: 6, text: "I will also give thee for a light to the Gentiles, that thou mayest be my salvation unto the end of the earth." },
  { book: "Isaiah", chapter: 51, verse: 7, text: "Hearken unto me, ye that know righteousness, the people in whose heart is my law; fear ye not the reproach of men, neither be ye afraid of their revilings." },
  { book: "Isaiah", chapter: 58, verse: 13, text: "If thou turn away thy foot from the sabbath, from doing thy pleasure on my holy day; and call the sabbath a delight, the holy of Yahawah, honourable; and shalt honour him, not doing thine own ways, nor finding thine own pleasure, nor speaking thine own words." },
  { book: "Isaiah", chapter: 40, verse: 31, text: "But they that wait upon Yahawah shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint." },
  { book: "Jeremiah", chapter: 16, verse: 19, text: "O Yahawah, my strength, and my fortress, and my refuge in the day of affliction, the Gentiles shall come unto thee from the ends of the earth, and shall say, Surely our fathers have inherited lies, vanity, and things wherein there is no profit." },
  { book: "Jeremiah", chapter: 31, verse: 33, text: "But this shall be the covenant that I will make with the house of Yasharahla; After those days, saith Yahawah, I will put my law in their inward parts, and write it in their hearts; and will be their God (Ahlahayam), and they shall be my people." },
  { book: "Jeremiah", chapter: 30, verse: 11, text: "For I am with thee, saith Yahawah, to save thee: though I make a full end of all nations whither I have scattered thee, yet will I not make a full end of thee: but I will correct thee in measure, and will not leave thee altogether unpunished." },
  { book: "Ezekiel", chapter: 36, verse: 24, text: "For I will take you from among the heathen, and gather you out of all countries, and will bring you into your own land." },
  { book: "Ezekiel", chapter: 37, verse: 21, text: "And say unto them, Thus saith Lord (Ahdawan) Yahawah; Behold, I will take the children of Yasharahla from among the heathen, whither they be gone, and will gather them on every side, and bring them into their own land." },
  { book: "Ezekiel", chapter: 20, verse: 20, text: "And hallow my sabbaths; and they shall be a sign between me and you, that ye may know that I am Yahawah your God (Ahlahayam)." },
  { book: "Daniel", chapter: 9, verse: 11, text: "Yea, all Yasharahla have transgressed thy law, even by departing, that they might not obey thy voice; therefore the curse is poured upon us." },
  { book: "Hosea", chapter: 4, verse: 6, text: "My people are destroyed for lack of knowledge: because thou hast rejected knowledge, I will also reject thee, that thou shalt be no priest to me: seeing thou hast forgotten the law of thy God (Ahlahayam), I will also forget thy children." },
  { book: "Joel", chapter: 2, verse: 28, text: "And it shall come to pass afterward, that I will pour out my spirit upon all flesh; and your sons and your daughters shall prophesy, your old men shall dream dreams, your young men shall see visions." },
  { book: "Amos", chapter: 3, verse: 2, text: "You only have I known of all the families of the earth: therefore I will punish you for all your iniquities." },
  { book: "Micah", chapter: 6, verse: 8, text: "He hath shewed thee, O man, what is good; and what doth Yahawah require of thee, but to do justly, and to love mercy, and to walk humbly with thy God (Ahlahayam)?" },
  { book: "Malachi", chapter: 3, verse: 6, text: "For I am Yahawah, I change not; therefore ye sons of Jacob (Yaiqab) are not consumed." },
  { book: "Malachi", chapter: 4, verse: 4, text: "Remember ye the law of Moses (Mashah) my servant, which I commanded unto him in Horeb for all Yasharahla, with the statutes and judgments." },
  { book: "Ecclesiastes", chapter: 12, verse: 13, text: "Let us hear the conclusion of the whole matter: Fear God (Ahlahayam), and keep his commandments: for this is the whole duty of man." },
  { book: "Proverbs", chapter: 1, verse: 7, text: "The fear of Yahawah is the beginning of knowledge: but fools despise wisdom and instruction." },
  { book: "Proverbs", chapter: 4, verse: 7, text: "Wisdom is the principal thing; therefore get wisdom: and with all thy getting get understanding." },
  { book: "Proverbs", chapter: 3, verse: 5, text: "Trust in Yahawah with all thine heart; and lean not unto thine own understanding." },
  { book: "Matthew", chapter: 5, verse: 17, text: "Think not that I am come to destroy the law, or the prophets: I am not come to destroy, but to fulfil." },
  { book: "Matthew", chapter: 5, verse: 18, text: "For verily I say unto you, Till heaven and earth pass, one jot or one tittle shall in no wise pass from the law, till all be fulfilled." },
  { book: "Matthew", chapter: 5, verse: 19, text: "Whosoever therefore shall break one of these least commandments, and shall teach men so, he shall be called the least in the kingdom of heaven: but whosoever shall do and teach them, the same shall be called great in the kingdom of heaven." },
  { book: "Matthew", chapter: 15, verse: 24, text: "But he answered and said, I am not sent but unto the lost sheep of the house of Yasharahla." },
  { book: "Matthew", chapter: 7, verse: 21, text: "Not every one that saith unto me, Lord (Ahdawan), Lord (Ahdawan), shall enter into the kingdom of heaven; but he that doeth the will of my Father which is in heaven." },
  { book: "Matthew", chapter: 7, verse: 23, text: "And then will I profess unto them, I never knew you: depart from me, ye that work iniquity." },
  { book: "Matthew", chapter: 22, verse: 36, text: "Master, which is the great commandment in the law?" },
  { book: "Matthew", chapter: 22, verse: 37, text: "Yahawashi said unto him, Thou shalt love Yahawah thy God (Ahlahayam) with all thy heart, and with all thy soul, and with all thy mind." },
  { book: "John", chapter: 14, verse: 15, text: "If ye love me, keep my commandments." },
  { book: "John", chapter: 8, verse: 32, text: "And ye shall know the truth, and the truth shall make you free." },
  { book: "Romans", chapter: 9, verse: 4, text: "Who are Israelites; to whom pertaineth the adoption, and the glory, and the covenants, and the giving of the law, and the service of God (Ahlahayam), and the promises." },
  { book: "Romans", chapter: 3, verse: 31, text: "Do we then make void the law through faith? God (Ahlahayam) forbid: yea, we establish the law." },
  { book: "Romans", chapter: 11, verse: 1, text: "I say then, Hath God (Ahlahayam) cast away his people? God (Ahlahayam) forbid. For I also am an Israelite, of the seed of Abaraham, of the tribe of Benjamin (Banyaman)." },
  { book: "1 John", chapter: 5, verse: 3, text: "For this is the love of God (Ahlahayam), that we keep his commandments: and his commandments are not grievous." },
  { book: "1 John", chapter: 2, verse: 4, text: "He that saith, I know him, and keepeth not his commandments, is a liar, and the truth is not in him." },
  { book: "Revelation", chapter: 14, verse: 12, text: "Here is the patience of the saints: here are they that keep the commandments of God (Ahlahayam), and the faith of Yahawashi." },
  { book: "Revelation", chapter: 12, verse: 17, text: "And the dragon was wroth with the woman, and went to make war with the remnant of her seed, which keep the commandments of God (Ahlahayam), and have the testimony of Yahawashi HaMashiach." },
  { book: "James", chapter: 2, verse: 17, text: "Even so faith, if it hath not works, is dead, being alone." },
  { book: "James", chapter: 1, verse: 22, text: "But be ye doers of the word, and not hearers only, deceiving your own selves." },
  { book: "Hebrews", chapter: 8, verse: 10, text: "For this is the covenant that I will make with the house of Yasharahla after those days, saith Yahawah; I will put my laws into their mind, and write them in their hearts: and I will be to them a God (Ahlahayam), and they shall be to me a people." },
  { book: "Acts", chapter: 5, verse: 29, text: "Then Peter (Kaphar) and the other apostles answered and said, We ought to obey God (Ahlahayam) rather than men." },
  { book: "Wisdom of Solomon", chapter: 3, verse: 1, text: "But the souls of the righteous are in the hand of God (Ahlahayam), and there shall no torment touch them." },
  { book: "Sirach", chapter: 2, verse: 1, text: "My son, if thou come to serve Lord (Ahdawan), prepare thy soul for temptation." },
  { book: "Baruch", chapter: 4, verse: 4, text: "Happy are we, O Yasharahla; for things that are pleasing to God (Ahlahayam) are made known unto us." },
  { book: "2 Esdras", chapter: 6, verse: 58, text: "But we thy people, whom thou hast called thy firstborn, thy only begotten, and thy fervent lover, are given into their hands." },
  { book: "Genesis", chapter: 15, verse: 18, text: "In the same day Yahawah made a covenant with Abaraham, saying, Unto thy seed have I given this land, from the river of Egypt unto the great river, the river Euphrates." },
  { book: "Genesis", chapter: 17, verse: 7, text: "And I will establish my covenant between me and thee and thy seed after thee in their generations for an everlasting covenant, to be a God (Ahlahayam) unto thee, and to thy seed after thee." },
  { book: "Exodus", chapter: 14, verse: 14, text: "Yahawah shall fight for you, and ye shall hold your peace." },
  { book: "Numbers", chapter: 6, verse: 24, text: "Yahawah bless thee, and keep thee." },
  { book: "Joshua", chapter: 1, verse: 8, text: "This book of the law shall not depart out of thy mouth; but thou shalt meditate therein day and night, that thou mayest observe to do according to all that is written therein: for then thou shalt make thy way prosperous, and then thou shalt have good success." },
];

type Verse = { book: string; chapter: number; verse: number; text: string };

const FEAST_VERSES: Record<string, Verse[]> = {
  "passover": [
    { book: "Exodus", chapter: 12, verse: 13, text: "And the blood shall be to you for a token upon the houses where ye are: and when I see the blood, I will pass over you." },
    { book: "1 Corinthians", chapter: 5, verse: 7, text: "For even HaMashiach our passover is sacrificed for us." },
    { book: "Exodus", chapter: 12, verse: 11, text: "It is Yahawah's passover." },
    { book: "John", chapter: 1, verse: 29, text: "Behold the Lamb of God (Ahlahayam), which taketh away the sin of the world." },
    { book: "Exodus", chapter: 12, verse: 14, text: "And this day shall be unto you for a memorial; and ye shall keep it a feast to Yahawah throughout your generations." },
  ],
  "unleavened-bread": [
    { book: "Exodus", chapter: 12, verse: 15, text: "Seven days shall ye eat unleavened bread; even the first day ye shall put away leaven out of your houses." },
    { book: "1 Corinthians", chapter: 5, verse: 8, text: "Therefore let us keep the feast, not with old leaven, neither with the leaven of malice and wickedness; but with the unleavened bread of sincerity and truth." },
    { book: "Leviticus", chapter: 23, verse: 6, text: "And on the fifteenth day of the same month is the feast of unleavened bread unto Yahawah: seven days ye must eat unleavened bread." },
    { book: "Deuteronomy", chapter: 16, verse: 3, text: "Thou shalt eat no leavened bread with it; seven days shalt thou eat unleavened bread therewith, even the bread of affliction." },
    { book: "Exodus", chapter: 13, verse: 7, text: "Unleavened bread shall be eaten seven days; and there shall no leavened bread be seen with thee." },
  ],
  "firstfruits": [
    { book: "Leviticus", chapter: 23, verse: 10, text: "When ye be come into the land which I give unto you, and shall reap the harvest thereof, then ye shall bring a sheaf of the firstfruits of your harvest unto the priest." },
    { book: "1 Corinthians", chapter: 15, verse: 20, text: "But now is HaMashiach risen from the dead, and become the firstfruits of them that slept." },
    { book: "1 Corinthians", chapter: 15, verse: 23, text: "But every man in his own order: HaMashiach the firstfruits; afterward they that are HaMashiach's at his coming." },
    { book: "Romans", chapter: 8, verse: 23, text: "We ourselves groan within ourselves, waiting for the adoption, to wit, the redemption of our body." },
    { book: "James", chapter: 1, verse: 18, text: "Of his own will begat he us with the word of truth, that we should be a kind of firstfruits of his creatures." },
  ],
  "pentecost": [
    { book: "Leviticus", chapter: 23, verse: 16, text: "Even unto the morrow after the seventh sabbath shall ye number fifty days; and ye shall offer a new meat offering unto Yahawah." },
    { book: "Acts", chapter: 2, verse: 4, text: "And they were all filled with the Holy Ghost, and began to speak with other tongues, as the Spirit gave them utterance." },
    { book: "Acts", chapter: 2, verse: 1, text: "And when the day of Pentecost was fully come, they were all with one accord in one place." },
    { book: "Deuteronomy", chapter: 16, verse: 10, text: "And thou shalt keep the feast of weeks unto Yahawah thy God (Ahlahayam) with a tribute of a freewill offering of thine hand." },
    { book: "Joel", chapter: 2, verse: 28, text: "I will pour out my spirit upon all flesh; and your sons and daughters shall prophesy." },
  ],
  "trumpets": [
    { book: "Leviticus", chapter: 23, verse: 24, text: "In the seventh month, in the first day of the month, shall ye have a sabbath, a memorial of blowing of trumpets, an holy convocation." },
    { book: "Numbers", chapter: 29, verse: 1, text: "And in the seventh month, on the first day of the month, ye shall have an holy convocation; ye shall do no servile work: it is a day of blowing the trumpets unto you." },
    { book: "1 Thessalonians", chapter: 4, verse: 16, text: "For Yahawah himself shall descend from heaven with a shout, with the voice of the archangel, and with the trump of God (Ahlahayam)." },
    { book: "Psalms", chapter: 81, verse: 3, text: "Blow up the trumpet in the new moon, in the time appointed, on our solemn feast day." },
    { book: "1 Corinthians", chapter: 15, verse: 52, text: "In a moment, in the twinkling of an eye, at the last trump: for the trumpet shall sound, and the dead shall be raised incorruptible." },
  ],
  "atonement": [
    { book: "Leviticus", chapter: 23, verse: 27, text: "Also on the tenth day of this seventh month there shall be a day of atonement: it shall be an holy convocation unto you; and ye shall afflict your souls." },
    { book: "Leviticus", chapter: 16, verse: 30, text: "For on that day shall the priest make an atonement for you, to cleanse you, that ye may be clean from all your sins before Yahawah." },
    { book: "Hebrews", chapter: 9, verse: 28, text: "So HaMashiach was once offered to bear the sins of many; and unto them that look for him shall he appear the second time without sin unto salvation." },
    { book: "Isaiah", chapter: 58, verse: 5, text: "Is it such a fast that I have chosen? a day for a man to afflict his soul?" },
    { book: "Leviticus", chapter: 16, verse: 34, text: "And this shall be an everlasting statute unto you, to make an atonement for the children of Yasharahla for all their sins once a year." },
  ],
  "tabernacles": [
    { book: "Leviticus", chapter: 23, verse: 42, text: "Ye shall dwell in booths seven days; all that are Israelites born shall dwell in booths." },
    { book: "Leviticus", chapter: 23, verse: 34, text: "The fifteenth day of this seventh month shall be the feast of tabernacles for seven days unto Yahawah." },
    { book: "John", chapter: 7, verse: 37, text: "In the last day, that great day of the feast, Yahawashi stood and cried, saying, If any man thirst, let him come unto me, and drink." },
    { book: "Zechariah", chapter: 14, verse: 16, text: "Every one that is left of all the nations shall even go up from year to year to worship the King, Yahawah of hosts, and to keep the feast of tabernacles." },
    { book: "Deuteronomy", chapter: 16, verse: 13, text: "Thou shalt observe the feast of tabernacles seven days, after that thou hast gathered in thy corn and thy wine." },
  ],
  "last-great-day": [
    { book: "John", chapter: 7, verse: 37, text: "In the last day, that great day of the feast, Yahawashi stood and cried, saying, If any man thirst, let him come unto me, and drink." },
    { book: "Leviticus", chapter: 23, verse: 36, text: "On the eighth day shall be an holy convocation unto you; it is a solemn assembly; and ye shall do no servile work therein." },
    { book: "Revelation", chapter: 21, verse: 6, text: "I will give unto him that is athirst of the fountain of the water of life freely." },
    { book: "Numbers", chapter: 29, verse: 35, text: "On the eighth day ye shall have a solemn assembly: ye shall do no servile work therein." },
    { book: "Revelation", chapter: 20, verse: 12, text: "And I saw the dead, small and great, stand before God (Ahlahayam); and the books were opened." },
  ],
  "feast-of-dedication": [
    { book: "John", chapter: 10, verse: 22, text: "And it was at Jerusalem (Yarawasalam) the feast of the dedication, and it was winter." },
    { book: "John", chapter: 10, verse: 28, text: "And I give unto them eternal life; and they shall never perish, neither shall any man pluck them out of my hand." },
    { book: "Psalms", chapter: 30, verse: 1, text: "I will extol thee, O Yahawah; for thou hast lifted me up, and hast not made my foes to rejoice over me." },
    { book: "1 Maccabees", chapter: 4, verse: 59, text: "Moreover Judas and his brethren with the whole congregation of Yasharahla ordained, that the days of the dedication of the altar should be kept in their season." },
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
