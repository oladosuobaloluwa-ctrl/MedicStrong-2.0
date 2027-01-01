export interface DashboardSubjectPreview {
  id: string;
  name: string;
  code: string;
  description: string;
  topicsCount: number;
}

export interface DashboardExamPaperPreview {
  id: string;
  schoolShortName: string;
  session: string;
  paperName: string;
  questionsCount: number;
  durationMinutes: number;
}

export const DASHBOARD_FEATURED_SUBJECTS: DashboardSubjectPreview[] = [
  {
    id: 'subj-anatomy',
    name: 'Gross Anatomy & Neuroanatomy',
    code: 'ANAT',
    description: 'Human anatomical structures, topographical regions, neuroanatomy, and embryological origins.',
    topicsCount: 9
  },
  {
    id: 'subj-embryology',
    name: 'Medical Embryology & Teratology',
    code: 'EMBRY',
    description: 'Human gametogenesis, fertilization, week-by-week embryogenesis, organogenesis, and congenital malformations.',
    topicsCount: 4
  },
  {
    id: 'subj-physiology',
    name: 'Physiology',
    code: 'PHYS',
    description: 'Cellular function, hemodynamics, renal mechanics, respiratory gas exchange, and neuro-endocrinology.',
    topicsCount: 8
  }
];

export const DASHBOARD_TOTAL_EXAM_PAPERS = 11;

export const DASHBOARD_FEATURED_PAPERS: DashboardExamPaperPreview[] = [
  {
    id: 'lasucom-2nd-mbbs-anat-2023',
    schoolShortName: 'LASU / LASUCOM',
    session: '2022/2023 Academic Session',
    paperName: 'Paper I: Gross Anatomy, Neuroanatomy & Cranial Nerves',
    questionsCount: 3,
    durationMinutes: 45
  },
  {
    id: 'lasucom-2nd-mbbs-phys-2023',
    schoolShortName: 'LASU / LASUCOM',
    session: '2022/2023 Academic Session',
    paperName: 'Paper II: Respiratory Physiology, Pulmonary Mechanics & Spirometry',
    questionsCount: 2,
    durationMinutes: 45
  },
  {
    id: 'lasucom-cat-anat-upperlimb-2023',
    schoolShortName: 'LASU / LASUCOM',
    session: '2023/2024 Academic Session',
    paperName: 'In-Course Test 1: Upper Limb Anatomy & Brachial Plexus Dissection',
    questionsCount: 2,
    durationMinutes: 30
  }
];
