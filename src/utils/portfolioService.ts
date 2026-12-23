import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  EXPERIENCE_DATA,
  ExperienceItem,
  PROFILE_DATA,
  ProfileData,
  SKILL_CATEGORY_LABELS,
  SKILLS_DATA,
  SkillItem,
  WORK_CATEGORY_LABELS,
  WORKS_DATA,
  WorkItem,
} from '../data/portfolioData';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  OperationType,
  db,
  handleFirestoreError,
} from '../lib/firebase';
import { sanitizeMediaUrl } from './media';

const MAX_ITEMS_PER_COLLECTION = 80;

const PROFILE_DOC_PATH = 'portfolioProfile';
const WORKS_PATH = 'portfolioWorks';
const SKILLS_PATH = 'portfolioSkills';
const EXPERIENCES_PATH = 'portfolioExperiences';
const ADMINS_PATH = 'admins';

function clip(value: string | undefined, maxLen: number): string {
  return (value ?? '').trim().slice(0, maxLen);
}

function sanitizeStringList(items: string[] | undefined, maxItems = 10, maxLen = 400): string[] {
  return (items ?? [])
    .map((entry) => entry.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function makeDocId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${randomPart}`;
}

export async function checkUserIsAdmin(
  uid: string,
  email: string | null | undefined,
  emailVerified: boolean
): Promise<boolean> {
  if (!emailVerified) return false;
  if (email && email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, ADMINS_PATH, uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${ADMINS_PATH}/${uid}`);
  }
}

export interface PortfolioSnapshot {
  profile: ProfileData;
  works: WorkItem[];
  skills: SkillItem[];
  experiences: ExperienceItem[];
  hasRemoteProfile: boolean;
  hasRemoteWorks: boolean;
  hasRemoteSkills: boolean;
  hasRemoteExperiences: boolean;
}

function sortByOrder<T extends { sortOrder?: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
}

