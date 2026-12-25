import { AuthPage } from "./auth/AuthPage";
import { useMe } from "./auth/useAuth";
import { Board } from "./board/Board";

export default function App() {
  const { data: user, isLoading } = useMe();
  if (isLoading) return <p className="p-6 text-sm text-muted">Loading…</p>;
  return user ? <Board /> : <AuthPage />;
}
