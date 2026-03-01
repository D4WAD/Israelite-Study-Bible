import { useState } from "react";
import { Link } from "wouter";
import {
  BookOpen, Bot, Search, BookText, Library, BookMarked, Crown, Scroll,
  Globe, CalendarDays, Scale, Languages, PenLine, Users, Bell, Bookmark,
  Sparkles, ScanLine, Radio, Menu, Moon, Sun, Type, ChevronDown,
  Highlighter, StickyNote, Volume2, MessageSquare, Heart, Camera,
  Barcode, ArrowRight, Hand, ChevronUp, Eye, EyeOff, Settings2,
  LogIn, UserCircle, Shield, Smartphone, Share, Plus, MoreVertical, Download,
  Star, BellRing
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface GuideSection {
  id: string;
  title: string;
  icon: LucideIcon;
  color: string;
  content: React.ReactNode;
}

function AnimatedPhone({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-2 my-4">
      <div className="relative w-52 h-80 bg-background border-2 border-border rounded-2xl overflow-hidden shadow-lg">
        <div className="absolute top-0 left-0 right-0 h-7 bg-card border-b border-border/40 flex items-center justify-between px-3">
          <div className="w-2 h-2 rounded-full bg-primary/30" />
          <div className="w-16 h-2 rounded-full bg-muted" />
          <div className="w-2 h-2 rounded-full bg-primary/30" />
        </div>
        <div className="pt-7 h-full overflow-hidden">
          {children}
        </div>
      </div>
      <p className="text-[10px] text-muted-foreground font-sans italic">{label}</p>
    </div>
  );
}

function TapIndicator({ className }: { className?: string }) {
  return (
    <div className={cn("absolute", className)}>
      <div className="relative">
        <Hand className="w-5 h-5 text-primary animate-bounce" />
        <div className="absolute -top-1 -left-1 w-7 h-7 rounded-full bg-primary/20 animate-ping" />
      </div>
    </div>
  );
}

function StepList({ steps }: { steps: { icon?: LucideIcon; text: string }[] }) {
  return (
    <div className="space-y-3 my-3">
      {steps.map((step, i) => {
        const Icon = step.icon;
        return (
          <div key={i} className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
              {Icon ? <Icon className="w-3.5 h-3.5 text-primary" /> : (
                <span className="text-xs font-bold text-primary">{i + 1}</span>
              )}
            </div>
            <p className="text-sm text-foreground leading-relaxed">{step.text}</p>
          </div>
        );
      })}
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description, link }: { icon: LucideIcon; title: string; description: string; link?: string }) {
  const content = (
    <div className="group flex items-start gap-3 p-3 rounded-xl border border-border/50 bg-card hover:border-primary/30 transition-all">
      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
        <Icon className="w-5 h-5 text-primary" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground flex items-center gap-1.5">
          {title}
          {link && <ArrowRight className="w-3 h-3 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{description}</p>
      </div>
    </div>
  );
  if (link) return <Link href={link} className="block" data-testid={`link-guide-${title.toLowerCase().replace(/\s+/g, '-')}`}>{content}</Link>;
  return content;
}

function GettingStartedSection() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-foreground leading-relaxed">
        Welcome to the Israelite Study Bible! Here is how to get around the app and start studying.
      </p>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
        <h4 className="font-serif text-sm font-bold text-foreground mb-2">Signing In</h4>
        <StepList steps={[
          { icon: LogIn, text: "Tap the user icon in the top-right corner of the header" },
          { icon: UserCircle, text: "Sign in with your Google, GitHub, Apple, or email account" },
          { text: "Once signed in, your highlights, notes, bookmarks, and preferences are saved to your account" },
        ]} />
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
        <h4 className="font-serif text-sm font-bold text-foreground mb-2">Navigation</h4>
        <div className="flex gap-4 items-start flex-wrap">
          <AnimatedPhone label="Sidebar (swipe or tap menu icon)">
            <div className="p-2 space-y-1.5">
              <div className="flex items-center gap-2 p-2 rounded-lg bg-primary/10">
                <BookOpen className="w-4 h-4 text-primary" />
                <span className="text-xs font-medium text-primary">Read Bible</span>
              </div>
              {[Bot, Search, BookText, Library].map((Icon, i) => (
                <div key={i} className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted/50">
                  <Icon className="w-4 h-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{["Bible AI", "Search", "Strong's", "Dictionary"][i]}</span>
                </div>
              ))}
              <div className="text-[10px] text-muted-foreground/60 text-center pt-2">scroll for more...</div>
            </div>
            <TapIndicator className="top-10 left-2" />
          </AnimatedPhone>

          <AnimatedPhone label="Bottom nav (tap to expand)">
            <div className="flex flex-col justify-end h-full">
              <div className="p-3 space-y-2">
                <div className="h-20 rounded-lg bg-muted/30 flex items-center justify-center">
                  <span className="text-xs text-muted-foreground">Page content</span>
                </div>
              </div>
              <div className="border-t border-border bg-card p-2">
                <div className="flex justify-around">
                  {[BookOpen, Bot, Search, BookText, Users].map((Icon, i) => (
                    <div key={i} className="flex flex-col items-center gap-0.5 animate-fade-in" style={{ animationDelay: `${i * 100}ms` }}>
                      <Icon className={cn("w-4 h-4", i === 0 ? "text-primary" : "text-muted-foreground")} />
                      <span className="text-[8px] text-muted-foreground">{["Read", "AI", "Search", "Strong's", "Community"][i]}</span>
                    </div>
                  ))}
                </div>
              </div>
              <TapIndicator className="bottom-12 left-1/2 -translate-x-1/2" />
            </div>
          </AnimatedPhone>
        </div>
        <StepList steps={[
          { icon: Menu, text: "On desktop, use the sidebar on the left to navigate between sections" },
          { text: "On mobile, tap the menu icon (top-left) to open the sidebar, or use the bottom navigation bar" },
          { text: "The bottom nav shows as a thin strip by default \u2014 tap it to expand and see all quick-access panels, then it auto-collapses after 2 seconds" },
        ]} />
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
        <h4 className="font-serif text-sm font-bold text-foreground mb-2">Header Controls</h4>
        <AnimatedPhone label="Header toolbar">
          <div className="flex items-center justify-between px-2 py-1.5 bg-card border-b border-border/40">
            <div className="flex items-center gap-2">
              <Menu className="w-4 h-4 text-muted-foreground" />
              <span className="text-[10px] font-bold text-primary">ISB</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-5 rounded bg-muted/50 flex items-center justify-center">
                <span className="text-[7px] text-muted-foreground">ISB</span>
              </div>
              <Type className="w-3.5 h-3.5 text-muted-foreground" />
              <Moon className="w-3.5 h-3.5 text-muted-foreground" />
              <Bell className="w-3.5 h-3.5 text-muted-foreground" />
              <UserCircle className="w-3.5 h-3.5 text-muted-foreground" />
            </div>
          </div>
          <TapIndicator className="top-2 right-14" />
        </AnimatedPhone>
        <StepList steps={[
          { text: "Version Toggle \u2014 switch between ISB, KJV, NLT, NIV, ESV, and GNT Bible versions" },
          { icon: Type, text: "Text Size \u2014 make text larger or smaller for comfortable reading" },
          { icon: Moon, text: "Dark Mode \u2014 toggle between light and dark themes" },
          { icon: Bell, text: "Notifications \u2014 check messages, shared notes, and admin alerts" },
          { icon: UserCircle, text: "Profile \u2014 sign in, edit your name, change your profile picture" },
        ]} />
      </div>
    </div>
  );
}

