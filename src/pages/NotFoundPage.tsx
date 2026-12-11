import { Link } from 'react-router-dom';
import { useLocale } from '../i18n/useLocale';

export function NotFoundPage() {
  const { t } = useLocale();

  return (
    <div className="shell">
      <div className="notfound">
        <h1>{t('notfound.title')}</h1>
        <p>404 — {t('notfound.body')}</p>
        <Link className="btn" to="/lessons">
          {t('notfound.back')}
        </Link>
      </div>
    </div>
  );
}
