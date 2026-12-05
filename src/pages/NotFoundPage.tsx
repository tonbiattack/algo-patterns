import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="shell">
      <div className="notfound">
        <p className="eyebrow">404 · Not found</p>
        <h1>そのページは見つかりません</h1>
        <p>URL が変わったか、図鑑にまだ収録されていない可能性があります。</p>
        <Link className="btn" to="/lessons">
          図鑑の一覧へ
        </Link>
      </div>
    </div>
  );
}
