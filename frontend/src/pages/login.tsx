import { KeyRound, Mail, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

// (brand shown by AuthShell)
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { AuthShell } from "../layout/auth-shell";
import { useLibrary } from "../lib/library";

export function Login() {
  const { signIn } = useLibrary();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const registered = location.state?.registered === true;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      await signIn(email.trim(), password);
      navigate("/app/inicio", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível entrar.");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell>
      <div className="text-center">
        <p className="letterhead text-leather">Acesso à plataforma</p>
        <h1 className="display-heading mt-3 font-display text-[2rem] leading-tight font-semibold tracking-[-0.03em] text-ink sm:text-[2.35rem]">
          Entrar na estante
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-sepia">
          Entre com a carteirinha criada no cadastro para consultar o catálogo,
          registrar empréstimos e acompanhar seus prazos.
        </p>
      </div>

      {registered && (
        <p
          role="status"
          className="mt-6 flex items-start gap-2 rounded-card border border-success/30 bg-success-soft px-3 py-2 text-sm font-medium text-success"
        >
          <ShieldCheck className="mt-0.5 size-4 shrink-0" />
          Carteirinha emitida! Entre com a senha criada para começar.
        </p>
      )}

      <form onSubmit={onSubmit} className="mt-7 grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="email">
            <Mail className="size-4 text-muted" /> E-mail
          </Label>
          <Input
            id="email"
            type="email"
            required
            autoComplete="email"
            placeholder="voce@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">
            <KeyRound className="size-4 text-muted" /> Senha
          </Label>
          <Input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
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
          {pending ? "Folheando…" : "Entrar na estante"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-sepia">
        Ainda não tem carteirinha?{" "}
        <Link
          to="/cadastro"
          className="inline-flex min-h-11 items-center font-semibold text-binding transition-colors hover:text-leather focus-visible:rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          Criar conta
        </Link>
      </p>
    </AuthShell>
  );
}