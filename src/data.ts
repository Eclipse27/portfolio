// All portfolio content lives here.

export const PROFILE = {
  name: 'Rajat Pandey',
  firstName: 'Rajat',
  role: 'Cloud & Full-Stack Developer',
  tagline: 'Always climbing.',
  intro:
    'I build full-stack, machine-learning and AWS-deployed systems, from insurance fraud detection to fair food-rescue routing. Final-year CSE (Cloud Computing) at SRM, class of 2027.',
  location: 'Chennai, India',
  email: 'rajatpandey27119@gmail.com',
  github: 'https://github.com/Eclipse27',
  linkedin: 'https://www.linkedin.com/in/rajat-pandey-343b9428b',
  resumeUrl: '/resume.pdf',
  about: [
    'I’m a final-year B.Tech Computer Science student at SRM Institute of Science and Technology, specializing in Cloud Computing. I like projects where software meets a real problem: food that gets wasted while people go hungry, farms that lose connectivity, insurance claims that hide fraud.',
    'Most of what I build sits where cloud, data and the web overlap: React and Next.js on the front, FastAPI and Node.js behind it, machine-learning models in the middle, and AWS underneath. I’m an AWS Academy Graduate and co-authored a paper on smart-home energy forecasting presented at IDCIoT 2026.',
    'Outside the code, I’m happiest somewhere cold and high. Mountains taught me the same thing projects do: you get to the top one steady step at a time.',
  ],
  quickFacts: [
    { k: 'Based in', v: 'Chennai, India' },
    { k: 'Studying', v: 'B.Tech CSE (Cloud), SRM' },
    { k: 'Graduating', v: '2027' },
    { k: 'Certified', v: 'AWS Academy Graduate' },
    { k: 'Speaks', v: 'English · Hindi · Tamil' },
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
  { title: 'NourishNet, major project', org: 'SRM IST', period: 'Nov 2026', place: 'Chennai', text: 'Took the PAPS idea further into a full food-rescue platform: surplus prediction, NGO demand forecasting, fairness-driven allocation (PAPS 2.0) and perishability-aware vehicle routing, with a FastAPI backend and a Next.js web app.' },
  { title: 'FraudLens AI on AWS', org: 'Project', period: 'Oct – Nov 2026', text: 'Designed and deployed a fraud-detection platform across S3, API Gateway, Elastic Beanstalk and 11 DynamoDB tables, with XGBoost, Logistic Regression and Isolation Forest behind an 11-point claim verification engine.' },
  { title: 'AWS Academy Graduate', org: 'Cloud Foundations', period: 'Mar 2026', text: 'Certified in AWS cloud foundations, after earning Career Essentials in Generative AI (Microsoft & LinkedIn) and Cisco Networking Basics in 2025.' },
  { title: 'Published at IDCIoT 2026', org: 'Co-author', period: 'Feb 2026', text: '“Energy Consumption Forecasting in Smart Homes: A Scalable Machine Learning Approach”, presented at the 4th International Conference on Intelligent Data Communication Technologies and IoT.' },
  { title: 'Feedify', org: 'Project', period: 'Jan – Jun 2026', text: 'Simulated food redistribution using 30,000 synthetic donor records across 14 Indian cities and 500 NGOs. My PAPS algorithm distributed the same amount of food more evenly than random allocation.' },
  { title: 'Energy forecasting pipeline', org: 'Project', period: 'Oct – Dec 2025', text: 'Forecasting on 100,000 records from 500 households; benchmarked Random Forest, XGBoost, SVR and LSTM. The work became my first research paper.' },
  { title: 'Started the climb', org: 'SRM IST, Kattankulathur', period: '2023', place: 'Chennai', text: 'Began B.Tech in Computer Science and Engineering with a specialization in Cloud Computing. CGPA 8.46 / 10.' },
];

export const SKILLS: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['Python', 'JavaScript', 'TypeScript', 'SQL', 'C'] },
  { group: 'Web & Frameworks', items: ['React', 'Next.js', 'Node.js', 'Express', 'FastAPI', 'REST APIs', 'JWT Auth', 'Tailwind CSS', 'HTML', 'CSS'] },
  { group: 'Cloud & DevOps', items: ['AWS EC2', 'S3', 'API Gateway', 'Elastic Beanstalk', 'DynamoDB', 'IAM', 'CloudWatch', 'SNS', 'Boto3', 'Docker', 'Terraform', 'Git'] },
  { group: 'Data & ML', items: ['Pandas', 'scikit-learn', 'XGBoost', 'Gradient Boosting', 'Random Forest', 'Isolation Forest', 'K-Means', 'LSTM', 'Jupyter'] },
  { group: 'Databases', items: ['PostgreSQL', 'Supabase', 'MySQL', 'MongoDB', 'DynamoDB', 'SQLite'] },
  { group: 'Fundamentals', items: ['Data Structures', 'Algorithms', 'OOP', 'WebSockets'] },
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

const GH = 'https://github.com/Eclipse27';