function BibleReaderSection() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-foreground leading-relaxed">
        The Bible Reader is the heart of the app. Read all 82 books in 6 different versions with powerful study tools built right in.
      </p>

      <div className="flex gap-4 items-start flex-wrap">
        <AnimatedPhone label="Reading a chapter">
          <div className="p-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-foreground">Genesis 1</span>
              <div className="flex gap-1">
                <Bookmark className="w-3 h-3 text-muted-foreground" />
                <Volume2 className="w-3 h-3 text-muted-foreground" />
              </div>
            </div>
            <div className="space-y-1.5 text-[9px] text-foreground leading-relaxed">
              <p><span className="text-primary font-bold text-[8px] align-super">1</span> In the beginning Elohim created the heaven and the earth.</p>
              <p><span className="text-primary font-bold text-[8px] align-super">2</span> And the earth was without form, and void...</p>
              <p className="bg-yellow-200/40 dark:bg-yellow-900/30 rounded px-0.5"><span className="text-primary font-bold text-[8px] align-super">3</span> And Elohim said, Let there be light...</p>
              <p><span className="text-primary font-bold text-[8px] align-super">4</span> And Elohim saw the light, that it was good...</p>
            </div>
            <TapIndicator className="top-16 left-4" />
          </div>
        </AnimatedPhone>

        <AnimatedPhone label="Verse tools (tap verse number)">
          <div className="p-2 pt-16 flex items-center justify-center">
            <div className="bg-card border border-border rounded-xl p-3 shadow-lg w-40 space-y-2">
              <p className="text-[9px] font-bold text-foreground text-center">Genesis 1:3</p>
              <div className="flex justify-center gap-1">
                {["bg-yellow-400", "bg-blue-400", "bg-green-400", "bg-pink-400", "bg-purple-400", "bg-orange-400"].map((c, i) => (
                  <div key={i} className={cn("w-5 h-5 rounded-full border border-border/50", c)} />
                ))}
              </div>
              <div className="border-t border-border/40 pt-2 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[9px] text-muted-foreground">
                  <StickyNote className="w-3 h-3" /> Add Note
                </div>
                <div className="flex items-center gap-1.5 text-[9px] text-muted-foreground">
                  <Highlighter className="w-3 h-3" /> Remove Highlight
                </div>
              </div>
            </div>
          </div>
        </AnimatedPhone>
      </div>

      <StepList steps={[
        { text: "Select a book from the dropdown, then choose a chapter number to start reading" },
        { icon: Highlighter, text: "Tap any verse number to highlight it with 6 color options or add a personal study note" },
        { icon: StickyNote, text: "Your notes are attached to specific verses \u2014 tap the note icon to view, edit, or delete them" },
        { icon: Volume2, text: "Tap the speaker icon to hear the chapter read aloud with a deep voice (AI audiobook)" },
        { icon: Bookmark, text: "Tap the bookmark icon to save your current chapter for quick access later" },
        { text: "Use the left/right arrows or swipe to navigate between chapters \u2014 playback continues automatically across chapters" },
      ]} />

      <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-3">
        <p className="text-xs text-foreground font-medium mb-1">6 Bible Versions Available</p>
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          ISB Edition (with sacred names) \u2022 KJV (with Apocrypha) \u2022 NLT \u2022 NIV \u2022 ESV \u2022 Good News Translation. Switch versions using the version toggle in the header.
        </p>
      </div>
    </div>
  );
}

