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

  { book: "Deuteronomy", chapter: 4, verse: 2, text: "Ye shall not add unto the word which I command you, neither shall ye diminish ought from it, that ye may keep the commandments of Yahawah your God (Ahlahayam) which I command you." },
  { book: "Deuteronomy", chapter: 4, verse: 6, text: "Keep therefore and do them; for this is your wisdom and your understanding in the sight of the nations, which shall hear all these statutes, and say, Surely this great nation is a wise and understanding people." },
  { book: "Deuteronomy", chapter: 4, verse: 31, text: "For Yahawah thy God (Ahlahayam) is a merciful God (Ahlahayam); he will not forsake thee, neither destroy thee, nor forget the covenant of thy fathers which he sware unto them." },
  { book: "Deuteronomy", chapter: 5, verse: 29, text: "O that there were such an heart in them, that they would fear me, and keep all my commandments always, that it might be well with them, and with their children for ever!" },
  { book: "Deuteronomy", chapter: 10, verse: 12, text: "And now, Yasharahla, what doth Yahawah thy God (Ahlahayam) require of thee, but to fear Yahawah thy God (Ahlahayam), to walk in all his ways, and to love him, and to serve Yahawah thy God (Ahlahayam) with all thy heart and with all thy soul." },
  { book: "Deuteronomy", chapter: 11, verse: 1, text: "Therefore thou shalt love Yahawah thy God (Ahlahayam), and keep his charge, and his statutes, and his judgments, and his commandments, alway." },
  { book: "Deuteronomy", chapter: 14, verse: 2, text: "For thou art an holy people unto Yahawah thy God (Ahlahayam), and Yahawah hath chosen thee to be a peculiar people unto himself, above all the nations that are upon the earth." },
  { book: "Deuteronomy", chapter: 26, verse: 18, text: "And Yahawah hath avouched thee this day to be his peculiar people, as he hath promised thee, and that thou shouldest keep all his commandments." },
  { book: "Deuteronomy", chapter: 28, verse: 68, text: "And Yahawah shall bring thee into Egypt again with ships, by the way whereof I spake unto thee, Thou shalt see it no more again: and there ye shall be sold unto your enemies for bondmen and bondwomen, and no man shall buy you." },
  { book: "Deuteronomy", chapter: 30, verse: 19, text: "I call heaven and earth to record this day against you, that I have set before you life and death, blessing and cursing: therefore choose life, that both thou and thy seed may live." },
  { book: "Deuteronomy", chapter: 32, verse: 8, text: "When the most High divided to the nations their inheritance, when he separated the sons of Adam (Ahdawam), he set the bounds of the people according to the number of the children of Yasharahla." },
  { book: "Deuteronomy", chapter: 33, verse: 29, text: "Happy art thou, O Yasharahla: who is like unto thee, O people saved by Yahawah, the shield of thy help, and who is the sword of thy excellency!" },

  { book: "Genesis", chapter: 12, verse: 3, text: "And I will bless them that bless thee, and curse him that curseth thee: and in thee shall all families of the earth be blessed." },
  { book: "Genesis", chapter: 22, verse: 18, text: "And in thy seed shall all the nations of the earth be blessed; because thou hast obeyed my voice." },
  { book: "Genesis", chapter: 26, verse: 5, text: "Because that Abaraham obeyed my voice, and kept my charge, my commandments, my statutes, and my laws." },
  { book: "Genesis", chapter: 49, verse: 10, text: "The sceptre shall not depart from Judah (Yahawadah), nor a lawgiver from between his feet, until Shiloh come; and unto him shall the gathering of the people be." },

  { book: "Exodus", chapter: 15, verse: 26, text: "If thou wilt diligently hearken to the voice of Yahawah thy God (Ahlahayam), and wilt do that which is right in his sight, and wilt give ear to his commandments, and keep all his statutes, I will put none of these diseases upon thee." },
  { book: "Exodus", chapter: 19, verse: 6, text: "And ye shall be unto me a kingdom of priests, and an holy nation. These are the words which thou shalt speak unto the children of Yasharahla." },
  { book: "Exodus", chapter: 20, verse: 8, text: "Remember the sabbath day, to keep it holy." },
  { book: "Exodus", chapter: 31, verse: 13, text: "Speak thou also unto the children of Yasharahla, saying, Verily my sabbaths ye shall keep: for it is a sign between me and you throughout your generations; that ye may know that I am Yahawah that doth sanctify you." },
  { book: "Exodus", chapter: 34, verse: 6, text: "And Yahawah passed by before him, and proclaimed, Yahawah, Yahawah God (Ahlahayam), merciful and gracious, longsuffering, and abundant in goodness and truth." },

  { book: "Leviticus", chapter: 18, verse: 4, text: "Ye shall do my judgments, and keep mine ordinances, to walk therein: I am Yahawah your God (Ahlahayam)." },
  { book: "Leviticus", chapter: 20, verse: 26, text: "And ye shall be holy unto me: for I Yahawah am holy, and have severed you from other people, that ye should be mine." },
  { book: "Leviticus", chapter: 23, verse: 2, text: "Speak unto the children of Yasharahla, and say unto them, Concerning the feasts of Yahawah, which ye shall proclaim to be holy convocations, even these are my feasts." },
  { book: "Leviticus", chapter: 26, verse: 12, text: "And I will walk among you, and will be your God (Ahlahayam), and ye shall be my people." },

  { book: "Numbers", chapter: 15, verse: 40, text: "That ye may remember, and do all my commandments, and be holy unto your God (Ahlahayam)." },
  { book: "Numbers", chapter: 23, verse: 19, text: "God (Ahlahayam) is not a man, that he should lie; neither the son of man, that he should repent: hath he said, and shall he not do it? or hath he spoken, and shall he not make it good?" },

  { book: "Psalms", chapter: 2, verse: 1, text: "Why do the heathen rage, and the people imagine a vain thing?" },
  { book: "Psalms", chapter: 19, verse: 7, text: "The law of Yahawah is perfect, converting the soul: the testimony of Yahawah is sure, making wise the simple." },
  { book: "Psalms", chapter: 33, verse: 12, text: "Blessed is the nation whose God (Ahlahayam) is Yahawah; and the people whom he hath chosen for his own inheritance." },
  { book: "Psalms", chapter: 37, verse: 9, text: "For evildoers shall be cut off: but those that wait upon Yahawah, they shall inherit the earth." },
  { book: "Psalms", chapter: 50, verse: 5, text: "Gather my saints together unto me; those that have made a covenant with me by sacrifice." },
  { book: "Psalms", chapter: 78, verse: 5, text: "For he established a testimony in Jacob (Yaiqab), and appointed a law in Yasharahla, which he commanded our fathers, that they should make them known to their children." },
  { book: "Psalms", chapter: 89, verse: 34, text: "My covenant will I not break, nor alter the thing that is gone out of my lips." },
  { book: "Psalms", chapter: 103, verse: 17, text: "But the mercy of Yahawah is from everlasting to everlasting upon them that fear him, and his righteousness unto children's children." },
  { book: "Psalms", chapter: 103, verse: 18, text: "To such as keep his covenant, and to those that remember his commandments to do them." },
  { book: "Psalms", chapter: 111, verse: 10, text: "The fear of Yahawah is the beginning of wisdom: a good understanding have all they that do his commandments: his praise endureth for ever." },
  { book: "Psalms", chapter: 119, verse: 18, text: "Open thou mine eyes, that I may behold wondrous things out of thy law." },
  { book: "Psalms", chapter: 119, verse: 89, text: "For ever, O Yahawah, thy word is settled in heaven." },
  { book: "Psalms", chapter: 119, verse: 165, text: "Great peace have they which love thy law: and nothing shall offend them." },
  { book: "Psalms", chapter: 119, verse: 172, text: "My tongue shall speak of thy word: for all thy commandments are righteousness." },
  { book: "Psalms", chapter: 135, verse: 4, text: "For YAH hath chosen Jacob (Yaiqab) unto himself, and Yasharahla for his peculiar treasure." },
  { book: "Psalms", chapter: 148, verse: 14, text: "He also exalteth the horn of his people, the praise of all his saints; even of the children of Yasharahla, a people near unto him. Praise ye YAH." },

  { book: "Proverbs", chapter: 6, verse: 23, text: "For the commandment is a lamp; and the law is light; and reproofs of instruction are the way of life." },
  { book: "Proverbs", chapter: 28, verse: 9, text: "He that turneth away his ear from hearing the law, even his prayer shall be abomination." },
  { book: "Proverbs", chapter: 29, verse: 18, text: "Where there is no vision, the people perish: but he that keepeth the law, happy is he." },

  { book: "Isaiah", chapter: 1, verse: 18, text: "Come now, and let us reason together, saith Yahawah: though your sins be as scarlet, they shall be as white as snow; though they be red like crimson, they shall be as wool." },
  { book: "Isaiah", chapter: 1, verse: 19, text: "If ye be willing and obedient, ye shall eat the good of the land." },
  { book: "Isaiah", chapter: 11, verse: 12, text: "And he shall set up an ensign for the nations, and shall assemble the outcasts of Yasharahla, and gather together the dispersed of Judah (Yahawadah) from the four corners of the earth." },
  { book: "Isaiah", chapter: 41, verse: 8, text: "But thou, Yasharahla, art my servant, Jacob (Yaiqab) whom I have chosen, the seed of Abaraham my friend." },
  { book: "Isaiah", chapter: 42, verse: 6, text: "I Yahawah have called thee in righteousness, and will hold thine hand, and will keep thee, and give thee for a covenant of the people, for a light of the Gentiles." },
  { book: "Isaiah", chapter: 54, verse: 17, text: "No weapon that is formed against thee shall prosper; and every tongue that shall rise against thee in judgment thou shalt condemn. This is the heritage of the servants of Yahawah." },
  { book: "Isaiah", chapter: 56, verse: 1, text: "Thus saith Yahawah, Keep ye judgment, and do justice: for my salvation is near to come, and my righteousness to be revealed." },
  { book: "Isaiah", chapter: 59, verse: 20, text: "And the Redeemer shall come to Zion (Tazayawan), and unto them that turn from transgression in Jacob (Yaiqab), saith Yahawah." },
  { book: "Isaiah", chapter: 60, verse: 1, text: "Arise, shine; for thy light is come, and the glory of Yahawah is risen upon thee." },
  { book: "Isaiah", chapter: 61, verse: 1, text: "The Spirit of Lord (Ahdawan) Yahawah is upon me; because Yahawah hath anointed me to preach good tidings unto the meek; he hath sent me to bind up the brokenhearted, to proclaim liberty to the captives, and the opening of the prison to them that are bound." },
  { book: "Isaiah", chapter: 66, verse: 23, text: "And it shall come to pass, that from one new moon to another, and from one sabbath to another, shall all flesh come to worship before me, saith Yahawah." },

  { book: "Jeremiah", chapter: 3, verse: 14, text: "Turn, O backsliding children, saith Yahawah; for I am married unto you: and I will take you one of a city, and two of a family, and I will bring you to Zion (Tazayawan)." },
  { book: "Jeremiah", chapter: 10, verse: 2, text: "Thus saith Yahawah, Learn not the way of the heathen, and be not dismayed at the signs of heaven; for the heathen are dismayed at them." },
  { book: "Jeremiah", chapter: 17, verse: 21, text: "Thus saith Yahawah; Take heed to yourselves, and bear no burden on the sabbath day, nor bring it in by the gates of Jerusalem (Yarawasalam)." },
  { book: "Jeremiah", chapter: 23, verse: 3, text: "And I will gather the remnant of my flock out of all countries whither I have driven them, and will bring them again to their folds; and they shall be fruitful and increase." },
  { book: "Jeremiah", chapter: 29, verse: 13, text: "And ye shall seek me, and find me, when ye shall search for me with all your heart." },
  { book: "Jeremiah", chapter: 50, verse: 6, text: "My people hath been lost sheep: their shepherds have caused them to go astray, they have turned them away on the mountains: they have gone from mountain to hill, they have forgotten their restingplace." },
  { book: "Jeremiah", chapter: 50, verse: 33, text: "Thus saith Yahawah of hosts; The children of Yasharahla and the children of Judah (Yahawadah) were oppressed together: and all that took them captives held them fast; they refused to let them go." },

  { book: "Ezekiel", chapter: 11, verse: 17, text: "Therefore say, Thus saith Lord (Ahdawan) Yahawah; I will even gather you from the people, and assemble you out of the countries where ye have been scattered, and I will give you the land of Yasharahla." },
  { book: "Ezekiel", chapter: 36, verse: 26, text: "A new heart also will I give you, and a new spirit will I put within you: and I will take away the stony heart out of your flesh, and I will give you an heart of flesh." },
  { book: "Ezekiel", chapter: 37, verse: 22, text: "And I will make them one nation in the land upon the mountains of Yasharahla; and one king shall be king to them all: and they shall be no more two nations, neither shall they be divided into two kingdoms any more at all." },
  { book: "Ezekiel", chapter: 39, verse: 28, text: "Then shall they know that I am Yahawah their God (Ahlahayam), which caused them to be led into captivity among the heathen: but I have gathered them unto their own land, and have left none of them any more there." },

  { book: "Hosea", chapter: 6, verse: 6, text: "For I desired mercy, and not sacrifice; and the knowledge of God (Ahlahayam) more than burnt offerings." },
  { book: "Hosea", chapter: 14, verse: 1, text: "O Yasharahla, return unto Yahawah thy God (Ahlahayam); for thou hast fallen by thine iniquity." },
  { book: "Amos", chapter: 9, verse: 14, text: "And I will bring again the captivity of my people of Yasharahla, and they shall build the waste cities, and inhabit them; and they shall plant vineyards, and drink the wine thereof; they shall also make gardens, and eat the fruit of them." },
  { book: "Amos", chapter: 9, verse: 15, text: "And I will plant them upon their land, and they shall no more be pulled up out of their land which I have given them, saith Yahawah thy God (Ahlahayam)." },
  { book: "Obadiah", chapter: 1, verse: 21, text: "And saviours shall come up on mount Zion (Tazayawan) to judge the mount of Esau (Isha); and the kingdom shall be Yahawah's." },
  { book: "Zephaniah", chapter: 3, verse: 20, text: "At that time will I bring you again, even in the time that I gather you: for I will make you a name and a praise among all people of the earth, when I turn back your captivity before your eyes, saith Yahawah." },
  { book: "Zechariah", chapter: 8, verse: 23, text: "Thus saith Yahawah of hosts; In those days it shall come to pass, that ten men shall take hold out of all languages of the nations, even shall take hold of the skirt of him that is a Jew, saying, We will go with you: for we have heard that God (Ahlahayam) is with you." },

  { book: "Matthew", chapter: 5, verse: 6, text: "Blessed are they which do hunger and thirst after righteousness: for they shall be filled." },
  { book: "Matthew", chapter: 10, verse: 6, text: "But go rather to the lost sheep of the house of Yasharahla." },
  { book: "Matthew", chapter: 19, verse: 17, text: "And he said unto him, Why callest thou me good? there is none good but one, that is, God (Ahlahayam): but if thou wilt enter into life, keep the commandments." },
  { book: "Matthew", chapter: 24, verse: 13, text: "But he that shall endure unto the end, the same shall be saved." },
  { book: "Luke", chapter: 1, verse: 68, text: "Blessed be Yahawah God (Ahlahayam) of Yasharahla; for he hath visited and redeemed his people." },
  { book: "Luke", chapter: 4, verse: 18, text: "The Spirit of Yahawah is upon me, because he hath anointed me to preach the gospel to the poor; he hath sent me to heal the brokenhearted, to preach deliverance to the captives, and recovering of sight to the blind, to set at liberty them that are bruised." },
  { book: "John", chapter: 4, verse: 22, text: "Ye worship ye know not what: we know what we worship: for salvation is of the Jews." },
  { book: "John", chapter: 10, verse: 27, text: "My sheep hear my voice, and I know them, and they follow me." },
  { book: "John", chapter: 14, verse: 21, text: "He that hath my commandments, and keepeth them, he it is that loveth me: and he that loveth me shall be loved of my Father, and I will love him, and will manifest myself to him." },
  { book: "John", chapter: 15, verse: 10, text: "If ye keep my commandments, ye shall abide in my love; even as I have kept my Father's commandments, and abide in his love." },
  { book: "Acts", chapter: 7, verse: 38, text: "This is he, that was in the church in the wilderness with the angel which spake to him in the mount Sinai, and with our fathers: who received the lively oracles to give unto us." },
  { book: "Acts", chapter: 17, verse: 26, text: "And hath made of one blood all nations of men for to dwell on all the face of the earth, and hath determined the times before appointed, and the bounds of their habitation." },
  { book: "Romans", chapter: 2, verse: 13, text: "For not the hearers of the law are just before God (Ahlahayam), but the doers of the law shall be justified." },
  { book: "Romans", chapter: 7, verse: 12, text: "Wherefore the law is holy, and the commandment holy, and just, and good." },
  { book: "Romans", chapter: 11, verse: 26, text: "And so all Yasharahla shall be saved: as it is written, There shall come out of Zion (Tazayawan) the Deliverer, and shall turn away ungodliness from Jacob (Yaiqab)." },
  { book: "Galatians", chapter: 3, verse: 29, text: "And if ye be HaMashiach's, then are ye Abaraham's seed, and heirs according to the promise." },
  { book: "Hebrews", chapter: 10, verse: 16, text: "This is the covenant that I will make with them after those days, saith Yahawah, I will put my laws into their hearts, and in their minds will I write them." },
  { book: "James", chapter: 2, verse: 26, text: "For as the body without the spirit is dead, so faith without works is dead also." },
  { book: "1 John", chapter: 3, verse: 4, text: "Whosoever committeth sin transgresseth also the law: for sin is the transgression of the law." },
  { book: "1 John", chapter: 3, verse: 22, text: "And whatsoever we ask, we receive of him, because we keep his commandments, and do those things that are pleasing in his sight." },
  { book: "Revelation", chapter: 2, verse: 26, text: "And he that overcometh, and keepeth my works unto the end, to him will I give power over the nations." },
  { book: "Revelation", chapter: 22, verse: 14, text: "Blessed are they that do his commandments, that they may have right to the tree of life, and may enter in through the gates into the city." },

  { book: "Wisdom of Solomon", chapter: 6, verse: 18, text: "And love is the keeping of her laws; and the giving heed unto her laws is the assurance of incorruption." },
  { book: "Sirach", chapter: 17, verse: 17, text: "For in the division of the nations of the whole earth he set a ruler over every people; but Yasharahla is Yahawah's portion." },
  { book: "Sirach", chapter: 24, verse: 23, text: "All these things are the book of the covenant of the most high God (Ahlahayam), even the law which Moses (Mashah) commanded for an heritage unto the congregations of Jacob (Yaiqab)." },
  { book: "Baruch", chapter: 3, verse: 36, text: "This is our God (Ahlahayam), and there shall none other be accounted of in comparison of him." },
  { book: "Baruch", chapter: 4, verse: 36, text: "O Jerusalem (Yarawasalam), look about thee toward the east, and behold the joy that cometh unto thee from God (Ahlahayam)." },
  { book: "2 Esdras", chapter: 2, verse: 34, text: "Watch and be ready: for the benefits that shall come after are more than can be told." },
  { book: "Tobit", chapter: 4, verse: 5, text: "My son, be mindful of Yahawah our God (Ahlahayam) all thy days, and let not thy will be set to sin, or to transgress his commandments: do uprightly all thy life long, and follow not the ways of unrighteousness." },
  { book: "1 Maccabees", chapter: 2, verse: 27, text: "And Mattathias cried throughout the city with a loud voice, saying, Whosoever is zealous of the law, and maintaineth the covenant, let him follow me." },

  { book: "Genesis", chapter: 1, verse: 1, text: "In the beginning God (Ahlahayam) created the heaven and the earth." },
  { book: "Genesis", chapter: 2, verse: 3, text: "And God (Ahlahayam) blessed the seventh day, and sanctified it: because that in it he had rested from all his work which God (Ahlahayam) created and made." },
  { book: "Genesis", chapter: 9, verse: 9, text: "And I, behold, I establish my covenant with you, and with your seed after you." },
  { book: "Genesis", chapter: 28, verse: 13, text: "And, behold, Yahawah stood above it, and said, I am Yahawah God (Ahlahayam) of Abaraham thy father, and the God (Ahlahayam) of Isaac (Yashaaq): the land whereon thou liest, to thee will I give it, and to thy seed." },
  { book: "Genesis", chapter: 35, verse: 10, text: "And God (Ahlahayam) said unto him, Thy name is Jacob (Yaiqab): thy name shall not be called any more Jacob (Yaiqab), but Yasharahla shall be thy name: and he called his name Yasharahla." },
  { book: "Genesis", chapter: 46, verse: 3, text: "And he said, I am God (Ahlahayam), the God (Ahlahayam) of thy father: fear not to go down into Egypt; for I will there make of thee a great nation." },

  { book: "Exodus", chapter: 3, verse: 14, text: "And God (Ahlahayam) said unto Moses (Mashah), I AM THAT I AM: and he said, Thus shalt thou say unto the children of Yasharahla, I AM hath sent me unto you." },
  { book: "Exodus", chapter: 3, verse: 15, text: "And God (Ahlahayam) said moreover unto Moses (Mashah), Thus shalt thou say unto the children of Yasharahla, Yahawah God (Ahlahayam) of your fathers, the God (Ahlahayam) of Abaraham, the God (Ahlahayam) of Isaac (Yashaaq), and the God (Ahlahayam) of Jacob (Yaiqab), hath sent me unto you: this is my name for ever, and this is my memorial unto all generations." },
  { book: "Exodus", chapter: 20, verse: 2, text: "I am Yahawah thy God (Ahlahayam), which have brought thee out of the land of Egypt, out of the house of bondage." },
  { book: "Exodus", chapter: 20, verse: 3, text: "Thou shalt have no other gods before me." },
  { book: "Exodus", chapter: 20, verse: 12, text: "Honour thy father and thy mother: that thy days may be long upon the land which Yahawah thy God (Ahlahayam) giveth thee." },
  { book: "Exodus", chapter: 23, verse: 25, text: "And ye shall serve Yahawah your God (Ahlahayam), and he shall bless thy bread, and thy water; and I will take sickness away from the midst of thee." },

  { book: "Leviticus", chapter: 11, verse: 44, text: "For I am Yahawah your God (Ahlahayam): ye shall therefore sanctify yourselves, and ye shall be holy; for I am holy." },
  { book: "Leviticus", chapter: 19, verse: 2, text: "Speak unto all the congregation of the children of Yasharahla, and say unto them, Ye shall be holy: for I Yahawah your God (Ahlahayam) am holy." },
  { book: "Leviticus", chapter: 25, verse: 55, text: "For unto me the children of Yasharahla are servants; they are my servants whom I brought forth out of the land of Egypt: I am Yahawah your God (Ahlahayam)." },
  { book: "Leviticus", chapter: 26, verse: 9, text: "For I will have respect unto you, and make you fruitful, and multiply you, and establish my covenant with you." },
  { book: "Leviticus", chapter: 26, verse: 40, text: "If they shall confess their iniquity, and the iniquity of their fathers, with their trespass which they trespassed against me, and that also they have walked contrary unto me." },
  { book: "Leviticus", chapter: 26, verse: 42, text: "Then will I remember my covenant with Jacob (Yaiqab), and also my covenant with Isaac (Yashaaq), and also my covenant with Abaraham will I remember; and I will remember the land." },

  { book: "Numbers", chapter: 14, verse: 18, text: "Yahawah is longsuffering, and of great mercy, forgiving iniquity and transgression, and by no means clearing the guilty, visiting the iniquity of the fathers upon the children unto the third and fourth generation." },
  { book: "Numbers", chapter: 24, verse: 17, text: "I shall see him, but not now: I shall behold him, but not nigh: there shall come a Star out of Jacob (Yaiqab), and a Sceptre shall rise out of Yasharahla." },

  { book: "Deuteronomy", chapter: 4, verse: 7, text: "For what nation is there so great, who hath God (Ahlahayam) so nigh unto them, as Yahawah our God (Ahlahayam) is in all things that we call upon him for?" },
  { book: "Deuteronomy", chapter: 4, verse: 39, text: "Know therefore this day, and consider it in thine heart, that Yahawah he is God (Ahlahayam) in heaven above, and upon the earth beneath: there is none else." },
  { book: "Deuteronomy", chapter: 4, verse: 40, text: "Thou shalt keep therefore his statutes, and his commandments, which I command thee this day, that it may go well with thee, and with thy children after thee, and that thou mayest prolong thy days upon the earth, which Yahawah thy God (Ahlahayam) giveth thee, for ever." },
  { book: "Deuteronomy", chapter: 7, verse: 9, text: "Know therefore that Yahawah thy God (Ahlahayam), he is God (Ahlahayam), the faithful God (Ahlahayam), which keepeth covenant and mercy with them that love him and keep his commandments to a thousand generations." },
  { book: "Deuteronomy", chapter: 7, verse: 12, text: "Wherefore it shall come to pass, if ye hearken to these judgments, and keep, and do them, that Yahawah thy God (Ahlahayam) shall keep unto thee the covenant and the mercy which he sware unto thy fathers." },
  { book: "Deuteronomy", chapter: 8, verse: 3, text: "And he humbled thee, and suffered thee to hunger, and fed thee with manna, which thou knewest not, neither did thy fathers know; that he might make thee know that man doth not live by bread only, but by every word that proceedeth out of the mouth of Yahawah doth man live." },
  { book: "Deuteronomy", chapter: 11, verse: 26, text: "Behold, I set before you this day a blessing and a curse." },
  { book: "Deuteronomy", chapter: 11, verse: 27, text: "A blessing, if ye obey the commandments of Yahawah your God (Ahlahayam), which I command you this day." },
  { book: "Deuteronomy", chapter: 18, verse: 15, text: "Yahawah thy God (Ahlahayam) will raise up unto thee a Prophet from the midst of thee, of thy brethren, like unto me; unto him ye shall hearken." },
  { book: "Deuteronomy", chapter: 28, verse: 13, text: "And Yahawah shall make thee the head, and not the tail; and thou shalt be above only, and thou shalt not be beneath; if that thou hearken unto the commandments of Yahawah thy God (Ahlahayam), which I command thee this day, to observe and to do them." },
  { book: "Deuteronomy", chapter: 29, verse: 29, text: "The secret things belong unto Yahawah our God (Ahlahayam): but those things which are revealed belong unto us and to our children for ever, that we may do all the words of this law." },
  { book: "Deuteronomy", chapter: 30, verse: 3, text: "That then Yahawah thy God (Ahlahayam) will turn thy captivity, and have compassion upon thee, and will return and gather thee from all the nations, whither Yahawah thy God (Ahlahayam) hath scattered thee." },
  { book: "Deuteronomy", chapter: 30, verse: 6, text: "And Yahawah thy God (Ahlahayam) will circumcise thine heart, and the heart of thy seed, to love Yahawah thy God (Ahlahayam) with all thine heart, and with all thy soul, that thou mayest live." },
  { book: "Deuteronomy", chapter: 30, verse: 10, text: "If thou shalt hearken unto the voice of Yahawah thy God (Ahlahayam), to keep his commandments and his statutes which are written in this book of the law, and if thou turn unto Yahawah thy God (Ahlahayam) with all thine heart, and with all thy soul." },
  { book: "Deuteronomy", chapter: 30, verse: 14, text: "But the word is very nigh unto thee, in thy mouth, and in thy heart, that thou mayest do it." },
  { book: "Deuteronomy", chapter: 31, verse: 6, text: "Be strong and of a good courage, fear not, nor be afraid of them: for Yahawah thy God (Ahlahayam), he it is that doth go with thee; he will not fail thee, nor forsake thee." },
  { book: "Deuteronomy", chapter: 32, verse: 9, text: "For Yahawah's portion is his people; Jacob (Yaiqab) is the lot of his inheritance." },
  { book: "Deuteronomy", chapter: 32, verse: 46, text: "And he said unto them, Set your hearts unto all the words which I testify among you this day, which ye shall command your children to observe to do, all the words of this law." },
  { book: "Deuteronomy", chapter: 32, verse: 47, text: "For it is not a vain thing for you; because it is your life: and through this thing ye shall prolong your days in the land." },

  { book: "Joshua", chapter: 1, verse: 9, text: "Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for Yahawah thy God (Ahlahayam) is with thee whithersoever thou goest." },
  { book: "Joshua", chapter: 22, verse: 5, text: "But take diligent heed to do the commandment and the law, which Moses (Mashah) the servant of Yahawah charged you, to love Yahawah your God (Ahlahayam), and to walk in all his ways, and to keep his commandments, and to cleave unto him, and to serve him with all your heart and with all your soul." },
  { book: "Joshua", chapter: 24, verse: 15, text: "And if it seem evil unto you to serve Yahawah, choose you this day whom ye will serve; but as for me and my house, we will serve Yahawah." },

  { book: "1 Samuel", chapter: 15, verse: 22, text: "And Samuel (Shamauwal) said, Hath Yahawah as great delight in burnt offerings and sacrifices, as in obeying the voice of Yahawah? Behold, to obey is better than sacrifice, and to hearken than the fat of rams." },
  { book: "2 Samuel", chapter: 7, verse: 23, text: "And what one nation in the earth is like thy people, even like Yasharahla, whom God (Ahlahayam) went to redeem for a people to himself?" },
  { book: "1 Kings", chapter: 8, verse: 56, text: "Blessed be Yahawah, that hath given rest unto his people Yasharahla, according to all that he promised: there hath not failed one word of all his good promise, which he promised by the hand of Moses (Mashah) his servant." },
  { book: "2 Chronicles", chapter: 7, verse: 14, text: "If my people, which are called by my name, shall humble themselves, and pray, and seek my face, and turn from their wicked ways; then will I hear from heaven, and will forgive their sin, and will heal their land." },
  { book: "Nehemiah", chapter: 1, verse: 9, text: "But if ye turn unto me, and keep my commandments, and do them; though there were of you cast out unto the uttermost part of the heaven, yet will I gather them from thence, and will bring them unto the place that I have chosen to set my name there." },

  { book: "Psalms", chapter: 9, verse: 17, text: "The wicked shall be turned into hell, and all the nations that forget God (Ahlahayam)." },
  { book: "Psalms", chapter: 14, verse: 7, text: "Oh that the salvation of Yasharahla were come out of Zion (Tazayawan)! when Yahawah bringeth back the captivity of his people, Jacob (Yaiqab) shall rejoice, and Yasharahla shall be glad." },
  { book: "Psalms", chapter: 22, verse: 27, text: "All the ends of the world shall remember and turn unto Yahawah: and all the kindreds of the nations shall worship before thee." },
  { book: "Psalms", chapter: 25, verse: 10, text: "All the paths of Yahawah are mercy and truth unto such as keep his covenant and his testimonies." },
  { book: "Psalms", chapter: 27, verse: 1, text: "Yahawah is my light and my salvation; whom shall I fear? Yahawah is the strength of my life; of whom shall I be afraid?" },
  { book: "Psalms", chapter: 34, verse: 7, text: "The angel of Yahawah encampeth round about them that fear him, and delivereth them." },
  { book: "Psalms", chapter: 34, verse: 18, text: "Yahawah is nigh unto them that are of a broken heart; and saveth such as be of a contrite spirit." },
  { book: "Psalms", chapter: 40, verse: 8, text: "I delight to do thy will, O my God (Ahlahayam): yea, thy law is within my heart." },
  { book: "Psalms", chapter: 46, verse: 1, text: "God (Ahlahayam) is our refuge and strength, a very present help in trouble." },
  { book: "Psalms", chapter: 46, verse: 10, text: "Be still, and know that I am God (Ahlahayam): I will be exalted among the heathen, I will be exalted in the earth." },
  { book: "Psalms", chapter: 51, verse: 10, text: "Create in me a clean heart, O God (Ahlahayam); and renew a right spirit within me." },
  { book: "Psalms", chapter: 53, verse: 6, text: "Oh that the salvation of Yasharahla were come out of Zion (Tazayawan)! When God (Ahlahayam) bringeth back the captivity of his people, Jacob (Yaiqab) shall rejoice, and Yasharahla shall be glad." },
  { book: "Psalms", chapter: 94, verse: 14, text: "For Yahawah will not cast off his people, neither will he forsake his inheritance." },
  { book: "Psalms", chapter: 95, verse: 6, text: "O come, let us worship and bow down: let us kneel before Yahawah our maker." },
  { book: "Psalms", chapter: 100, verse: 3, text: "Know ye that Yahawah he is God (Ahlahayam): it is he that hath made us, and not we ourselves; we are his people, and the sheep of his pasture." },
  { book: "Psalms", chapter: 102, verse: 16, text: "When Yahawah shall build up Zion (Tazayawan), he shall appear in his glory." },
  { book: "Psalms", chapter: 111, verse: 7, text: "The works of his hands are verity and judgment; all his commandments are sure." },
  { book: "Psalms", chapter: 111, verse: 8, text: "They stand fast for ever and ever, and are done in truth and uprightness." },
  { book: "Psalms", chapter: 119, verse: 9, text: "Wherewithal shall a young man cleanse his way? by taking heed thereto according to thy word." },
  { book: "Psalms", chapter: 119, verse: 11, text: "Thy word have I hid in mine heart, that I might not sin against thee." },
  { book: "Psalms", chapter: 119, verse: 97, text: "O how love I thy law! it is my meditation all the day." },
  { book: "Psalms", chapter: 119, verse: 151, text: "Thou art near, O Yahawah; and all thy commandments are truth." },
  { book: "Psalms", chapter: 119, verse: 160, text: "Thy word is true from the beginning: and every one of thy righteous judgments endureth for ever." },
  { book: "Psalms", chapter: 125, verse: 2, text: "As the mountains are round about Jerusalem (Yarawasalam), so Yahawah is round about his people from henceforth even for ever." },
  { book: "Psalms", chapter: 128, verse: 1, text: "Blessed is every one that feareth Yahawah; that walketh in his ways." },
  { book: "Psalms", chapter: 145, verse: 18, text: "Yahawah is nigh unto all them that call upon him, to all that call upon him in truth." },
  { book: "Psalms", chapter: 146, verse: 5, text: "Happy is he that hath the God (Ahlahayam) of Jacob (Yaiqab) for his help, whose hope is in Yahawah his God (Ahlahayam)." },

  { book: "Proverbs", chapter: 2, verse: 6, text: "For Yahawah giveth wisdom: out of his mouth cometh knowledge and understanding." },
  { book: "Proverbs", chapter: 3, verse: 1, text: "My son, forget not my law; but let thine heart keep my commandments." },
  { book: "Proverbs", chapter: 3, verse: 6, text: "In all thy ways acknowledge him, and he shall direct thy paths." },
  { book: "Proverbs", chapter: 7, verse: 2, text: "Keep my commandments, and live; and my law as the apple of thine eye." },
  { book: "Proverbs", chapter: 9, verse: 10, text: "The fear of Yahawah is the beginning of wisdom: and the knowledge of the holy is understanding." },
  { book: "Proverbs", chapter: 10, verse: 29, text: "The way of Yahawah is strength to the upright: but destruction shall be to the workers of iniquity." },
  { book: "Proverbs", chapter: 14, verse: 34, text: "Righteousness exalteth a nation: but sin is a reproach to any people." },
  { book: "Proverbs", chapter: 16, verse: 3, text: "Commit thy works unto Yahawah, and thy thoughts shall be established." },
  { book: "Proverbs", chapter: 22, verse: 6, text: "Train up a child in the way he should go: and when he is old, he will not depart from it." },

  { book: "Ecclesiastes", chapter: 3, verse: 14, text: "I know that, whatsoever God (Ahlahayam) doeth, it shall be for ever: nothing can be put to it, nor any thing taken from it: and God (Ahlahayam) doeth it, that men should fear before him." },
  { book: "Ecclesiastes", chapter: 12, verse: 14, text: "For God (Ahlahayam) shall bring every work into judgment, with every secret thing, whether it be good, or whether it be evil." },

  { book: "Isaiah", chapter: 2, verse: 3, text: "And many people shall go and say, Come ye, and let us go up to the mountain of Yahawah, to the house of the God (Ahlahayam) of Jacob (Yaiqab); and he will teach us of his ways, and we will walk in his paths: for out of Zion (Tazayawan) shall go forth the law, and the word of Yahawah from Jerusalem (Yarawasalam)." },
  { book: "Isaiah", chapter: 8, verse: 20, text: "To the law and to the testimony: if they speak not according to this word, it is because there is no light in them." },
  { book: "Isaiah", chapter: 9, verse: 6, text: "For unto us a child is born, unto us a son is given: and the government shall be upon his shoulder: and his name shall be called Wonderful, Counsellor, The mighty God (Ahlahayam), The everlasting Father, The Prince of Peace." },
  { book: "Isaiah", chapter: 11, verse: 11, text: "And it shall come to pass in that day, that Lord (Ahdawan) shall set his hand again the second time to recover the remnant of his people, which shall be left, from Assyria, and from Egypt, and from Pathros, and from Cush, and from Elam, and from Shinar, and from Hamath, and from the islands of the sea." },
  { book: "Isaiah", chapter: 14, verse: 2, text: "And the people shall take them, and bring them to their place: and the house of Yasharahla shall possess them in the land of Yahawah for servants and handmaids: and they shall take them captives, whose captives they were; and they shall rule over their oppressors." },
  { book: "Isaiah", chapter: 25, verse: 9, text: "And it shall be said in that day, Lo, this is our God (Ahlahayam); we have waited for him, and he will save us: this is Yahawah; we have waited for him, we will be glad and rejoice in his salvation." },
  { book: "Isaiah", chapter: 30, verse: 18, text: "And therefore will Yahawah wait, that he may be gracious unto you, and therefore will he be exalted, that he may have mercy upon you: for Yahawah is a God (Ahlahayam) of judgment: blessed are all they that wait for him." },
  { book: "Isaiah", chapter: 35, verse: 4, text: "Say to them that are of a fearful heart, Be strong, fear not: behold, your God (Ahlahayam) will come with vengeance, even God (Ahlahayam) with a recompence; he will come and save you." },
  { book: "Isaiah", chapter: 40, verse: 8, text: "The grass withereth, the flower fadeth: but the word of our God (Ahlahayam) shall stand for ever." },
  { book: "Isaiah", chapter: 41, verse: 10, text: "Fear thou not; for I am with thee: be not dismayed; for I am thy God (Ahlahayam): I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness." },
  { book: "Isaiah", chapter: 43, verse: 3, text: "For I am Yahawah thy God (Ahlahayam), the Holy One of Yasharahla, thy Saviour." },
  { book: "Isaiah", chapter: 43, verse: 10, text: "Ye are my witnesses, saith Yahawah, and my servant whom I have chosen: that ye may know and believe me, and understand that I am he: before me there was no God (Ahlahayam) formed, neither shall there be after me." },
  { book: "Isaiah", chapter: 52, verse: 7, text: "How beautiful upon the mountains are the feet of him that bringeth good tidings, that publisheth peace; that bringeth good tidings of good, that publisheth salvation; that saith unto Zion (Tazayawan), Thy God (Ahlahayam) reigneth!" },
  { book: "Isaiah", chapter: 55, verse: 6, text: "Seek ye Yahawah while he may be found, call ye upon him while he is near." },
  { book: "Isaiah", chapter: 55, verse: 11, text: "So shall my word be that goeth forth out of my mouth: it shall not return unto me void, but it shall accomplish that which I please, and it shall prosper in the thing whereto I sent it." },

  { book: "Jeremiah", chapter: 1, verse: 5, text: "Before I formed thee in the belly I knew thee; and before thou camest forth out of the womb I sanctified thee, and I ordained thee a prophet unto the nations." },
  { book: "Jeremiah", chapter: 7, verse: 23, text: "But this thing commanded I them, saying, Obey my voice, and I will be your God (Ahlahayam), and ye shall be my people: and walk ye in all the ways that I have commanded you, that it may be well unto you." },
  { book: "Jeremiah", chapter: 9, verse: 24, text: "But let him that glorieth glory in this, that he understandeth and knoweth me, that I am Yahawah which exercise lovingkindness, judgment, and righteousness, in the earth: for in these things I delight, saith Yahawah." },
  { book: "Jeremiah", chapter: 23, verse: 5, text: "Behold, the days come, saith Yahawah, that I will raise unto David (Dawad) a righteous Branch, and a King shall reign and prosper, and shall execute judgment and justice in the earth." },
  { book: "Jeremiah", chapter: 31, verse: 10, text: "Hear the word of Yahawah, O ye nations, and declare it in the isles afar off, and say, He that scattered Yasharahla will gather him, and keep him, as a shepherd doth his flock." },
  { book: "Jeremiah", chapter: 33, verse: 3, text: "Call unto me, and I will answer thee, and shew thee great and mighty things, which thou knowest not." },
  { book: "Jeremiah", chapter: 33, verse: 14, text: "Behold, the days come, saith Yahawah, that I will perform that good thing which I have promised unto the house of Yasharahla and to the house of Judah (Yahawadah)." },

  { book: "Lamentations", chapter: 3, verse: 22, text: "It is of Yahawah's mercies that we are not consumed, because his compassions fail not." },
  { book: "Lamentations", chapter: 3, verse: 23, text: "They are new every morning: great is thy faithfulness." },

  { book: "Ezekiel", chapter: 36, verse: 27, text: "And I will put my spirit within you, and cause you to walk in my statutes, and ye shall keep my judgments, and do them." },
  { book: "Ezekiel", chapter: 37, verse: 23, text: "Neither shall they defile themselves any more with their idols, nor with their detestable things, nor with any of their transgressions: but I will save them out of all their dwellingplaces, wherein they have sinned, and will cleanse them: so shall they be my people, and I will be their God (Ahlahayam)." },
  { book: "Ezekiel", chapter: 37, verse: 26, text: "Moreover I will make a covenant of peace with them; it shall be an everlasting covenant with them: and I will place them, and multiply them, and will set my sanctuary in the midst of them for evermore." },
  { book: "Ezekiel", chapter: 37, verse: 27, text: "My tabernacle also shall be with them: yea, I will be their God (Ahlahayam), and they shall be my people." },

  { book: "Daniel", chapter: 7, verse: 18, text: "But the saints of the most High shall take the kingdom, and possess the kingdom for ever, even for ever and ever." },
  { book: "Daniel", chapter: 7, verse: 27, text: "And the kingdom and dominion, and the greatness of the kingdom under the whole heaven, shall be given to the people of the saints of the most High, whose kingdom is an everlasting kingdom, and all dominions shall serve and obey him." },
  { book: "Daniel", chapter: 12, verse: 1, text: "And at that time shall Michael stand up, the great prince which standeth for the children of thy people: and there shall be a time of trouble, such as never was since there was a nation even to that same time: and at that time thy people shall be delivered, every one that shall be found written in the book." },

  { book: "Joel", chapter: 2, verse: 32, text: "And it shall come to pass, that whosoever shall call on the name of Yahawah shall be delivered: for in mount Zion (Tazayawan) and in Jerusalem (Yarawasalam) shall be deliverance, as Yahawah hath said, and in the remnant whom Yahawah shall call." },
  { book: "Joel", chapter: 3, verse: 16, text: "Yahawah also shall roar out of Zion (Tazayawan), and utter his voice from Jerusalem (Yarawasalam); and the heavens and the earth shall shake: but Yahawah will be the hope of his people, and the strength of the children of Yasharahla." },
  { book: "Micah", chapter: 4, verse: 2, text: "And many nations shall come, and say, Come, and let us go up to the mountain of Yahawah, and to the house of the God (Ahlahayam) of Jacob (Yaiqab); and he will teach us of his ways, and we will walk in his paths: for the law shall go forth of Zion (Tazayawan), and the word of Yahawah from Jerusalem (Yarawasalam)." },
  { book: "Habakkuk", chapter: 2, verse: 4, text: "Behold, his soul which is lifted up is not upright in him: but the just shall live by his faith." },
  { book: "Zephaniah", chapter: 3, verse: 17, text: "Yahawah thy God (Ahlahayam) in the midst of thee is mighty; he will save, he will rejoice over thee with joy; he will rest in his love, he will joy over thee with singing." },
  { book: "Zechariah", chapter: 2, verse: 12, text: "And Yahawah shall inherit Judah (Yahawadah) his portion in the holy land, and shall choose Jerusalem (Yarawasalam) again." },
  { book: "Zechariah", chapter: 14, verse: 9, text: "And Yahawah shall be king over all the earth: in that day shall there be one Yahawah, and his name one." },
  { book: "Malachi", chapter: 3, verse: 7, text: "Even from the days of your fathers ye are gone away from mine ordinances, and have not kept them. Return unto me, and I will return unto you, saith Yahawah of hosts." },
  { book: "Malachi", chapter: 4, verse: 2, text: "But unto you that fear my name shall the Sun of righteousness arise with healing in his wings; and ye shall go forth, and grow up as calves of the stall." },

  { book: "Matthew", chapter: 4, verse: 4, text: "But he answered and said, It is written, Man shall not live by bread alone, but by every word that proceedeth out of the mouth of God (Ahlahayam)." },
  { book: "Matthew", chapter: 5, verse: 8, text: "Blessed are the pure in heart: for they shall see God (Ahlahayam)." },
  { book: "Matthew", chapter: 5, verse: 9, text: "Blessed are the peacemakers: for they shall be called the children of God (Ahlahayam)." },
  { book: "Matthew", chapter: 5, verse: 10, text: "Blessed are they which are persecuted for righteousness' sake: for theirs is the kingdom of heaven." },
  { book: "Matthew", chapter: 5, verse: 48, text: "Be ye therefore perfect, even as your Father which is in heaven is perfect." },
  { book: "Matthew", chapter: 6, verse: 33, text: "But seek ye first the kingdom of God (Ahlahayam), and his righteousness; and all these things shall be added unto you." },
  { book: "Matthew", chapter: 7, verse: 7, text: "Ask, and it shall be given you; seek, and ye shall find; knock, and it shall be opened unto you." },
  { book: "Matthew", chapter: 11, verse: 28, text: "Come unto me, all ye that labour and are heavy laden, and I will give you rest." },
  { book: "Matthew", chapter: 24, verse: 35, text: "Heaven and earth shall pass away, but my words shall not pass away." },
  { book: "Matthew", chapter: 28, verse: 20, text: "Teaching them to observe all things whatsoever I have commanded you: and, lo, I am with you alway, even unto the end of the world." },
  { book: "Mark", chapter: 12, verse: 29, text: "And Yahawashi answered him, The first of all the commandments is, Hear, O Yasharahla; Yahawah our God (Ahlahayam) is one Yahawah." },
  { book: "Mark", chapter: 12, verse: 30, text: "And thou shalt love Yahawah thy God (Ahlahayam) with all thy heart, and with all thy soul, and with all thy mind, and with all thy strength: this is the first commandment." },
  { book: "Luke", chapter: 6, verse: 46, text: "And why call ye me, Lord (Ahdawan), Lord (Ahdawan), and do not the things which I say?" },
  { book: "Luke", chapter: 11, verse: 28, text: "But he said, Yea rather, blessed are they that hear the word of God (Ahlahayam), and keep it." },
  { book: "Luke", chapter: 24, verse: 44, text: "And he said unto them, These are the words which I spake unto you, while I was yet with you, that all things must be fulfilled, which were written in the law of Moses (Mashah), and in the prophets, and in the psalms, concerning me." },
  { book: "John", chapter: 1, verse: 1, text: "In the beginning was the Word, and the Word was with God (Ahlahayam), and the Word was God (Ahlahayam)." },
  { book: "John", chapter: 3, verse: 16, text: "For God (Ahlahayam) so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life." },
  { book: "John", chapter: 5, verse: 46, text: "For had ye believed Moses (Mashah), ye would have believed me: for he wrote of me." },
  { book: "John", chapter: 17, verse: 17, text: "Sanctify them through thy truth: thy word is truth." },
  { book: "Acts", chapter: 3, verse: 21, text: "Whom the heaven must receive until the times of restitution of all things, which God (Ahlahayam) hath spoken by the mouth of all his holy prophets since the world began." },
  { book: "Acts", chapter: 24, verse: 14, text: "But this I confess unto thee, that after the way which they call heresy, so worship I the God (Ahlahayam) of my fathers, believing all things which are written in the law and in the prophets." },
  { book: "Romans", chapter: 8, verse: 28, text: "And we know that all things work together for good to them that love God (Ahlahayam), to them who are the called according to his purpose." },
  { book: "Romans", chapter: 9, verse: 6, text: "Not as though the word of God (Ahlahayam) hath taken none effect. For they are not all Yasharahla, which are of Yasharahla." },
  { book: "Romans", chapter: 10, verse: 1, text: "Brethren, my heart's desire and prayer to God (Ahlahayam) for Yasharahla is, that they might be saved." },
  { book: "1 Corinthians", chapter: 7, verse: 19, text: "Circumcision is nothing, and uncircumcision is nothing, but the keeping of the commandments of God (Ahlahayam)." },
  { book: "2 Corinthians", chapter: 6, verse: 16, text: "For ye are the temple of the living God (Ahlahayam); as God (Ahlahayam) hath said, I will dwell in them, and walk in them; and I will be their God (Ahlahayam), and they shall be my people." },
  { book: "Ephesians", chapter: 2, verse: 12, text: "That at that time ye were without HaMashiach, being aliens from the commonwealth of Yasharahla, and strangers from the covenants of promise, having no hope, and without God (Ahlahayam) in the world." },
  { book: "Philippians", chapter: 4, verse: 13, text: "I can do all things through HaMashiach which strengtheneth me." },
  { book: "2 Timothy", chapter: 2, verse: 15, text: "Study to shew thyself approved unto God (Ahlahayam), a workman that needeth not to be ashamed, rightly dividing the word of truth." },
  { book: "2 Timothy", chapter: 3, verse: 16, text: "All scripture is given by inspiration of God (Ahlahayam), and is profitable for doctrine, for reproof, for correction, for instruction in righteousness." },
  { book: "Hebrews", chapter: 4, verse: 9, text: "There remaineth therefore a rest to the people of God (Ahlahayam)." },
  { book: "Hebrews", chapter: 4, verse: 12, text: "For the word of God (Ahlahayam) is quick, and powerful, and sharper than any twoedged sword, piercing even to the dividing asunder of soul and spirit, and of the joints and marrow, and is a discerner of the thoughts and intents of the heart." },
  { book: "Hebrews", chapter: 11, verse: 6, text: "But without faith it is impossible to please him: for he that cometh to God (Ahlahayam) must believe that he is, and that he is a rewarder of them that diligently seek him." },
  { book: "Hebrews", chapter: 12, verse: 14, text: "Follow peace with all men, and holiness, without which no man shall see Lord (Ahdawan)." },
  { book: "Hebrews", chapter: 13, verse: 8, text: "Yahawashi HaMashiach the same yesterday, and to day, and for ever." },
  { book: "James", chapter: 4, verse: 7, text: "Submit yourselves therefore to God (Ahlahayam). Resist the devil, and he will flee from you." },
  { book: "James", chapter: 4, verse: 8, text: "Draw nigh to God (Ahlahayam), and he will draw nigh to you. Cleanse your hands, ye sinners; and purify your hearts, ye double minded." },
  { book: "1 Peter", chapter: 2, verse: 9, text: "But ye are a chosen generation, a royal priesthood, an holy nation, a peculiar people; that ye should shew forth the praises of him who hath called you out of darkness into his marvellous light." },
  { book: "2 Peter", chapter: 3, verse: 9, text: "Yahawah is not slack concerning his promise, as some men count slackness; but is longsuffering to us-ward, not willing that any should perish, but that all should come to repentance." },
  { book: "1 John", chapter: 2, verse: 3, text: "And hereby we do know that we know him, if we keep his commandments." },
  { book: "1 John", chapter: 4, verse: 8, text: "He that loveth not knoweth not God (Ahlahayam); for God (Ahlahayam) is love." },
  { book: "Revelation", chapter: 1, verse: 3, text: "Blessed is he that readeth, and they that hear the words of this prophecy, and keep those things which are written therein: for the time is at hand." },
  { book: "Revelation", chapter: 7, verse: 4, text: "And I heard the number of them which were sealed: and there were sealed an hundred and forty and four thousand of all the tribes of the children of Yasharahla." },
  { book: "Revelation", chapter: 21, verse: 3, text: "And I heard a great voice out of heaven saying, Behold, the tabernacle of God (Ahlahayam) is with men, and he will dwell with them, and they shall be his people, and God (Ahlahayam) himself shall be with them, and be their God (Ahlahayam)." },
  { book: "Revelation", chapter: 21, verse: 12, text: "And had a wall great and high, and had twelve gates, and at the gates twelve angels, and names written thereon, which are the names of the twelve tribes of the children of Yasharahla." },

  { book: "Wisdom of Solomon", chapter: 1, verse: 1, text: "Love righteousness, ye that be judges of the earth: think of Yahawah with a good heart, and in simplicity of heart seek him." },
  { book: "Wisdom of Solomon", chapter: 2, verse: 13, text: "He professeth to have the knowledge of God (Ahlahayam): and he calleth himself the child of Yahawah." },
  { book: "Wisdom of Solomon", chapter: 5, verse: 15, text: "But the righteous live for evermore; their reward also is with Yahawah, and the care of them is with the most High." },
  { book: "Sirach", chapter: 1, verse: 14, text: "To fear Yahawah is the beginning of wisdom: and it was created with the faithful in the womb." },
  { book: "Sirach", chapter: 2, verse: 15, text: "They that fear Yahawah will not disobey his word; and they that love him will keep his ways." },
  { book: "Sirach", chapter: 2, verse: 16, text: "They that fear Yahawah will seek that which is well pleasing unto him; and they that love him shall be filled with the law." },
  { book: "Sirach", chapter: 15, verse: 1, text: "He that feareth Yahawah will do good; and he that hath the knowledge of the law shall obtain her." },
  { book: "Sirach", chapter: 35, verse: 1, text: "He that keepeth the law bringeth offerings enough: he that taketh heed to the commandment offereth a peace offering." },
  { book: "Baruch", chapter: 2, verse: 35, text: "And I will make an everlasting covenant with them to be their God (Ahlahayam), and they shall be my people: and I will no more drive my people of Yasharahla out of the land that I have given them." },
  { book: "Baruch", chapter: 4, verse: 2, text: "Turn thee, O Jacob (Yaiqab), and take hold of it; walk in the presence of the light thereof, that thou mayest be illuminated." },
  { book: "2 Esdras", chapter: 3, verse: 19, text: "For thou didst bow down the heavens, and didst shake the earth, and moved the whole world, and madest the depths to tremble, and troubledst the times." },
  { book: "2 Esdras", chapter: 7, verse: 45, text: "And I said, As thou hast said unto thy servant, that thou which givest life to all hast given life at once to the creature by thee created, and the creature bare it: even so it might now also bear them that are present at once." },
  { book: "Tobit", chapter: 4, verse: 14, text: "Let not the wages of any man, which hath wrought for thee, tarry with thee, but give him it out of hand: for if thou serve God (Ahlahayam), he will also repay thee: be circumspect my son, in all things thou doest, and be wise in all thy conversation." },
  { book: "Tobit", chapter: 12, verse: 8, text: "Prayer is good with fasting and alms and righteousness. A little with righteousness is better than much with unrighteousness." },
  { book: "Tobit", chapter: 13, verse: 6, text: "If ye turn to him with your whole heart, and with your whole mind, and deal uprightly before him, then will he turn unto you, and will not hide his face from you." },
  { book: "Judith", chapter: 8, verse: 25, text: "Now therefore let us give thanks to Yahawah our God (Ahlahayam), which trieth us, even as he did our fathers." },
  { book: "1 Maccabees", chapter: 2, verse: 50, text: "Now therefore, my sons, be ye zealous for the law, and give your lives for the covenant of your fathers." },
  { book: "1 Maccabees", chapter: 4, verse: 10, text: "Let all the heathen know that there is one who delivereth and saveth Yasharahla." },
  { book: "2 Maccabees", chapter: 1, verse: 25, text: "Thou, O Yahawah, who art the only giver, the only righteous, the Almighty, the everlasting, that deliverest Yasharahla from all trouble." },

  { book: "Wisdom of Solomon", chapter: 1, verse: 4, text: "For into a malicious soul wisdom shall not enter; nor dwell in the body that is subject unto sin." },
  { book: "Wisdom of Solomon", chapter: 1, verse: 15, text: "For righteousness is immortal." },
  { book: "Wisdom of Solomon", chapter: 2, verse: 22, text: "As for the mysteries of God (Ahlahayam), they knew them not: neither hoped they for the wages of righteousness, nor discerned a reward for blameless souls." },
  { book: "Wisdom of Solomon", chapter: 2, verse: 23, text: "For God (Ahlahayam) created man to be immortal, and made him to be an image of his own eternity." },
  { book: "Wisdom of Solomon", chapter: 3, verse: 4, text: "For though they be punished in the sight of men, yet is their hope full of immortality." },
  { book: "Wisdom of Solomon", chapter: 3, verse: 5, text: "And having been a little chastised, they shall be greatly rewarded: for God (Ahlahayam) proved them, and found them worthy for himself." },
  { book: "Wisdom of Solomon", chapter: 3, verse: 9, text: "They that put their trust in him shall understand the truth: and such as be faithful in love shall abide with him: for grace and mercy is to his saints, and he hath care for his elect." },
  { book: "Wisdom of Solomon", chapter: 4, verse: 15, text: "But the righteous that is dead shall condemn the ungodly which are living; and youth that is soon perfected the many years and old age of the unrighteous." },
  { book: "Wisdom of Solomon", chapter: 5, verse: 5, text: "How is he numbered among the children of God (Ahlahayam), and his lot is among the saints!" },
  { book: "Wisdom of Solomon", chapter: 6, verse: 12, text: "Wisdom is glorious, and never fadeth away: yea, she is easily seen of them that love her, and found of such as seek her." },
  { book: "Wisdom of Solomon", chapter: 7, verse: 7, text: "Wherefore I prayed, and understanding was given me: I called upon God (Ahlahayam), and the spirit of wisdom came to me." },
  { book: "Wisdom of Solomon", chapter: 7, verse: 26, text: "For she is the brightness of the everlasting light, the unspotted mirror of the power of God (Ahlahayam), and the image of his goodness." },
  { book: "Wisdom of Solomon", chapter: 7, verse: 28, text: "For God (Ahlahayam) loveth none but him that dwelleth with wisdom." },
  { book: "Wisdom of Solomon", chapter: 7, verse: 29, text: "For she is more beautiful than the sun, and above all the order of stars: being compared with the light, she is found before it." },
  { book: "Wisdom of Solomon", chapter: 8, verse: 7, text: "And if a man love righteousness her labours are virtues: for she teacheth temperance and prudence, justice and fortitude: which are such things, as men can have nothing more profitable in their life." },
  { book: "Wisdom of Solomon", chapter: 9, verse: 9, text: "O send her out of thy holy heavens, and from the throne of thy glory, that being present she may labour with me, that I may know what is pleasing unto thee." },
  { book: "Wisdom of Solomon", chapter: 9, verse: 17, text: "And thy counsel who hath known, except thou give wisdom, and send thy Holy Spirit from above?" },
  { book: "Wisdom of Solomon", chapter: 10, verse: 15, text: "She delivered the righteous people and blameless seed from the nation that oppressed them." },
  { book: "Wisdom of Solomon", chapter: 10, verse: 17, text: "She rendered to the righteous a reward of their labours, and guided them in a marvellous way, and was unto them for a cover by day, and a light of stars in the night season." },
  { book: "Wisdom of Solomon", chapter: 10, verse: 18, text: "She brought them through the Red sea, and led them through much water." },
  { book: "Wisdom of Solomon", chapter: 11, verse: 23, text: "But thou hast mercy upon all; for thou canst do all things, and winkest at the sins of men, because they should amend." },
  { book: "Wisdom of Solomon", chapter: 11, verse: 26, text: "But thou sparest all: for they are thine, O Lord (Ahdawan), thou lover of souls." },
  { book: "Wisdom of Solomon", chapter: 12, verse: 19, text: "But by such works hast thou taught thy people that the just man should be merciful, and hast made thy children to be of a good hope that thou givest repentance for sins." },
  { book: "Wisdom of Solomon", chapter: 16, verse: 20, text: "Instead whereof thou feddest thine own people with angels' food, and didst send them from heaven bread prepared without their labour, able to content every man's delight, and agreeing to every taste." },
  { book: "Wisdom of Solomon", chapter: 16, verse: 26, text: "That thy children, O Lord (Ahdawan), whom thou lovest, might know, that it is not the growing of fruits that nourisheth man; but that it is thy word, which preserveth them that put their trust in thee." },
  { book: "Wisdom of Solomon", chapter: 18, verse: 4, text: "For they were worthy to be deprived of light and imprisoned in darkness, who had kept thy sons shut up, by whom the uncorrupt light of the law was to be given unto the world." },

  { book: "Sirach", chapter: 1, verse: 26, text: "If thou desire wisdom, keep the commandments, and Yahawah shall give her unto thee." },
  { book: "Sirach", chapter: 1, verse: 27, text: "For the fear of Yahawah is wisdom and instruction: and faith and meekness are his delight." },
  { book: "Sirach", chapter: 2, verse: 10, text: "Look at the generations of old, and see; did ever any trust in Yahawah, and was confounded? or did any abide in his fear, and was forsaken? or whom did he ever despise, that called upon him?" },
  { book: "Sirach", chapter: 2, verse: 18, text: "Let us fall into the hands of Yahawah, and not into the hands of men: for as his majesty is, so is his mercy." },
  { book: "Sirach", chapter: 3, verse: 1, text: "Hear me your father, O children, and do thereafter, that ye may be safe." },
  { book: "Sirach", chapter: 3, verse: 17, text: "My son, go on with thy business in meekness; so shalt thou be beloved of him that is approved." },
  { book: "Sirach", chapter: 4, verse: 28, text: "Strive for the truth unto death, and Yahawah shall fight for thee." },
  { book: "Sirach", chapter: 5, verse: 7, text: "Make no tarrying to turn to Yahawah, and put not off from day to day: for suddenly shall the wrath of Yahawah come forth, and in thy security thou shalt be destroyed, and perish in the day of vengeance." },
  { book: "Sirach", chapter: 6, verse: 18, text: "My son, gather instruction from thy youth up: so shalt thou find wisdom till thine old age." },
  { book: "Sirach", chapter: 6, verse: 37, text: "Let thy mind be upon the ordinances of Yahawah, and meditate continually in his commandments: he shall establish thine heart, and give thee wisdom at thine own desire." },
  { book: "Sirach", chapter: 7, verse: 29, text: "Fear Yahawah with all thy soul, and reverence his priests." },
  { book: "Sirach", chapter: 7, verse: 30, text: "Love him that made thee with all thy strength, and forsake not his ministers." },
  { book: "Sirach", chapter: 7, verse: 36, text: "Whatsoever thou takest in hand, remember the end, and thou shalt never do amiss." },
  { book: "Sirach", chapter: 10, verse: 12, text: "The beginning of pride is when one departeth from God (Ahlahayam), and his heart is turned away from his Maker." },
  { book: "Sirach", chapter: 10, verse: 14, text: "Yahawah hath cast down the thrones of proud princes, and set up the meek in their stead." },
  { book: "Sirach", chapter: 11, verse: 21, text: "Marvel not at the works of sinners, but trust in Yahawah, and abide in thy labour: for it is an easy thing in the sight of Yahawah on the sudden to make a poor man rich." },
  { book: "Sirach", chapter: 14, verse: 1, text: "Blessed is the man that hath not slipped with his mouth, and is not pricked with the multitude of sins." },
  { book: "Sirach", chapter: 15, verse: 15, text: "If thou wilt, to keep the commandments, and to perform acceptable faithfulness." },
  { book: "Sirach", chapter: 17, verse: 24, text: "But unto them that repent, he granted them return, and comforted those that fail in patience." },
  { book: "Sirach", chapter: 18, verse: 13, text: "The mercy of man is toward his neighbour; but the mercy of Yahawah is upon all flesh: he reproveth, and nurtureth, and teacheth, and bringeth again, as a shepherd his flock." },
  { book: "Sirach", chapter: 19, verse: 20, text: "The fear of Yahawah is all wisdom; and in all wisdom is the performance of the law, and the knowledge of his omnipotency." },
  { book: "Sirach", chapter: 21, verse: 11, text: "He that keepeth the law of Yahawah getteth the understanding thereof: and the perfection of the fear of Yahawah is wisdom." },
  { book: "Sirach", chapter: 23, verse: 27, text: "And they that are left behind shall know, that there is nothing better than the fear of Yahawah, and that there is nothing sweeter than to take heed unto the commandments of Yahawah." },
  { book: "Sirach", chapter: 28, verse: 2, text: "Forgive thy neighbour the hurt that he hath done unto thee, so shall thy sins also be forgiven when thou prayest." },
  { book: "Sirach", chapter: 32, verse: 24, text: "He that believeth in Yahawah taketh heed to the commandment; and he that trusteth in him shall fare never the worse." },
  { book: "Sirach", chapter: 33, verse: 1, text: "There shall no evil happen unto him that feareth Yahawah; but in temptation even again he will deliver him." },
  { book: "Sirach", chapter: 34, verse: 8, text: "The law shall be found perfect without lies: and wisdom is perfection to a faithful mouth." },
  { book: "Sirach", chapter: 35, verse: 12, text: "For Yahawah recompenseth, and will give thee seven times as much." },
  { book: "Sirach", chapter: 36, verse: 1, text: "Have mercy upon us, O Lord (Ahdawan) God (Ahlahayam) of all, and behold us." },
  { book: "Sirach", chapter: 36, verse: 11, text: "Gather all the tribes of Jacob (Yaiqab) together, and inherit thou them, as from the beginning." },
  { book: "Sirach", chapter: 36, verse: 16, text: "Fill Zion (Tazayawan) with thine unspeakable oracles, and thy people with thy glory." },
  { book: "Sirach", chapter: 39, verse: 1, text: "But he that giveth his mind to the law of the most High, and is occupied in the meditation thereof, will seek out the wisdom of all the ancient, and be occupied in prophecies." },
  { book: "Sirach", chapter: 44, verse: 1, text: "Let us now praise famous men, and our fathers that begat us." },
  { book: "Sirach", chapter: 44, verse: 12, text: "Their seed shall remain for ever, and their glory shall not be blotted out." },
  { book: "Sirach", chapter: 44, verse: 20, text: "He kept the law of the most High, and was in covenant with him: he established the covenant in his flesh; and when he was proved, he was found faithful." },
  { book: "Sirach", chapter: 45, verse: 5, text: "He made him to hear his voice, and brought him into the dark cloud, and gave him commandments before his face, even the law of life and knowledge, that he might teach Jacob (Yaiqab) his covenants, and Yasharahla his judgments." },
  { book: "Sirach", chapter: 46, verse: 10, text: "And all Yasharahla loved him, and gave thanks to the living God (Ahlahayam)." },
  { book: "Sirach", chapter: 49, verse: 10, text: "And of the twelve prophets let the memorial be blessed, and let their bones flourish again out of their place: for they comforted Jacob (Yaiqab), and delivered them by assured hope." },

  { book: "Baruch", chapter: 1, verse: 21, text: "Nevertheless we have not hearkened unto the voice of Yahawah our God (Ahlahayam), according unto all the words of the prophets, whom he sent unto us." },
  { book: "Baruch", chapter: 2, verse: 30, text: "For I knew that they would not hear me, because it is a stiffnecked people: but in the land of their captivities they shall remember themselves." },
  { book: "Baruch", chapter: 2, verse: 34, text: "And I will cause them to return into the land which I promised with an oath unto their fathers, Abaraham, Isaac (Yashaaq), and Jacob (Yaiqab), and they shall be lords of it." },
  { book: "Baruch", chapter: 3, verse: 9, text: "Hear, Yasharahla, the commandments of life: give ear to understand wisdom." },
  { book: "Baruch", chapter: 3, verse: 12, text: "Thou hast forsaken the fountain of wisdom." },
  { book: "Baruch", chapter: 3, verse: 13, text: "For if thou hadst walked in the way of God (Ahlahayam), thou shouldest have dwelled in peace for ever." },
  { book: "Baruch", chapter: 3, verse: 14, text: "Learn where is wisdom, where is strength, where is understanding; that thou mayest know also where is length of days, and life, where is the light of the eyes, and peace." },
  { book: "Baruch", chapter: 3, verse: 37, text: "He hath found out all the way of knowledge, and hath given it unto Jacob (Yaiqab) his servant, and to Yasharahla his beloved." },
  { book: "Baruch", chapter: 4, verse: 1, text: "This is the book of the commandments of God (Ahlahayam), and the law that endureth for ever: all they that keep it shall come to life; but such as leave it shall die." },
  { book: "Baruch", chapter: 4, verse: 5, text: "Be of good cheer, my people, the memorial of Yasharahla." },
  { book: "Baruch", chapter: 4, verse: 21, text: "Be of good cheer, O my children, cry unto God (Ahlahayam), and he will deliver you from the power and hand of the enemies." },
  { book: "Baruch", chapter: 4, verse: 22, text: "For my hope is in the Everlasting, that he will save you; and joy is come unto me from the Holy One, because of the mercy which shall soon come unto you from the Everlasting your Saviour." },
  { book: "Baruch", chapter: 4, verse: 27, text: "Be of good cheer, O my children, and cry unto God (Ahlahayam): for ye shall be remembered of him that brought these things upon you." },
  { book: "Baruch", chapter: 4, verse: 29, text: "For he that brought these plagues upon you shall bring you everlasting joy with your salvation." },
  { book: "Baruch", chapter: 4, verse: 37, text: "Behold, thy sons come, whom thou sentest away, they come gathered together from the east to the west by the word of the Holy One, rejoicing in the glory of God (Ahlahayam)." },
  { book: "Baruch", chapter: 5, verse: 5, text: "Arise, O Jerusalem (Yarawasalam), and stand on high, and look about toward the east, and behold thy children gathered from the west and the east at the word of the Holy One, rejoicing in the remembrance of God (Ahlahayam)." },
  { book: "Baruch", chapter: 5, verse: 9, text: "For God (Ahlahayam) shall lead Yasharahla with joy in the light of his glory with the mercy and righteousness that cometh from him." },

  { book: "Tobit", chapter: 1, verse: 6, text: "Having first tithes and first fruits, I went to Jerusalem (Yarawasalam) often, as it was ordained unto all the people of Yasharahla by an everlasting decree." },
  { book: "Tobit", chapter: 3, verse: 2, text: "Thou art righteous, O Yahawah, and all thy works and all thy ways are mercy and truth, and thou judgest truly and justly for ever." },
  { book: "Tobit", chapter: 4, verse: 6, text: "If thou deal truly, thy doings shall prosperously succeed to thee, and to all them that live justly." },
  { book: "Tobit", chapter: 4, verse: 8, text: "If thou hast abundance, give alms accordingly: if thou have but a little, be not afraid to give according to that little." },
  { book: "Tobit", chapter: 4, verse: 15, text: "Do that to no man which thou hatest: drink not wine to make thee drunken: neither let drunkenness go with thee in thy journey." },
  { book: "Tobit", chapter: 4, verse: 19, text: "Bless Yahawah thy God (Ahlahayam) alway, and desire of him that thy ways may be directed, and that all thy paths and counsels may prosper." },
  { book: "Tobit", chapter: 12, verse: 6, text: "Then he took them both apart, and said unto them, Bless God (Ahlahayam), praise him, and magnify him, and praise him for the things which he hath done unto you in the sight of all that live." },
  { book: "Tobit", chapter: 12, verse: 7, text: "It is good to praise God (Ahlahayam), and exalt his name, and honourably to shew forth the works of God (Ahlahayam); therefore be not slack to praise him." },
  { book: "Tobit", chapter: 12, verse: 9, text: "For alms doth deliver from death, and shall purge away all sin. Those that exercise alms and righteousness shall be filled with life." },
  { book: "Tobit", chapter: 13, verse: 1, text: "Then Tobit wrote a prayer of rejoicing, and said, Blessed be God (Ahlahayam) that liveth for ever, and blessed be his kingdom." },
  { book: "Tobit", chapter: 13, verse: 3, text: "Confess him before the Gentiles, ye children of Yasharahla: for he hath scattered us among them." },
  { book: "Tobit", chapter: 13, verse: 4, text: "There declare his greatness, and extol him before all the living: for he is Lord (Ahdawan) our God (Ahlahayam), and he our Father for ever." },
  { book: "Tobit", chapter: 13, verse: 11, text: "Many nations shall come from far to the name of Yahawah God (Ahlahayam) with gifts in their hands, even gifts to the King of heaven." },
  { book: "Tobit", chapter: 14, verse: 7, text: "And God (Ahlahayam) will again have mercy on them, and bring them again into the land, where they shall build a temple, but not like to the first, until the time of that age be fulfilled; and afterward they shall return from all places of their captivity, and build up Jerusalem (Yarawasalam) gloriously." },

  { book: "Judith", chapter: 5, verse: 19, text: "But when they departed from the way which he appointed them, they were destroyed in many battles very sore, and were led captives into a land that was not theirs." },
  { book: "Judith", chapter: 8, verse: 17, text: "Therefore let us wait for salvation of him, and call upon him to help us, and he will hear our voice, if it please him." },
  { book: "Judith", chapter: 8, verse: 20, text: "Wherefore let us not avenge ourselves upon our brethren: but rather let us consider that he hath punished us less than our sins deserve, and hath not punished us according to our iniquities." },
  { book: "Judith", chapter: 9, verse: 11, text: "For thy power standeth not in multitude, nor thy might in strong men: for thou art a God (Ahlahayam) of the afflicted, an helper of the oppressed, an upholder of the weak, a protector of the forlorn, a saviour of them that are without hope." },
  { book: "Judith", chapter: 13, verse: 18, text: "Blessed be Yahawah God (Ahlahayam), which hath created the heavens and the earth." },
  { book: "Judith", chapter: 16, verse: 15, text: "Let all thy creatures serve thee: for thou spakest, and they were made, thou didst send forth thy spirit, and it created them, and there is none that can resist thy voice." },

  { book: "2 Esdras", chapter: 1, verse: 24, text: "What shall I do unto thee, O Jacob (Yaiqab)? thou, Judah (Yahawadah), wouldest not obey me: I will turn me to other nations, and unto those will I give my name, that they may keep my statutes." },
  { book: "2 Esdras", chapter: 1, verse: 37, text: "I take to witness the grace of the people to come, whose little ones rejoice in gladness: and though they have not seen me with bodily eyes, yet in spirit they believe the thing that I say." },
  { book: "2 Esdras", chapter: 2, verse: 10, text: "Let not the sinner say that he hath not sinned: for God (Ahlahayam) shall burn coals of fire upon his head, which saith before Yahawah God (Ahlahayam) and his glory, I have not sinned." },
  { book: "2 Esdras", chapter: 2, verse: 14, text: "Witness, O ye people, and see: I look for my flock, and I will give them the everlasting rest, which was prepared for you from everlasting." },
  { book: "2 Esdras", chapter: 2, verse: 40, text: "Those that be dead will I raise up again from their places, and bring them out of the graves: for I have known my name in Yasharahla." },
  { book: "2 Esdras", chapter: 6, verse: 54, text: "And after these, Adam (Ahdawam) also, whom thou madest lord of all thy creatures: of him come we all, and the people also whom thou hast chosen." },
  { book: "2 Esdras", chapter: 6, verse: 55, text: "All this have I spoken before thee, O Yahawah, because thou madest the world for our sakes." },
  { book: "2 Esdras", chapter: 6, verse: 59, text: "If the world now be made for our sakes, why do we not possess an inheritance with the world? how long shall this endure?" },
  { book: "2 Esdras", chapter: 7, verse: 21, text: "For God (Ahlahayam) hath given strait commandment to such as came, what they should do to live, even as they came, and what they should observe to avoid punishment." },
  { book: "2 Esdras", chapter: 8, verse: 12, text: "And not only that, but have always with joy given thanks to Yahawah that we should bear testimony of his kindness upon us." },
  { book: "2 Esdras", chapter: 9, verse: 31, text: "For behold, I sow my law in you, and it shall bring fruit in you, and ye shall be honoured in it for ever." },
  { book: "2 Esdras", chapter: 13, verse: 40, text: "Those are the ten tribes, which were carried away prisoners out of their own land in the time of Osea the king, whom Salmanasar the king of Assyria led away captive." },
  { book: "2 Esdras", chapter: 14, verse: 30, text: "For the world hath lost his youth, and the times begin to wax old." },

  { book: "1 Maccabees", chapter: 2, verse: 64, text: "Fear not then the words of a sinful man: for his glory shall be dung and worms." },
  { book: "1 Maccabees", chapter: 2, verse: 67, text: "Gather all those of the law to you; and avenge ye the wrong of your people." },
  { book: "1 Maccabees", chapter: 3, verse: 19, text: "For the victory of battle standeth not in the multitude of an host; but strength cometh from heaven." },
  { book: "1 Maccabees", chapter: 3, verse: 58, text: "And Judas said, Arm yourselves, and be valiant men, and see that ye be in readiness against the morning, that ye may fight with these nations that are assembled together against us to destroy us and our sanctuary." },
  { book: "1 Maccabees", chapter: 3, verse: 60, text: "As the will of God (Ahlahayam) is in heaven, so let him do." },
  { book: "1 Maccabees", chapter: 4, verse: 24, text: "Then they praised Yahawah God (Ahlahayam) of Yasharahla, with thanksgiving and praise, because he is good, because his mercy endureth for ever." },
  { book: "1 Maccabees", chapter: 4, verse: 59, text: "Moreover Judas and his brethren with the whole congregation of Yasharahla ordained, that the days of the dedication of the altar should be kept in their season from year to year." },

  { book: "2 Maccabees", chapter: 1, verse: 24, text: "And the prayer was after this manner; O Yahawah, Yahawah God (Ahlahayam), Creator of all things, who art fearful and strong, and righteous, and merciful, and the only and gracious King." },
  { book: "2 Maccabees", chapter: 1, verse: 27, text: "Gather those together that are scattered from us, deliver them that serve among the heathen, look upon them that are despised and abhorred, and let the heathen know that thou art our God (Ahlahayam)." },
  { book: "2 Maccabees", chapter: 2, verse: 17, text: "We hope also, that the God (Ahlahayam), that delivered all his people, and gave them all an heritage, and the kingdom, and the priesthood, and the sanctuary." },
  { book: "2 Maccabees", chapter: 2, verse: 18, text: "As he promised in the law, will shortly have mercy upon us, and gather us together out of every land under heaven into the holy place: for he hath delivered us out of great troubles, and hath purified the place." },
  { book: "2 Maccabees", chapter: 6, verse: 16, text: "Wherefore he never withdraweth his mercy from us: and though he punish with adversity, yet doth he never forsake his people." },
  { book: "2 Maccabees", chapter: 7, verse: 6, text: "And Yahawah God (Ahlahayam) looketh upon us, and in truth hath comfort in us, as Moses (Mashah) in his song, which witnessed to their faces, declared, saying, And he shall be comforted in his servants." },
  { book: "2 Maccabees", chapter: 7, verse: 9, text: "And when he was at the last gasp, he said, Thou like a fury takest us out of this present life, but the King of the world shall raise us up, who have died for his laws, unto everlasting life." },
  { book: "2 Maccabees", chapter: 7, verse: 23, text: "But doubtless the Creator of the world, who formed the generation of man, and found out the beginning of all things, will also of his own mercy give you breath and life again, as ye now regard not your own selves for his laws' sake." },
  { book: "2 Maccabees", chapter: 7, verse: 37, text: "But I, as my brethren, offer up my body and life for the laws of our fathers, beseeching God (Ahlahayam) that he would speedily be merciful unto our nation." },
  { book: "2 Maccabees", chapter: 8, verse: 18, text: "For they trust in arms and boldness; but our confidence is in the Almighty God (Ahlahayam), who at a beck can cast down both them that come against us, and also all the world." },
  { book: "2 Maccabees", chapter: 15, verse: 8, text: "So he exhorted them not to fear the coming of the heathen against them, but to remember the help which in former times they had received from heaven, and now to expect the victory and aid, which should come unto them from the Almighty." },

  { book: "Prayer of Manasseh", chapter: 1, verse: 7, text: "And now I bow the knee of my heart, beseeching thee of grace." },
  { book: "Prayer of Manasseh", chapter: 1, verse: 8, text: "I have sinned, O Yahawah, I have sinned, and I acknowledge mine iniquities." },
  { book: "Prayer of Manasseh", chapter: 1, verse: 13, text: "And now behold I bend the knee of my heart before thee, O God (Ahlahayam) of our fathers, and I pray thee of thy goodness." },
  { book: "Prayer of Manasseh", chapter: 1, verse: 14, text: "Forgive me, O Yahawah, forgive me, and destroy me not with mine iniquities. Be not angry with me for ever, by reserving evil for me; neither condemn me into the lower parts of the earth." },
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
  const index = Math.floor(Math.random() * VOTD_VERSES.length);
  return VOTD_VERSES[index];
}

