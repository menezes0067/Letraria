import { KeyRound, Mail, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

// (brand shown by AuthShell)
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { AuthShell } from "../layout/auth-shell";
import { useLibrary } from "../lib/library";
import { PROFILE_LABEL } from "../types";
import type { UserProfile } from "../types";

export function Register() {
  const { addUser } = useLibrary();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [profile, setProfile] = useState<UserProfile>("aluno");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("As senhas não conferem. Revise a confirmação.");
      return;
    }
    setPending(true);
    try {
      await addUser({ name: name.trim(), email: email.trim(), password, profile });
      navigate("/entrar", { replace: true, state: { registered: true } });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Não foi possível emitir a carteirinha.",
      );
      setPending(false);
    }
  }

  return (
    <AuthShell>
      <div className="text-center">
        <p className="letterhead text-leather">Carteirinha da plataforma</p>
        <h1 className="display-heading mt-3 font-display text-[2rem] leading-tight font-semibold tracking-[-0.03em] text-ink sm:text-[2.35rem]">
          Criar sua carteirinha
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-sepia">
          Crie seu acesso à Letraria para consultar o catálogo, fazer empréstimos
          e acompanhar seus prazos.
        </p>
      </div>

      <form onSubmit={onSubmit} className="mt-7 grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="r-name">
            <UserRound className="size-4 text-muted" /> Nome completo
          </Label>
          <Input
            id="r-name"
            required
            autoComplete="name"
            placeholder="Ana Beatriz Souza"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="r-email">
            <Mail className="size-4 text-muted" /> E-mail
          </Label>
          <Input
            id="r-email"
            type="email"
            required
            autoComplete="email"
            placeholder="voce@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="r-password">
              <KeyRound className="size-4 text-muted" /> Senha
            </Label>
            <Input
              id="r-password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="r-confirm">
              <KeyRound className="size-4 text-muted" /> Confirmar senha
            </Label>
            <Input
              id="r-confirm"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="••••••••"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="r-profile">
            <UserRound className="size-4 text-muted" /> Perfil
          </Label>
          <Select value={profile} onValueChange={(v) => setProfile(v as UserProfile)}>
            <SelectTrigger id="r-profile">
              <SelectValue placeholder="Perfil" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="aluno">{PROFILE_LABEL.aluno}</SelectItem>
              <SelectItem value="bibliotecario">{PROFILE_LABEL.bibliotecario}</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted">
            {profile === "aluno"
              ? "Aluno consulta o catálogo e acompanha o próprio histórico."
              : "Bibliotecário gerencia livros, leitores e empréstimos."}
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-card border border-danger/30 bg-danger-soft px-3 py-2 text-sm font-medium text-danger"
          >
            {error}
          </p>
        )}

        <Button type="submit" size="lg" disabled={pending} className="w-full">
          {pending ? "Emitindo…" : "Emitir carteirinha"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-sepia">
        Já tem carteirinha?{" "}
        <Link
          to="/entrar"
          className="inline-flex min-h-11 items-center font-semibold text-binding transition-colors hover:text-leather focus-visible:rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          Entrar na estante
        </Link>
      </p>
    </AuthShell>
  );
}