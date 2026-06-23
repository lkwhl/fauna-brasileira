import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Fauna Brasileira | ArangoDB Multi-Model",
  description:
    "Catálogo da fauna brasileira construído para demonstrar os modelos de documentos, grafos e busca full-text do ArangoDB.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);

  return (
    <html lang="pt-BR" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
          <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
            <Link href="/" className="text-base font-semibold tracking-tight">
              🌿 Fauna Brasileira
            </Link>
            <div className="flex items-center gap-4 text-sm text-foreground-muted">
              <Link href="/" className="hover:text-foreground">
                Início
              </Link>
              <Link href="/grafo" className="hover:text-foreground">
                Explorador de Grafos
              </Link>
              <Link href={session ? "/admin" : "/login"} className="hover:text-foreground">
                {session ? "Admin" : "Login"}
              </Link>
            </div>
          </nav>
        </header>
        <div className="flex-1">{children}</div>
      </body>
    </html>
  );
}
