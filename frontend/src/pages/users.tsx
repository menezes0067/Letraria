import { LibraryBig, UserPlus } from "lucide-react";
import { useState, type FormEvent } from "react";

import { EmptyState } from "../components/feature/empty-state";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { useLibrary } from "../lib/library";
import type { User, UserProfile } from "../types";
import { PROFILE_LABEL } from "../types";

const INITIAL_TONES = [
  "bg-leather/12 text-leather",
  "bg-binding/12 text-binding",
  "bg-gold/14 text-gold",
  "bg-danger/10 text-danger",
];

export function UsersPage() {
  const { users, loans, loading, currentUser, addUser } = useLibrary();
  const [addOpen, setAddOpen] = useState(false);

  const isLibrarian = currentUser?.profile === "bibliotecario";

  const openLoansByUser = (userId: string) =>
    loans.filter((l) => l.userId === userId && l.actualReturnDate === null).length;

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-sepia">
          {users.length} {users.length === 1 ? "carteirinha cadastrada" : "carteirinhas cadastradas"}
        </p>
        {isLibrarian && (
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button>
                <UserPlus />
                Cadastrar leitor
              </Button>
            </DialogTrigger>
            <DialogContent>
              <NewUserForm
                onDone={async (input) => {
                  await addUser(input);
                  setAddOpen(false);
                }}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-card border border-line-strong/50 bg-paper-deep"
            />
          ))}
        </div>
      ) : users.length === 0 ? (
        <EmptyState
          icon={LibraryBig}
          title="Nenhum leitor ainda."
          description="Cadastre a primeira carteirinha da estante."
          action={
            isLibrarian && (
              <Button className="w-full sm:w-auto" onClick={() => setAddOpen(true)}>
                <UserPlus />
                Cadastrar leitor
              </Button>
            )
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {users.map((user, idx) => (
            <MembershipCard
              key={user.id}
              user={user}
              openLoans={openLoansByUser(user.id)}
              tone={INITIAL_TONES[idx % INITIAL_TONES.length] ?? INITIAL_TONES[0]}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function MembershipCard({
  user,
  openLoans,
  tone,
}: {
  user: User;
  openLoans: number;
  tone: string;
}) {
  const initials = user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  return (
    <div className="group relative overflow-hidden rounded-card border border-line-strong/70 bg-parchment p-5 shadow-paper transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift">
      <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-leather via-gold-soft to-binding" />
      <div className="flex items-center gap-4">
        <Avatar className="size-12 border-line-strong">
          <AvatarFallback className={tone}>{initials}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-lg font-semibold text-ink">
            {user.name}
          </p>
          <p className="truncate text-sm text-sepia">{user.email}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <Badge
          variant={user.profile === "bibliotecario" ? "gold" : "soft"}
          className="normal-case"
        >
          {user.profile === "bibliotecario" ? "✦ " : ""}
          {PROFILE_LABEL[user.profile]}
        </Badge>
        <span className="truncate font-mono text-xs text-muted" title={user.id}>
          nº {user.id.toUpperCase()}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 rounded-card border border-line-strong/70 bg-paper-deep/50 px-3 py-2">
        <span className="text-xs font-semibold text-muted">Fichas em aberto</span>
        <span className="font-display text-lg font-semibold leading-none text-ink">
          {openLoans}
        </span>
      </div>
    </div>
  );
}

function NewUserForm({
  onDone,
}: {
  onDone: (input: {
    name: string;
    email: string;
    password: string;
    profile: UserProfile;
  }) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profile, setProfile] = useState<UserProfile>("aluno");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onDone({ name: name.trim(), email: email.trim(), password, profile });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível cadastrar o leitor.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <DialogHeader>
        <DialogTitle>Nova carteirinha</DialogTitle>
        <DialogDescription>
          Cadastre um leitor ou bibliotecário no registro da estante.
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="u-name">Nome completo</Label>
          <Input
            id="u-name"
            required
            placeholder="Ana Beatriz Souza"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="u-email">E-mail</Label>
          <Input
            id="u-email"
            type="email"
            required
            placeholder="leitora@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="u-password">Senha</Label>
          <Input
            id="u-password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="u-profile">Perfil</Label>
          <Select value={profile} onValueChange={(v) => setProfile(v as UserProfile)}>
            <SelectTrigger id="u-profile">
              <SelectValue placeholder="Perfil" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="aluno">{PROFILE_LABEL.aluno}</SelectItem>
              <SelectItem value="bibliotecario">{PROFILE_LABEL.bibliotecario}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-card border border-danger/30 bg-danger-soft px-3 py-2 text-sm font-medium text-danger"
        >
          {error}
        </p>
      )}

      <DialogFooter>
        <Button type="submit" disabled={saving}>
          {saving ? "Emitindo…" : "Emitir carteirinha"}
        </Button>
      </DialogFooter>
    </form>
  );
}