import { useEffect, useState } from 'react';
import { Download, Menu, Settings2, X } from 'lucide-react';
import { NAV_ITEMS, NavSectionId, ProfileData } from '../data/portfolioData';

interface NavbarProps {
  profile: ProfileData;
  activeSection: NavSectionId;
  isAdmin: boolean;
  onDownloadCv: () => void;
  onOpenAdmin: () => void;
}

export function Navbar({
  profile,
  activeSection,
  isAdmin,
  onDownloadCv,
  onOpenAdmin,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#FAFAFA]/92 backdrop-blur-md border-b border-[#E4E4E7]'
          : 'bg-[#FAFAFA] border-b border-[#E4E4E7]/70'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6 lg:px-8">
        {/* Zone 1: Single wordmark */}
        <a
          href="#profil"
          className="font-display text-lg font-semibold tracking-tight text-[#18181B] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 rounded-sm"
        >
          {profile.name}
        </a>

        {/* Zone 2: 5 section links + Admin menu */}
        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 rounded-sm ${
                  isActive
                    ? 'text-[#1D4ED8]'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#1D4ED8] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}

          <button
            type="button"
            onClick={onOpenAdmin}
            className={`inline-flex items-center gap-1.5 py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 rounded-sm ${
              isAdmin
                ? 'text-[#1D4ED8]'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Admin</span>
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onDownloadCv}
            className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-[#18181B] px-4 py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#1D4ED8] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Unduh CV</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#18181B] md:hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <div className="border-t border-[#E4E4E7] bg-white md:hidden">
          <nav
            aria-label="Navigasi seluler"
            className="mx-auto flex max-w-6xl flex-col px-6 py-4"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex min-h-[44px] items-center border-b border-[#F4F4F5] text-sm font-medium transition-colors ${
                    isActive ? 'text-[#1D4ED8]' : 'text-[#3F3F46] hover:text-[#18181B]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenAdmin();
              }}
              className="flex min-h-[44px] items-center gap-2 border-b border-[#F4F4F5] text-left text-sm font-medium text-[#1D4ED8] cursor-pointer"
            >
              <Settings2 className="h-4 w-4" aria-hidden="true" />
              <span>Menu Admin</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onDownloadCv();
              }}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#18181B] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Unduh CV (PDF)</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
