export default function AnnouncementBar() {
  const items = [
    { text: "4 HALEN = 3 BETALEN", accent: true },
    { text: "GRATIS VERZENDING VANAF €100", accent: false },
    { text: "DECEMBER DEAL", accent: true },
    { text: "14 DAGEN RETOUR", accent: false },
  ];

  return (
    <div className="bg-hf-dark text-white text-[11px] font-medium py-2.5 overflow-hidden relative z-50">
      <div className="flex whitespace-nowrap animate-marquee">
        {Array.from({ length: 4 }).map((_, rep) =>
          items.map((item, i) => (
            <span
              key={`${rep}-${i}`}
              className="mx-6 inline-flex items-center gap-3"
            >
              <span className="w-1 h-1 rounded-full bg-white/30" />
              <span
                className={
                  item.accent
                    ? "text-hf-accent font-bold tracking-wider"
                    : "text-white/70 tracking-wider"
                }
              >
                {item.text}
              </span>
            </span>
          ))
        )}
      </div>
    </div>
  );
}
