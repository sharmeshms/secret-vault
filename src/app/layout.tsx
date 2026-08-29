import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Secret Vault | TECHNOVIT × GDG",
  description:
    "A prompt injection CTF sandbox by GDG VIT Chennai for TechnoVIT. Break through the AI vault's defenses and capture the flag.",
  keywords: [
    "CTF",
    "Capture The Flag",
    "Prompt Injection",
    "GDG",
    "TechnoVIT",
    "AI Security",
  ],
  authors: [{ name: "GDG VIT Chennai" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Orbitron:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
