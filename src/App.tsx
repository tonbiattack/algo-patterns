import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';

const LessonsPage = lazy(() =>
  import('./pages/LessonsPage').then((module) => ({ default: module.LessonsPage })),
);
const LessonPage = lazy(() =>
  import('./pages/LessonPage').then((module) => ({ default: module.LessonPage })),
);
const QuizPage = lazy(() =>
  import('./pages/QuizPage').then((module) => ({ default: module.QuizPage })),
);
const RoadmapPage = lazy(() =>
  import('./pages/RoadmapPage').then((module) => ({ default: module.RoadmapPage })),
);
const NotFoundPage = lazy(() =>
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
          <Route path="roadmap" element={<RoadmapPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
    </Routes>
  );
}
