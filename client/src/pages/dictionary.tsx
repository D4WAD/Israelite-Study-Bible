import { useState } from "react";
import { useDictionary } from "@/hooks/use-reference";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Library } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function DictionaryPage() {
  const searchParams = new URLSearchParams(window.location.search);
  const urlWord = searchParams.get("word") || "";
  const initialWord = urlWord || sessionStorage.getItem("lumina_dict_word") || "";

  const [inputVal, setInputVal] = useState(initialWord);
  const [searchWord, setSearchWord] = useState(initialWord);

  const { data: entry, isLoading } = useDictionary(searchWord);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputVal.trim()) {
      setSearchWord(inputVal.trim());
      sessionStorage.setItem("lumina_dict_word", inputVal.trim());
      window.history.pushState({}, '', `/dictionary?word=${encodeURIComponent(inputVal.trim())}`);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background p-6 md:p-12 max-w-4xl mx-auto w-full">
      <div className="mb-12">
        <h1 className="text-3xl font-serif font-bold text-foreground mb-2 flex items-center gap-3">
          <Library className="w-8 h-8 text-primary" /> Zondervan's Compact Bible Dictionary
        </h1>
        <p className="font-sans text-muted-foreground">
          379 entries — people, places, theology, and key biblical events. Includes Lashawan Qadash: Hebrew and Greek vocabulary from the original scriptures (YHWH, Elohim, Ruach, Chesed, Agape, Logos, and more).
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-3 mb-12 relative z-10">
        <Input
          type="text"
          placeholder="e.g., Shalom, Elohim, Chesed, Ruach, Yeshua, Pesach..."
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          className="max-w-md font-sans text-lg py-6 bg-card border-border/80 focus-visible:ring-primary shadow-sm"
        />
        <Button type="submit" size="lg" className="py-6 px-8 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-md transition-all active:scale-95">
          <Search className="w-5 h-5 mr-2" /> Define
        </Button>
      </form>

      <div className="flex-1">
        {isLoading && searchWord ? (
          <div className="space-y-6 animate-pulse">
             <Skeleton className="h-12 w-64 mb-8" />
             <Skeleton className="h-4 w-full" />
             <Skeleton className="h-4 w-[90%]" />
             <Skeleton className="h-4 w-[95%]" />
             <Skeleton className="h-4 w-[80%]" />
          </div>
        ) : searchWord && !entry ? (
          <div className="bg-card/50 border border-border/50 rounded-2xl p-8 text-center">
            <p className="text-lg font-sans text-muted-foreground">
              No dictionary entry found for <strong className="text-foreground">{searchWord}</strong>.
            </p>
          </div>
        ) : entry ? (
          <div className="bg-card border border-border/60 rounded-3xl p-8 md:p-12 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-4xl md:text-5xl font-serif font-bold text-primary tracking-tight border-b border-border/50 pb-6 mb-8 capitalize">
              {entry.word}
            </h2>
            
            <div className="prose prose-lg dark:prose-invert max-w-none font-sans text-foreground/90 leading-loose">
              <p className="whitespace-pre-wrap text-justify">{entry.definition}</p>
            </div>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center opacity-30 pointer-events-none">
             <Library className="w-48 h-48 text-muted" />
          </div>
        )}
      </div>
    </div>
  );
}
