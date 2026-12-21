import type { Metadata } from "next";
import "./globals.css";
import "./route-transitions.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ThemeProvider } from "@/components/theme-provider";
import { PageTransition } from "@/components/page-transition";
import { BootSequence } from "@/components/boot-sequence";

export const metadata: Metadata = {
  title: { default: "DEPARTMENT DEVELOPMENT", template: "%s | DEPARTMENT DEVELOPMENT" },
  description: "Цифровая экосистема разработчиков, авторов и покупателей.",
  metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <BootSequence />
          <SiteHeader />
          <main><PageTransition>{children}</PageTransition></main>
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