export async function fetchPublicPortfolio(): Promise<PortfolioSnapshot> {
  let profile = PROFILE_DATA;
  let works = WORKS_DATA;
  let skills = SKILLS_DATA;
  let experiences = EXPERIENCE_DATA;
  let hasRemoteProfile = false;
  let hasRemoteWorks = false;
  let hasRemoteSkills = false;
  let hasRemoteExperiences = false;

  try {
    const profileSnap = await getDoc(doc(db, PROFILE_DOC_PATH, 'main'));
    if (profileSnap.exists()) {
      const d = profileSnap.data();
      profile = {
        name: String(d.name ?? PROFILE_DATA.name),
        fullTitle: String(d.fullTitle ?? PROFILE_DATA.fullTitle),
        role: String(d.role ?? PROFILE_DATA.role),
        school: String(d.school ?? PROFILE_DATA.school),
        location: String(d.location ?? PROFILE_DATA.location),
        email: String(d.email ?? PROFILE_DATA.email),
        officeHours: String(d.officeHours ?? PROFILE_DATA.officeHours),
        portrait: (() => {
          const url = sanitizeMediaUrl(String(d.portrait ?? ''));
          if (!url || url === '/src/assets/images/budi_portrait_1797998870077.jpg') {
            return PROFILE_DATA.portrait;
          }
          return url;
        })(),
        portraitAlt: String(d.portraitAlt ?? PROFILE_DATA.portraitAlt),
        introVideoUrl: sanitizeMediaUrl(String(d.introVideoUrl ?? '')),
        kicker: String(d.kicker ?? PROFILE_DATA.kicker),
        headline: String(d.headline ?? PROFILE_DATA.headline),
        bio: String(d.bio ?? PROFILE_DATA.bio),
        philosophy: String(d.philosophy ?? PROFILE_DATA.philosophy),
        education: Array.isArray(d.education)
          ? d.education.map(String)
          : PROFILE_DATA.education,
      };
      hasRemoteProfile = true;
    }
  } catch (error) {
    console.warn('Gagal memuat profil publik dari Firestore:', error);
  }

  try {
    const worksSnap = await getDocs(
      query(
        collection(db, WORKS_PATH),
        where('published', '==', true),
        limit(MAX_ITEMS_PER_COLLECTION)
      )
    );
    if (!worksSnap.empty) {
      works = sortByOrder(
        worksSnap.docs.map((docSnap) => {
          const d = docSnap.data();
          const cat = (d.category ?? 'pembelajaran') as WorkItem['category'];
          return {
            id: docSnap.id,
            title: String(d.title ?? ''),
            category: cat,
            categoryLabel: String(d.categoryLabel ?? WORK_CATEGORY_LABELS[cat] ?? 'Karya'),
            year: String(d.year ?? '2026'),
            issuerOrContext: String(d.issuerOrContext ?? ''),
            summary: String(d.summary ?? ''),
            description: String(d.description ?? ''),
            image: sanitizeMediaUrl(String(d.image ?? '')),
            imageAlt: String(d.imageAlt ?? ''),
            videoUrl: sanitizeMediaUrl(String(d.videoUrl ?? '')),
            externalUrl: sanitizeMediaUrl(String(d.externalUrl ?? '')),
            credentialCode: String(d.credentialCode ?? ''),
            highlights: Array.isArray(d.highlights) ? d.highlights.map(String) : [],
            sortOrder: typeof d.sortOrder === 'number' ? d.sortOrder : 99,
            published: Boolean(d.published),
          };
        })
      );
      hasRemoteWorks = true;
    }
  } catch (error) {
    console.warn('Gagal memuat karya publik dari Firestore:', error);
  }

  try {
    const skillsSnap = await getDocs(
      query(
        collection(db, SKILLS_PATH),
        where('published', '==', true),
        limit(MAX_ITEMS_PER_COLLECTION)
      )
    );
    if (!skillsSnap.empty) {
      skills = sortByOrder(
        skillsSnap.docs.map((docSnap) => {
          const d = docSnap.data();
          const cat = (d.category ?? 'informatika') as SkillItem['category'];
          return {
            id: docSnap.id,
            name: String(d.name ?? ''),
            category: cat,
            categoryLabel: String(d.categoryLabel ?? SKILL_CATEGORY_LABELS[cat] ?? 'Informatika'),
            level: typeof d.level === 'number' ? d.level : 80,
            levelText: String(d.levelText ?? 'Terampil'),
            note: String(d.note ?? ''),
            sortOrder: typeof d.sortOrder === 'number' ? d.sortOrder : 99,
            published: Boolean(d.published),
          };
        })
      );
      hasRemoteSkills = true;
    }
  } catch (error) {
    console.warn('Gagal memuat keahlian publik dari Firestore:', error);
  }

  try {
    const expSnap = await getDocs(
      query(
        collection(db, EXPERIENCES_PATH),
        where('published', '==', true),
        limit(MAX_ITEMS_PER_COLLECTION)
      )
    );
    if (!expSnap.empty) {
      experiences = sortByOrder(
        expSnap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            period: String(d.period ?? ''),
            role: String(d.role ?? ''),
            institution: String(d.institution ?? ''),
            location: String(d.location ?? ''),
            summary: String(d.summary ?? ''),
            highlights: Array.isArray(d.highlights) ? d.highlights.map(String) : [],
            sortOrder: typeof d.sortOrder === 'number' ? d.sortOrder : 99,
            published: Boolean(d.published),
          };
        })
      );
      hasRemoteExperiences = true;
    }
  } catch (error) {
    console.warn('Gagal memuat pengalaman publik dari Firestore:', error);
  }

  return {
    profile,
    works,
    skills,
    experiences,
    hasRemoteProfile,
    hasRemoteWorks,
    hasRemoteSkills,
    hasRemoteExperiences,
  };
}