function StudyToolsSection() {
  return (
    <div className="space-y-3">
      <p className="text-sm text-foreground leading-relaxed">
        Powerful reference tools to deepen your Bible study.
      </p>

      <FeatureCard
        icon={Bot}
        title="Bible AI"
        description="Ask questions about scripture, doctrine, prophecy, or history. Get answers with verse references. Your conversations are saved in the History tab so you can revisit past studies."
        link="/bible-ai"
      />
      <FeatureCard
        icon={Search}
        title="Search"
        description="Search across all verses, Strong's numbers (e.g. H7225), and dictionary entries. Results are organized in tabs so you can find exactly what you need."
        link="/search"
      />
      <FeatureCard
        icon={BookText}
        title="Strong's Concordance"
        description="Look up any Hebrew or Greek word by its Strong's number. See the original word, transliteration, pronunciation, and definition. Find every verse where that word appears."
        link="/strongs"
      />
      <FeatureCard
        icon={Library}
        title="Zondervan Bible Dictionary"
        description="Search thousands of entries covering people, places, events, and concepts mentioned in scripture."
        link="/dictionary"
      />
      <FeatureCard
        icon={BookMarked}
        title="Cruden's Concordance"
        description="A classic word concordance. Look up any English word to find every verse where it appears."
        link="/crudens"
      />
    </div>
  );
}

function HistoryFeaturesSection() {
  return (
    <div className="space-y-3">
      <p className="text-sm text-foreground leading-relaxed">
        Explore Biblical history, geography, and the law.
      </p>

      <FeatureCard
        icon={Crown}
        title="Kings & Rulers"
        description="Explore the historical timeline of the kings of Israel and Judah. See their reigns, key events, and scriptural references."
        link="/kings"
      />
      <FeatureCard
        icon={Scroll}
        title="Prophets of Scripture"
        description="Study the prophets \u2014 their messages, the time periods they served, and the prophecies they delivered."
        link="/prophets"
      />
      <FeatureCard
        icon={Globe}
        title="Biblical Maps"
        description="Visual geographical references for understanding where key Biblical events took place."
        link="/maps"
      />
      <FeatureCard
        icon={CalendarDays}
        title="Feast Days"
        description="Learn about the Biblical feast days and holy days commanded in scripture. View them on an interactive calendar with configurable moon reckoning and sabbath type. Add your own observed dates to override calculated feast dates."
        link="/feasts"
      />
      <FeatureCard
        icon={Scale}
        title="Laws of Moses"
        description="Browse all 613 commandments organized by category. Each law includes the scripture reference so you can read it in context."
        link="/laws"
      />
      <FeatureCard
        icon={Sparkles}
        title="Yahawashi (Jesus Christ)"
        description="Study the life of the Messiah \u2014 His genealogy (42 generations), fulfilled prophecies, parables, teachings, and miracles. Each entry links to the relevant scripture."
        link="/yahawashi"
      />
    </div>
  );
}

