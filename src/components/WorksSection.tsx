import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  ExternalLink,
  Globe,
  Layers,
  Play,
  Video,
  X,
} from 'lucide-react';
import {
  WORK_CATEGORIES,
  WorkCategory,
  WorkItem,
} from '../data/portfolioData';
import { getYoutubeThumbnail, parseVideoSource } from '../utils/media';

interface WorksSectionProps {
  works: WorkItem[];
}

function isFeaturedWork(item: WorkItem): boolean {
  if (item.category === 'video' || item.category === 'sertifikat') return true;
  if (item.image || item.videoUrl) return true;
  if (item.issuerOrContext === 'budh1sant.github.io') return false;
  if (
    item.category === 'website' &&
    (item.issuerOrContext === 'Website Sekolah' ||
      item.issuerOrContext === 'Website Organisasi')
  ) {
    return false;
  }
  return true;
}

export function WorksSection({ works }: WorksSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<WorkCategory>('semua');
  const [activeWork, setActiveWork] = useState<WorkItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [showAllApps, setShowAllApps] = useState(false);

  useEffect(() => {
    if (!activeWork) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveWork(null);
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeWork]);

  const filteredWorks =
    selectedCategory === 'semua'
      ? works
      : works.filter((item) => item.category === selectedCategory);

  const featuredWorks = filteredWorks.filter(isFeaturedWork);
  const compactApps = filteredWorks.filter(
    (item) => !isFeaturedWork(item) && item.category !== 'website'
  );
  const compactWebsites = filteredWorks.filter(
    (item) => !isFeaturedWork(item) && item.category === 'website'
  );

  const visibleApps =
    showAllApps || selectedCategory === 'proyek'
      ? compactApps
      : compactApps.slice(0, 9);

  const markImageFailed = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  const activeVideo = activeWork ? parseVideoSource(activeWork.videoUrl) : null;

  return (
    <section
      id="karya"
      className="border-b border-[#E4E4E7] bg-white"
      aria-labelledby="karya-heading"
    >
      <div className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-wide text-[#1D4ED8]">
              Portofolio &amp; Karya
            </p>
            <h2
              id="karya-heading"
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#18181B] sm:text-4xl"
            >
              Aplikasi, Media Pembelajaran &amp; Website
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#52525B]">
              Kurasi karya pilihan dari{' '}
              <a
                href="https://cakbudi.my.id/#portofolio"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#1D4ED8] hover:underline"
              >
                cakbudi.my.id
              </a>{' '}
              mencakup aplikasi web, media pembelajaran interaktif, portal
              organisasi, dan website sekolah.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter karya"
            className="inline-flex w-fit flex-wrap items-center gap-1 rounded-lg bg-[#F4F4F5] p-1"
          >
            {WORK_CATEGORIES.map((category) => {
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

        {/* 1. Featured Works Grid */}
        {featuredWorks.length > 0 && (
          <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {featuredWorks.map((work) => {
              const isCertificate = work.category === 'sertifikat';
              const parsedVideo = parseVideoSource(work.videoUrl);
              const fallbackThumb = getYoutubeThumbnail(work.videoUrl);
              const displayImage = work.image || fallbackThumb || '';
              const imageKey = `${work.id}-${displayImage}`;
              const showImage = Boolean(displayImage) && !failedImages[imageKey];

              return (
                <article key={work.id} className="group flex h-full flex-col">
                  <button
                    type="button"
                    onClick={() => setActiveWork(work)}
                    className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] text-left transition-colors duration-200 hover:border-[#A1A1AA] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
                  >
                    {showImage ? (
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4F4F5]">
                        <img
                          src={displayImage}
                          alt={work.imageAlt || work.title}
                          referrerPolicy="no-referrer"
                          onError={() => markImageFailed(imageKey)}
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                        {parsedVideo && (
                          <div className="absolute inset-0 flex items-center justify-center bg-[#09090B]/25 transition-colors group-hover:bg-[#09090B]/40">
                            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-[#1D4ED8]">
                              <Play
                                className="h-5 w-5 translate-x-0.5 fill-current"
                                aria-hidden="true"
                              />
                            </span>
                          </div>
                        )}
                      </div>
                    ) : isCertificate ? (
                      <div className="flex aspect-[4/3] w-full flex-col justify-between bg-[#18181B] p-6 text-white">
                        <div className="flex items-start justify-between gap-4">
                          <Award
                            className="h-6 w-6 text-[#93C5FD] shrink-0"
                            aria-hidden="true"
                          />
                          <span className="font-mono text-[11px] text-white/70 tabular-nums">
                            {work.year}
                          </span>
                        </div>
                        <div>
                          <p className="font-mono text-[11px] text-white/65 tabular-nums">
                            {work.credentialCode}
                          </p>
                          <p className="mt-2 font-display text-lg font-semibold leading-snug text-white">
                            {work.issuerOrContext}
                          </p>
                          <div className="mt-4 h-px w-12 bg-[#3B82F6]" />
                        </div>
                      </div>
                    ) : parsedVideo ? (
                      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 bg-[#18181B] p-6 text-center text-white">
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#1D4ED8] text-white">
                          <Play
                            className="h-5 w-5 translate-x-0.5 fill-current"
                            aria-hidden="true"
                          />
                        </span>
                        <p className="text-xs font-medium text-white/80">
                          {parsedVideo.provider}
                        </p>
                      </div>
                    ) : (
                      <div className="flex aspect-[4/3] w-full flex-col justify-between border-b border-[#E4E4E7] bg-[#F4F4F5] p-6">
                        <div className="flex items-center justify-between text-[#1D4ED8]">
                          {work.category === 'website' ? (
                            <Globe className="h-5 w-5" aria-hidden="true" />
                          ) : (
                            <Layers className="h-5 w-5" aria-hidden="true" />
                          )}
                          <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
                            {work.year}
                          </span>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-[#52525B]">
                            {work.issuerOrContext}
                          </p>
                          <div className="mt-3 h-px w-10 bg-[#1D4ED8]" />
                        </div>
                      </div>
                    )}

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-center gap-2 text-xs text-[#71717A]">
                        <span>{work.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{work.year}</span>
                        {parsedVideo && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-[#1D4ED8]">
                              <Video className="h-3 w-3" aria-hidden="true" />
                              Video
                            </span>
                          </>
                        )}
                      </div>

                      <h3 className="mt-2.5 font-display text-lg font-semibold leading-snug text-[#18181B] transition-colors group-hover:text-[#1D4ED8]">
                        {work.title}
                      </h3>

                      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#52525B]">
                        {work.summary}
                      </p>

                      <div className="mt-5 flex items-center justify-between border-t border-[#E4E4E7] pt-4 text-xs font-medium text-[#18181B]">
                        <span className="truncate text-[#71717A]">
                          {work.issuerOrContext}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#1D4ED8] shrink-0">
                          {parsedVideo ? 'Putar' : work.externalUrl ? 'Buka' : 'Detail'}
                          <ArrowUpRight
                            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>
        )}

        {/* 2. Compact Directory: Aplikasi Web Lainnya */}
        {compactApps.length > 0 && (
          <div className="mt-16 border-t border-[#E4E4E7] pt-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-bold tracking-tight text-[#18181B]">
                  Aplikasi Web &amp; Modul Praktik
                </h3>
                <p className="mt-1 text-xs text-[#71717A] tabular-nums">
                  {compactApps.length} aplikasi interaktif dari cakbudi.my.id
                </p>
              </div>
              {selectedCategory !== 'proyek' && compactApps.length > 9 && (
                <button
                  type="button"
                  onClick={() => setShowAllApps((prev) => !prev)}
                  className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  {showAllApps
                    ? 'Ringkas daftar'
                    : `Tampilkan semua ${compactApps.length} aplikasi`}
                </button>
              )}
            </div>

            <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleApps.map((app) => (
                <a
                  key={app.id}
                  href={app.externalUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-3.5 transition-colors hover:border-[#1D4ED8] hover:bg-white"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#18181B] group-hover:text-[#1D4ED8]">
                      {app.title}
                    </p>
                    <p className="truncate text-xs text-[#71717A]">
                      {app.issuerOrContext}
                    </p>
                  </div>
                  <ExternalLink
                    className="h-3.5 w-3.5 text-[#A1A1AA] transition-colors group-hover:text-[#1D4ED8] shrink-0"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* 3. Compact Directory: Website Sekolah & Organisasi */}
        {compactWebsites.length > 0 && (
          <div className="mt-16 border-t border-[#E4E4E7] pt-12">
            <div>
              <h3 className="font-display text-xl font-bold tracking-tight text-[#18181B]">
                Website Sekolah &amp; Organisasi
              </h3>
              <p className="mt-1 text-xs text-[#71717A] tabular-nums">
                {compactWebsites.length} situs resmi yang dikerjakan
              </p>
            </div>

            <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {compactWebsites.map((site) => (
                <a
                  key={site.id}
                  href={site.externalUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-3.5 transition-colors hover:border-[#1D4ED8] hover:bg-white"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#18181B] group-hover:text-[#1D4ED8]">
                      {site.title}
                    </p>
                    <p className="truncate text-xs text-[#71717A]">
                      {site.issuerOrContext}
                    </p>
                  </div>
                  <ExternalLink
                    className="h-3.5 w-3.5 text-[#A1A1AA] transition-colors group-hover:text-[#1D4ED8] shrink-0"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </div>
        )}

        {filteredWorks.length === 0 && (
          <div className="mt-12 rounded-2xl border border-dashed border-[#D4D4D8] p-12 text-center text-sm text-[#71717A]">
            Belum ada konten pada kategori ini. Anda dapat menambahkannya melalui
            menu Admin.
          </div>
        )}
      </div>

      {/* Lightbox / detail modal with photo, video player, or external link */}
      {activeWork && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/70 p-4 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-karya-title"
          onClick={() => setActiveWork(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E4E4E7] bg-white"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveWork(null)}
              aria-label="Tutup detail karya"
              className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E4E4E7] bg-white/95 text-[#18181B] transition-colors hover:bg-[#F4F4F5] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              <X className="h-4 w-4" />
            </button>

            {activeVideo ? (
              <div className="aspect-video w-full bg-[#09090B]">
                {activeVideo.kind === 'iframe' ? (
                  <iframe
                    src={activeVideo.embedUrl}
                    title={activeWork.title}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={activeVideo.src}
                    controls
                    preload="metadata"
                    className="h-full w-full object-contain"
                  />
                )}
              </div>
            ) : activeWork.image && !failedImages[`${activeWork.id}-${activeWork.image}`] ? (
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#F4F4F5]">
                <img
                  src={activeWork.image}
                  alt={activeWork.imageAlt || activeWork.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex flex-col justify-between bg-[#18181B] px-8 py-10 text-white">
                {activeWork.category === 'sertifikat' ? (
                  <Award className="h-7 w-7 text-[#93C5FD]" aria-hidden="true" />
                ) : activeWork.category === 'website' ? (
                  <Globe className="h-7 w-7 text-[#93C5FD]" aria-hidden="true" />
                ) : (
                  <Layers className="h-7 w-7 text-[#93C5FD]" aria-hidden="true" />
                )}
                <div className="mt-6">
                  <p className="font-mono text-xs text-white/70 tabular-nums">
                    {activeWork.credentialCode || activeWork.year}
                  </p>
                  <p className="mt-1 font-display text-xl font-semibold text-white">
                    {activeWork.issuerOrContext}
                  </p>
                </div>
              </div>
            )}

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#71717A]">
                <span className="font-medium text-[#1D4ED8]">
                  {activeWork.categoryLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{activeWork.year}</span>
                <span aria-hidden="true">·</span>
                <span>{activeWork.issuerOrContext}</span>
              </div>

              <h3
                id="modal-karya-title"
                className="mt-3 font-display text-2xl font-bold tracking-tight text-[#18181B]"
              >
                {activeWork.title}
              </h3>

              <p className="mt-4 text-sm leading-relaxed text-[#52525B] sm:text-[15px]">
                {activeWork.description}
              </p>

              {activeWork.highlights.length > 0 && (
                <div className="mt-6 border-t border-[#E4E4E7] pt-5">
                  <p className="text-xs font-semibold text-[#18181B]">
                    Poin Utama
                  </p>
                  <ul className="mt-3 space-y-2">
                    {activeWork.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex gap-3 text-sm text-[#3F3F46]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 rounded-full bg-[#1D4ED8] shrink-0"
                        />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center justify-end gap-3">
                {activeWork.externalUrl && (
                  <a
                    href={activeWork.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF]"
                  >
                    <span>Kunjungi Tautan</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActiveWork(null)}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#18181B] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#3F3F46] cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
