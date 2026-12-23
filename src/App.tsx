/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { Check } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { SkillsSection } from './components/SkillsSection';
import { ExperienceSection } from './components/ExperienceSection';
import { WorksSection } from './components/WorksSection';
import { ContactSection } from './components/ContactSection';
import { AdminPanel } from './components/AdminPanel';
import {
  EXPERIENCE_DATA,
  NAV_ITEMS,
  NavSectionId,
  PROFILE_DATA,
  SKILLS_DATA,
  WORKS_DATA,
} from './data/portfolioData';
import { auth, testConnection } from './lib/firebase';
import { downloadCvPdf } from './utils/downloadCv';
import {
  PortfolioSnapshot,
  checkUserIsAdmin,
  fetchAdminPortfolio,
  fetchPublicPortfolio,
} from './utils/portfolioService';

const DEFAULT_SNAPSHOT: PortfolioSnapshot = {
  profile: PROFILE_DATA,
  works: WORKS_DATA,
  skills: SKILLS_DATA,
  experiences: EXPERIENCE_DATA,
  hasRemoteProfile: false,
  hasRemoteWorks: false,
  hasRemoteSkills: false,
  hasRemoteExperiences: false,
};

const EMPTY_ADMIN_SNAPSHOT: PortfolioSnapshot = {
  profile: PROFILE_DATA,
  works: [],
  skills: [],
  experiences: [],
  hasRemoteProfile: false,
  hasRemoteWorks: false,
  hasRemoteSkills: false,
  hasRemoteExperiences: false,
};

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSectionId>('profil');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [publicSnapshot, setPublicSnapshot] = useState<PortfolioSnapshot>(DEFAULT_SNAPSHOT);
  const [adminSnapshot, setAdminSnapshot] = useState<PortfolioSnapshot>(EMPTY_ADMIN_SNAPSHOT);

  const [adminOpen, setAdminOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  const refreshPublic = useCallback(async () => {
    const snap = await fetchPublicPortfolio();
    setPublicSnapshot(snap);
  }, []);

  const refreshAdmin = useCallback(async () => {
    const snap = await fetchAdminPortfolio();
    setAdminSnapshot(snap);
  }, []);

  useEffect(() => {
    testConnection();
    refreshPublic();
  }, [refreshPublic]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const allowed = await checkUserIsAdmin(
            nextUser.uid,
            nextUser.email,
            nextUser.emailVerified
          );
          setIsAdmin(allowed);
          if (allowed) {
            await refreshAdmin();
          } else {
            setAdminSnapshot(EMPTY_ADMIN_SNAPSHOT);
          }
        } catch {
          setIsAdmin(false);
          setAdminSnapshot(EMPTY_ADMIN_SNAPSHOT);
        }
      } else {
        setIsAdmin(false);
        setAdminSnapshot(EMPTY_ADMIN_SNAPSHOT);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [refreshAdmin]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          setActiveSection(visible[0].target.id as NavSectionId);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.35, 0.6],
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const handleDownloadCv = useCallback(() => {
    downloadCvPdf({
      profile: publicSnapshot.profile,
      skills: publicSnapshot.skills,
      experiences: publicSnapshot.experiences,
      works: publicSnapshot.works,
    });
    showToast(`CV ${publicSnapshot.profile.fullTitle} (PDF) berhasil diunduh.`);
  }, [publicSnapshot, showToast]);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#18181B]">
      <Navbar
        profile={publicSnapshot.profile}
        activeSection={activeSection}
        isAdmin={isAdmin}
        onDownloadCv={handleDownloadCv}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <main>
        <HeroSection
          profile={publicSnapshot.profile}
          onDownloadCv={handleDownloadCv}
        />
        <SkillsSection skills={publicSnapshot.skills} />
        <ExperienceSection experiences={publicSnapshot.experiences} />
        <WorksSection works={publicSnapshot.works} />
        <ContactSection
          profile={publicSnapshot.profile}
          onDownloadCv={handleDownloadCv}
          onOpenAdmin={() => setAdminOpen(true)}
          onNotify={showToast}
        />
      </main>

      <AdminPanel
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        user={user}
        authReady={authReady}
        isAdmin={isAdmin}
        adminSnapshot={adminSnapshot}
        onRefreshAdmin={refreshAdmin}
        onRefreshPublic={refreshPublic}
        onNotify={showToast}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl bg-[#18181B] px-4 py-3 text-sm font-medium text-white shadow-lg"
        >
          <Check className="h-4 w-4 text-[#93C5FD] shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
