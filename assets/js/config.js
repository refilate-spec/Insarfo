/**
 * INSARFO Centralized Portal Configuration
 */
export const INSARFO_CONFIG = {
  siteName: 'INSARFO',
  tagline: 'Find Information. Discover Opportunities. Move Forward.',
  disclaimer: 'INSARFO is an independent information platform and is not affiliated with any government department or authority.',
  itemsPerPage: 10,
  storageKeys: {
    theme: 'insarfo_theme',
    bookmarks: 'insarfo_bookmarks',
    searchHistory: 'insarfo_search_history',
    recentlyViewed: 'insarfo_recently_viewed'
  },
  dataFiles: [
    { key: 'jobs', path: './data/jobs.json', label: 'Latest Jobs' },
    { key: 'results', path: './data/results.json', label: 'Results' },
    { key: 'admit-cards', path: './data/admit-cards.json', label: 'Admit Cards' },
    { key: 'answer-keys', path: './data/answer-keys.json', label: 'Answer Keys' },
    { key: 'admissions', path: './data/admissions.json', label: 'Admissions' },
    { key: 'scholarships', path: './data/scholarships.json', label: 'Scholarships' },
    { key: 'schemes', path: './data/schemes.json', label: 'Government Schemes' },
    { key: 'articles', path: './data/articles.json', label: 'Blog & Articles' },
    { key: 'resources', path: './data/resources.json', label: 'Resources' }
  ],
  dashboardSections: [
    { id: 'jobs', title: 'Latest Jobs', icon: 'fa-briefcase', accent: 'blue', catSlug: 'jobs' },
    { id: 'results', title: 'Results', icon: 'fa-square-poll-vertical', accent: 'emerald', catSlug: 'results' },
    { id: 'admit-cards', title: 'Admit Cards', icon: 'fa-id-card', accent: 'indigo', catSlug: 'admit-cards' },
    { id: 'answer-keys', title: 'Answer Keys', icon: 'fa-key', accent: 'amber', catSlug: 'answer-keys' },
    { id: 'admissions', title: 'Admissions', icon: 'fa-graduation-cap', accent: 'sky', catSlug: 'admissions' },
    { id: 'scholarships', title: 'Scholarships', icon: 'fa-award', accent: 'teal', catSlug: 'scholarships' },
    { id: 'schemes', title: 'Government Schemes', icon: 'fa-landmark', accent: 'violet', catSlug: 'schemes' },
    { id: 'updates', title: 'Important Updates', icon: 'fa-bullhorn', accent: 'rose', catSlug: 'updates' }
  ],
  qualifications: [
    { label: '10th Pass', icon: 'fa-book', query: '10th Pass', desc: 'Matriculation level jobs & schemes' },
    { label: '12th Pass', icon: 'fa-school', query: '12th Pass', desc: 'Intermediate exams & admissions' },
    { label: 'Graduate', icon: 'fa-user-graduate', query: 'Graduate', desc: 'Degree level recruitment & UPSC/SSC' },
    { label: 'Diploma', icon: 'fa-compass-drafting', query: 'Diploma', desc: 'Polytechnic & technical posts' },
    { label: 'ITI', icon: 'fa-screwdriver-wrench', query: 'ITI', desc: 'Trade apprentice & railway posts' },
    { label: 'Professional Courses', icon: 'fa-certificate', query: 'Post Graduate', desc: 'PG, B.Ed, Medical & Management' }
  ],
  indianStatesAndUTs: [
    'All India',
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
    'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
    'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
    'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
    'Andaman & Nicobar', 'Chandigarh', 'Dadra & Nagar Haveli and Daman & Diu',
    'Delhi (NCT)', 'Jammu & Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
  ]
};
