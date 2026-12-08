import { lazy } from 'react';
import type { ComponentType } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';

const RELOAD_KEY = 'algo-patterns:chunk-reload';

/**
 * 分割読み込みの失敗を拾う。デプロイ直後は古い index.html がブラウザに残り、
 * 消えたチャンクを要求して 404 になることがある。一度だけ再読み込みして
 * 新しい index.html を取り直す（15 秒以内の繰り返しは無限ループを避けるため諦める）。
 */
function page<T extends ComponentType>(factory: () => Promise<{ default: T }>) {
  return lazy(() =>
    factory().catch((error: unknown) => {
      const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? '0');
      if (Number.isNaN(last) || Date.now() - last > 15_000) {
        sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
        window.location.reload();
      }
      throw error;
    }),
  );
}

const LessonsPage = page(() =>
  import('./pages/LessonsPage').then((module) => ({ default: module.LessonsPage })),
);
const LessonPage = page(() =>
  import('./pages/LessonPage').then((module) => ({ default: module.LessonPage })),
);
const QuizPage = page(() =>
  import('./pages/QuizPage').then((module) => ({ default: module.QuizPage })),
);
const NeetcodePage = page(() =>
  import('./pages/NeetcodePage').then((module) => ({ default: module.NeetcodePage })),
);
const RoadmapPage = page(() =>
  import('./pages/RoadmapPage').then((module) => ({ default: module.RoadmapPage })),
);
const VerificationPage = page(() =>
  import('./pages/VerificationPage').then((module) => ({ default: module.VerificationPage })),
);
const NotFoundPage = page(() =>
  import('./pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })),
);

/**
 * ルート。ホームだけを初期表示に含め、図鑑・教材・クイズ・ロードマップは
 * そのページを開いたときに読み込む（教材が増えても初期表示を待たせない）。
 */
export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="lessons" element={<LessonsPage />} />
        <Route path="lessons/:id" element={<LessonPage />} />
        <Route path="quiz" element={<QuizPage />} />
        <Route path="neetcode" element={<NeetcodePage />} />
        <Route path="roadmap" element={<RoadmapPage />} />
        <Route path="verification" element={<VerificationPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
