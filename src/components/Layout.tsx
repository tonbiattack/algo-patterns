import { Suspense, useEffect } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useTheme } from "../hooks/useTheme";
import { Moon, Sun } from "./icons";
import { ShortcutHelp } from "./ShortcutHelp";
import { UpdateBanner } from "./UpdateBanner";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);

  return null;
}

function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const next = theme === "dark" ? "ライト" : "ダーク";

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={`${next}テーマに切り替える`}
      title={`${next}テーマに切り替える`}
    >
      {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}

export function Layout() {
  return (
    <>
      <ScrollToTop />
      <a className="skip-link" href="#main">
        本文へスキップ
      </a>

      <header className="masthead">
        <div className="shell masthead__inner">
          <NavLink
            to="/"
            className="brand"
            aria-label="アルゴリズム図鑑 ホーム"
          >
            <span className="brand__seal" aria-hidden="true">
              図
            </span>
            <span className="brand__text">
              <span className="brand__jp">アルゴリズム図鑑</span>
              <span className="brand__en">Algo Atlas</span>
            </span>
          </NavLink>

          <nav className="nav" aria-label="主要なページ">
            <NavLink to="/lessons">図鑑</NavLink>
            <NavLink to="/neetcode">NeetCode</NavLink>
            <NavLink to="/quiz">クイズ</NavLink>
            <NavLink to="/roadmap">ロードマップ</NavLink>
          </nav>

          <ThemeToggle />
          <ShortcutHelp />
        </div>
      </header>

      <main id="main">
        <Suspense
          fallback={
            <div
              className="shell page-loading"
              role="status"
              aria-live="polite"
            >
              <p>図版を開いています…</p>
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>

      <footer className="footer">
        <div className="shell footer__inner">
          <div className="footer__meta">
            <p>
              アルゴリズム図鑑 — 動く図で、解き方の引き出しを増やす。
              <br />
              問題文・図・コードはすべてこの教材のために書き下ろしたものです。外部の問題文や画像は転載していません。
            </p>
            <p>MIT License · 学習の進捗はこのブラウザにだけ保存されます。</p>
          </div>
          <div className="footer__links">
            <a
              href="https://github.com/tonbiattack/algo-patterns"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
            <NavLink to="/lessons">図鑑</NavLink>
            <NavLink to="/roadmap">ロードマップ</NavLink>
            <NavLink to="/complexity">計算量</NavLink>
            <NavLink to="/diagnose">診断</NavLink>
            <NavLink to="/map">つながり</NavLink>
            <NavLink to="/compare">比較</NavLink>
            <NavLink to="/compare/speed">実測</NavLink>
            <NavLink to="/plan">目安</NavLink>
            <NavLink to="/course">コース</NavLink>
            <NavLink to="/edge-cases">境界値</NavLink>
            <NavLink to="/cases">事例</NavLink>
            <NavLink to="/verification">検証</NavLink>
            <NavLink to="/export">書き出し</NavLink>
            <a
              href="https://tonbiattack.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="他のアプリを見る（新しいタブで開きます）"
            >
              他のアプリを見る<span aria-hidden="true"> ↗</span>
            </a>
          </div>
        </div>
      </footer>
      <UpdateBanner />
    </>
  );
}





