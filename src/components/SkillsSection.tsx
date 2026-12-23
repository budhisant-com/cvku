import { useEffect, useRef, useState } from 'react';
import {
  SKILL_CATEGORIES,
  SkillCategory,
  SkillItem,
} from '../data/portfolioData';

interface SkillsSectionProps {
  skills: SkillItem[];
}

export function SkillsSection({ skills }: SkillsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<SkillCategory>('semua');
  const [barsVisible, setBarsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setBarsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const filteredSkills =
    selectedCategory === 'semua'
      ? skills
      : skills.filter((item) => item.category === selectedCategory);

  return (
    <section
      ref={sectionRef}
      id="keahlian"
      className="border-b border-[#E4E4E7] bg-white"
      aria-labelledby="keahlian-heading"
    >
      <div className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-wide text-[#1D4ED8]">
              Keahlian &amp; Sertifikasi
            </p>
            <h2
              id="keahlian-heading"
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#18181B] sm:text-4xl"
            >
              Sertifikasi &amp; Kompetensi Profesional
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#52525B]">
              Daftar keahlian tersertifikasi dari{' '}
              <a
                href="https://cakbudi.my.id/#sertifikasi"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#1D4ED8] hover:underline"
              >
                cakbudi.my.id
              </a>{' '}
              mencakup Informatika, Cloud, Keamanan Siber, AI, dan pelatihan
              teknologi pendidikan.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter kategori keahlian"
            className="inline-flex w-fit items-center gap-1 rounded-lg bg-[#F4F4F5] p-1"
          >
            {SKILL_CATEGORIES.map((category) => {
              const active = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                    active
                      ? 'bg-white text-[#18181B]'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 grid gap-x-10 gap-y-6 md:grid-cols-2">
          {filteredSkills.map((skill) => {
            const isCertifiedBadge = skill.level >= 100;
            return (
              <div
                key={skill.id}
                className="flex flex-col border-b border-[#F4F4F5] pb-5"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-[15px] font-semibold leading-snug text-[#18181B]">
                    {skill.name}
                  </h3>
                  <span className="font-mono text-xs font-medium text-[#1D4ED8] tabular-nums shrink-0">
                    {isCertifiedBadge ? skill.levelText : `${skill.level}%`}
                  </span>
                </div>

                <div className="mt-1 flex items-center gap-2 text-xs text-[#71717A]">
                  <span>{skill.categoryLabel}</span>
                  {!isCertifiedBadge && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{skill.levelText}</span>
                    </>
                  )}
                </div>

                <div
                  className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F4F4F5]"
                  role="progressbar"
                  aria-label={skill.name}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={skill.level}
                >
                  <div
                    className="h-full w-full origin-left rounded-full bg-[#1D4ED8] transition-transform duration-700 ease-out"
                    style={{
                      transform: barsVisible
                        ? `scaleX(${Math.min(1, Math.max(0, skill.level / 100))})`
                        : 'scaleX(0)',
                    }}
                  />
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#52525B]">
                  {skill.note}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
