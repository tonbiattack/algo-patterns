import { lazy } from "react";
import type { ComponentType } from "react";
import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { HomePage } from "./pages/HomePage";
import { TourOverlay } from "./components/TourOverlay";

const RELOAD_KEY = "algo-patterns:chunk-reload";

/**
 * 分割読み込みの失敗を拾う。デプロイ直後は古い index.html がブラウザに残り、
 * 消えたチャンクを要求して 404 になることがある。一度だけ再読み込みして
 * 新しい index.html を取り直す（15 秒以内の繰り返しは無限ループを避けるため諦める）。
 */
function page<T extends ComponentType>(factory: () => Promise<{ default: T }>) {
  return lazy(() =>
    factory().catch((error: unknown) => {
      const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? "0");
      if (Number.isNaN(last) || Date.now() - last > 15_000) {
        sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
        window.location.reload();
      }
      throw error;
    }),
  );
}

const LessonsPage = page(() =>
  import("./pages/LessonsPage").then((module) => ({
    default: module.LessonsPage,
  })),
);
const LessonPage = page(() =>
  import("./pages/LessonPage").then((module) => ({
    default: module.LessonPage,
  })),
);
const QuizPage = page(() =>
  import("./pages/QuizPage").then((module) => ({ default: module.QuizPage })),
);
const ComplexityQuizPage = page(() =>
  import("./pages/ComplexityQuizPage").then((module) => ({
    default: module.ComplexityQuizPage,
  })),
);
const StepQuizPage = page(() =>
  import("./pages/StepQuizPage").then((module) => ({
    default: module.StepQuizPage,
  })),
);
const FillQuizPage = page(() =>
  import("./pages/FillQuizPage").then((module) => ({
    default: module.FillQuizPage,
  })),
);
const BugsQuizPage = page(() =>
  import("./pages/BugsQuizPage").then((module) => ({
    default: module.BugsQuizPage,
  }))
);

const GeneratedQuizPage = page(() =>
  import("./pages/GeneratedQuizPage").then((module) => ({
    default: module.GeneratedQuizPage,
  })),
);

const RandomQuizPage = page(() =>
  import("./pages/RandomQuizPage").then((module) => ({
    default: module.RandomQuizPage,
  })),
);

const CounterexamplePage = page(() =>
  import("./pages/CounterexamplePage").then((module) => ({
    default: module.CounterexamplePage,
  })),
);
const NeetcodePage = page(() =>
  import("./pages/NeetcodePage").then((module) => ({
    default: module.NeetcodePage,
  })),
);
const RoadmapPage = page(() =>
  import("./pages/RoadmapPage").then((module) => ({
    default: module.RoadmapPage,
  })),
);
const DailyPage = page(() =>
  import("./pages/DailyPage").then((module) => ({ default: module.DailyPage }))
);

const QuizGamePage = page(() =>
  import("./pages/QuizGamePage").then((module) => ({
    default: module.QuizGamePage,
  })),
);

const HistoryPage = page(() =>
  import("./pages/HistoryPage").then((module) => ({ default: module.HistoryPage }))
);

const ReviewPage = page(() =>
  import("./pages/ReviewPage").then((module) => ({ default: module.ReviewPage }))
);

const VerificationPage = page(() =>
  import("./pages/VerificationPage").then((module) => ({
    default: module.VerificationPage,
  })),
);
const ComplexityPage = page(() =>
  import("./pages/ComplexityPage").then((module) => ({
    default: module.ComplexityPage,
  })),
);
const DiagnosePage = page(() =>
  import("./pages/DiagnosePage").then((module) => ({
    default: module.DiagnosePage,
  })),
);
const MapPage = page(() =>
  import("./pages/MapPage").then((module) => ({ default: module.MapPage })),
);
const CompareIndexPage = page(() =>
  import("./pages/ComparisonPage").then((module) => ({
    default: module.CompareIndexPage,
  })),
);
const ComparisonPage = page(() =>
  import("./pages/ComparisonPage").then((module) => ({
    default: module.ComparisonPage,
  })),
);
const ExportPage = page(() =>
  import("./pages/ExportPage").then((module) => ({ default: module.ExportPage })),
);
const BenchmarkPage = page(() =>
  import("./pages/BenchmarkPage").then((module) => ({ default: module.BenchmarkPage })),
);
const PlanPage = page(() =>
  import("./pages/PlanPage").then((module) => ({ default: module.PlanPage })),
);
const CoursePage = page(() =>
  import("./pages/CoursePage").then((module) => ({ default: module.CoursePage })),
);
const EdgeCasesPage = page(() =>
  import("./pages/EdgeCasesPage").then((module) => ({ default: module.EdgeCasesPage })),
);

const CasesPage = page(() =>
  import("./pages/CasesPage").then((module) => ({
    default: module.CasesPage,
  })),
);
const SlideshowPage = page(() =>
  import("./pages/SlideshowPage").then((module) => ({
    default: module.SlideshowPage,
  })),
);
const NotFoundPage = page(() =>
  import("./pages/NotFoundPage").then((module) => ({
    default: module.NotFoundPage,
  })),
);

/**
 * ルート。ホームだけを初期表示に含め、図鑑・教材・クイズ・ロードマップは
 * そのページを開いたときに読み込む（教材が増えても初期表示を待たせない）。
 */
export function App() {
  return (
    <>
      <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="lessons" element={<LessonsPage />} />
        <Route path="lessons/:id" element={<LessonPage />} />
        <Route path="quiz" element={<QuizPage />} />
        <Route path="quiz/complexity" element={<ComplexityQuizPage />} />
        <Route path="quiz/steps" element={<StepQuizPage />} />
        <Route path="quiz/fill" element={<FillQuizPage />} />
        <Route path="quiz/random" element={<RandomQuizPage />} />
        <Route path="quiz/generated" element={<GeneratedQuizPage />} />
        <Route path="quiz/bugs" element={<BugsQuizPage />} />
        <Route path="quiz/counterexample" element={<CounterexamplePage />} />
        <Route path="neetcode" element={<NeetcodePage />} />
        <Route path="roadmap" element={<RoadmapPage />} />
        <Route path="review" element={<ReviewPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="daily" element={<DailyPage />} />
        <Route path="quiz/game" element={<QuizGamePage />} />
        <Route path="verification" element={<VerificationPage />} />
        <Route path="complexity" element={<ComplexityPage />} />
        <Route path="diagnose" element={<DiagnosePage />} />
        <Route path="map" element={<MapPage />} />
        <Route path="cases" element={<CasesPage />} />
        <Route path="export" element={<ExportPage />} />
        <Route path="compare" element={<CompareIndexPage />} />
        <Route path="compare/speed" element={<BenchmarkPage />} />
        <Route path="plan" element={<PlanPage />} />
          <Route path="course" element={<CoursePage />} />
          <Route path="edge-cases" element={<EdgeCasesPage />} />
          <Route path="slideshow" element={<SlideshowPage />} />
        <Route path="compare/:id" element={<ComparisonPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      </Routes>
      <TourOverlay />
    </>
  );
}










