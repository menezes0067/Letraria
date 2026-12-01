import { Navigate, Route, Routes } from "react-router-dom";
import type { ReactNode } from "react";

import { BrandMark } from "./components/brand/logo";
import { LibraryProvider, useLibrary } from "./lib/library";
import { AppShell } from "./layout/shell";
import { Landing } from "./pages/landing";
import { Login } from "./pages/login";
import { Register } from "./pages/register";
import { Dashboard } from "./pages/dashboard";
import { CatalogPage } from "./pages/catalog";
import { LoansPage } from "./pages/loans";
import { UsersPage } from "./pages/users";
import type { UserProfile } from "./types";

function LoadingScreen() {
  return (
    <div className="paper-texture grid min-h-dvh place-items-center px-6">
      <div className="flex flex-col items-center gap-4 text-center" role="status">
        <BrandMark className="size-12 text-leather" />
        <p className="letterhead text-muted">Abrindo a estante…</p>
      </div>
    </div>
  );
}

function ErrorScreen({ message }: { message: string }) {
  return (
    <div className="paper-texture grid min-h-dvh place-items-center px-6">
      <div className="max-w-md text-center" role="alert">
        <BrandMark className="mx-auto size-12 text-leather" />
        <h1 className="mt-4 font-display text-2xl font-semibold text-ink">
          Não foi possível abrir a estante
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-sepia">{message}</p>
        <p className="mt-4 text-xs text-muted">
          Confira se o backend está rodando e recarregue a página.
        </p>
      </div>
    </div>
  );
}

function Protected({ children }: { children: ReactNode }) {
  const { currentUser, loading, loadError } = useLibrary();
  if (loading) return <LoadingScreen />;
  if (loadError) return <ErrorScreen message={loadError} />;
  if (!currentUser) return <Navigate to="/entrar" replace />;
  return <>{children}</>;
}

function RequireProfile({
  profile,
  children,
}: {
  profile: UserProfile;
  children: ReactNode;
}) {
  const { currentUser, loading } = useLibrary();
  if (loading) return <LoadingScreen />;
  if (currentUser?.profile !== profile) return <Navigate to="/app/inicio" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <LibraryProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/entrar" element={<Login />} />
        <Route path="/cadastro" element={<Register />} />
        <Route
          path="/app"
          element={
            <Protected>
              <AppShell />
            </Protected>
          }
        >
          <Route index element={<Navigate to="/app/inicio" replace />} />
          <Route path="inicio" element={<Dashboard />} />
          <Route path="catalogo" element={<CatalogPage />} />
          <Route path="emprestimos" element={<LoansPage />} />
          <Route
            path="leitores"
            element={
              <RequireProfile profile="bibliotecario">
                <UsersPage />
              </RequireProfile>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </LibraryProvider>
  );
}