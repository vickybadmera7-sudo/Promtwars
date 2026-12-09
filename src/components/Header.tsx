interface HeaderProps {
  onAskSahayakClick: () => void;
}

export function Header({ onAskSahayakClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/90 bg-[#faf8f4]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        <a
          href="#top"
          className="font-display text-xl font-semibold tracking-tight text-[#1a1f1b] whitespace-nowrap shrink-0"
        >
          Sainik Sambal
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-700"
        >
          <a
            href="#sahayak-assistant"
            className="hover:text-[#1d4e3e] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-2"
          >
            Sahayak AI
          </a>
          <a
            href="#eligibility-finder"
            className="hover:text-[#1d4e3e] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-2"
          >
            Benefits
          </a>
          <a
            href="#letter-drafter"
            className="hover:text-[#1d4e3e] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-2"
          >
            Letter Drafter
          </a>
          <a
            href="#helplines-checklist"
            className="hover:text-[#1d4e3e] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-2"
          >
            Helplines
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onAskSahayakClick}
            className="min-h-[44px] rounded-lg bg-[#1d4e3e] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163d30] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ask Sahayak
          </button>
        </div>
      </div>
    </header>
  );
}
