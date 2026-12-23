import { ExperienceItem } from '../data/portfolioData';

interface ExperienceSectionProps {
  experiences: ExperienceItem[];
}

export function ExperienceSection({ experiences }: ExperienceSectionProps) {
  return (
    <section
      id="pengalaman"
      className="border-b border-[#E4E4E7] bg-[#FAFAFA]"
      aria-labelledby="pengalaman-heading"
    >
      <div className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-24">
        <div className="max-w-xl">
          <p className="text-xs font-medium tracking-wide text-[#1D4ED8]">
            Perjalanan Karier
          </p>
          <h2
            id="pengalaman-heading"
            className="mt-2 font-display text-3xl font-bold tracking-tight text-[#18181B] sm:text-4xl"
          >
            Linimasa Pengalaman Mengajar
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#52525B]">
            Rekam jejak pengajaran, pengelolaan laboratorium komputer, serta
            pendampingan proyek teknologi di pendidikan kejuruan.
          </p>
        </div>

        <ol className="relative mt-14 space-y-12">
          <span
            aria-hidden="true"
            className="absolute bottom-2 left-[7px] top-2 w-px bg-[#E4E4E7] md:left-[184px]"
          />

          {experiences.map((item, index) => (
            <li
              key={item.id}
              className="relative grid gap-3 pl-8 md:grid-cols-[164px_1fr] md:gap-12 md:pl-0"
            >
              <span
                aria-hidden="true"
                className={`absolute left-[3px] top-2 h-[9px] w-[9px] rounded-full border-2 md:left-[180px] ${
                  index === 0
                    ? 'border-[#1D4ED8] bg-[#1D4ED8]'
                    : 'border-[#A1A1AA] bg-[#FAFAFA]'
                }`}
              />

              <div className="md:pr-4 md:text-right">
                <p className="font-mono text-xs font-medium text-[#18181B] tabular-nums">
                  {item.period}
                </p>
                <p className="mt-1 text-xs text-[#71717A]">{item.location}</p>
              </div>

              <div className="pb-2">
                <h3 className="font-display text-xl font-semibold tracking-tight text-[#18181B]">
                  {item.role}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#1D4ED8]">
                  {item.institution}
                </p>
                <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-[#52525B]">
                  {item.summary}
                </p>

                {item.highlights.length > 0 && (
                  <ul className="mt-4 max-w-[65ch] space-y-2">
                    {item.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex gap-3 text-sm leading-relaxed text-[#3F3F46]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2.5 h-1 w-1 rounded-full bg-[#A1A1AA] shrink-0"
                        />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
