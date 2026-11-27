import React from "react";

export interface PenNoteItem {
  number: number;
  id?: string;
  category: string; // e.g. "Your role" or "Add a number"
  text: string;     // e.g. "what did you personally build?"
  visible?: boolean;
}

export interface PenMarkProps {
  children: React.ReactNode;
  number?: number;
  noteId?: string;
  isActive?: boolean;
  onHover?: (num: number | null) => void;
  isDrawn?: boolean;
  className?: string;
  tint?: boolean;
}

export default function PenMark({
  children,
  number,
  noteId,
  isActive = false,
  onHover,
  isDrawn = true,
  className = "",
  tint = true,
}: PenMarkProps) {
  const noteTargetId = noteId || (number ? `pen-note-${number}` : undefined);

  return (
    <span
      className={`pen-mark relative inline-block transition-colors duration-200 ${
        tint ? (isActive ? "bg-accent/16" : "bg-accent/8") : ""
      } ${tint ? "px-1 py-0.5 rounded-[3px]" : ""} ${className}`}
      onMouseEnter={() => number && onHover?.(number)}
      onMouseLeave={() => number && onHover?.(null)}
      onFocus={() => number && onHover?.(number)}
      onBlur={() => number && onHover?.(null)}
      tabIndex={number ? 0 : undefined}
      aria-describedby={noteTargetId}
      role={number ? "mark" : undefined}
    >
      {/* Marked phrase content */}
      <span className="relative z-10 text-foreground">{children}</span>

      {/* Small numbered marker (superscript 1, 2) in 16px circle */}
      {number !== undefined && (
        <span
          className={`inline-flex items-center justify-center w-4 h-4 rounded-full border border-accent/40 bg-accent/10 font-sans text-[11px] font-semibold text-accent -top-1.5 relative ml-1 select-none align-super shrink-0 transition-transform duration-200 ${
            isActive ? "scale-110 border-accent bg-accent/20" : ""
          }`}
          aria-hidden="true"
        >
          {number}
        </span>
      )}

      {/* 1.5px nearly straight SVG underline in --accent with subtle hand-drawn irregularity */}
      <svg
        className="pen-mark-underline absolute left-0 -bottom-1 w-full h-[6px] overflow-visible pointer-events-none transition-all duration-300 ease-out motion-reduce:transition-none"
        viewBox="0 0 100 6"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          clipPath: isDrawn ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
          transition: "clip-path 300ms cubic-bezier(0.16, 1, 0.3, 1)",
        }}
        aria-hidden="true"
      >
        <path
          d="M 1 3.5 C 32 2.6, 68 4.2, 99 3.2"
          stroke="var(--accent)"
          strokeWidth="1.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
  );
}

export interface PenNotesProps {
  notes: PenNoteItem[];
  activeNumber?: number | null;
  onHover?: (num: number | null) => void;
  className?: string;
}

export function PenNotes({
  notes,
  activeNumber = null,
  onHover,
  className = "",
}: PenNotesProps) {
  if (!notes || notes.length === 0) return null;

  return (
    <div
      className={`pen-notes-row flex flex-wrap items-center gap-2 pt-2.5 ${className}`}
      role="region"
      aria-label="Coach feedback notes"
    >
      {notes.map((note) => {
        const isCurrent = activeNumber === note.number;
        const targetId = note.id || `pen-note-${note.number}`;

        return (
          <button
            type="button"
            key={note.number}
            id={targetId}
            onMouseEnter={() => onHover?.(note.number)}
            onMouseLeave={() => onHover?.(null)}
            onFocus={() => onHover?.(note.number)}
            onBlur={() => onHover?.(null)}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-sans text-left transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-accent ${
              isCurrent
                ? "border-accent bg-accent/10 text-foreground shadow-2xs"
                : "border-border bg-card text-foreground hover:border-accent/40 hover:bg-muted/30"
            } ${
              note.visible === false
                ? "opacity-0 translate-y-1 pointer-events-none"
                : "opacity-100 translate-y-0"
            } motion-reduce:transition-none motion-reduce:transform-none motion-reduce:opacity-100`}
          >
            {/* 16px numbered circle in --accent */}
            <span
              className={`w-4 h-4 rounded-full border flex items-center justify-center font-sans text-[11px] font-semibold text-accent shrink-0 transition-colors ${
                isCurrent
                  ? "border-accent bg-accent/20"
                  : "border-accent/40 bg-accent/10"
              }`}
            >
              {note.number}
            </span>

            {/* Note Text: category & explanation */}
            <span className="font-semibold text-foreground">
              {note.category}:
            </span>
            <span className="text-muted-foreground">{note.text}</span>
          </button>
        );
      })}
    </div>
  );
}
