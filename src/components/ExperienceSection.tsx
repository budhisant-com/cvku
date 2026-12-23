import { ArrowUpRight, GraduationCap } from 'lucide-react';
import { EDUCATION_DATA, ExperienceItem } from '../data/portfolioData';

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
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#1D4ED8]">
              Perjalanan Karier
            </p>
            <h2
              id="pengalaman-heading"
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#18181B] sm:text-4xl"
            >
              Pengalaman Kerja &amp; Profesional
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#52525B]">
              Direktur / Praktisi IT — Surya Putra Academy. Teknologi untuk
              Pendidikan, Pendidikan untuk Masa Depan.
            </p>
          </div>

          <a
            href="https://cakbudi.my.id/#pengalaman"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-1.5 self-start text-xs font-medium text-[#1D4ED8] transition-colors hover:text-[#1E40AF] sm:self-auto whitespace-nowrap shrink-0"
          >
            <span>Sumber: cakbudi.my.id</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <ol className="relative mt-14 space-y-10">
          <span
            aria-hidden="true"
            className="absolute bottom-2 left-[7px] top-2 w-px bg-[#E4E4E7] md:left-[184px]"
          />

          {experiences.map((item, index) => {
            const isOngoing = item.period.toLowerCase().includes('sekarang');
            const isLast = index === experiences.length - 1;
            return (
              <li
                key={item.id}
                className="relative grid gap-3 pl-8 md:grid-cols-[164px_1fr] md:gap-12 md:pl-0"
              >
                <span
                  aria-hidden="true"
                  className={`absolute left-[3px] top-2 h-[9px] w-[9px] rounded-full border-2 md:left-[180px] ${
                    isOngoing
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

                <div className={isLast ? 'pb-2' : 'border-b border-[#E4E4E7] pb-8'}>
                  <h3 className="font-display text-xl font-semibold tracking-tight text-[#18181B]">
                    {item.institution}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#1D4ED8]">
                    {item.role}
                  </p>
                  {item.summary && (
                    <p className="mt-2.5 max-w-[65ch] text-sm leading-relaxed text-[#52525B]">
                      {item.summary}
                    </p>
                  )}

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
            );
          })}
        </ol>

        <div className="mt-16 border-t border-[#E4E4E7] pt-12">
          <div className="flex items-center gap-2.5">
            <GraduationCap
              className="h-5 w-5 text-[#1D4ED8]"
              aria-hidden="true"
            />
            <h3 className="font-display text-2xl font-bold tracking-tight text-[#18181B]">
              Riwayat Pendidikan
            </h3>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {EDUCATION_DATA.map((edu) => (
              <div
                key={edu.id}
                className="rounded-xl border border-[#E4E4E7] bg-white p-6"
              >
                <p className="font-mono text-xs font-medium text-[#1D4ED8] tabular-nums">
                  {edu.year}
                </p>
                <h4 className="mt-2 font-display text-lg font-semibold tracking-tight text-[#18181B]">
                  {edu.institution}
                </h4>
                <p className="mt-1 text-sm text-[#52525B]">{edu.degree}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
