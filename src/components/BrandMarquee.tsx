export default function BrandMarquee() {
  const brands = [
    'DIOR', 'GUCCI', 'MONCLER', 'LOUIS VUITTON', 'CANADA GOOSE',
    'PARAJUMPERS', 'LORO PIANA', 'BURBERRY', 'HERMES', 'DSQUARED2',
    'PRADA', 'STONE ISLAND', 'JACQUEMUS', 'COACH', 'AMIRI',
    'PALM ANGELS', 'BALMAIN', 'GIVENCHY', 'VERSACE', 'FENDI',
  ];

  return (
    <section className="bg-hf-bg py-10 md:py-14 overflow-hidden border-b border-hf-border">
      <div className="flex whitespace-nowrap animate-marquee">
        {Array.from({ length: 3 }).map((_, rep) =>
          brands.map((brand, i) => (
            <span
              key={`${rep}-${i}`}
              className="mx-6 md:mx-10 font-heading text-2xl md:text-4xl font-bold text-hf-bg-muted tracking-wider select-none"
            >
              {brand}
            </span>
          ))
        )}
      </div>
    </section>
  );
}
