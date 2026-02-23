import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useStrongs } from "@/hooks/use-reference";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Hash } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function StrongsPage() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialId = searchParams.get("id") || "";

  const [inputVal, setInputVal] = useState(initialId);
  const [searchId, setSearchId] = useState(initialId);

  const { data: entry, isLoading, isError } = useStrongs(searchId);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputVal.trim()) {
      setSearchId(inputVal.trim().toUpperCase());
      // Update URL without full reload
      window.history.pushState({}, '', `/strongs?id=${inputVal.trim().toUpperCase()}`);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background p-6 md:p-12 max-w-4xl mx-auto w-full">
      <div className="mb-12">
        <h1 className="text-3xl font-serif font-bold text-foreground mb-2 flex items-center gap-3">
          <Hash className="w-8 h-8 text-primary" /> Strong's Concordance
        </h1>
        <p className="font-sans text-muted-foreground">
          Enter a Strong's number (e.g., H7225 for Hebrew, G2316 for Greek) to view its original meaning.
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-3 mb-12 relative z-10">
        <Input
          type="text"
          placeholder="e.g., G2316"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          className="max-w-xs font-sans text-lg py-6 bg-card border-border/80 focus-visible:ring-primary shadow-sm"
        />
        <Button type="submit" size="lg" className="py-6 px-8 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-md transition-all active:scale-95">
          <Search className="w-5 h-5 mr-2" /> Lookup
        </Button>
      </form>

      <div className="flex-1">
        {isLoading && searchId ? (
          <div className="space-y-6 animate-pulse">
             <div className="flex items-end gap-4 border-b border-border/50 pb-6">
                <Skeleton className="h-12 w-24" />
                <Skeleton className="h-8 w-40" />
             </div>
             <Skeleton className="h-4 w-full" />
             <Skeleton className="h-4 w-[90%]" />
             <Skeleton className="h-4 w-[95%]" />
          </div>
        ) : searchId && !entry ? (
          <div className="bg-card/50 border border-border/50 rounded-2xl p-8 text-center">
            <p className="text-lg font-sans text-muted-foreground">
              No Strong's entry found for <strong className="text-foreground">{searchId}</strong>.
            </p>
          </div>
        ) : entry ? (
          <div className="bg-card border border-border/60 rounded-3xl p-8 md:p-12 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4 sm:gap-6 border-b border-border/50 pb-8 mb-8">
              <h2 className="text-5xl font-sans font-bold text-primary tracking-tight">
                {entry.strongsNumber}
              </h2>
              <span className="text-3xl font-serif text-foreground italic mb-1">
                {entry.originalWord}
              </span>
            </div>
            
            <div className="prose prose-lg dark:prose-invert max-w-none font-sans text-foreground/90 leading-relaxed">
              <h3 className="text-lg font-semibold uppercase tracking-wider text-muted-foreground mb-4">Definition</h3>
              <p className="whitespace-pre-wrap">{entry.definition}</p>
            </div>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center opacity-30 pointer-events-none">
             <Hash className="w-48 h-48 text-muted" />
          </div>
        )}
      </div>
    </div>
  );
}
