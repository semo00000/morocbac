import type { Metadata } from "next";
import { Inter, Noto_Sans_Arabic } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Header, BottomNav, Sidebar } from "@/components/layout/Navigation";
import { AuthProvider } from "@/lib/auth";
import { TranslationProvider } from "@/lib/i18n";
import { QueryProvider } from "@/components/providers/query-provider";

const inter = Inter({
  subsets: ["latin"],
  display: 'swap',
  variable: '--font-inter',
});

const notoArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  display: 'swap',
  variable: '--font-arabic',
});

export const metadata: Metadata = {
  title: "MorocBac - Réussis ton Baccalauréat",
  description: "La plateforme d'études #1 pour les étudiants marocains du baccalauréat. Mathématiques, Physique, Chimie, et SVT.",
  keywords: ["baccalauréat", "maroc", "études", "mathématiques", "physique", "chimie", "svt"],
  authors: [{ name: "MorocBac" }],
  openGraph: {
    title: "MorocBac - Réussis ton Baccalauréat",
    description: "La plateforme d'études #1 pour les étudiants marocains",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" dir="ltr" suppressHydrationWarning>
      <body className={`${inter.variable} ${notoArabic.variable} font-sans overflow-x-hidden`}>
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const darkMode = localStorage.getItem('darkMode');
                  if (darkMode === 'true') {
                    document.documentElement.classList.add('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
        <QueryProvider>
          <AuthProvider>
            <TranslationProvider>
              <Header />
              <div className="flex min-h-[calc(100vh-4rem)]">
                <Sidebar />
                <main className="flex-1 pb-20 md:pb-8 w-full md:ml-64">
                  {children}
                </main>
              </div>
              <BottomNav />
            </TranslationProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}