function LanguageToolsSection() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-foreground leading-relaxed">
        Tools for learning the ancient Hebrew language and translating names.
      </p>

      <FeatureCard
        icon={Languages}
        title="Learn Lashawan Qadash"
        description="Study the Holy Tongue (Paleo Hebrew). Explore all 22 letters with their pictographic meanings, numerical values, and sounds. Learn vocabulary and study the 12 Tribes and Table of Nations."
        link="/lashawan-qadash"
      />

      <AnimatedPhone label="The Hebrew alphabet">
        <div className="p-2 space-y-1">
          {[
            { letter: "\u05D0", name: "Aleph", meaning: "Ox, Strength", value: "1" },
            { letter: "\u05D1", name: "Bet", meaning: "House, Family", value: "2" },
            { letter: "\u05D2", name: "Gimel", meaning: "Camel, Pride", value: "3" },
            { letter: "\u05D3", name: "Dalet", meaning: "Door, Path", value: "4" },
          ].map((l) => (
            <div key={l.name} className="flex items-center gap-2 p-1.5 rounded-lg bg-muted/30">
              <span className="text-lg font-bold text-primary w-6 text-center">{l.letter}</span>
              <div>
                <p className="text-[9px] font-medium text-foreground">{l.name}</p>
                <p className="text-[8px] text-muted-foreground">{l.meaning} = {l.value}</p>
              </div>
            </div>
          ))}
          <p className="text-[8px] text-muted-foreground text-center pt-1">+ 18 more letters...</p>
        </div>
      </AnimatedPhone>

      <FeatureCard
        icon={PenLine}
        title="Name Translator"
        description="Enter any English name to see how it translates into Lashawan Qadash (the Holy Tongue). Great for understanding the Hebrew roots of Biblical names."
        link="/name-translator"
      />
    </div>
  );
}

function LifestyleToolsSection() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-foreground leading-relaxed">
        Practical tools for living according to the scriptures.
      </p>

      <FeatureCard
        icon={ScanLine}
        title="Clean or Unclean Checker"
        description="Check if a food or item is clean or unclean according to Leviticus 11 and Deuteronomy 14. Use your phone camera, scan a barcode, paste a product link, or type a name."
        link="/clean-check"
      />

      <div className="flex gap-4 items-start flex-wrap">
        <AnimatedPhone label="4 ways to check">
          <div className="p-3 space-y-2">
            <p className="text-[10px] font-bold text-foreground text-center mb-2">Clean or Unclean?</p>
            {[
              { icon: Camera, label: "Take a Photo", desc: "AI analyzes the image" },
              { icon: Barcode, label: "Scan Barcode", desc: "Looks up ingredients" },
              { icon: Globe, label: "Paste a Link", desc: "Checks product page" },
              { icon: Search, label: "Type a Name", desc: "Search any food" },
            ].map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-center gap-2 p-2 rounded-lg border border-border/40 bg-card">
                <Icon className="w-4 h-4 text-primary shrink-0" />
                <div>
                  <p className="text-[9px] font-medium text-foreground">{label}</p>
                  <p className="text-[8px] text-muted-foreground">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </AnimatedPhone>
      </div>

      <FeatureCard
        icon={Radio}
        title="Truth Muzic Radio"
        description="Listen to Israelite praise and worship music while you study. See what is playing now, upcoming tracks with album art, and control volume. Streams live from TruthMuzic.com."
        link="/music"
      />
    </div>
  );
}

