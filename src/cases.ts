// Case studies. Every number here comes from the project's own repo (README, docs, audited CSVs)
// or the resume. Keep it that way: if a number changes in the repo, change it here.

export type Flow = { label: string; nodes: string[] }[];

export type Case = {
  slug: string;
  name: string;
  kicker: string;
  tagline: string;
  meta: { k: string; v: string }[];
  links: { label: string; href: string }[];
  stats: { v: string; k: string }[];
  problem: string[];
  approach: string;
  flow: Flow;
  built: { title: string; text: string }[];
  shots?: { src: string; caption: string }[];
  hard: { title: string; text: string }[];
  results: { title: string; rows?: string[][]; text?: string };
  honest: string[];
  next: string[];
};

const GH = 'https://github.com/Eclipse27';

export const CASES: Case[] = [
  {
    slug: 'nourishnet',
    name: 'NourishNet',
    kicker: 'Major project · SRM · 2026',
    tagline: 'Getting surplus food to the people who need it, fairly and before it spoils.',
    meta: [
      { k: 'When', v: 'Nov 2026' },
      { k: 'Team', v: 'With Achintya Dwivedi, guided by Dr. P. Balaji Srikaanth' },
      { k: 'Stack', v: 'Next.js 14 · FastAPI · PostgreSQL · OR-Tools · Docker · Playwright' },
    ],
    links: [
      { label: 'Live site', href: 'https://nourishnet-delta.vercel.app' },
      { label: 'Source code', href: `${GH}/NourishNet` },
    ],
    stats: [
      { v: '0 kg', k: 'food delivered past the safety margin' },
      { v: '1,867.9 kg', k: 'delivered safely across 9 scenarios' },
      { v: '0.974', k: 'mean Jain fairness across NGOs' },
      { v: '71 + 6', k: 'pytest + Playwright tests in CI' },
    ],
    problem: [
      'Restaurants, canteens and caterers end the day with food that is still good. NGOs a few kilometres away need it. The hard part is logistics: cooked food has a short shelf life, vans are limited, and first-come-first-served dispatch either sends food that arrives spoiled or keeps feeding the same NGOs.',
      'We wanted a system that decides who gets what and in which van, and can prove that every drop arrives with time to spare.',
    ],
    approach: 'A four-stage pipeline (predict, allocate, route, verify) wrapped in an API and a dispatcher app. Each stage can be swapped for a baseline, so we could measure exactly which part does the work.',
    flow: [
      { label: 'People', nodes: ['Donor app', 'Dispatcher app', 'NGO app', 'Driver app'] },
      { label: 'Web', nodes: ['Next.js 14', 'Role guard', 'API proxy (token never reaches JS)'] },
      { label: 'API', nodes: ['FastAPI', 'JWT roles', 'QR hand-offs', 'SHA-256 custody chain'] },
      { label: 'Pipeline', nodes: ['1 · Predict', '2 · Allocate (PAPS 2.0)', '3 · Route (PA-VRP)', '4 · Verify'] },
      { label: 'Data', nodes: ['PostgreSQL', 'OSRM distance matrix', 'OpenStreetMap'] },
    ],
    built: [
      { title: 'Prediction', text: 'Models for donor surplus, multi-horizon NGO demand and remaining shelf life, so the planner knows how long each lot can safely travel.' },
      { title: 'PAPS 2.0 allocation', text: 'A priority- and perishability-aware sharing algorithm that spreads food across NGOs instead of filling the closest one first.' },
      { title: 'PA-VRP routing', text: 'Multi-vehicle routing where every stop must arrive with at least 60 minutes of shelf life left, inside an 8-hour driver shift. Lots that cannot be delivered safely are held back, not sent late.' },
      { title: 'Verify stage', text: 'Every plan is checked for mass conservation, NGO storage, vehicle capacity, pickup-before-drop, shift length and zero shelf-life violations before anyone sees it.' },
      { title: 'Custody chain', text: 'Each hand-off is a record whose SHA-256 hash includes the previous one. Drivers and NGOs scan a QR code, and the chain can be re-checked in the browser.' },
      { title: 'Four apps', text: 'A dispatcher console plus mobile screens for donors, NGOs and drivers, all on one Next.js app with role-based access.' },
    ],
    shots: [
      { src: '/cases/nn-overview.webp', caption: 'Dispatcher overview of a live run: every verify check passes, and 143.9 kg is held back because no safe route existed.' },
      { src: '/cases/nn-trace.webp', caption: 'Traceability: QR hand-off codes and the SHA-256 custody chain, re-checked in the browser.' },
      { src: '/cases/nn-results.webp', caption: 'Results across all 9 scenarios, straight from the audited CSVs.' },
    ],
    hard: [
      { title: 'Two meanings of “delivered safely”', text: 'Counting safe shipments made weak baselines look fine. We added a stricter plan-level measure: a scenario only counts if the whole route plan has zero late drops. That is the number an operator would actually accept.' },
      { title: 'Reproducible numbers', text: 'The web app only shows data exported from audited CSVs, and the export script re-runs scenarios 1 to 9 and refuses to export if anything fails to reproduce.' },
      { title: 'New sites without a road matrix', text: 'The OSRM matrix covers 17 research sites. New donors and NGOs use straight-line distance × 1.166 (the median road circuity we measured) at 25 km/h, so live runs still plan sensibly.' },
    ],
    results: {
      title: 'Scenarios 1 to 9, compared with simpler pipelines',
      rows: [
        ['Pipeline', 'Safe kg', 'Past margin kg', 'Plan-level safe kg'],
        ['PAPS 2.0 + PA-VRP (ours)', '1,867.94', '0.00', '1,867.94'],
        ['First-come + nearest neighbour', '1,855.00', '415.00', '1,050.00'],
        ['Priority-first + Clarke-Wright', '1,830.00', '360.00', '480.00'],
        ['Proportional + nearest neighbour', '1,058.88', '1,281.13', '0.00'],
      ],
      text: 'Across 20 randomised seeds × 9 scenarios, our pipeline had less food arriving late than every baseline (p < 1e-10, paired Wilcoxon).',
    },
    honest: [
      'On plain shipment-level safe kg we are only slightly ahead of priority-first + Clarke-Wright, and that difference is not statistically significant (p = 0.19). The clear wins are zero late food and whole-plan safety.',
      'Our own ablation showed the zero-late property comes from the router (PA-VRP), not the allocator. PAPS 2.0 buys fairness. We now present them as two separate contributions.',
      'Surplus is noisy: the best forecast reached only R² 0.097. So the live system uses the quantity the donor declares, and we say so on the site.',
    ],
    next: ['Real pilot data from a campus canteen and nearby NGOs', 'Live traffic in travel times instead of a fixed matrix', 'Push alerts to drivers when a lot’s shelf life runs low'],
  },
  {
    slug: 'fraudlens',
    name: 'FraudLens AI',
    kicker: 'Cloud + ML · 2026',
    tagline: 'Flagging health-insurance fraud, and showing exactly why a claim looks wrong.',
    meta: [
      { k: 'When', v: 'Oct – Nov 2026' },
      { k: 'Cloud', v: 'AWS: S3 · API Gateway · Elastic Beanstalk (EC2) · DynamoDB · IAM' },
      { k: 'Stack', v: 'FastAPI · React · XGBoost · scikit-learn · Boto3' },
    ],
    links: [{ label: 'Source code', href: `${GH}/fraudlens-ai` }],
    stats: [
      { v: '11-point', k: 'claim verification engine' },
      { v: '3 models', k: 'XGBoost · Logistic Regression · Isolation Forest' },
      { v: '550', k: 'synthetic claims audited across 3 hospitals' },
      { v: '13 / 13', k: 'live API checks passed on AWS' },
    ],
    problem: [
      'Insurers check claims by hand, usually after paying, and only sample a small share. Hospital records live in separate systems, so the same patient admitted at two hospitals looks like two people. Simple rules such as “flag anything over ₹50,000” bury reviewers in false alarms.',
      'An ML risk score alone is not enough either: a reviewer needs to know why a claim is suspicious before rejecting it.',
    ],
    approach: 'Two pillars working together: machine-learning models score how risky a claim looks, and a deterministic audit engine checks the paper trail and explains what is wrong.',
    flow: [
      { label: 'Frontend', nodes: ['React dashboard', 'Patient registry', 'Claim verification report'] },
      { label: 'AWS edge', nodes: ['S3 static site', 'API Gateway (HTTP API)'] },
      { label: 'Backend', nodes: ['FastAPI on Elastic Beanstalk', '11-point audit engine', 'Identity matching'] },
      { label: 'Models', nodes: ['XGBoost (claims)', 'Logistic Regression (providers)', 'Isolation Forest (anomalies)'] },
      { label: 'Data', nodes: ['DynamoDB · 11 tables', 'Offline JSON fallback'] },
    ],
    built: [
      { title: 'Claim audit engine', text: 'Eleven checks per claim: patient, hospital and encounter exist and match each other, prescriptions exist, every medicine is in the formulary and fits the diagnosis, the claim equals the itemised bill, and the encounter has not been claimed before.' },
      { title: 'Cross-hospital identity', text: 'Patients are matched on normalised name, date of birth, gender and phone. A 4/4 match links records to one global ID; a 3/4 match is flagged for a person to review.' },
      { title: 'Three ML models', text: 'XGBoost scores individual claims, Logistic Regression scores providers on 31 billing features, and an Isolation Forest trained on 635,000+ CMS outpatient records spots unusual billing volume.' },
      { title: 'Formulary check', text: 'Every prescribed medicine is checked against 60 WHO and Indian NLEM monographs, so an anti-nausea drug billed with no nausea on record gets flagged.' },
      { title: 'Runs with or without AWS', text: 'The data layer checks whether DynamoDB is reachable. If not, it switches to a local JSON store automatically, so development and tests never need cloud credentials.' },
    ],
    hard: [
      { title: 'A 305 MB wheel vs a t3.micro', text: 'Elastic Beanstalk kept timing out downloading xgboost, and the 1 GB instance ran out of memory installing it. Fix: a 2 GB swap file plus installing xgboost in a later deploy step, outside the timed dependency phase.' },
      { title: 'Pydantic v1 on the server', text: 'Code written for Pydantic v2 crashed on the server’s v1 (list length constraints and .model_dump()). I removed the v2-only constraints and added a small shim so one codebase runs on both.' },
      { title: 'Deep links 404 on S3', text: 'Refreshing /patients on the S3 website returned 404 because the file does not exist. Setting the error document to index.html lets the React router handle every path.' },
      { title: 'Keeping the bill near zero', text: 'One instance instead of a load balancer saves about $16–20 a month, and on-demand DynamoDB costs nothing while idle.' },
    ],
    results: {
      title: 'Verified against the live AWS deployment (ap-south-1, 1 Nov 2026)',
      rows: [
        ['Check', 'Result'],
        ['Health, models loaded, DynamoDB connected', 'Pass'],
        ['Dashboard: 302 patients · 550 claims · 3 hospitals', 'Pass'],
        ['Claim provenance audit on a clean multi-drug claim', 'Verified'],
        ['XGBoost · Logistic Regression · Isolation Forest scoring', 'All returned scores'],
        ['DynamoDB write and read-back', 'Pass'],
        ['CORS preflight from the S3 site', 'Pass'],
      ],
      text: 'Data integrity checks also pass: every foreign key resolves, and 1,153 of 1,154 medicine references match the formulary. Eight hand-built scenarios (inflated bill, wrong patient, duplicate claim and so on) each produce the expected verdict.',
    },
    honest: [
      'All patient and claim data is synthetic: 3 demo hospitals and 60 medicine monographs. No real health data is used.',
      'It runs on a single instance with no load balancer or multi-AZ setup. That is fine for a demo, not for production.',
      'The S3 website endpoint is plain HTTP, because there is no CloudFront in front of it yet.',
    ],
    next: ['CloudFront with HTTPS in front of the frontend', 'FHIR / HL7 ingestion from hospital systems', 'OCR on scanned bills with Amazon Textract', 'ABHA (Ayushman Bharat) patient IDs'],
  },
];

export const caseBySlug = (slug: string) => CASES.find((c) => c.slug === slug);
export const caseForProject = (name: string) => CASES.find((c) => c.name === name);
