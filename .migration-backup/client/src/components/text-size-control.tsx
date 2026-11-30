import { useState, useEffect, useCallback } from "react";
import { Minus, Plus, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const SIZES = [
  { label: "XS", value: 80 },
  { label: "S", value: 90 },
  { label: "M", value: 100 },
  { label: "L", value: 115 },
  { label: "XL", value: 130 },
];

const STORAGE_KEY = "isb-text-size";

function getInitialSize(): number {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const val = parseInt(stored, 10);
      if (SIZES.some((s) => s.value === val)) return val;
    }
  } catch {}
  return 100;
}

function applySize(pct: number) {
  document.documentElement.style.fontSize = `${pct}%`;
}

export function TextSizeControl() {
  const [size, setSize] = useState(getInitialSize);

  useEffect(() => {
    applySize(size);
  }, [size]);

  const changeSize = useCallback(
    (delta: number) => {
      const idx = SIZES.findIndex((s) => s.value === size);
      const next = SIZES[idx + delta];
      if (next) {
        setSize(next.value);
        localStorage.setItem(STORAGE_KEY, String(next.value));
        applySize(next.value);
      }
    },
    [size],
  );

  const currentLabel = SIZES.find((s) => s.value === size)?.label ?? "M";
  const canDecrease = SIZES.findIndex((s) => s.value === size) > 0;
  const canIncrease = SIZES.findIndex((s) => s.value === size) < SIZES.length - 1;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-foreground hover:bg-accent/50"
          title="Text size"
          data-testid="button-text-size"
        >
          <Type className="h-5 w-5" />
          <span className="sr-only">Text size</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-auto p-3"
        style={{ fontSize: "16px" }}
      >
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            disabled={!canDecrease}
            onClick={() => changeSize(-1)}
            data-testid="button-text-decrease"
          >
            <Minus className="h-4 w-4" />
          </Button>
          <span
            className="font-sans text-sm font-semibold text-foreground min-w-[28px] text-center select-none"
            data-testid="text-size-label"
          >
            {currentLabel}
          </span>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            disabled={!canIncrease}
            onClick={() => changeSize(1)}
            data-testid="button-text-increase"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex justify-between mt-2 gap-1">
          {SIZES.map((s) => (
            <button
              key={s.label}
              onClick={() => {
                setSize(s.value);
                localStorage.setItem(STORAGE_KEY, String(s.value));
              }}
              className={`text-[11px] font-sans px-2 py-0.5 rounded transition-colors ${
                s.value === size
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "text-muted-foreground hover:bg-accent"
              }`}
              data-testid={`button-size-${s.label.toLowerCase()}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
