"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setCarregando(true);
    setErro(null);

    const resultado = await signIn("credentials", { email, password: senha, redirect: false });

    setCarregando(false);

    if (!resultado || resultado.error) {
      setErro("Email ou senha inválidos.");
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <main className="mx-auto flex max-w-sm flex-1 flex-col justify-center gap-6 px-4 py-16">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Login administrativo</h1>
        <p className="text-sm text-foreground-muted">Acesse para gerenciar o catálogo da fauna brasileira.</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          Email
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-lg border border-border bg-background-card px-3 py-2 focus:border-primary focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Senha
          <input
            type="password"
            required
            autoComplete="current-password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className="rounded-lg border border-border bg-background-card px-3 py-2 focus:border-primary focus:outline-none"
          />
        </label>

        {erro && <p className="text-sm text-status-cr">{erro}</p>}

        <button
          type="submit"
          disabled={carregando}
          className="rounded-lg bg-primary px-4 py-2 font-medium text-black/85 transition hover:bg-primary-soft disabled:opacity-60"
        >
          {carregando ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </main>
  );
}
