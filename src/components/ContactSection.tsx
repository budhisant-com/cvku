import { FormEvent, useState } from 'react';
import {
  ArrowUp,
  Check,
  Clock,
  Copy,
  Download,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import { NAV_ITEMS, ProfileData } from '../data/portfolioData';

interface ContactSectionProps {
  profile: ProfileData;
  onDownloadCv: () => void;
  onOpenAdmin: () => void;
  onNotify: (message: string) => void;
}

export function ContactSection({
  profile,
  onDownloadCv,
  onOpenAdmin,
  onNotify,
}: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      onNotify('Alamat email berhasil disalin.');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      onNotify('Salin manual: ' + profile.email);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Mohon lengkapi nama, alamat email, dan isi pesan Anda.');
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      setError('Format alamat email belum sesuai.');
      return;
    }

    setError(null);
    setSubmitted(true);
    onNotify('Pesan siap dikirim melalui aplikasi email atau dicatat.');
  };

  const mailtoHref = `mailto:${profile.email}?subject=${encodeURIComponent(
    subject.trim() || `Kolaborasi / Pertanyaan dari ${name.trim() || 'Pengunjung'}`
  )}&body=${encodeURIComponent(
    `Halo Pak ${profile.fullTitle},\n\n${message.trim()}\n\nSalam,\n${name.trim()}\n${email.trim()}`
  )}`;

  const handleReset = () => {
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    setSubmitted(false);
    setError(null);
  };

  return (
    <>
      <section
        id="kontak"
        className="bg-[#FAFAFA]"
        aria-labelledby="kontak-heading"
      >
        <div className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium tracking-wide text-[#1D4ED8]">
                Hubungi &amp; Kolaborasi
              </p>
              <h2
                id="kontak-heading"
                className="mt-2 font-display text-3xl font-bold tracking-tight text-[#18181B] sm:text-4xl"
              >
                Kontak
              </h2>
              <p className="mt-4 max-w-[44ch] text-[15px] leading-relaxed text-[#52525B]">
                Terbuka untuk diskusi kurikulum Informatika dan KKA, undangan
                lokakarya guru, kolaborasi proyek siswa, maupun bimbingan
                akademik.
              </p>

              <dl className="mt-9 space-y-6 border-t border-[#E4E4E7] pt-8 text-sm">
                <div className="flex items-start gap-3.5">
                  <Mail
                    className="mt-0.5 h-4 w-4 text-[#1D4ED8] shrink-0"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <dt className="text-xs text-[#71717A]">Email Resmi</dt>
                    <dd className="mt-1 flex flex-wrap items-center gap-2">
                      <a
                        href={`mailto:${profile.email}`}
                        className="break-all font-medium text-[#18181B] hover:text-[#1D4ED8] transition-colors"
                      >
                        {profile.email}
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-xs font-medium text-[#3F3F46] transition-colors hover:border-[#18181B] hover:text-[#18181B] cursor-pointer"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3 w-3 text-[#1D4ED8]" />
                            <span>Disalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MapPin
                    className="mt-0.5 h-4 w-4 text-[#1D4ED8] shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-xs text-[#71717A]">Instansi &amp; Lokasi</dt>
                    <dd className="mt-1 font-medium text-[#18181B]">
                      {profile.school}
                    </dd>
                    <dd className="text-xs text-[#52525B]">{profile.location}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Clock
                    className="mt-0.5 h-4 w-4 text-[#1D4ED8] shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-xs text-[#71717A]">Jam Konsultasi</dt>
                    <dd className="mt-1 font-medium text-[#18181B]">
                      {profile.officeHours}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="mt-9">
                <button
                  type="button"
                  onClick={onDownloadCv}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#D4D4D8] bg-white px-5 py-2.5 text-sm font-medium text-[#18181B] transition-colors hover:border-[#18181B] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Unduh CV Lengkap (PDF)</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 sm:p-8 lg:p-10">
                {submitted ? (
                  <div className="py-6">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#1D4ED8]/10 text-[#1D4ED8]">
                      <Check className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-5 font-display text-2xl font-bold text-[#18181B]">
                      Pesan Siap Dikirim
                    </h3>
                    <p className="mt-2.5 max-w-[52ch] text-sm leading-relaxed text-[#52525B]">
                      Terima kasih,{' '}
                      <span className="font-medium text-[#18181B]">{name}</span>.
                      Pesan Anda telah disusun. Silakan lanjutkan pengiriman
                      melalui aplikasi email Anda untuk langsung terhubung ke{' '}
                      <span className="font-medium text-[#18181B]">
                        {profile.email}
                      </span>
                      .
                    </p>

                    <div className="mt-7 flex flex-wrap items-center gap-3">
                      <a
                        href={mailtoHref}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF]"
                      >
                        <Send className="h-4 w-4" aria-hidden="true" />
                        <span>Kirim via Email</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#E4E4E7] bg-white px-5 py-2.5 text-sm font-medium text-[#18181B] transition-colors hover:border-[#18181B] cursor-pointer"
                      >
                        Tulis Pesan Baru
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-medium text-[#3F3F46]"
                        >
                          Nama Lengkap
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={name}
                          onChange={(event) => setName(event.target.value)}
                          placeholder="Contoh: Rina Wijaya"
                          className="mt-2 h-11 w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 text-sm text-[#18181B] placeholder:text-[#A1A1AA] transition-colors focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-medium text-[#3F3F46]"
                        >
                          Alamat Email
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(event) => setEmail(event.target.value)}
                          placeholder="nama@sekolah.sch.id"
                          className="mt-2 h-11 w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 text-sm text-[#18181B] placeholder:text-[#A1A1AA] transition-colors focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-xs font-medium text-[#3F3F46]"
                      >
                        Perihal (opsional)
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        value={subject}
                        onChange={(event) => setSubject(event.target.value)}
                        placeholder="Diskusi modul ajar KKA / undangan narasumber"
                        className="mt-2 h-11 w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 text-sm text-[#18181B] placeholder:text-[#A1A1AA] transition-colors focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-medium text-[#3F3F46]"
                      >
                        Pesan
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        placeholder="Tuliskan pesan, kebutuhan kolaborasi, atau pertanyaan Anda..."
                        className="mt-2 w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-3 text-sm text-[#18181B] placeholder:text-[#A1A1AA] transition-colors focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                      />
                    </div>

                    {error && (
                      <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                        {error}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                      <p className="text-xs text-[#71717A]">
                        Respon rata-rata dalam 1–2 hari kerja.
                      </p>
                      <button
                        type="submit"
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
                      >
                        <Send className="h-4 w-4" aria-hidden="true" />
                        <span>Kirim Pesan</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#E4E4E7] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-10 md:flex-row md:items-center lg:px-8">
          <div>
            <p className="font-display text-sm font-semibold text-[#18181B]">
              {profile.fullTitle}
            </p>
            <p className="mt-1 text-xs text-[#71717A]">
              © 2026 {profile.name} · Guru Informatika &amp; KKA
            </p>
          </div>

          <nav
            aria-label="Navigasi bawah"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#52525B]"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className="transition-colors hover:text-[#18181B] whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={onOpenAdmin}
              className="transition-colors hover:text-[#1D4ED8] whitespace-nowrap cursor-pointer"
            >
              Admin
            </button>
          </nav>

          <a
            href="#profil"
            aria-label="Kembali ke atas"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] text-[#3F3F46] transition-colors hover:border-[#18181B] hover:text-[#18181B]"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </footer>
    </>
  );
}
