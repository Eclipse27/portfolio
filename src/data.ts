// All portfolio content lives here. Replace placeholders with real details.

export const PROFILE = {
  name: 'Your Name',
  firstName: 'Your',
  role: 'Software Developer',
  tagline: 'Always climbing.',
  intro:
    'I build things for the web and beyond. I like hard problems, cold mornings and the view after a long climb.',
  location: 'India',
  email: 'you@example.com',
  github: 'https://github.com/your-username',
  linkedin: 'https://www.linkedin.com/in/your-profile',
  resumeUrl: '/resume.pdf',
  about: [
    'Placeholder: a few lines about who you are, what you study or work on, and what you care about.',
    'Placeholder: a second paragraph with your strongest achievement or the kind of problems you enjoy solving.',
  ],
  quickFacts: [
    { k: 'Based in', v: 'India' },
    { k: 'Currently', v: 'Placeholder' },
    { k: 'Focus', v: 'Placeholder' },
  ],
};

export type JourneyItem = {
  title: string;
  org: string;
  period: string;
  place?: string;
  text: string;
};

export const JOURNEY: JourneyItem[] = [
  { title: 'Role title', org: 'Company / College', period: '2025 – Present', place: 'City', text: 'Placeholder: what you did and the impact it had.' },
  { title: 'Role title', org: 'Company', period: '2024', place: 'City', text: 'Placeholder: what you did and the impact it had.' },
  { title: 'Started the climb', org: 'College', period: '2023', place: 'City', text: 'Placeholder: degree and specialization.' },
];

export const SKILLS: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['JavaScript', 'TypeScript', 'Python', 'Java', 'C++'] },
  { group: 'Frontend', items: ['React', 'Next.js', 'HTML', 'CSS'] },
  { group: 'Backend', items: ['Node.js', 'Express', 'PostgreSQL', 'MongoDB'] },
  { group: 'Tools', items: ['Git', 'GitHub', 'Docker', 'Vercel', 'Linux'] },
];

export type Project = {
  name: string;
  summary: string;
  stack: string[];
  source: 'resume' | 'github';
  repo?: string;
  live?: string;
  highlight?: string;
};

export const PROJECTS: Project[] = [
  { name: 'Project One', summary: 'Placeholder: one or two lines about what this project does and why it matters.', stack: ['React', 'Node.js'], source: 'resume', repo: '#', live: '#', highlight: 'Placeholder metric' },
  { name: 'Project Two', summary: 'Placeholder: one or two lines about what this project does and why it matters.', stack: ['Python', 'FastAPI'], source: 'resume', repo: '#' },
  { name: 'Project Three', summary: 'Placeholder: a good project found on GitHub.', stack: ['TypeScript'], source: 'github', repo: '#' },
  { name: 'Project Four', summary: 'Placeholder: a good project found on GitHub.', stack: ['Java'], source: 'github', repo: '#' },
];

export const ACHIEVEMENTS: string[] = [
  'Placeholder achievement one',
  'Placeholder achievement two',
  'Placeholder achievement three',
];

// Each section is a "camp" on the climb, with the altitude shown on the altimeter.
export const CAMPS = [
  { id: 'home', label: 'Base', alt: 1200 },
  { id: 'about', label: 'About', alt: 2100 },
  { id: 'journey', label: 'Journey', alt: 3000 },
  { id: 'skills', label: 'Skills', alt: 3900 },
  { id: 'projects', label: 'Projects', alt: 4800 },
  { id: 'resume', label: 'Resume', alt: 5600 },
  { id: 'contact', label: 'Summit', alt: 6200 },
] as const;
