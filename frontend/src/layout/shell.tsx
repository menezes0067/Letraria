import { Outlet, useLocation } from "react-router-dom";

import { useLibrary } from "../lib/library";
import type { UserProfile } from "../types";
import { LibrarianLayout } from "./librarian-layout";
import { navFor } from "./nav";
import { StudentLayout } from "./student-layout";

export function AppShell() {
  const { pathname } = useLocation();
  const { currentUser } = useLibrary();

  const role: UserProfile = currentUser?.profile ?? "aluno";
  const nav = navFor(role);
  const activeKey =
    nav.find((item) => pathname.startsWith(item.to))?.to ?? "/app/inicio";
  const title = nav.find((item) => item.to === activeKey)?.title ?? "Letraria";

  if (role === "bibliotecario") {
    return (
      <LibrarianLayout title={title}>
        <Outlet />
      </LibrarianLayout>
    );
  }

  return (
    <StudentLayout title={title}>
      <Outlet />
    </StudentLayout>
  );
}