function CommunitySection() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-foreground leading-relaxed">
        Connect with other believers and share what you are learning.
      </p>

      <FeatureCard
        icon={Users}
        title="Community"
        description="Share study notes, scripture reflections, and thoughts. Like and comment on other people's posts. Share specific verses directly from the Bible Reader."
        link="/community"
      />

      <AnimatedPhone label="Community feed">
        <div className="p-2 space-y-2">
          <div className="border border-border/40 rounded-lg p-2 bg-card">
            <div className="flex items-center gap-1.5 mb-1">
              <div className="w-5 h-5 rounded-full bg-primary/20" />
              <span className="text-[9px] font-medium text-foreground">Dawad Yashiyah</span>
              <Shield className="w-2.5 h-2.5 text-amber-500" />
            </div>
            <p className="text-[9px] text-foreground mb-1.5">Studying Isaiah 53 today. Powerful prophecy about the suffering servant...</p>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-0.5">
                <Heart className="w-3 h-3 text-red-400 fill-red-400" />
                <span className="text-[8px] text-muted-foreground">5</span>
              </div>
              <div className="flex items-center gap-0.5">
                <MessageSquare className="w-3 h-3 text-muted-foreground" />
                <span className="text-[8px] text-muted-foreground">3</span>
              </div>
            </div>
          </div>
        </div>
      </AnimatedPhone>

      <StepList steps={[
        { icon: Heart, text: "Tap the heart icon to like a post" },
        { icon: MessageSquare, text: "Tap the comment icon to view and add comments on any post" },
        { text: "Share your own study notes, thoughts, and scripture reflections by creating a new post" },
      ]} />

      <FeatureCard
        icon={Bookmark}
        title="Bookmarks"
        description="Save any chapter while reading by tapping the bookmark icon. Access all your saved locations from the Bookmarks page to quickly jump back to where you left off."
        link="/bookmarks"
      />

      <FeatureCard
        icon={Bell}
        title="Notifications"
        description="Get notified when someone shares a note with you, sends you a message, or when a new user joins. Admin messages also appear here."
        link="/notifications"
      />
    </div>
  );
}

function DailyFeaturesSection() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-foreground leading-relaxed">
        Daily inspiration and alerts to keep you connected with scripture.
      </p>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
        <h4 className="font-serif text-sm font-bold text-foreground mb-2">Verse of the Day</h4>
        <p className="text-xs text-muted-foreground leading-relaxed mb-3">
          Each day when you open the app, a curated scripture verse appears in a popup dialog. The verse changes daily and is the same for all users.
        </p>
        <StepList steps={[
          { icon: BookOpen, text: "A verse of the day popup appears once per day when you open the app" },
          { icon: Star, text: "On feast days, an additional feast-specific verse is shown alongside the daily verse, highlighted in gold" },
          { text: "Tap \"Read Chapter\" to jump directly to the chapter where the verse is found" },
          { text: "Tap \"Continue\" to dismiss the popup \u2014 it will not appear again until the next day" },
        ]} />
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
        <h4 className="font-serif text-sm font-bold text-foreground mb-2">Push Notifications</h4>
        <p className="text-xs text-muted-foreground leading-relaxed mb-3">
          Get real-time alerts on your phone even when the app is closed. Enable push notifications from the Notifications page.
        </p>
        <StepList steps={[
          { icon: BellRing, text: "Go to Notifications and tap \"Enable phone notifications\" to subscribe to push alerts" },
          { text: "You will receive a daily Verse of the Day push notification each morning" },
          { text: "Push alerts are also sent for messages, shared notes, admin announcements, and feast reminders" },
          { text: "You can disable push notifications at any time from the Notifications page" },
        ]} />
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
        <h4 className="font-serif text-sm font-bold text-foreground mb-2">Custom Feast Date Overrides</h4>
        <p className="text-xs text-muted-foreground leading-relaxed mb-3">
          If you observe a Biblical feast on a different date than the calculated one, you can override it.
        </p>
        <StepList steps={[
          { icon: CalendarDays, text: "Go to Feast Days and tap the \"+\" button to add a custom feast" },
          { text: "If your custom feast name matches an existing feast (like \"Passover\" or \"Tabernacles\"), the calendar will use your date instead of the calculated one" },
          { text: "The feast appears at your chosen date on the calendar and in the upcoming feasts banner" },
          { icon: Settings2, text: "Manage your date overrides in the calendar settings panel (gear icon) under \"Your Observed Dates\"" },
        ]} />
      </div>
    </div>
  );
}