export async function fetchAdminPortfolio(): Promise<PortfolioSnapshot> {
  let profile = PROFILE_DATA;
  let works: WorkItem[] = [];
  let skills: SkillItem[] = [];
  let experiences: ExperienceItem[] = [];
  let hasRemoteProfile = false;

  try {
    const profileSnap = await getDoc(doc(db, PROFILE_DOC_PATH, 'main'));
    if (profileSnap.exists()) {
      const d = profileSnap.data();
      profile = {
        name: String(d.name ?? PROFILE_DATA.name),
        fullTitle: String(d.fullTitle ?? PROFILE_DATA.fullTitle),
        role: String(d.role ?? PROFILE_DATA.role),
        school: String(d.school ?? PROFILE_DATA.school),
        location: String(d.location ?? PROFILE_DATA.location),
        email: String(d.email ?? PROFILE_DATA.email),
        officeHours: String(d.officeHours ?? PROFILE_DATA.officeHours),
        portrait: (() => {
          const url = sanitizeMediaUrl(String(d.portrait ?? ''));
          if (!url || url === '/src/assets/images/budi_portrait_1797998870077.jpg') {
            return PROFILE_DATA.portrait;
          }
          return url;
        })(),
        portraitAlt: String(d.portraitAlt ?? PROFILE_DATA.portraitAlt),
        introVideoUrl: sanitizeMediaUrl(String(d.introVideoUrl ?? '')),
        kicker: String(d.kicker ?? PROFILE_DATA.kicker),
        headline: String(d.headline ?? PROFILE_DATA.headline),
        bio: String(d.bio ?? PROFILE_DATA.bio),
        philosophy: String(d.philosophy ?? PROFILE_DATA.philosophy),
        education: Array.isArray(d.education)
          ? d.education.map(String)
          : PROFILE_DATA.education,
      };
      hasRemoteProfile = true;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${PROFILE_DOC_PATH}/main`);
  }

  try {
    const worksSnap = await getDocs(
      query(collection(db, WORKS_PATH), limit(MAX_ITEMS_PER_COLLECTION))
    );
    works = sortByOrder(
      worksSnap.docs.map((docSnap) => {
        const d = docSnap.data();
        const cat = (d.category ?? 'pembelajaran') as WorkItem['category'];
        return {
          id: docSnap.id,
          title: String(d.title ?? ''),
          category: cat,
          categoryLabel: String(d.categoryLabel ?? WORK_CATEGORY_LABELS[cat] ?? 'Karya'),
          year: String(d.year ?? '2026'),
          issuerOrContext: String(d.issuerOrContext ?? ''),
          summary: String(d.summary ?? ''),
          description: String(d.description ?? ''),
          image: sanitizeMediaUrl(String(d.image ?? '')),
          imageAlt: String(d.imageAlt ?? ''),
          videoUrl: sanitizeMediaUrl(String(d.videoUrl ?? '')),
          externalUrl: sanitizeMediaUrl(String(d.externalUrl ?? '')),
          credentialCode: String(d.credentialCode ?? ''),
          highlights: Array.isArray(d.highlights) ? d.highlights.map(String) : [],
          sortOrder: typeof d.sortOrder === 'number' ? d.sortOrder : 99,
          published: Boolean(d.published),
        };
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, WORKS_PATH);
  }

  try {
    const skillsSnap = await getDocs(
      query(collection(db, SKILLS_PATH), limit(MAX_ITEMS_PER_COLLECTION))
    );
    skills = sortByOrder(
      skillsSnap.docs.map((docSnap) => {
        const d = docSnap.data();
        const cat = (d.category ?? 'informatika') as SkillItem['category'];
        return {
          id: docSnap.id,
          name: String(d.name ?? ''),
          category: cat,
          categoryLabel: String(d.categoryLabel ?? SKILL_CATEGORY_LABELS[cat] ?? 'Informatika'),
          level: typeof d.level === 'number' ? d.level : 80,
          levelText: String(d.levelText ?? 'Terampil'),
          note: String(d.note ?? ''),
          sortOrder: typeof d.sortOrder === 'number' ? d.sortOrder : 99,
          published: Boolean(d.published),
        };
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, SKILLS_PATH);
  }

  try {
    const expSnap = await getDocs(
      query(collection(db, EXPERIENCES_PATH), limit(MAX_ITEMS_PER_COLLECTION))
    );
    experiences = sortByOrder(
      expSnap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          period: String(d.period ?? ''),
          role: String(d.role ?? ''),
          institution: String(d.institution ?? ''),
          location: String(d.location ?? ''),
          summary: String(d.summary ?? ''),
          highlights: Array.isArray(d.highlights) ? d.highlights.map(String) : [],
          sortOrder: typeof d.sortOrder === 'number' ? d.sortOrder : 99,
          published: Boolean(d.published),
        };
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, EXPERIENCES_PATH);
  }

  return {
    profile,
    works,
    skills,
    experiences,
    hasRemoteProfile,
    hasRemoteWorks: works.length > 0,
    hasRemoteSkills: skills.length > 0,
    hasRemoteExperiences: experiences.length > 0,
  };
}

export async function saveProfile(data: ProfileData, uid: string): Promise<void> {
  const ref = doc(db, PROFILE_DOC_PATH, 'main');
  const payload = {
    name: clip(data.name, 120) || PROFILE_DATA.name,
    fullTitle: clip(data.fullTitle, 120) || PROFILE_DATA.fullTitle,
    role: clip(data.role, 160) || PROFILE_DATA.role,
    school: clip(data.school, 160) || PROFILE_DATA.school,
    location: clip(data.location, 160) || PROFILE_DATA.location,
    email: clip(data.email, 160) || PROFILE_DATA.email,
    officeHours: clip(data.officeHours, 120) || PROFILE_DATA.officeHours,
    portrait: clip(sanitizeMediaUrl(data.portrait), 1000),
    portraitAlt: clip(data.portraitAlt, 240),
    introVideoUrl: clip(sanitizeMediaUrl(data.introVideoUrl ?? ''), 1000),
    kicker: clip(data.kicker, 120),
    headline: clip(data.headline, 200) || PROFILE_DATA.headline,
    bio: clip(data.bio, 1500) || PROFILE_DATA.bio,
    philosophy: clip(data.philosophy, 1000),
    education: sanitizeStringList(data.education, 10, 400),
  };

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${PROFILE_DOC_PATH}/main`);
  }
}

