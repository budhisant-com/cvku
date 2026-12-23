export interface BuiltInMediaItem {
  label: string;
  url: string;
}

export const BUILTIN_PHOTOS: BuiltInMediaItem[] = [
  {
    label: 'Potret Budi Santosa, ST',
    url: '/assets/aistudio/photo_2024-02-09_22-43-00_efd689ff.jpg',
  },
  {
    label: 'Modul Ajar KKA & Kode Python',
    url: '/src/assets/images/karya_modul_kka_1797998868555.jpg',
  },
  {
    label: 'Lab Komputer & Robotik SMK',
    url: '/src/assets/images/karya_lab_ai_1797998871385.jpg',
  },
  {
    label: 'Portal Belajar Digital',
    url: '/src/assets/images/karya_web_portal_1797998871621.jpg',
  },
  {
    label: 'Lokakarya Literasi AI Guru',
    url: '/src/assets/images/karya_workshop_guru_1797998870659.jpg',
  },
];

export type ParsedVideo =
  | { kind: 'iframe'; embedUrl: string; provider: 'YouTube' | 'Vimeo' }
  | { kind: 'video'; src: string; provider: 'Video Langsung' }
  | null;

export function isSafeMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeMediaUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  return isSafeMediaUrl(trimmed) ? trimmed : '';
}

export function parseVideoSource(rawUrl?: string): ParsedVideo {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || !isSafeMediaUrl(trimmed)) return null;

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();

    // YouTube watch / shorts / embed / youtu.be
    if (host === 'youtu.be') {
      const id = url.pathname.replace('/', '').split('/')[0];
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return {
          kind: 'iframe',
          embedUrl: `https://www.youtube.com/embed/${id}`,
          provider: 'YouTube',
        };
      }
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = url.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{6,20}$/.test(vParam)) {
        return {
          kind: 'iframe',
          embedUrl: `https://www.youtube.com/embed/${vParam}`,
          provider: 'YouTube',
        };
      }
      const match = url.pathname.match(/\/(embed|shorts|live)\/([a-zA-Z0-9_-]{6,20})/);
      if (match?.[2]) {
        return {
          kind: 'iframe',
          embedUrl: `https://www.youtube.com/embed/${match[2]}`,
          provider: 'YouTube',
        };
      }
    }

    // Vimeo
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const match = url.pathname.match(/\/(?:video\/)?(\d+)/);
      if (match?.[1]) {
        return {
          kind: 'iframe',
          embedUrl: `https://player.vimeo.com/video/${match[1]}`,
          provider: 'Vimeo',
        };
      }
    }

    // Direct video files (.mp4, .webm, .ogg)
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url.pathname + url.search)) {
      return {
        kind: 'video',
        src: trimmed,
        provider: 'Video Langsung',
      };
    }
  } catch {
    return null;
  }

  return null;
}

export function getYoutubeThumbnail(rawUrl?: string): string | null {
  const parsed = parseVideoSource(rawUrl);
  if (!parsed || parsed.kind !== 'iframe' || parsed.provider !== 'YouTube') {
    return null;
  }
  const match = parsed.embedUrl.match(/\/embed\/([a-zA-Z0-9_-]+)/);
  return match?.[1] ? `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg` : null;
}