function CustomizingSection() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-foreground leading-relaxed">
        Make the app your own by customizing what you see and how it is organized.
      </p>

      <AnimatedPhone label="Reorder and hide panels">
        <div className="p-2 space-y-1">
          {[
            { icon: BookOpen, label: "Read Bible", locked: true },
            { icon: Bot, label: "Bible AI", locked: false },
            { icon: Search, label: "Search", locked: false },
          ].map(({ icon: Icon, label, locked }) => (
            <div key={label} className="flex items-center gap-2 p-1.5 rounded-lg border border-border/40 bg-card">
              <div className="w-6 h-6 rounded bg-primary/10 flex items-center justify-center">
                <Icon className="w-3 h-3 text-primary" />
              </div>
              <span className="text-[9px] font-medium text-foreground flex-1">{label}</span>
              {!locked && (
                <div className="flex gap-0.5">
                  <ChevronUp className="w-3 h-3 text-muted-foreground" />
                  <ChevronDown className="w-3 h-3 text-muted-foreground" />
                  <Eye className="w-3 h-3 text-primary" />
                </div>
              )}
            </div>
          ))}
          <div className="flex items-center gap-2 p-1.5 rounded-lg border border-border/30 bg-muted/30 opacity-60">
            <div className="w-6 h-6 rounded bg-muted flex items-center justify-center">
              <Globe className="w-3 h-3 text-muted-foreground" />
            </div>
            <span className="text-[9px] font-medium text-muted-foreground flex-1 line-through">Maps</span>
            <EyeOff className="w-3 h-3 text-muted-foreground" />
          </div>
        </div>
        <TapIndicator className="top-20 right-6" />
      </AnimatedPhone>

      <StepList steps={[
        { icon: ChevronUp, text: "Use the up/down arrows to reorder panels in the sidebar and bottom nav" },
        { icon: Eye, text: "Tap the eye icon to show or hide any panel (hidden panels will not appear in navigation)" },
        { text: "The Read Bible panel is always locked at the top and cannot be hidden" },
        { text: "Your layout preferences are saved automatically and persist across sessions" },
        { text: "Use the \"Reset to Default\" button to restore the original layout at any time" },
      ]} />
    </div>
  );
}

