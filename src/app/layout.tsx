import type { Metadata, Viewport } from "next";
import "./globals.css";
import { RESCUE_SCRIPT } from "@/lib/live-update";
import { AppShell } from "@/components/app-shell";
import { StoreProvider } from "@/components/providers/store-provider";
import { ToastProvider } from "@/components/providers/toast-provider";

export const metadata: Metadata = {
  title: "BetterNotes",
  description: "Poznámky s fotkami, které zůstávají v telefonu.",
};

export const viewport: Viewport = {
  // Jen tmavě, jako ostatní appky. colorScheme brání vynucenému "auto dark" Chromu.
  themeColor: "#000000",
  colorScheme: "dark",
  // Nativní appka: obsah až do rohů, žádné zoomování dvojklikem.
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

/** Appka je jen tmavá; třída `dark` zůstává kvůli `dark:` variantám a stavové liště. */
const themeScript = `try{document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <meta name="version" content={process.env.NEXT_PUBLIC_BUNDLE_VERSION || "dev"} />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: RESCUE_SCRIPT }} />
      </head>
      <body className="min-h-dvh antialiased">
        <StoreProvider>
          <ToastProvider>
            <AppShell>{children}</AppShell>
          </ToastProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
