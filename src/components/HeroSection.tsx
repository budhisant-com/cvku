import { useEffect, useState } from 'react';
import { ArrowDownRight, Download, GraduationCap, Play, X } from 'lucide-react';
import { PROFILE_METRICS, ProfileData } from '../data/portfolioData';
import { parseVideoSource } from '../utils/media';

interface HeroSectionProps {
  profile: ProfileData;
  onDownloadCv: () => void;
}

export function HeroSection({ profile, onDownloadCv }: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [profile.portrait]);

  useEffect(() => {
    if (!videoOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setVideoOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [videoOpen]);

  const parsedVideo = parseVideoSource(profile.introVideoUrl);

  return (
    <section
      id="profil"
      className="border-b border-[#E4E4E7] bg-[#FAFAFA]"
      aria-labelledby="profil-heading"
    >
      <div className="mx-auto max-w-6xl px-6 pb-16 pt-12 lg:px-8 lg:pb-20 lg:pt-16">
        {/* Split-screen hero with matching height */}
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs font-medium tracking-wide text-[#1D4ED8]">
              {profile.kicker}
            </p>

            <h1
              id="profil-heading"
              className="mt-4 font-display text-[clamp(2.35rem,4.4vw,3.65rem)] font-bold leading-[1.08] tracking-tight text-[#18181B]"
            >
              {profile.headline}
            </h1>

            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#3F3F46]">
              <span className="font-semibold text-[#18181B]">
                {profile.fullTitle}
              </span>
              <span aria-hidden="true" className="text-[#A1A1AA]">
                ·
              </span>
              <span>{profile.role}</span>
            </div>

            <p className="mt-5 max-w-[60ch] text-[15px] leading-relaxed text-[#52525B] lg:text-base">
              {profile.bio}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#kontak"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-6 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#1E40AF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
              >
                <span>Kontak</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onDownloadCv}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#D4D4D8] bg-white px-6 py-2.5 text-sm font-medium text-[#18181B] transition-colors duration-150 hover:border-[#18181B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Unduh CV</span>
              </button>

              {parsedVideo && (
                <button
                  type="button"
                  onClick={() => setVideoOpen(true)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-[#1D4ED8] transition-colors hover:bg-[#EFF6FF] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>Video Profil</span>
                </button>
              )}
            </div>

            <div className="mt-10 border-t border-[#E4E4E7] pt-6">
              <p className="max-w-[58ch] text-sm leading-relaxed text-[#52525B]">
                {profile.philosophy}
              </p>
              <div className="mt-4 flex flex-col gap-1.5 text-xs text-[#71717A]">
                {profile.education.map((edu) => (
                  <p key={edu}>{edu}</p>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[380px] overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5] lg:min-h-[500px]">
              {!imageError ? (
                <img
                  src={profile.portrait}
                  alt={profile.portraitAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#F4F4F5] to-[#E4E4E7] p-8 text-center">
                  <GraduationCap
                    className="h-10 w-10 text-[#1D4ED8]"
                    aria-hidden="true"
                  />
                  <p className="font-display text-lg font-semibold text-[#18181B]">
                    {profile.fullTitle}
                  </p>
                  <p className="text-xs text-[#52525B]">{profile.role}</p>
                </div>
              )}

              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#09090B]/75 via-[#09090B]/30 to-transparent p-6">
                <p className="font-display text-base font-semibold text-white">
                  {profile.name}
                </p>
                <p className="mt-0.5 text-xs text-white/85">
                  {profile.school} · {profile.location}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column summary strip below hero split */}
        <div className="mt-14 grid grid-cols-2 gap-x-8 gap-y-8 border-t border-[#E4E4E7] pt-10 md:grid-cols-4">
          {PROFILE_METRICS.map((metric) => (
            <div key={metric.label}>
              <p className="font-display text-3xl font-bold tracking-tight text-[#18181B] tabular-nums lg:text-[2.15rem]">
                {metric.value}
              </p>
              <p className="mt-1 text-sm font-medium text-[#18181B]">
                {metric.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#71717A]">
                {metric.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Optional Profile Intro Video Lightbox */}
      {videoOpen && parsedVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Video profil"
          onClick={() => setVideoOpen(false)}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-[#09090B]"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setVideoOpen(false)}
              aria-label="Tutup video profil"
              className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#18181B] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="aspect-video w-full">
              {parsedVideo.kind === 'iframe' ? (
                <iframe
                  src={parsedVideo.embedUrl}
                  title={`Video profil ${profile.fullTitle}`}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  src={parsedVideo.src}
                  controls
                  autoPlay
                  className="h-full w-full object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