function InstallAppSection() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-foreground leading-relaxed">
        You can add the Israelite Study Bible to your phone's home screen so it works just like a regular app — no app store needed. It will open full screen with its own icon.
      </p>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center">
            <span className="text-white text-xs font-bold">Safari</span>
          </div>
          <h4 className="font-serif text-sm font-bold text-foreground">iPhone / iPad (Safari)</h4>
        </div>

        <div className="flex gap-4 items-start flex-wrap">
          <AnimatedPhone label="Step 1: Tap the Share button">
            <div className="p-2">
              <div className="flex items-center justify-between px-1 py-1 bg-muted/30 rounded mb-2">
                <span className="text-[8px] text-muted-foreground truncate flex-1 text-center">israelitestudybible.replit.app</span>
              </div>
              <div className="h-28 rounded-lg bg-muted/20 flex items-center justify-center">
                <span className="text-[9px] text-muted-foreground">Page content</span>
              </div>
              <div className="flex justify-around items-center mt-3 py-2 border-t border-border/30">
                <div className="text-muted-foreground/40 text-[8px]">&lt;</div>
                <div className="text-muted-foreground/40 text-[8px]">&gt;</div>
                <div className="relative">
                  <Share className="w-5 h-5 text-blue-500" />
                  <TapIndicator className="-bottom-3 -right-3" />
                </div>
                <div className="text-muted-foreground/40 text-[8px]">tabs</div>
              </div>
            </div>
          </AnimatedPhone>

          <AnimatedPhone label="Step 2: Tap 'Add to Home Screen'">
            <div className="p-2 pt-10">
              <div className="bg-card border border-border rounded-xl shadow-lg p-2 space-y-1">
                <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted/30">
                  <Bookmark className="w-4 h-4 text-blue-500" />
                  <span className="text-[9px] text-foreground">Add Bookmark</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted/30">
                  <BookOpen className="w-4 h-4 text-blue-500" />
                  <span className="text-[9px] text-foreground">Add to Reading List</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-primary/10 relative">
                  <Plus className="w-4 h-4 text-blue-500" />
                  <span className="text-[9px] text-foreground font-medium">Add to Home Screen</span>
                  <TapIndicator className="-right-1 top-0" />
                </div>
              </div>
            </div>
          </AnimatedPhone>

          <AnimatedPhone label="Step 3: Tap 'Add'">
            <div className="p-2 pt-6">
              <div className="bg-card border border-border rounded-xl shadow-lg p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] text-blue-500">Cancel</span>
                  <span className="text-[10px] font-bold text-foreground">Add to Home Screen</span>
                  <span className="text-[9px] text-blue-500 font-bold relative">
                    Add
                    <TapIndicator className="-right-4 -top-2" />
                  </span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg border border-border/40">
                  <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-[9px] font-medium text-foreground">Israelite Study Bible</p>
                    <p className="text-[8px] text-muted-foreground">israelitestudybible.replit.app</p>
                  </div>
                </div>
              </div>
            </div>
          </AnimatedPhone>
        </div>

        <StepList steps={[
          { icon: Globe, text: "Open the Israelite Study Bible website in Safari (this is important \u2014 it must be Safari, not Chrome or another browser)" },
          { icon: Share, text: "Tap the Share button at the bottom of the screen (the square with an arrow pointing up)" },
          { text: "Scroll down in the share menu and tap \"Add to Home Screen\"" },
          { icon: Plus, text: "Tap \"Add\" in the top-right corner. You can rename the app if you want before adding it" },
          { icon: Smartphone, text: "The app icon will now appear on your home screen. Tap it to open the app full screen, just like any other app" },
        ]} />
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-blue-500 flex items-center justify-center">
            <span className="text-white text-[8px] font-bold">Chrome</span>
          </div>
          <h4 className="font-serif text-sm font-bold text-foreground">Android (Chrome)</h4>
        </div>

        <div className="flex gap-4 items-start flex-wrap">
          <AnimatedPhone label="Step 1: Tap the 3-dot menu">
            <div className="p-2">
              <div className="flex items-center justify-between px-2 py-1.5 bg-muted/30 rounded mb-2">
                <span className="text-[8px] text-muted-foreground truncate flex-1">israelitestudybible.replit.app</span>
                <div className="relative">
                  <MoreVertical className="w-4 h-4 text-foreground" />
                  <TapIndicator className="-right-4 -top-1" />
                </div>
              </div>
              <div className="h-36 rounded-lg bg-muted/20 flex items-center justify-center">
                <span className="text-[9px] text-muted-foreground">Page content</span>
              </div>
            </div>
          </AnimatedPhone>

          <AnimatedPhone label="Step 2: Tap 'Add to Home screen'">
            <div className="p-2">
              <div className="flex items-center justify-between px-2 py-1.5 bg-muted/30 rounded mb-1">
                <span className="text-[8px] text-muted-foreground truncate flex-1">israelitestudybible.replit.app</span>
                <MoreVertical className="w-4 h-4 text-foreground" />
              </div>
              <div className="bg-card border border-border rounded-lg shadow-lg ml-8 p-1.5 space-y-0.5">
                <div className="flex items-center gap-2 p-1.5 rounded text-[9px] text-foreground">
                  <Search className="w-3 h-3 text-muted-foreground" /> Find in page
                </div>
                <div className="flex items-center gap-2 p-1.5 rounded text-[9px] text-foreground">
                  <Share className="w-3 h-3 text-muted-foreground" /> Share
                </div>
                <div className="flex items-center gap-2 p-1.5 rounded bg-primary/10 text-[9px] text-foreground font-medium relative">
                  <Smartphone className="w-3 h-3 text-primary" /> Add to Home screen
                  <TapIndicator className="-right-2 -top-1" />
                </div>
                <div className="flex items-center gap-2 p-1.5 rounded text-[9px] text-foreground">
                  <Download className="w-3 h-3 text-muted-foreground" /> Install app
                </div>
              </div>
            </div>
          </AnimatedPhone>

          <AnimatedPhone label="Step 3: Tap 'Add'">
            <div className="p-2 pt-16">
              <div className="bg-card border border-border rounded-xl shadow-lg p-3 space-y-3">
                <p className="text-[10px] font-bold text-foreground text-center">Add to Home screen</p>
                <div className="flex items-center gap-2 p-2 rounded-lg border border-border/40">
                  <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-[9px] font-medium text-foreground">Israelite Study Bible</p>
                    <p className="text-[8px] text-muted-foreground">israelitestudybible.replit.app</p>
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <span className="text-[9px] text-muted-foreground">Cancel</span>
                  <span className="text-[9px] text-blue-500 font-bold relative">
                    Add
                    <TapIndicator className="-right-5 -top-2" />
                  </span>
                </div>
              </div>
            </div>
          </AnimatedPhone>
        </div>

        <StepList steps={[
          { icon: Globe, text: "Open the Israelite Study Bible website in Chrome" },
          { icon: MoreVertical, text: "Tap the three-dot menu icon in the top-right corner of Chrome" },
          { icon: Smartphone, text: "Tap \"Add to Home screen\" (or \"Install app\" if that option appears)" },
          { icon: Plus, text: "Tap \"Add\" to confirm. You can change the name before adding if you like" },
          { icon: Smartphone, text: "The app icon will appear on your home screen. Tap it to open the app in full screen mode" },
        ]} />
      </div>

      <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-3">
        <p className="text-xs text-foreground font-medium mb-1">Why Add to Home Screen?</p>
        <div className="space-y-1.5">
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            \u2022 Opens in full screen without browser bars, just like a real app
          </p>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            \u2022 Quick access from your home screen with its own icon
          </p>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            \u2022 No app store download needed \u2014 it is always up to date
          </p>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            \u2022 Your bookmarks, highlights, notes, and preferences are all saved
          </p>
        </div>
      </div>

      <div className="bg-muted/30 border border-border/40 rounded-xl p-3">
        <p className="text-xs text-foreground font-medium mb-1">Other Browsers</p>
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          On Samsung Internet, tap the menu icon and select "Add page to" then "Home screen." On Firefox for Android, tap the three-dot menu and select "Install." On most other mobile browsers, look for an "Add to Home Screen" or "Install" option in the browser menu.
        </p>
      </div>
    </div>
  );
}

