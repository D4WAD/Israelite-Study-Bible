import { useState, useEffect } from "react";
import { useBooks, useChapter } from "@/hooks/use-bible";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ReadPage() {
  const { data: books, isLoading: booksLoading } = useBooks();
  
  const [selectedBookId, setSelectedBookId] = useState<number | undefined>();
  const [selectedChapter, setSelectedChapter] = useState<number>(1);

  // Initialize with Genesis when books load
  useEffect(() => {
    if (books && books.length > 0 && !selectedBookId) {
      setSelectedBookId(books[0].id);
    }
  }, [books, selectedBookId]);

  const { data: verses, isLoading: versesLoading } = useChapter(selectedBookId, selectedChapter);

  const selectedBook = books?.find(b => b.id === selectedBookId);
  
  // Create an array of mock chapter numbers for the select dropdown (assuming 50 max for now if backend doesn't provide chapter counts)
  // In a real app, the book object would ideally have a `chapterCount` field.
  // For this UI, we will generate 1 to 50, but cap navigation if verses return empty.
  const chapters = Array.from({ length: 50 }, (_, i) => i + 1);

  const handleNextChapter = () => setSelectedChapter(prev => prev + 1);
  const handlePrevChapter = () => setSelectedChapter(prev => Math.max(1, prev - 1));

  return (
    <div className="flex flex-col h-full bg-background relative">
      {/* Top Navigation Bar */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border/50 py-3 px-4 sm:px-8 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2 sm:gap-4 flex-1">
          {booksLoading ? (
            <Skeleton className="h-10 w-[180px] rounded-md" />
          ) : (
            <Select 
              value={selectedBookId?.toString()} 
              onValueChange={(v) => {
                setSelectedBookId(Number(v));
                setSelectedChapter(1); // Reset to chapter 1 on book change
              }}
            >
              <SelectTrigger className="w-[180px] sm:w-[220px] font-sans font-medium bg-card border-border hover:border-primary/50 transition-colors">
                <SelectValue placeholder="Select Book" />
              </SelectTrigger>
              <SelectContent className="max-h-[400px]">
                {books?.map((book) => (
                  <SelectItem key={book.id} value={book.id.toString()} className="font-sans">
                    {book.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <Select 
            value={selectedChapter.toString()} 
            onValueChange={(v) => setSelectedChapter(Number(v))}
          >
            <SelectTrigger className="w-[100px] sm:w-[120px] font-sans font-medium bg-card border-border hover:border-primary/50 transition-colors">
              <SelectValue placeholder="Chapter" />
            </SelectTrigger>
            <SelectContent className="max-h-[300px]">
              {chapters.map((ch) => (
                <SelectItem key={ch} value={ch.toString()} className="font-sans">
                  Chapter {ch}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handlePrevChapter} 
            disabled={selectedChapter <= 1}
            className="text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleNextChapter}
            className="text-muted-foreground hover:text-foreground"
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Reading Area */}
      <div className="flex-1 overflow-y-auto">
        <article className="reading-container">
          {versesLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-10 w-1/3 mb-8" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-[90%]" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-[85%]" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-[95%]" />
            </div>
          ) : !verses || verses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <p className="text-xl font-serif text-muted-foreground">This chapter appears to be empty or does not exist.</p>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
              <h1 className="font-sans text-3xl sm:text-4xl mb-10 font-bold text-primary tracking-tight">
                {selectedBook?.name} {selectedChapter}
              </h1>
              
              <div className="font-serif text-lg sm:text-xl leading-relaxed text-foreground text-justify" style={{ textIndent: '1.5em' }}>
                {verses.map((verse) => (
                  <span key={verse.id} className="inline group">
                    <sup className="text-muted-foreground ml-1 mr-1 text-xs sm:text-sm font-sans font-medium select-none group-hover:text-primary transition-colors">
                      {verse.verse}
                    </sup>
                    {verse.text}{' '}
                  </span>
                ))}
              </div>
            </div>
          )}
        </article>
        
        {/* Bottom padding for scrolling */}
        <div className="h-32" />
      </div>
    </div>
  );
}
