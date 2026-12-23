import { FormEvent, useEffect, useState } from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import {
  Database,
  LogOut,
  Pencil,
  Plus,
  Save,
  ShieldAlert,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import {
  ExperienceItem,
  ProfileData,
  SKILL_CATEGORY_LABELS,
  SkillItem,
  WORK_CATEGORY_LABELS,
  WorkItem,
} from '../data/portfolioData';
import { BOOTSTRAP_ADMIN_EMAIL, auth, googleProvider } from '../lib/firebase';
import { BUILTIN_PHOTOS, parseVideoSource } from '../utils/media';
import {
  PortfolioSnapshot,
  deleteExperience,
  deleteSkill,
  deleteWork,
  saveExperience,
  saveProfile,
  saveSkill,
  saveWork,
  seedInitialContentToFirestore,
} from '../utils/portfolioService';

type AdminTab = 'profil' | 'karya' | 'keahlian' | 'pengalaman';

interface AdminPanelProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminSnapshot: PortfolioSnapshot;
  onRefreshAdmin: () => Promise<void>;
  onRefreshPublic: () => Promise<void>;
  onNotify: (message: string) => void;
}

function parseLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 10);
}

function VideoPreview({ url }: { url: string }) {
  const parsed = parseVideoSource(url);
  if (!url.trim()) return null;
  if (!parsed) {
    return (
      <p className="mt-2 text-xs text-[#B45309]">
        Format tautan video belum dikenali. Gunakan tautan YouTube, Vimeo, atau
        file langsung (.mp4 / .webm).
      </p>
    );
  }
  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-[#E4E4E7] bg-[#09090B]">
      <div className="aspect-video w-full">
        {parsed.kind === 'iframe' ? (
          <iframe
            src={parsed.embedUrl}
            title="Pratinjau video"
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <video
            src={parsed.src}
            controls
            preload="metadata"
            className="h-full w-full object-contain"
          />
        )}
      </div>
    </div>
  );
}