const GUIDE_SECTIONS: GuideSection[] = [
  { id: "install", title: "Install on Your Phone", icon: Smartphone, color: "text-cyan-500", content: <InstallAppSection /> },
  { id: "start", title: "Getting Started", icon: ArrowRight, color: "text-green-500", content: <GettingStartedSection /> },
  { id: "reader", title: "Bible Reader", icon: BookOpen, color: "text-blue-500", content: <BibleReaderSection /> },
  { id: "study", title: "Study Tools", icon: BookText, color: "text-purple-500", content: <StudyToolsSection /> },
  { id: "history", title: "History & Law", icon: Crown, color: "text-amber-500", content: <HistoryFeaturesSection /> },
  { id: "language", title: "Language Tools", icon: Languages, color: "text-teal-500", content: <LanguageToolsSection /> },
  { id: "lifestyle", title: "Lifestyle Tools", icon: ScanLine, color: "text-rose-500", content: <LifestyleToolsSection /> },
  { id: "daily", title: "Daily Features & Alerts", icon: Star, color: "text-amber-500", content: <DailyFeaturesSection /> },
  { id: "community", title: "Community & Social", icon: Users, color: "text-indigo-500", content: <CommunitySection /> },
  { id: "customize", title: "Customizing Your Layout", icon: Settings2, color: "text-orange-500", content: <CustomizingSection /> },
];

export default function AppGuide() {
  const [expandedSection, setExpandedSection] = useState<string | null>("start");

  return (
    <div className="space-y-3">
      <div className="text-center space-y-2 mb-6">
        <h2 className="font-serif text-xl font-bold text-foreground" data-testid="text-guide-title">
          App Guide
        </h2>
        <p className="font-sans text-xs text-muted-foreground max-w-md mx-auto">
          Learn how to use every feature of the Israelite Study Bible. Tap a section below to explore.
        </p>
      </div>

      {GUIDE_SECTIONS.map((section) => {
        const Icon = section.icon;
        const isExpanded = expandedSection === section.id;

        return (
          <div
            key={section.id}
            data-testid={`guide-section-${section.id}`}
            className={cn(
              "border rounded-xl overflow-hidden transition-all",
              isExpanded ? "border-primary/30 bg-card shadow-sm" : "border-border/50 bg-card/50"
            )}
          >
            <button
              data-testid={`button-guide-${section.id}`}
              onClick={() => setExpandedSection(isExpanded ? null : section.id)}
              className="w-full flex items-center gap-3 p-4 text-left hover:bg-muted/30 transition-colors"
            >
              <div className={cn(
                "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors",
                isExpanded ? "bg-primary/15" : "bg-muted/50"
              )}>
                <Icon className={cn("w-4.5 h-4.5", isExpanded ? "text-primary" : section.color)} />
              </div>
              <span className={cn(
                "font-serif text-sm font-semibold flex-1",
                isExpanded ? "text-primary" : "text-foreground"
              )}>
                {section.title}
              </span>
              <ChevronDown className={cn(
                "w-4 h-4 text-muted-foreground transition-transform duration-200",
                isExpanded && "rotate-180"
              )} />
            </button>

            {isExpanded && (
              <div className="px-4 pb-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="border-t border-border/30 pt-4">
                  {section.content}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