export async function saveWork(
  work: Omit<WorkItem, 'id'> & { id?: string },
  uid: string
): Promise<string> {
  const id = work.id?.trim() ? work.id.trim() : makeDocId('karya');
  const ref = doc(db, WORKS_PATH, id);
  const payload = {
    title: clip(work.title, 160),
    category: work.category,
    categoryLabel: clip(WORK_CATEGORY_LABELS[work.category] ?? work.categoryLabel, 60),
    year: clip(work.year, 20) || '2026',
    issuerOrContext: clip(work.issuerOrContext, 160),
    summary: clip(work.summary, 400),
    description: clip(work.description, 2500),
    image: clip(sanitizeMediaUrl(work.image ?? ''), 1000),
    imageAlt: clip(work.imageAlt, 240),
    videoUrl: clip(sanitizeMediaUrl(work.videoUrl ?? ''), 1000),
    externalUrl: clip(sanitizeMediaUrl(work.externalUrl ?? ''), 1000),
    credentialCode: clip(work.credentialCode, 120),
    highlights: sanitizeStringList(work.highlights, 10, 400),
    sortOrder: Math.max(0, Math.min(10000, Number(work.sortOrder ?? 10))),
    published: work.published !== false,
  };

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        authorId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${WORKS_PATH}/${id}`);
  }
}

export async function deleteWork(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, WORKS_PATH, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${WORKS_PATH}/${id}`);
  }
}