export function AdminPanel({
  open,
  onClose,
  user,
  authReady,
  isAdmin,
  adminSnapshot,
  onRefreshAdmin,
  onRefreshPublic,
  onNotify,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('profil');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Profile form state
  const [profileForm, setProfileForm] = useState<ProfileData>(adminSnapshot.profile);
  const [educationText, setEducationText] = useState(
    adminSnapshot.profile.education.join('\n')
  );

  // Work editor state
  const [editingWork, setEditingWork] = useState<(Omit<WorkItem, 'id'> & { id?: string }) | null>(null);
  const [workHighlightsText, setWorkHighlightsText] = useState('');

  // Skill editor state
  const [editingSkill, setEditingSkill] = useState<(Omit<SkillItem, 'id'> & { id?: string }) | null>(null);

  // Experience editor state
  const [editingExp, setEditingExp] = useState<(Omit<ExperienceItem, 'id'> & { id?: string }) | null>(null);
  const [expHighlightsText, setExpHighlightsText] = useState('');

  useEffect(() => {
    setProfileForm(adminSnapshot.profile);
    setEducationText(adminSnapshot.profile.education.join('\n'));
  }, [adminSnapshot.profile]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const hasEmptyCollections =
    !adminSnapshot.hasRemoteProfile ||
    !adminSnapshot.hasRemoteWorks ||
    !adminSnapshot.hasRemoteSkills ||
    !adminSnapshot.hasRemoteExperiences;

  const handleLogin = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Login error:', error);
      setErrorMsg('Gagal masuk dengan akun Google. Pastikan jendela pop-up tidak diblokir.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    try {
      await signOut(auth);
      setEditingWork(null);
      setEditingSkill(null);
      setEditingExp(null);
      onNotify('Anda telah keluar dari mode Admin.');
    } finally {
      setBusy(false);
    }
  };

  const handleSeedInitial = async () => {
    if (!user) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      await seedInitialContentToFirestore(user.uid);
      await onRefreshAdmin();
      await onRefreshPublic();
      onNotify('Seluruh data awal berhasil disalin ke database untuk diedit.');
    } catch (error) {
      console.error(error);
      setErrorMsg('Gagal mengimpor data awal ke database.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      await saveProfile(
        {
          ...profileForm,
          education: parseLines(educationText),
        },
        user.uid
      );
      await onRefreshAdmin();
      await onRefreshPublic();
      onNotify('Profil, foto, dan video utama berhasil disimpan.');
    } catch (error) {
      console.error(error);
      setErrorMsg('Gagal menyimpan profil. Pastikan seluruh kolom wajib terisi dengan benar.');
    } finally {
      setBusy(false);
    }
  };

  const startNewWork = () => {
    setEditingWork({
      title: '',
      category: 'pembelajaran',
      categoryLabel: WORK_CATEGORY_LABELS.pembelajaran,
      year: String(new Date().getFullYear()),
      issuerOrContext: 'SMK Negeri 12 Surabaya',
      summary: '',
      description: '',
      image: '',
      imageAlt: '',
      videoUrl: '',
      externalUrl: '',
      credentialCode: '',
      highlights: [],
      sortOrder: adminSnapshot.works.length + 1,
      published: true,
    });
    setWorkHighlightsText('');
    setErrorMsg(null);
  };

  const startEditWork = (item: WorkItem) => {
    setEditingWork({ ...item });
    setWorkHighlightsText(item.highlights.join('\n'));
    setErrorMsg(null);
  };

  const handleSaveWork = async (event: FormEvent) => {
    event.preventDefault();
    if (!user || !editingWork) return;
    if (!editingWork.title.trim() || !editingWork.summary.trim() || !editingWork.description.trim()) {
      setErrorMsg('Mohon lengkapi judul, ringkasan, dan deskripsi karya.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      await saveWork(
        {
          ...editingWork,
          highlights: parseLines(workHighlightsText),
        },
        user.uid
      );
      await onRefreshAdmin();
      await onRefreshPublic();
      setEditingWork(null);
      onNotify('Karya / media berhasil disimpan.');
    } catch (error) {
      console.error(error);
      setErrorMsg('Gagal menyimpan karya. Periksa panjang teks dan format URL.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteWork = async (id: string) => {
    setBusy(true);
    setErrorMsg(null);
    try {
      await deleteWork(id);
      await onRefreshAdmin();
      await onRefreshPublic();
      setConfirmDeleteId(null);
      onNotify('Karya berhasil dihapus.');
    } catch (error) {
      console.error(error);
      setErrorMsg('Gagal menghapus karya.');
    } finally {
      setBusy(false);
    }
  };

  const startNewSkill = () => {
    setEditingSkill({
      name: '',
      category: 'informatika',
      categoryLabel: SKILL_CATEGORY_LABELS.informatika,
      level: 85,
      levelText: 'Mahir',
      note: '',
      sortOrder: adminSnapshot.skills.length + 1,
      published: true,
    });
    setErrorMsg(null);
  };

  const handleSaveSkill = async (event: FormEvent) => {
    event.preventDefault();
    if (!user || !editingSkill) return;
    if (!editingSkill.name.trim()) {
      setErrorMsg('Nama keahlian wajib diisi.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      await saveSkill(editingSkill, user.uid);
      await onRefreshAdmin();
      await onRefreshPublic();
      setEditingSkill(null);
      onNotify('Data keahlian berhasil disimpan.');
    } catch (error) {
      console.error(error);
      setErrorMsg('Gagal menyimpan keahlian.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSkill = async (id: string) => {
    setBusy(true);
    try {
      await deleteSkill(id);
      await onRefreshAdmin();
      await onRefreshPublic();
      setConfirmDeleteId(null);
      onNotify('Keahlian berhasil dihapus.');
    } catch (error) {
      console.error(error);
      setErrorMsg('Gagal menghapus keahlian.');
    } finally {
      setBusy(false);
    }
  };

  const startNewExp = () => {
    setEditingExp({
      period: '2026 – Sekarang',
      role: '',
      institution: 'SMK Negeri 12 Surabaya',
      location: 'Surabaya',
      summary: '',
      highlights: [],
      sortOrder: 1,
      published: true,
    });
    setExpHighlightsText('');
    setErrorMsg(null);
  };

  const handleSaveExp = async (event: FormEvent) => {
    event.preventDefault();
    if (!user || !editingExp) return;
    if (!editingExp.role.trim() || !editingExp.institution.trim() || !editingExp.summary.trim()) {
      setErrorMsg('Jabatan, instansi, dan ringkasan wajib diisi.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      await saveExperience(
        {
          ...editingExp,
          highlights: parseLines(expHighlightsText),
        },
        user.uid
      );
      await onRefreshAdmin();
      await onRefreshPublic();
      setEditingExp(null);
      onNotify('Linimasa pengalaman berhasil disimpan.');
    } catch (error) {
      console.error(error);
      setErrorMsg('Gagal menyimpan pengalaman.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteExp = async (id: string) => {
    setBusy(true);
    try {
      await deleteExperience(id);
      await onRefreshAdmin();
      await onRefreshPublic();
      setConfirmDeleteId(null);
      onNotify('Pengalaman berhasil dihapus.');
    } catch (error) {
      console.error(error);
      setErrorMsg('Gagal menghapus pengalaman.');
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    'mt-1.5 h-10 w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 text-sm text-[#18181B] placeholder:text-[#A1A1AA] transition-colors focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15';
  const textareaClass =
    'mt-1.5 w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2.5 text-sm text-[#18181B] placeholder:text-[#A1A1AA] transition-colors focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#09090B]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-panel-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-4xl flex-col bg-white border-l border-[#E4E4E7]"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#E4E4E7] px-6 py-4">
          <div className="min-w-0">
            <h2
              id="admin-panel-title"
              className="font-display text-lg font-bold text-[#18181B]"
            >
              Menu Admin Portofolio
            </h2>
            {user && isAdmin && (
              <p className="truncate text-xs text-[#71717A]">{user.email}</p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                disabled={busy}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 text-xs font-medium text-[#3F3F46] transition-colors hover:border-[#18181B] hover:text-[#18181B] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel admin"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#18181B] transition-colors hover:bg-[#F4F4F5] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {!authReady ? (
            <div className="flex h-64 items-center justify-center text-sm text-[#71717A]">
              Memeriksa sesi masuk...
            </div>
          ) : !user ? (
            <div className="mx-auto max-w-md py-16 text-center">
              <p className="text-xs font-medium tracking-wide text-[#1D4ED8]">
                Akses Pengelola
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#18181B]">
                Masuk ke Panel Admin
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#52525B]">
                Gunakan akun Google resmi pengelola untuk menambah, mengedit,
                atau menghapus teks, foto, dan video konten portofolio.
              </p>
              <p className="mt-2 text-xs text-[#71717A]">
                Akun admin utama: {BOOTSTRAP_ADMIN_EMAIL}
              </p>
              {errorMsg && (
                <p role="alert" className="mt-4 text-xs font-medium text-[#B91C1C]">
                  {errorMsg}
                </p>
              )}
              <button
                type="button"
                onClick={handleLogin}
                disabled={busy}
                className="mt-7 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#1D4ED8] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60 cursor-pointer"
              >
                {busy ? 'Membuka login Google...' : 'Masuk dengan Google'}
              </button>
            </div>
          ) : !isAdmin ? (
            <div className="mx-auto max-w-md py-16 text-center">
              <ShieldAlert
                className="mx-auto h-9 w-9 text-[#B45309]"
                aria-hidden="true"
              />
              <h3 className="mt-4 font-display text-xl font-bold text-[#18181B]">
                Akses Dibatasi
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                Akun <span className="font-medium text-[#18181B]">{user.email}</span>{' '}
                tidak memiliki izin admin. Silakan keluar dan masuk menggunakan
                akun Google pengelola ({BOOTSTRAP_ADMIN_EMAIL}).
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Optional seed banner */}
              {hasEmptyCollections && (
                <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] p-4 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1E3A8A]">
                      Salin Konten Bawaan ke Database
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#1E40AF]">
                      Sebagian koleksi di database masih kosong. Impor data awal
                      sekali agar seluruh teks, foto, keahlian, dan pengalaman
                      bawaan langsung bisa Anda edit.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSeedInitial}
                    disabled={busy}
                    className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    <Database className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{busy ? 'Mengimpor...' : 'Impor Data Awal'}</span>
                  </button>
                </div>
              )}

              {/* Navigation Tabs */}
              <div
                role="tablist"
                aria-label="Tab pengelolaan konten"
                className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F4F4F5] p-1 w-fit"
              >
                {(
                  [
                    { id: 'profil', label: 'Profil & Video' },
                    { id: 'karya', label: 'Karya, Foto & Video' },
                    { id: 'keahlian', label: 'Keahlian' },
                    { id: 'pengalaman', label: 'Pengalaman' },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setErrorMsg(null);
                        setConfirmDeleteId(null);
                      }}
                      className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-white text-[#18181B]'
                          : 'text-[#52525B] hover:text-[#18181B]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-xs font-medium text-[#B91C1C]"
                >
                  {errorMsg}
                </p>
              )}

              {/* TAB 1: PROFIL & VIDEO */}
              {activeTab === 'profil' && (
                <form onSubmit={handleSaveProfile} className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-[#3F3F46]">
                        Nama Singkat (Header)
                      </label>
                      <input
                        type="text"
                        value={profileForm.name}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, name: e.target.value }))
                        }
                        className={inputClass}
                        maxLength={120}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#3F3F46]">
                        Nama Lengkap &amp; Gelar
                      </label>
                      <input
                        type="text"
                        value={profileForm.fullTitle}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, fullTitle: e.target.value }))
                        }
                        className={inputClass}
                        maxLength={120}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-[#3F3F46]">
                        Jabatan / Mata Pelajaran
                      </label>
                      <input
                        type="text"
                        value={profileForm.role}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, role: e.target.value }))
                        }
                        className={inputClass}
                        maxLength={160}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#3F3F46]">
                        Sekolah / Instansi
                      </label>
                      <input
                        type="text"
                        value={profileForm.school}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, school: e.target.value }))
                        }
                        className={inputClass}
                        maxLength={160}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-medium text-[#3F3F46]">
                        Lokasi
                      </label>
                      <input
                        type="text"
                        value={profileForm.location}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, location: e.target.value }))
                        }
                        className={inputClass}
                        maxLength={160}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#3F3F46]">
                        Email Resmi
                      </label>
                      <input
                        type="email"
                        value={profileForm.email}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, email: e.target.value }))
                        }
                        className={inputClass}
                        maxLength={160}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#3F3F46]">
                        Jam Konsultasi
                      </label>
                      <input
                        type="text"
                        value={profileForm.officeHours}
                        onChange={(e) =>
                          setProfileForm((p) => ({
                            ...p,
                            officeHours: e.target.value,
                          }))
                        }
                        className={inputClass}
                        maxLength={120}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#3F3F46]">
                      Teks Pembuka Kecil
                    </label>
                    <input
                      type="text"
                      value={profileForm.kicker}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, kicker: e.target.value }))
                      }
                      className={inputClass}
                      maxLength={120}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#3F3F46]">
                      Judul Utama (Headline)
                    </label>
                    <input
                      type="text"
                      value={profileForm.headline}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, headline: e.target.value }))
                      }
                      className={inputClass}
                      maxLength={200}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#3F3F46]">
                      Deskripsi Singkat / Biografi
                    </label>
                    <textarea
                      rows={3}
                      value={profileForm.bio}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, bio: e.target.value }))
                      }
                      className={textareaClass}
                      maxLength={1500}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#3F3F46]">
                      Filosofi Mengajar
                    </label>
                    <textarea
                      rows={2}
                      value={profileForm.philosophy}
                      onChange={(e) =>
                        setProfileForm((p) => ({
                          ...p,
                          philosophy: e.target.value,
                        }))
                      }
                      className={textareaClass}
                      maxLength={1000}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#3F3F46]">
                      Riwayat Pendidikan (1 baris per jenjang)
                    </label>
                    <textarea
                      rows={2}
                      value={educationText}
                      onChange={(e) => setEducationText(e.target.value)}
                      className={textareaClass}
                    />
                  </div>

                  {/* Photo URL + built-in picker */}
                  <div className="border-t border-[#E4E4E7] pt-5">
                    <label className="block text-xs font-semibold text-[#18181B]">
                      Foto Profil (URL HTTPS atau pilih dari galeri bawaan)
                    </label>
                    <input
                      type="text"
                      value={profileForm.portrait}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, portrait: e.target.value }))
                      }
                      placeholder="https://... atau /src/assets/images/..."
                      className={inputClass}
                      maxLength={1000}
                    />
                    <div className="mt-3 flex flex-wrap gap-2">
                      {BUILTIN_PHOTOS.map((photo) => (
                        <button
                          key={photo.url}
                          type="button"
                          onClick={() =>
                            setProfileForm((p) => ({ ...p, portrait: photo.url }))
                          }
                          className={`rounded-md border px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                            profileForm.portrait === photo.url
                              ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                              : 'border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#18181B]'
                          }`}
                        >
                          {photo.label}
                        </button>
                      ))}
                    </div>
                    {profileForm.portrait && (
                      <div className="mt-3 h-36 w-28 overflow-hidden rounded-xl border border-[#E4E4E7] bg-[#F4F4F5]">
                        <img
                          src={profileForm.portrait}
                          alt="Pratinjau foto profil"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    )}
                  </div>

                  {/* Intro Video URL */}
                  <div className="border-t border-[#E4E4E7] pt-5">
                    <label className="block text-xs font-semibold text-[#18181B]">
                      Video Perkenalan Profil (Opsional — YouTube, Vimeo, atau MP4)
                    </label>
                    <input
                      type="text"
                      value={profileForm.introVideoUrl ?? ''}
                      onChange={(e) =>
                        setProfileForm((p) => ({
                          ...p,
                          introVideoUrl: e.target.value,
                        }))
                      }
                      placeholder="https://www.youtube.com/watch?v=... atau https://.../video.mp4"
                      className={inputClass}
                      maxLength={1000}
                    />
                    <VideoPreview url={profileForm.introVideoUrl ?? ''} />
                  </div>

                  <div className="flex justify-end border-t border-[#E4E4E7] pt-5">
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60 cursor-pointer"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>{busy ? 'Menyimpan...' : 'Simpan Profil'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 2: KARYA, FOTO & VIDEO */}
              {activeTab === 'karya' && (
                <div className="space-y-5">
                  {editingWork ? (
                    <form onSubmit={handleSaveWork} className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-lg font-bold text-[#18181B]">
                          {editingWork.id ? 'Edit Karya / Media' : 'Tambah Karya / Foto / Video'}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setEditingWork(null)}
                          className="text-xs font-medium text-[#52525B] hover:text-[#18181B] cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-medium text-[#3F3F46]">
                            Judul Konten
                          </label>
                          <input
                            type="text"
                            value={editingWork.title}
                            onChange={(e) =>
                              setEditingWork((w) =>
                                w ? { ...w, title: e.target.value } : w
                              )
                            }
                            className={inputClass}
                            maxLength={160}
                            required
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-[#3F3F46]">
                              Kategori
                            </label>
                            <select
                              value={editingWork.category}
                              onChange={(e) => {
                                const cat = e.target.value as WorkItem['category'];
                                setEditingWork((w) =>
                                  w
                                    ? {
                                        ...w,
                                        category: cat,
                                        categoryLabel: WORK_CATEGORY_LABELS[cat],
                                      }
                                    : w
                                );
                              }}
                              className={inputClass}
                            >
                              <option value="pembelajaran">Media Pembelajaran</option>
                              <option value="proyek">Aplikasi</option>
                              <option value="website">Website</option>
                              <option value="video">Video</option>
                              <option value="sertifikat">Sertifikat</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-[#3F3F46]">
                              Tahun
                            </label>
                            <input
                              type="text"
                              value={editingWork.year}
                              onChange={(e) =>
                                setEditingWork((w) =>
                                  w ? { ...w, year: e.target.value } : w
                                )
                              }
                              className={inputClass}
                              maxLength={20}
                              required
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-medium text-[#3F3F46]">
                            Penerbit / Konteks
                          </label>
                          <input
                            type="text"
                            value={editingWork.issuerOrContext}
                            onChange={(e) =>
                              setEditingWork((w) =>
                                w ? { ...w, issuerOrContext: e.target.value } : w
                              )
                            }
                            className={inputClass}
                            maxLength={160}
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#3F3F46]">
                            Kode Sertifikat (opsional)
                          </label>
                          <input
                            type="text"
                            value={editingWork.credentialCode ?? ''}
                            onChange={(e) =>
                              setEditingWork((w) =>
                                w ? { ...w, credentialCode: e.target.value } : w
                              )
                            }
                            placeholder="SERDIK / INF-2026-..."
                            className={inputClass}
                            maxLength={120}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#3F3F46]">
                          Ringkasan Singkat (tampil di kartu)
                        </label>
                        <textarea
                          rows={2}
                          value={editingWork.summary}
                          onChange={(e) =>
                            setEditingWork((w) =>
                              w ? { ...w, summary: e.target.value } : w
                            )
                          }
                          className={textareaClass}
                          maxLength={400}
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#3F3F46]">
                          Deskripsi Lengkap (tampil di detail)
                        </label>
                        <textarea
                          rows={3}
                          value={editingWork.description}
                          onChange={(e) =>
                            setEditingWork((w) =>
                              w ? { ...w, description: e.target.value } : w
                            )
                          }
                          className={textareaClass}
                          maxLength={2500}
                          required
                        />
                      </div>

                      {/* Photo URL */}
                      <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4">
                        <label className="block text-xs font-semibold text-[#18181B]">
                          Foto / Gambar Sampul (URL HTTPS)
                        </label>
                        <input
                          type="text"
                          value={editingWork.image ?? ''}
                          onChange={(e) =>
                            setEditingWork((w) =>
                              w ? { ...w, image: e.target.value } : w
                            )
                          }
                          placeholder="https://... atau pilih foto bawaan di bawah"
                          className={inputClass}
                          maxLength={1000}
                        />
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {BUILTIN_PHOTOS.map((photo) => (
                            <button
                              key={photo.url}
                              type="button"
                              onClick={() =>
                                setEditingWork((w) =>
                                  w
                                    ? {
                                        ...w,
                                        image: photo.url,
                                        imageAlt: photo.label,
                                      }
                                    : w
                                )
                              }
                              className="rounded border border-[#E4E4E7] bg-white px-2 py-1 text-[11px] text-[#52525B] hover:border-[#18181B] cursor-pointer"
                            >
                              {photo.label}
                            </button>
                          ))}
                        </div>
                        {editingWork.image && (
                          <div className="mt-3 aspect-[4/3] w-44 overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#F4F4F5]">
                            <img
                              src={editingWork.image}
                              alt="Pratinjau foto karya"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          </div>
                        )}
                      </div>

                      {/* Video URL */}
                      <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4">
                        <label className="block text-xs font-semibold text-[#18181B]">
                          Tautan Video (Opsional — YouTube, Vimeo, atau MP4)
                        </label>
                        <input
                          type="text"
                          value={editingWork.videoUrl ?? ''}
                          onChange={(e) =>
                            setEditingWork((w) =>
                              w ? { ...w, videoUrl: e.target.value } : w
                            )
                          }
                          placeholder="https://www.youtube.com/watch?v=... atau https://.../video.mp4"
                          className={inputClass}
                          maxLength={1000}
                        />
                        <VideoPreview url={editingWork.videoUrl ?? ''} />
                      </div>

                      {/* External Work URL */}
                      <div>
                        <label className="block text-xs font-medium text-[#3F3F46]">
                          Tautan Karya / Website (Opsional — URL HTTPS)
                        </label>
                        <input
                          type="text"
                          value={editingWork.externalUrl ?? ''}
                          onChange={(e) =>
                            setEditingWork((w) =>
                              w ? { ...w, externalUrl: e.target.value } : w
                            )
                          }
                          placeholder="https://budh1sant.github.io/... atau https://..."
                          className={inputClass}
                          maxLength={1000}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#3F3F46]">
                          Poin Utama (1 poin per baris, maks. 10)
                        </label>
                        <textarea
                          rows={3}
                          value={workHighlightsText}
                          onChange={(e) => setWorkHighlightsText(e.target.value)}
                          className={textareaClass}
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E4E7] pt-4">
                        <div className="flex items-center gap-5">
                          <label className="flex items-center gap-2 text-xs font-medium text-[#3F3F46]">
                            <input
                              type="checkbox"
                              checked={editingWork.published !== false}
                              onChange={(e) =>
                                setEditingWork((w) =>
                                  w ? { ...w, published: e.target.checked } : w
                                )
                              }
                              className="h-4 w-4 accent-[#1D4ED8]"
                            />
                            Tampilkan ke publik
                          </label>
                          <label className="flex items-center gap-2 text-xs font-medium text-[#3F3F46]">
                            <span>Urutan:</span>
                            <input
                              type="number"
                              min={0}
                              max={999}
                              value={editingWork.sortOrder ?? 1}
                              onChange={(e) =>
                                setEditingWork((w) =>
                                  w
                                    ? { ...w, sortOrder: Number(e.target.value) }
                                    : w
                                )
                              }
                              className="h-8 w-16 rounded-md border border-[#E4E4E7] bg-white px-2 text-xs tabular-nums"
                            />
                          </label>
                        </div>

                        <button
                          type="submit"
                          disabled={busy}
                          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60 cursor-pointer"
                        >
                          <Save className="h-4 w-4" aria-hidden="true" />
                          <span>{busy ? 'Menyimpan...' : 'Simpan Karya'}</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-xs text-[#71717A] tabular-nums">
                          {adminSnapshot.works.length} item tersimpan di database
                        </p>
                        <button
                          type="button"
                          onClick={startNewWork}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1E40AF] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Tambah Karya / Video</span>
                        </button>
                      </div>

                      {adminSnapshot.works.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[#D4D4D8] p-8 text-center text-sm text-[#71717A]">
                          Belum ada karya di database. Klik &ldquo;Impor Data
                          Awal&rdquo; di atas atau &ldquo;Tambah Karya / Video&rdquo;.
                        </div>
                      ) : (
                        <div className="divide-y divide-[#E4E4E7] rounded-xl border border-[#E4E4E7]">
                          {adminSnapshot.works.map((work) => (
                            <div
                              key={work.id}
                              className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2 text-xs text-[#71717A]">
                                  <span>{work.categoryLabel}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono tabular-nums">
                                    {work.year}
                                  </span>
                                  {work.videoUrl && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="inline-flex items-center gap-1 text-[#1D4ED8]">
                                        <Video className="h-3 w-3" />
                                        Video
                                      </span>
                                    </>
                                  )}
                                  {work.published === false && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-[#B45309]">Draf</span>
                                    </>
                                  )}
                                </div>
                                <p className="mt-1 truncate text-sm font-semibold text-[#18181B]">
                                  {work.title}
                                </p>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => startEditWork(work)}
                                  className="inline-flex h-8 items-center gap-1 rounded-md border border-[#E4E4E7] bg-white px-2.5 text-xs font-medium text-[#3F3F46] hover:border-[#18181B] cursor-pointer"
                                >
                                  <Pencil className="h-3 w-3" />
                                  Edit
                                </button>
                                {confirmDeleteId === work.id ? (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteWork(work.id)}
                                    disabled={busy}
                                    className="inline-flex h-8 items-center rounded-md bg-[#DC2626] px-2.5 text-xs font-medium text-white cursor-pointer"
                                  >
                                    Yakin Hapus
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(work.id)}
                                    aria-label={`Hapus ${work.title}`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-[#71717A] hover:border-[#DC2626] hover:text-[#DC2626] cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* TAB 3: KEAHLIAN */}
              {activeTab === 'keahlian' && (
                <div className="space-y-5">
                  {editingSkill ? (
                    <form onSubmit={handleSaveSkill} className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-lg font-bold text-[#18181B]">
                          {editingSkill.id ? 'Edit Keahlian' : 'Tambah Keahlian'}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setEditingSkill(null)}
                          className="text-xs font-medium text-[#52525B] hover:text-[#18181B] cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-medium text-[#3F3F46]">
                            Nama Keahlian
                          </label>
                          <input
                            type="text"
                            value={editingSkill.name}
                            onChange={(e) =>
                              setEditingSkill((s) =>
                                s ? { ...s, name: e.target.value } : s
                              )
                            }
                            className={inputClass}
                            maxLength={140}
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#3F3F46]">
                            Kategori
                          </label>
                          <select
                            value={editingSkill.category}
                            onChange={(e) => {
                              const cat = e.target.value as SkillItem['category'];
                              setEditingSkill((s) =>
                                s
                                  ? {
                                      ...s,
                                      category: cat,
                                      categoryLabel: SKILL_CATEGORY_LABELS[cat],
                                    }
                                  : s
                              );
                            }}
                            className={inputClass}
                          >
                            <option value="informatika">Informatika</option>
                            <option value="kka">KKA &amp; AI</option>
                            <option value="pedagogi">Pedagogi</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-medium text-[#3F3F46]">
                            Tingkat Penguasaan: {editingSkill.level}%
                          </label>
                          <input
                            type="range"
                            min={10}
                            max={100}
                            value={editingSkill.level}
                            onChange={(e) =>
                              setEditingSkill((s) =>
                                s ? { ...s, level: Number(e.target.value) } : s
                              )
                            }
                            className="mt-3 w-full accent-[#1D4ED8]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#3F3F46]">
                            Label Tingkat
                          </label>
                          <input
                            type="text"
                            value={editingSkill.levelText}
                            onChange={(e) =>
                              setEditingSkill((s) =>
                                s ? { ...s, levelText: e.target.value } : s
                              )
                            }
                            placeholder="Ahli / Mahir / Terampil"
                            className={inputClass}
                            maxLength={40}
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#3F3F46]">
                          Keterangan Singkat
                        </label>
                        <input
                          type="text"
                          value={editingSkill.note}
                          onChange={(e) =>
                            setEditingSkill((s) =>
                              s ? { ...s, note: e.target.value } : s
                            )
                          }
                          className={inputClass}
                          maxLength={300}
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E4E7] pt-4">
                        <label className="flex items-center gap-2 text-xs font-medium text-[#3F3F46]">
                          <input
                            type="checkbox"
                            checked={editingSkill.published !== false}
                            onChange={(e) =>
                              setEditingSkill((s) =>
                                s ? { ...s, published: e.target.checked } : s
                              )
                            }
                            className="h-4 w-4 accent-[#1D4ED8]"
                          />
                          Tampilkan ke publik
                        </label>
                        <button
                          type="submit"
                          disabled={busy}
                          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2 text-sm font-medium text-white hover:bg-[#1E40AF] disabled:opacity-60 cursor-pointer"
                        >
                          <Save className="h-4 w-4" />
                          <span>{busy ? 'Menyimpan...' : 'Simpan Keahlian'}</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-[#71717A] tabular-nums">
                          {adminSnapshot.skills.length} keahlian tersimpan
                        </p>
                        <button
                          type="button"
                          onClick={startNewSkill}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Tambah Keahlian</span>
                        </button>
                      </div>

                      {adminSnapshot.skills.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[#D4D4D8] p-8 text-center text-sm text-[#71717A]">
                          Belum ada keahlian di database.
                        </div>
                      ) : (
                        <div className="divide-y divide-[#E4E4E7] rounded-xl border border-[#E4E4E7]">
                          {adminSnapshot.skills.map((skill) => (
                            <div
                              key={skill.id}
                              className="flex items-center justify-between gap-3 p-4"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-[#18181B]">
                                  {skill.name}
                                </p>
                                <p className="mt-0.5 text-xs text-[#71717A] tabular-nums">
                                  {skill.categoryLabel} · {skill.level}% · {skill.levelText}
                                  {skill.published === false ? ' · Draf' : ''}
                                </p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setEditingSkill({ ...skill })}
                                  className="inline-flex h-8 items-center gap-1 rounded-md border border-[#E4E4E7] bg-white px-2.5 text-xs font-medium text-[#3F3F46] hover:border-[#18181B] cursor-pointer"
                                >
                                  <Pencil className="h-3 w-3" />
                                  Edit
                                </button>
                                {confirmDeleteId === skill.id ? (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteSkill(skill.id)}
                                    disabled={busy}
                                    className="inline-flex h-8 items-center rounded-md bg-[#DC2626] px-2.5 text-xs font-medium text-white cursor-pointer"
                                  >
                                    Yakin Hapus
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(skill.id)}
                                    aria-label={`Hapus ${skill.name}`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-[#71717A] hover:border-[#DC2626] hover:text-[#DC2626] cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* TAB 4: PENGALAMAN */}
              {activeTab === 'pengalaman' && (
                <div className="space-y-5">
                  {editingExp ? (
                    <form onSubmit={handleSaveExp} className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-lg font-bold text-[#18181B]">
                          {editingExp.id ? 'Edit Pengalaman' : 'Tambah Pengalaman'}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setEditingExp(null)}
                          className="text-xs font-medium text-[#52525B] hover:text-[#18181B] cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-medium text-[#3F3F46]">
                            Jabatan / Peran
                          </label>
                          <input
                            type="text"
                            value={editingExp.role}
                            onChange={(e) =>
                              setEditingExp((x) =>
                                x ? { ...x, role: e.target.value } : x
                              )
                            }
                            className={inputClass}
                            maxLength={160}
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#3F3F46]">
                            Periode
                          </label>
                          <input
                            type="text"
                            value={editingExp.period}
                            onChange={(e) =>
                              setEditingExp((x) =>
                                x ? { ...x, period: e.target.value } : x
                              )
                            }
                            placeholder="2025 – Sekarang"
                            className={inputClass}
                            maxLength={80}
                            required
                          />
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-medium text-[#3F3F46]">
                            Instansi / Sekolah
                          </label>
                          <input
                            type="text"
                            value={editingExp.institution}
                            onChange={(e) =>
                              setEditingExp((x) =>
                                x ? { ...x, institution: e.target.value } : x
                              )
                            }
                            className={inputClass}
                            maxLength={160}
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#3F3F46]">
                            Kota / Lokasi
                          </label>
                          <input
                            type="text"
                            value={editingExp.location}
                            onChange={(e) =>
                              setEditingExp((x) =>
                                x ? { ...x, location: e.target.value } : x
                              )
                            }
                            className={inputClass}
                            maxLength={120}
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#3F3F46]">
                          Ringkasan Tugas
                        </label>
                        <textarea
                          rows={2}
                          value={editingExp.summary}
                          onChange={(e) =>
                            setEditingExp((x) =>
                              x ? { ...x, summary: e.target.value } : x
                            )
                          }
                          className={textareaClass}
                          maxLength={600}
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#3F3F46]">
                          Poin Pencapaian (1 baris per poin)
                        </label>
                        <textarea
                          rows={3}
                          value={expHighlightsText}
                          onChange={(e) => setExpHighlightsText(e.target.value)}
                          className={textareaClass}
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E4E7] pt-4">
                        <div className="flex items-center gap-5">
                          <label className="flex items-center gap-2 text-xs font-medium text-[#3F3F46]">
                            <input
                              type="checkbox"
                              checked={editingExp.published !== false}
                              onChange={(e) =>
                                setEditingExp((x) =>
                                  x ? { ...x, published: e.target.checked } : x
                                )
                              }
                              className="h-4 w-4 accent-[#1D4ED8]"
                            />
                            Tampilkan ke publik
                          </label>
                          <label className="flex items-center gap-2 text-xs font-medium text-[#3F3F46]">
                            <span>Urutan:</span>
                            <input
                              type="number"
                              min={0}
                              max={999}
                              value={editingExp.sortOrder ?? 1}
                              onChange={(e) =>
                                setEditingExp((x) =>
                                  x ? { ...x, sortOrder: Number(e.target.value) } : x
                                )
                              }
                              className="h-8 w-16 rounded-md border border-[#E4E4E7] bg-white px-2 text-xs tabular-nums"
                            />
                          </label>
                        </div>

                        <button
                          type="submit"
                          disabled={busy}
                          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2 text-sm font-medium text-white hover:bg-[#1E40AF] disabled:opacity-60 cursor-pointer"
                        >
                          <Save className="h-4 w-4" />
                          <span>{busy ? 'Menyimpan...' : 'Simpan Pengalaman'}</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-[#71717A] tabular-nums">
                          {adminSnapshot.experiences.length} pengalaman tersimpan
                        </p>
                        <button
                          type="button"
                          onClick={startNewExp}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Tambah Pengalaman</span>
                        </button>
                      </div>

                      {adminSnapshot.experiences.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[#D4D4D8] p-8 text-center text-sm text-[#71717A]">
                          Belum ada pengalaman di database.
                        </div>
                      ) : (
                        <div className="divide-y divide-[#E4E4E7] rounded-xl border border-[#E4E4E7]">
                          {adminSnapshot.experiences.map((exp) => (
                            <div
                              key={exp.id}
                              className="flex items-center justify-between gap-3 p-4"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-[#18181B]">
                                  {exp.role}
                                </p>
                                <p className="mt-0.5 text-xs text-[#71717A] tabular-nums">
                                  {exp.period} · {exp.institution}
                                  {exp.published === false ? ' · Draf' : ''}
                                </p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingExp({ ...exp });
                                    setExpHighlightsText(exp.highlights.join('\n'));
                                  }}
                                  className="inline-flex h-8 items-center gap-1 rounded-md border border-[#E4E4E7] bg-white px-2.5 text-xs font-medium text-[#3F3F46] hover:border-[#18181B] cursor-pointer"
                                >
                                  <Pencil className="h-3 w-3" />
                                  Edit
                                </button>
                                {confirmDeleteId === exp.id ? (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteExp(exp.id)}
                                    disabled={busy}
                                    className="inline-flex h-8 items-center rounded-md bg-[#DC2626] px-2.5 text-xs font-medium text-white cursor-pointer"
                                  >
                                    Yakin Hapus
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(exp.id)}
                                    aria-label={`Hapus ${exp.role}`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-[#71717A] hover:border-[#DC2626] hover:text-[#DC2626] cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
