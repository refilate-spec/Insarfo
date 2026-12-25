/**
 * AGS ADS — Centralized Advertising Data Configuration
 * Edit only this file to add, update, schedule, prioritize, or deactivate ads.
 * Leave placement arrays empty [] to automatically hide unused ad containers.
 */
window.INSARFO_ADS = {
  enabled: true,
  placements: {
    header: [
      {
        id: 'ags-hdr-01',
        advertiser: 'INSARFO Study Kit',
        title: 'Structured Exam Preparation Checklists & Syllabus Trackers',
        description: 'Organize your daily study targets and official document checklist in one place.',
        image: '',
        destinationUrl: 'https://example.org/insarfo-study-checklist',
        placement: 'header',
        active: true,
        startDate: '2026-01-01',
        endDate: '2027-12-31',
        priority: 1
      }
    ],
    navigation: [],
    homepage: [
      {
        id: 'ags-home-01',
        advertiser: 'Career & Skill Hub',
        title: 'Digital & Technical Skill Pathways for Indian Students',
        description: 'Explore foundational computer skills, quantitative practice habits, and structured learning roadmaps.',
        image: '',
        destinationUrl: 'https://example.org/skill-pathways',
        placement: 'homepage',
        active: true,
        startDate: '2026-01-01',
        endDate: '2027-12-31',
        priority: 1
      }
    ],
    sidebar: [
      {
        id: 'ags-side-01',
        advertiser: 'INSARFO Resource Desk',
        title: 'Document Readiness Before Form Submission',
        description: 'Keep marksheets, ID proofs, and photo specifications ready before opening dates close.',
        image: '',
        destinationUrl: 'https://example.org/document-checklist',
        placement: 'sidebar',
        active: true,
        startDate: '2026-01-01',
        endDate: '2027-12-31',
        priority: 1
      }
    ],
    articleTop: [],
    articleMiddle: [],
    articleBottom: [],
    resources: [
      {
        id: 'ags-res-01',
        advertiser: 'Practice Notes',
        title: 'Weekly Mock & Revision Planner',
        description: 'Track accuracy and topic coverage across practice sets.',
        image: '',
        destinationUrl: 'https://example.org/revision-planner',
        placement: 'resources',
        active: true,
        startDate: '2026-01-01',
        endDate: '2027-12-31',
        priority: 1
      }
    ]
  }
};
