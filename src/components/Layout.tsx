import { Suspense, useEffect } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useLocale } from "../i18n/useLocale";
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
  const { t } = useLocale();

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={theme === "dark" ? t("nav.themeLight") : t("nav.themeDark")}
      title={theme === "dark" ? t("nav.themeLight") : t("nav.themeDark")}
    >
      {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}

function LanguageToggle() {
  const { locale, setLocale, t } = useLocale();
  const next = locale === "ja" ? "en" : "ja";

  return (
    <button
      type="button"
      className="theme-toggle language-toggle"
      onClick={() => setLocale(next)}
      aria-label={t("nav.language")}
      title={t("nav.language")}
    >
      <span className="language-toggle__label">{next.toUpperCase()}</span>
    </button>
  );
}

export function Layout() {
  const { locale, t } = useLocale();

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <>
      <ScrollToTop />
      <a className="skip-link" href="#main">
        {t("nav.skip")}
      </a>

      <header className="masthead">
        <div className="shell masthead__inner">
          <NavLink
            to="/"
            className="brand"
            aria-label={t("nav.home")}
          >
            <span className="brand__seal" aria-hidden="true">
              図
            </span>
            <span className="brand__text">
              <span className="brand__jp">アルゴリズム図鑑</span>
              <span className="brand__en">Algo Atlas</span>
            </span>
          </NavLink>

          <nav className="nav" aria-label={t("nav.pages")}>
            <NavLink to="/lessons">{t("nav.lessons")}</NavLink>
            <NavLink to="/neetcode">{t("nav.neetcode")}</NavLink>
            <NavLink to="/quiz">{t("nav.quiz")}</NavLink>
            <NavLink to="/roadmap">{t("nav.roadmap")}</NavLink>
          </nav>

          <LanguageToggle />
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
              <p>{t("nav.loading")}</p>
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
              {t("footer.tagline")}
              <br />
              {t("footer.note")}
            </p>
            <p>{t("footer.license")}</p>
          </div>
          <nav className="footer__links" aria-label={t("footer.links")}>
            <a
              href="https://github.com/tonbiattack/algo-patterns"
              target="_blank"
              rel="noreferrer"
            >
              {t("footer.github")}
            </a>
            <NavLink to="/lessons">{t("footer.lessons")}</NavLink>
            <NavLink to="/roadmap">{t("footer.roadmap")}</NavLink>
            <NavLink to="/complexity">{t("footer.complexity")}</NavLink>
            <NavLink to="/diagnose">{t("footer.diagnose")}</NavLink>
            <NavLink to="/map">{t("footer.map")}</NavLink>
            <NavLink to="/compare">{t("footer.compare")}</NavLink>
            <NavLink to="/compare/speed">{t("footer.speed")}</NavLink>
            <NavLink to="/plan">{t("footer.plan")}</NavLink>
            <NavLink to="/course">{t("footer.course")}</NavLink>
            <NavLink to="/edge-cases">{t("footer.edge")}</NavLink>
            <NavLink to="/cases">{t("footer.cases")}</NavLink>
            <NavLink to="/verification">{t("footer.verification")}</NavLink>
            <NavLink to="/export">{t("footer.export")}</NavLink>
            <a
              href="https://tonbiattack.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("footer.portalLabel")}
            >
              {t("footer.portal")}<span aria-hidden="true"> ↗</span>
            </a>
          </nav>
        </div>
      </footer>
      <UpdateBanner />
    </>
  );
}