export const PROJECTS: Project[] = [
  {
    name: 'FraudLens AI',
    summary: 'I deployed the React frontend on S3 and the FastAPI backend on Elastic Beanstalk behind API Gateway. Eleven DynamoDB tables supported the audit workflow, with a local JSON fallback. The AWS deployment is now offline.',
    stack: ['FastAPI', 'React', 'XGBoost', 'AWS', 'DynamoDB', 'Boto3'],
    source: 'resume', repo: `${GH}/fraudlens-ai`, highlight: '550 synthetic claims audited · 3 ML models',
  },
  {
    name: 'NourishNet',
    summary: 'My major project: an intelligent food-rescue system that predicts surplus, forecasts NGO demand, tracks perishability and routes vehicles so food reaches people fairly and in time. QR hand-offs and a full custody chain.',
    stack: ['Next.js', 'FastAPI', 'PostgreSQL', 'OR-Tools', 'Docker', 'Playwright'],
    source: 'resume', repo: `${GH}/NourishNet`, live: 'https://nourishnet-delta.vercel.app', highlight: '9 test scenarios · 0.974 fairness',
  },
  {
    name: 'Feedify',
    summary: 'Feedify uses Gradient Boosting to predict surplus and PAPS to allocate food among 500 NGOs. In tests with 30,000 synthetic donor records across 14 Indian cities, PAPS reduced the Gini coefficient by 17.3% compared with random allocation.',
    stack: ['Python', 'Next.js', 'Supabase', 'scikit-learn', 'K-Means'],
    source: 'resume', repo: `${GH}/feedify`, highlight: 'R² 0.849 · Gini 0.725 → 0.600',
  },
  {
    name: 'Smart-Home Energy Forecasting',
    summary: 'End-to-end forecasting on 100,000 records from 500 households, 45 engineered features narrowed to 32, and four models benchmarked on a time-aware split. Published at IDCIoT 2026.',
    stack: ['Python', 'Random Forest', 'XGBoost', 'LSTM', 'SQLite'],
    source: 'resume', repo: `${GH}/Energy_Consumption_Forecasting`, highlight: 'Published · MAE 0.43 kWh',
  },
  {
    name: 'SmartKhet',
    summary: 'Fog-computing irrigation for rural farms with unreliable internet. Local fog nodes decide when to run pumps in about 4 ms, keep working through outages, and sync to the cloud when the connection returns.',
    stack: ['FastAPI', 'React', 'TypeScript', 'WebSockets', 'SQLite'],
    source: 'github', repo: `${GH}/SmartKhet`, highlight: '~4.2 ms local decisions · 17 tests',
  },
  {
    name: 'TrackIndia',
    summary: 'Live flight and train tracking for India on animated maps. Positions, speed, altitude and ETAs stream over WebSockets every few seconds, with station timelines and delay alerts.',
    stack: ['React', 'Node.js', 'Socket.io', 'Leaflet', 'Express'],
    source: 'github', repo: `${GH}/TrackIndia`,
  },
  {
    name: 'Smart Product Search',
    summary: 'E-commerce search and recommendations where MySQL does the heavy lifting: full-text relevance ranking, JSON attribute filters on indexed generated columns, stored procedures, views and triggers.',
    stack: ['MySQL 8', 'Node.js', 'Express', 'React', 'Tailwind'],
    source: 'github', repo: `${GH}/smart-product-search-engine`,
  },
  {
    name: 'HealthPulse',
    summary: 'Application health monitoring with alerts. Schedules HTTP checks against services, records uptime and latency, and raises alerts on downtime, with JWT auth and a React dashboard. Team project.',
    stack: ['Express', 'Prisma', 'React', 'Docker', 'Terraform'],
    source: 'github', repo: `${GH}/HealthPulse`,
  },
];

export const ACHIEVEMENTS: string[] = [
  'Co-author, IDCIoT 2026 research paper',
  'AWS Academy Graduate: Cloud Foundations',
  'SharpAIthon by Sharpsys: reached Round 2',
  'Google Cloud Agentic AI Day participant',
  'Codenex DayZero Hackathon participant',
  'Career Essentials in Generative AI (Microsoft & LinkedIn)',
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

// Optional explorer stories.
export const TRANSMISSIONS=[
 ['Origin','From Chennai','I study cloud computing at SRM in Chennai. When I close my laptop, I want to be somewhere cold and high. That’s why there’s a mountain hiding inside my computer.'],
 ['First signal','Who gets the food?','In Feedify, two plans could distribute the same amount of food and leave different NGOs empty-handed. That question stayed with me. In NourishNet we added another constraint. Could the van get there in time?'],
 ['Workshop','A voice called RES','I’ve been experimenting with a personal voice assistant. The interesting part is the gap between hearing a request and deciding what to do. I’m still working on how natural that conversation feels.'],
 ['Next orbit','When the network fails','I want to build cloud services that handle a lost connection gracefully. SmartKhet made the question concrete. If the internet goes down, should a farm have to wait to water its crops?']
];
