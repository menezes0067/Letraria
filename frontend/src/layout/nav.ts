import { BookCheck, Landmark, LibraryBig, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { UserProfile } from "../types";

export interface NavItem {
  to: string;
  title: string;
  short: string;
  icon: LucideIcon;
  roles: UserProfile[];
}

export const NAV: NavItem[] = [
  {
    to: "/app/inicio",
    title: "Sala de leitura",
    short: "Início",
    icon: Landmark,
    roles: ["bibliotecario", "aluno"],
  },
  {
    to: "/app/catalogo",
    title: "Catálogo",
    short: "Catálogo",
    icon: LibraryBig,
    roles: ["bibliotecario", "aluno"],
  },
  {
    to: "/app/emprestimos",
    title: "Empréstimos",
    short: "Empréstimos",
    icon: BookCheck,
    roles: ["bibliotecario", "aluno"],
  },
  {
    to: "/app/leitores",
    title: "Leitores",
    short: "Leitores",
    icon: Users,
    roles: ["bibliotecario"],
  },
];

export function navFor(role: UserProfile): NavItem[] {
  return NAV.filter((item) => item.roles.includes(role));
}