function getServerFeastVerse(): { verse: Verse; feastName: string } | null {
  const SYNODIC_MONTH = 29.53058868;
  const REF_NEW_MOON = Date.UTC(2024, 0, 11, 11, 57);
  const now = new Date();
  const year = now.getFullYear();

  function getNewMoons(): Date[] {
    const targetStart = Date.UTC(year, 0, 1);
    const diffDays = (targetStart - REF_NEW_MOON) / (24 * 60 * 60 * 1000);
    let startCycle = Math.floor(diffDays / SYNODIC_MONTH) - 2;
    const moons: Date[] = [];
    for (let i = startCycle; i < startCycle + 20; i++) {
      const moonTime = REF_NEW_MOON + i * SYNODIC_MONTH * 24 * 60 * 60 * 1000;
      const d = new Date(moonTime);
      if (d.getFullYear() >= year - 1 && d.getFullYear() <= year + 1) moons.push(d);
    }
    return moons;
  }

  function getAbibIndex(moons: Date[]): number {
    const equinox = new Date(year, 2, 20);
    for (let i = 0; i < moons.length; i++) {
      if (moons[i] >= equinox || (equinox.getTime() - moons[i].getTime()) < 15 * 24 * 60 * 60 * 1000) {
        const prev = i > 0 ? moons[i - 1] : null;
        if (prev && prev >= new Date(year, 2, 1)) return i - 1;
        return i;
      }
    }
    return moons.findIndex(m => m.getMonth() >= 2 && m.getFullYear() === year);
  }

  function hebrewToGreg(moons: Date[], abibIdx: number, month: number, day: number): Date | null {
    const moonIdx = abibIdx + month - 1;
    if (moonIdx >= moons.length) return null;
    const d = new Date(moons[moonIdx]);
    d.setDate(d.getDate() + day - 1);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  const moons = getNewMoons();
  const abibIdx = getAbibIndex(moons);
  if (abibIdx < 0) return null;

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const feastChecks: { feastId: string; name: string; month: number; days: number[] }[] = [
    { feastId: "passover", name: "Passover", month: 1, days: [14] },
    { feastId: "unleavened-bread", name: "Feast of Unleavened Bread", month: 1, days: [15, 16, 17, 18, 19, 20, 21] },
    { feastId: "trumpets", name: "Feast of Trumpets", month: 7, days: [1] },
    { feastId: "atonement", name: "Day of Atonement", month: 7, days: [10] },
    { feastId: "tabernacles", name: "Feast of Tabernacles", month: 7, days: [15, 16, 17, 18, 19, 20, 21] },
    { feastId: "last-great-day", name: "The Last Great Day", month: 7, days: [22] },
  ];

  for (const fc of feastChecks) {
    for (const d of fc.days) {
      const fDate = hebrewToGreg(moons, abibIdx, fc.month, d);
      if (fDate && fDate.getTime() === today.getTime()) {
        const verses = FEAST_VERSES[fc.feastId];
        if (verses && verses.length > 0) {
          const v = verses[Math.floor(Math.random() * verses.length)];
          return { verse: v, feastName: fc.name };
        }
      }
    }
  }

  const unleavenedStart = hebrewToGreg(moons, abibIdx, 1, 15);
  if (unleavenedStart) {
    const dayOfWeek = unleavenedStart.getDay();
    const daysUntilSunday = dayOfWeek === 0 ? 7 : 7 - dayOfWeek;
    const firstfruits = new Date(unleavenedStart);
    firstfruits.setDate(firstfruits.getDate() + daysUntilSunday);
    if (firstfruits.getTime() === today.getTime()) {
      const verses = FEAST_VERSES["firstfruits"];
      if (verses && verses.length > 0) return { verse: verses[Math.floor(Math.random() * verses.length)], feastName: "Firstfruits" };
    }

    const pentecost = new Date(firstfruits);
    pentecost.setDate(pentecost.getDate() + 49);
    if (pentecost.getTime() === today.getTime()) {
      const verses = FEAST_VERSES["pentecost"];
      if (verses && verses.length > 0) return { verse: verses[Math.floor(Math.random() * verses.length)], feastName: "Feast of Weeks / Pentecost" };
    }
  }

  for (let d = 25; d <= 32; d++) {
    const mNum = d <= 30 ? 9 : 10;
    const day = d <= 30 ? d : d - 30;
    const fDate = hebrewToGreg(moons, abibIdx, mNum, day);
    if (fDate && fDate.getTime() === today.getTime()) {
      const verses = FEAST_VERSES["feast-of-dedication"];
      if (verses && verses.length > 0) return { verse: verses[Math.floor(Math.random() * verses.length)], feastName: "Feast of Dedication" };
    }
  }

  return null;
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

    const feastResult = getServerFeastVerse();
    const verse = feastResult ? feastResult.verse : getServerVotd();
    const title = feastResult
      ? `${feastResult.feastName} — ${verse.book} ${verse.chapter}:${verse.verse}`
      : `Verse of the Day — ${verse.book} ${verse.chapter}:${verse.verse}`;

    const allSubs = await storage.getAllPushSubscriptions();
    const uniqueUsers = [...new Set(allSubs.map(s => s.userId))];

    console.log(`[VOTD] Sending ${feastResult ? "feast" : "daily"} verse to ${uniqueUsers.length} users: ${verse.book} ${verse.chapter}:${verse.verse}`);

    for (const userId of uniqueUsers) {
      sendPushToUser(userId, {
        title,
        body: verse.text,
        url: "/",
        icon: "/icon-192.png",
      }).catch(() => {});
    }
  };

  check();
  setInterval(check, 15 * 60 * 1000);
}