export async function saveSkill(
  skill: Omit<SkillItem, 'id'> & { id?: string },
  uid: string
): Promise<string> {
  const id = skill.id?.trim() ? skill.id.trim() : makeDocId('skill');
  const ref = doc(db, SKILLS_PATH, id);
  const level = Math.max(0, Math.min(100, Math.round(Number(skill.level ?? 80))));
  const payload = {
    name: clip(skill.name, 140),
    category: skill.category,
    categoryLabel: clip(SKILL_CATEGORY_LABELS[skill.category] ?? skill.categoryLabel, 60),
    level,
    levelText: clip(skill.levelText, 40) || (level >= 90 ? 'Ahli' : level >= 80 ? 'Mahir' : 'Terampil'),
    note: clip(skill.note, 300),
    sortOrder: Math.max(0, Math.min(10000, Number(skill.sortOrder ?? 10))),
    published: skill.published !== false,
  };

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        authorId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${SKILLS_PATH}/${id}`);
  }
}

export async function deleteSkill(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, SKILLS_PATH, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${SKILLS_PATH}/${id}`);
  }
}

export async function saveExperience(
  exp: Omit<ExperienceItem, 'id'> & { id?: string },
  uid: string
): Promise<string> {
  const id = exp.id?.trim() ? exp.id.trim() : makeDocId('exp');
  const ref = doc(db, EXPERIENCES_PATH, id);
  const payload = {
    period: clip(exp.period, 80),
    role: clip(exp.role, 160),
    institution: clip(exp.institution, 160),
    location: clip(exp.location, 120),
    summary: clip(exp.summary, 600),
    highlights: sanitizeStringList(exp.highlights, 10, 400),
    sortOrder: Math.max(0, Math.min(10000, Number(exp.sortOrder ?? 10))),
    published: exp.published !== false,
  };

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        authorId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${EXPERIENCES_PATH}/${id}`);
  }
}

export async function deleteExperience(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, EXPERIENCES_PATH, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${EXPERIENCES_PATH}/${id}`);
  }
}

/**
 * Explicitly invoked by Admin button to seed default portfolio entries into Firestore
 * so every existing item becomes editable from the Admin menu.
 */
export async function seedInitialContentToFirestore(uid: string): Promise<void> {
  const batch = writeBatch(db);

  batch.set(doc(db, PROFILE_DOC_PATH, 'main'), {
    name: PROFILE_DATA.name,
    fullTitle: PROFILE_DATA.fullTitle,
    role: PROFILE_DATA.role,
    school: PROFILE_DATA.school,
    location: PROFILE_DATA.location,
    email: PROFILE_DATA.email,
    officeHours: PROFILE_DATA.officeHours,
    portrait: PROFILE_DATA.portrait,
    portraitAlt: PROFILE_DATA.portraitAlt,
    introVideoUrl: '',
    kicker: PROFILE_DATA.kicker,
    headline: PROFILE_DATA.headline,
    bio: PROFILE_DATA.bio,
    philosophy: PROFILE_DATA.philosophy,
    education: PROFILE_DATA.education,
    ownerId: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  WORKS_DATA.forEach((w, index) => {
    batch.set(doc(db, WORKS_PATH, w.id), {
      title: w.title,
      category: w.category,
      categoryLabel: w.categoryLabel,
      year: w.year,
      issuerOrContext: w.issuerOrContext,
      summary: w.summary,
      description: w.description,
      image: w.image ?? '',
      imageAlt: w.imageAlt ?? '',
      videoUrl: w.videoUrl ?? '',
      externalUrl: w.externalUrl ?? '',
      credentialCode: w.credentialCode ?? '',
      highlights: w.highlights,
      sortOrder: index + 1,
      published: true,
      authorId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  SKILLS_DATA.forEach((s, index) => {
    batch.set(doc(db, SKILLS_PATH, s.id), {
      name: s.name,
      category: s.category,
      categoryLabel: s.categoryLabel,
      level: s.level,
      levelText: s.levelText,
      note: s.note,
      sortOrder: index + 1,
      published: true,
      authorId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  EXPERIENCE_DATA.forEach((e, index) => {
    batch.set(doc(db, EXPERIENCES_PATH, e.id), {
      period: e.period,
      role: e.role,
      institution: e.institution,
      location: e.location,
      summary: e.summary,
      highlights: e.highlights,
      sortOrder: index + 1,
      published: true,
      authorId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-seed-portfolio');
  }
}
