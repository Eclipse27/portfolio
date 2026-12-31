import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/inter-tight';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { caseBySlug } from './cases';
import './styles.css';

const CaseStudy = lazy(() => import('./CaseStudy'));



const m = window.location.pathname.match(/^\/projects\/([\w-]+)\/?$/);
const c = m ? caseBySlug(m[1]) : undefined;
const page = c ? <CaseStudy c={c} /> : <App />;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={null}>{page}</Suspense>
  </StrictMode>,
);
