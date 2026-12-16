import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { encodeInput } from "./lib/share";
import { App } from "./App";
import { STATS } from "./data/stats";
import { HomePage } from "./pages/HomePage";
import { LessonPage } from "./pages/LessonPage";
import { LessonsPage } from "./pages/LessonsPage";
import { QuizPage } from "./pages/QuizPage";
import { RandomQuizPage } from "./pages/RandomQuizPage";
import { ComplexityQuizPage } from "./pages/ComplexityQuizPage";
import { StepQuizPage } from "./pages/StepQuizPage";
import { FillQuizPage } from "./pages/FillQuizPage";
import { CounterexamplePage } from "./pages/CounterexamplePage";
import { BugsQuizPage } from "./pages/BugsQuizPage";
import { DailyPage } from "./pages/DailyPage";
import { ReviewPage } from "./pages/ReviewPage";
import { DAILY_STORAGE_KEY, dateKey } from "./data/daily";
import { REVIEW_STORAGE_KEY } from "./data/review";
import { RoadmapPage } from "./pages/RoadmapPage";
import { VerificationPage } from "./pages/VerificationPage";
import { ComplexityPage } from "./pages/ComplexityPage";
import { DiagnosePage } from "./pages/DiagnosePage";
import { MapPage } from "./pages/MapPage";
import { CompareIndexPage, ComparisonPage } from "./pages/ComparisonPage";
import { BenchmarkPage } from "./pages/BenchmarkPage";
import { EdgeCasesPage } from "./pages/EdgeCasesPage";
import { CasesPage } from "./pages/CasesPage";
import { HistoryPage } from "./pages/HistoryPage";
import { CoursePage } from "./pages/CoursePage";
import { PlanPage } from "./pages/PlanPage";
import { GeneratedQuizPage } from "./pages/GeneratedQuizPage";
import { QuizGamePage } from "./pages/QuizGamePage";
import { SlideshowPage } from "./pages/SlideshowPage";

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/lessons" element={<LessonsPage />} />
        <Route path="/lessons/:id" element={<LessonPage />} />
        <Route path="/quiz" element={<QuizPage />} />
        <Route path="/quiz/random" element={<RandomQuizPage />} />
        <Route path="/quiz/generated" element={<GeneratedQuizPage />} />
        <Route path="/quiz/complexity" element={<ComplexityQuizPage />} />
        <Route path="/quiz/steps" element={<StepQuizPage />} />
        <Route path="/quiz/fill" element={<FillQuizPage />} />
        <Route path="/quiz/counterexample" element={<CounterexamplePage />} />
        <Route path="/quiz/bugs" element={<BugsQuizPage />} />
        <Route path="/quiz/game" element={<QuizGamePage />} />
        <Route path="/review" element={<ReviewPage />} />
        <Route path="/daily" element={<DailyPage />} />
        <Route path="/roadmap" element={<RoadmapPage />} />
        <Route path="/verification" element={<VerificationPage />} />
        <Route path="/complexity" element={<ComplexityPage />} />
        <Route path="/diagnose" element={<DiagnosePage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/compare" element={<CompareIndexPage />} />
        <Route path="/compare/:id" element={<ComparisonPage />} />
        <Route path="/compare/speed" element={<BenchmarkPage />} />
        <Route path="/plan" element={<PlanPage />} />
        <Route path="/course" element={<CoursePage />} />
        <Route path="/edge-cases" element={<EdgeCasesPage />} />
        <Route path="/cases" element={<CasesPage />} />
        <Route path="/slideshow" element={<SlideshowPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("画面の組み立て", () => {
  it("ホームに図版への導線が出る", () => {
    renderAt("/");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "解き方を",
    );
    expect(
      screen.getAllByRole("link", { name: /この図版を開く/ }).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByRole("heading", { name: /最初の数枚/ }),
    ).toBeInTheDocument();
  });

  it("ホームに関連サービスへの外部リンクが出る", () => {
    renderAt("/");
    expect(
      screen.getByRole("heading", { name: "同じ運営者の学習サイト" }),
    ).toBeInTheDocument();
    const links = screen.getAllByRole("link", { name: /query-rush|sql-detective|security-visualizer/ });
    expect(links.length).toBe(3);
    for (const link of links) {
      expect(link).toHaveAttribute("href");
      expect(link.getAttribute("href")).toMatch(/^https:/);
      expect(link).toHaveAttribute("target", "_blank");
    }
  });

  it("ホーム下部に次に試す外部リンクが 2 件出る", () => {
    renderAt("/");
    const heading = screen.getByRole("heading", { name: "次に試す" });
    const section = heading.closest("section");
    expect(section).not.toBeNull();
    const links = Array.from(section!.querySelectorAll("a"));
    expect(links).toHaveLength(2);
    expect(links.map((link) => link.textContent)).toEqual(
      expect.arrayContaining([expect.stringContaining("Java by Tests"), expect.stringContaining("Security Visualizer")]),
    );
    for (const link of links) {
      expect(link.getAttribute("href")).toMatch(/^https:\/\/tonbiattack\.github\.io\//);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link.textContent).toMatch(/Java の仕様|Web セキュリティ/);
    }
  });

  it("学習の目安は目標を保存し、7 日分を表示する", async () => {
    renderAt("/plan");
    expect(
      await screen.findByRole("heading", { name: "学習の目安と目標" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("listitem").length).toBeGreaterThanOrEqual(7);

    const daily = screen.getByLabelText("1 日の目安");
    fireEvent.change(daily, { target: { value: "15" } });
    expect(window.localStorage.getItem("algo-atlas:study-plan")).toContain(
      '"dailyMinutes":15',
    );
    expect(screen.getByText("目標 15 分")).toBeInTheDocument();
  }, 20_000);

  it("コースは章・確認クイズ・次の 1 枚を表示する", async () => {
    renderAt("/course");
    expect(
      await screen.findByText("学習コース", {}, { timeout: 10_000 }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("tab").length).toBe(3);
    expect(
      screen.getByRole("heading", { name: "配列とハッシュで数える" }),
    ).toBeInTheDocument();
    expect(screen.getByText("次に読む")).toBeInTheDocument();
    expect(
      screen.getAllByRole("button", { name: "章を完了にする" }).length,
    ).toBe(5);

    const choice = screen.getByRole("radio", { name: /Map（ハッシュ）/ });
    fireEvent.click(choice);
    expect(screen.getByText(/正解。/)).toBeInTheDocument();

    fireEvent.click(
      screen.getAllByRole("button", { name: "章を完了にする" })[0],
    );
    expect(
      screen.getByRole("button", { name: "完了済み" }),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem("algo-atlas:course-done")).toContain(
      "b-arrays",
    );
  }, 20_000);

  it("図鑑を検索で絞り込める", () => {
    renderAt("/lessons");
    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "トポロジカル" } });
    expect(screen.getByText(/^[1-9]\d* \/ \d+$/)).toBeInTheDocument();
    fireEvent.change(search, { target: { value: "存在しない教材" } });
    expect(screen.getByText(/条件に合う図版がありません/)).toBeInTheDocument();
  });

  it("教材ページで入力とコードと本文が出る", () => {
    renderAt("/lessons/two-sum");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "2 数の和",
    );
    expect(screen.getByRole("textbox", { name: /入力/ })).toHaveValue(
      "2, 7, 11, 15 | 9",
    );
    expect(screen.getByRole("tab", { name: "Python" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(document.querySelector(".code__body")?.textContent).toContain("def ");
    expect(screen.getByRole("heading", { name: /問題/ })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /境界値テスト/ }),
    ).toBeInTheDocument();
  });

  it("共有 URL から入力・再生位置・言語を復元し、共有内容を表示する", () => {
    const input = "3, 3 | 6";
    const search = `?i=${encodeInput(input)}&s=1&l=python&v=1`;
    renderAt(`/lessons/two-sum${search}`);
    expect(screen.getByRole("textbox", { name: /入力/ })).toHaveValue(input);
    expect(screen.getByText(/STEP 02/)).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Python" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    fireEvent.click(screen.getByRole("button", { name: /この状態を共有/ }));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAccessibleName("この状態を共有");
    expect(dialog).toHaveTextContent("STEP 2 /");
    expect(dialog).toHaveTextContent("学習履歴・個人情報は含みません");
    expect(dialog.querySelector("code")?.textContent).toContain(
      "#/lessons/two-sum?",
    );
  });

  it("クイズは選択すると判定と次へが出る", () => {
    renderAt("/quiz");
    const options = screen
      .getAllByRole("button")
      .filter((button) => button.className.includes("quiz-option"));
    expect(options.length).toBeGreaterThan(1);
    fireEvent.click(options[0]);
    expect(
      screen.getByRole("button", { name: /次の問題/ }),
    ).toBeInTheDocument();
  });

  it("ランダム出題は seed で同じ問題を出し、判定と次の問題へ進める", () => {
    renderAt("/quiz/random?seed=42");
    const prompt = screen.getByRole("heading", { level: 2 }).textContent;
    const options = screen
      .getAllByRole("button")
      .filter((button) => button.className.includes("quiz-option"));
    expect(options.length).toBeGreaterThan(1);
    fireEvent.click(options[0]);
    expect(
      screen.getByRole("button", { name: /次の問題|結果を見る/ }),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: /次の問題|結果を見る/ }),
    );
    const nextPrompt = screen.getByRole("heading", { level: 2 }).textContent;
    expect(nextPrompt).not.toBe(prompt);
  });

  it("計算量クイズはコードと選択肢を出し、判定後に操作回数の例を出す", () => {
    renderAt("/quiz/complexity");
    expect(
      screen.getByRole("heading", { name: "コードから計算量を読む" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/前提:/)).toBeInTheDocument();
    const options = screen
      .getAllByRole("button")
      .filter((button) => button.className.includes("quiz-option"));
    expect(options.length).toBe(4);
    fireEvent.click(options[0]);
    expect(screen.getByText(/操作回数の例/)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /次の問題/ }),
    ).toBeInTheDocument();
  });

  it("ランダム出題は seed 未指定なら条件選択を出す", () => {
    renderAt("/quiz/random");
    expect(
      screen.getByRole("heading", { name: "条件から解き方を選ぶ" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /出題する/ }),
    ).toBeInTheDocument();
  });

  it("ロードマップは 6 段階を出す", () => {
    renderAt("/roadmap");
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(6);
    expect(screen.getAllByText(/読了/).length).toBeGreaterThan(0);
  });

  it("検証ページは検証方法と図版ごとの状態を出す", () => {
    renderAt("/verification");
    expect(
      screen.getByRole("heading", { name: "検証について" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "4 つのゲート" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("実行照合済み").length).toBeGreaterThan(0);
    if (STATS.execExcludedCount > 0) {
      // 対象外が残っているときは、理由つきの一覧を出す
      expect(screen.getAllByText("境界値のみ").length).toBeGreaterThan(0);
      expect(
        screen.getByText(
          new RegExp(
            `実行照合の対象外になっている ${STATS.execExcludedCount} 図版`,
          ),
        ),
      ).toBeInTheDocument();
    } else {
      // 全図版が実行照合の対象なら、空の対象外セクションは出さない
      expect(
        screen.queryByText(/実行照合の対象外になっている/),
      ).not.toBeInTheDocument();
    }
  });

  it("計算量ページはスライダーと表を出す", () => {
    renderAt("/complexity");
    expect(
      screen.getByRole("heading", { name: "計算量を見比べる" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("slider", { name: /入力サイズ/ }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/O\(n log n\)/).length).toBeGreaterThan(0);
  });

  it("診断ページは条件を選ぶと候補を出す", () => {
    renderAt("/diagnose");
    expect(
      screen.getByRole("heading", { name: "解法を絞り込む" }),
    ).toBeInTheDocument();
    fireEvent.change(screen.getByRole("combobox", { name: "扱うデータの形" }), {
      target: { value: "array" },
    });
    expect(screen.getByText(/ハッシュマップで補数/)).toBeInTheDocument();
  });

  it("/compare は比較一覧を表示する", { timeout: 20000 }, async () => {
    renderAt("/compare");
    expect(
      await screen.findByRole(
        "heading",
        { level: 1, name: "解き方を並べる" },
        { timeout: 5000 },
      ),
    ).toBeTruthy();
    expect(
      screen.getAllByRole("link", { name: /vs/ }).length,
    ).toBeGreaterThanOrEqual(5);

  });

  it("操作回数と実測時間のページで計測できる", async () => {
    renderAt("/compare/speed");
    expect(
      await screen.findByRole(
        "heading",
        { level: 1, name: "操作回数と実測時間" },
        { timeout: 5000 },
      ),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "計測する" })).toBeInTheDocument()
    expect(screen.getAllByRole("option").length).toBeGreaterThan(6)
    expect(screen.getAllByRole("option").length).toBeGreaterThan(6);
  });

  it("境界値のページで種類を絞り込める", () => {
    renderAt("/edge-cases");
    expect(
      screen.getByRole("heading", { level: 1, name: "境界値と壊れた入力" }),
    ).toBeInTheDocument();
    expect(document.querySelectorAll(".edge-card").length).toBeGreaterThanOrEqual(6);
    fireEvent.click(screen.getByRole("button", { name: /空の入力/ }));
    expect(document.querySelectorAll(".edge-card").length).toBe(1);
    expect(screen.getByText("空の配列に目標値を渡す")).toBeInTheDocument();
  });

  it("/compare/:id は 2 つの再生を並べる", { timeout: 20000 }, async () => {
    renderAt("/compare/two-pointers-vs-hash");
    expect(
      await screen.findByRole(
        "heading",
        { name: "同じ入力で並べる" },
        { timeout: 5000 },
      ),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "両方を再生する" })).toBeTruthy();
    expect(
      screen.getAllByRole("button", { name: /の 1 つ次のステップ/ }),
    ).toHaveLength(2);
  });

  it("つながりページは点を選ぶと関係を出す", { timeout: 20000 }, () => {
    renderAt("/map");
    expect(
      screen.getByRole("heading", { name: "教材のつながり" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: /001 2 数の和/ })[0]);
    expect(
      screen.getByRole("heading", { name: "選んだ教材の関係" }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: /3Sum/ }).length,
    ).toBeGreaterThan(0);
  });

  it("App は共通レイアウト付きで描画される", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("link", { name: "アルゴリズム図鑑 ホーム" }),
    ).toBeInTheDocument();
  });

  it("ステップ予測クイズはコードと4択を出し、判定後に正解行を示す", () => {
    renderAt("/quiz/steps?seed=42");
    expect(
      screen.getByRole("heading", { name: "次の一手を読む" }),
    ).toBeInTheDocument();
    const options = screen
      .getAllByRole("button")
      .filter((button) => button.className.includes("quiz-option"));
    expect(options.length).toBe(4);
    fireEvent.click(options[0]);
    expect(screen.getByText(/正解は|答えは/)).toBeInTheDocument();
    expect(screen.getByText(/このステップから教材で見る/)).toBeInTheDocument();
  });

  it("反例探索は前提を破る入力で差を示す", async () => {
    renderAt("/quiz/counterexample");
    expect(
      await screen.findByRole("heading", { name: /前提が崩れる入力を探す/ }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "例: 1,3,4|6" }));
    fireEvent.click(screen.getByRole("button", { name: "実行して比べる" }));
    expect(await screen.findByText("前提が崩れました")).toBeInTheDocument();
    expect(screen.getByText("破れる不変条件")).toBeInTheDocument();
  });
  it("復習ダッシュボードは予定が無ければその旨を出す", () => {
    renderAt("/review");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("復習ダッシュボード");
    expect(screen.getByText(/今日の復習はありません/)).toBeInTheDocument();
    expect(
      screen.getByText(
        (_, element) =>
          element?.tagName === "P" &&
          element.textContent?.replace(/\s+/g, " ").trim() === "0 / 0 問を習得（連続 3 回正解）"
      )
    ).toBeInTheDocument();
  });

  it("復習ダッシュボードは保存された復習カードを表示し、リロード後も残る", () => {
    const now = new Date();
    const due = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12).toISOString();
    const payload = {
      version: 1,
      cards: {
        "selection:two-sum": {
          questionId: "selection:two-sum",
          lessonId: "two-sum",
          category: "解法選択",
          variant: "two-sum",
          attempts: 2,
          correct: 0,
          streak: 0,
          lastAt: now.toISOString(),
          due,
        },
      },
    };
    window.localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(payload));
    const first = renderAt("/review");
    expect(screen.getByText("今日の復習（1 件）")).toBeInTheDocument();
    expect(screen.getByText("未習得")).toBeInTheDocument();
    first.unmount();
    renderAt("/review");
    expect(screen.getByText("今日の復習（1 件）")).toBeInTheDocument();
    expect(screen.getByRole("table").textContent).toContain("解法選択");
  });

  it("クイズの回答は復習の記録として保存される", () => {
    renderAt("/quiz");
    const options = screen
      .getAllByRole("button")
      .filter((button) => button.className.includes("quiz-option"));
    fireEvent.click(options[0]);
    const raw = window.localStorage.getItem(REVIEW_STORAGE_KEY);
    expect(raw).toBeTruthy();
    expect(raw).toContain("selection:");
    expect(raw).toContain("解法選択");
  });


  it("デイリーチャレンジは3問を出し、回答すると今日の記録が保存される", () => {
    const today = dateKey();
    const first = renderAt("/daily");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("デイリーチャレンジ");
    const options = screen
      .getAllByRole("button")
      .filter((button) => button.className.includes("quiz-option"));
    expect(options).toHaveLength(12);
    [0, 4, 8].forEach((index) => fireEvent.click(options[index]));
    const raw = window.localStorage.getItem(DAILY_STORAGE_KEY);
    expect(raw).toBeTruthy();
    const store = JSON.parse(raw as string) as { days: Record<string, { total: number; correct: number }> };
    expect(store.days[today].total).toBe(3);
    expect(store.days[today].correct).toBeGreaterThanOrEqual(0);
    first.unmount();
    renderAt("/daily");
    expect(document.querySelector(".daily__progress")?.textContent).toMatch(/問正解|未受験/);
  });
  it("バグ修正チャレンジは行と修正候補を選ぶとトレースと理由を出す", () => {
    renderAt("/quiz/bugs");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("バグ修正チャレンジ");
    const buttons = screen.getAllByRole("button");
    const line = buttons.find((button) => button.textContent?.includes("lo = mid;") && button.textContent.includes("7"));
    expect(line).toBeDefined();
    fireEvent.click(line as HTMLElement);
    const fix = screen.getAllByRole("radio").find((button) => button.textContent?.trim() === "lo = mid + 1;");
    expect(fix).toBeDefined();
    fireEvent.click(fix as HTMLElement);
    fireEvent.click(screen.getByRole("button", { name: "この修正で実行する" }));
    expect(screen.getAllByText(/正解理由/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/ステップ上限/).length).toBeGreaterThan(0);
  });

  it("穴埋めクイズは空欄入りのコードと4択を出し、正解を示す", () => {
    renderAt("/quiz/fill?seed=5");
    expect(
      screen.getByRole("heading", { name: "コードの要所を埋める" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/▁▁▁/)).toBeInTheDocument();
    const options = screen
      .getAllByRole("button")
      .filter((button) => button.className.includes("quiz-option"));
    expect(options.length).toBe(4);
    fireEvent.click(options[0]);
    expect(screen.getByText(/正解は/)).toBeInTheDocument();
  });

  test("実務事例のページで実在例と架空例を絞り込める", async () => {
    renderAt("/cases");
    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: /実務での使いどころ/,
      }),
    ).toBeInTheDocument();
    await screen.findByRole("heading", {
      name: /2 つのテーブルを ID で突き合わせる/,
    });
    const cards = () => screen.getAllByRole("article");
    expect(cards().length).toBe(15);
    fireEvent.click(screen.getByRole("button", { name: "架空の設計演習" }));
    expect(cards().length).toBeGreaterThan(0);
    expect(cards().length).toBeLessThan(15);
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "レート制限" },
    });
    expect(screen.getByText(/件$/)).toBeInTheDocument();
  });

  it("学習履歴のバックアップ画面が現在の記録を表示する", () => {
    window.localStorage.clear();
    window.localStorage.setItem(
      "algo-patterns:progress:v1",
      JSON.stringify({ seen: ["two-sum", "valid-anagram"], quizzes: {} }),
    );
    renderAt("/history");
    expect(screen.getByRole("heading", { name: "学習履歴のバックアップ" })).toBeTruthy();
    expect(screen.getByText(/学習済み 2 図版/)).toBeTruthy();
    expect(screen.getByRole("button", { name: /JSON（バックアップ）/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /CSV（分析）/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Markdown（AI 共有）/ })).toBeTruthy();
    expect(screen.getByLabelText("JSON ファイル")).toBeTruthy();
  });

  it("つながりページに理解度と次の提案を出す", () => {
    window.localStorage.clear();
    window.localStorage.setItem("algo-patterns:progress:v1", JSON.stringify({ seen: ["two-sum"], quizzes: {} }));
    window.localStorage.setItem(
      REVIEW_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        cards: {
          "two-sum::a": {
            questionId: "two-sum::a",
            lessonId: "two-sum",
            category: "解法選択",
            variant: "v1",
            attempts: 2,
            correct: 0,
            streak: 0,
            lastAt: "2026-01-01",
            due: "2026-01-02",
          },
        },
      }),
    );
    renderAt("/map");
    expect(screen.getByRole("heading", { name: "次にやるなら" })).toBeTruthy();
    expect(screen.getByText(/弱点になっています/)).toBeTruthy();
    expect(screen.getByText("弱点", { selector: ".map-legend__item" })).toBeTruthy();
    const weakNode = document.querySelector(".map__node[aria-label*='弱点']");
    expect(weakNode?.getAttribute("aria-label")).toContain("2 数の和");
  });
});
describe("自動生成クイズ", () => {
  it("seed から 10 問を作り、回答すると解説と途中経過が出る", () => {
    renderAt("/quiz/generated?seed=123");
    expect(screen.getByText("10 問中 1 問目")).toBeTruthy();
    const options = document.querySelectorAll(".quiz-option");
    expect(options.length).toBeGreaterThanOrEqual(3);
    fireEvent.click(options[0]);
    expect(document.querySelector(".quiz-feedback")).toBeTruthy();
    expect(document.querySelectorAll(".quiz-trace li").length).toBeGreaterThan(0);
  });

  it("同じ seed で開き直すと、回答済みの状態が復元される", () => {
    renderAt("/quiz/generated?seed=123");
    fireEvent.click(document.querySelectorAll(".quiz-option")[0]);
    const feedback = document.querySelector(".quiz-feedback");
    expect(feedback).toBeTruthy();
    document.body.innerHTML = "";
    renderAt("/quiz/generated?seed=123");
    expect(document.querySelector(".quiz-feedback")).toBeTruthy();
  });

  it("カテゴリで絞り込むとそのカテゴリだけになる", () => {
    renderAt("/quiz/generated?seed=5&genCategory=sorting");
    expect(screen.getByText("10 問中 1 問目")).toBeTruthy();
    expect(document.querySelector(".quiz-chip")?.textContent).toContain("ソート");
  });
});
