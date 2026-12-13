import { EmptyState } from '../components/AsyncStates';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <div className="wrap" style={{ padding: '100px 0' }}>
      <EmptyState title="404 — page not found" message="The page you're looking for has moved or never existed." actionLabel="Back to home" actionTo="/" />
    </div>
  );
}
