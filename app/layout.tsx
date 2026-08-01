import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vértice — Perfil de Alex Ribeiro",
  description: "A identidade digital da sua evolução esportiva.",
  applicationName: "Vértice",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
  openGraph: {
    title: "Vértice — Seu progresso tem identidade",
    description: "Perfil esportivo, personagem e marcos pessoais em um só lugar.",
    type: "website",
    locale: "pt_BR",
    images: [
      {
        url: "https://erwinklein94.github.io/Game-Academia/og.png",
        width: 1728,
        height: 903,
        alt: "Vértice — Seu progresso tem identidade",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vértice — Seu progresso tem identidade",
    description: "Perfil esportivo, personagem e marcos pessoais em um só lugar.",
    images: ["https://erwinklein94.github.io/Game-Academia/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
