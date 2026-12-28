import type { Metadata, Viewport } from "next";
import { Noto_Naskh_Arabic, Noto_Nastaliq_Urdu, Noto_Sans_Devanagari, Readex_Pro } from "next/font/google";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import "./globals.css";
import TanstackProvider from "../provider/tanstack-provider";
import { ThemeProvider } from "@/provider/theme-provider";
import { MuiProvider } from "@/provider/mui-provider";
import { ServiceWorkerRegister } from "@/components/pwa/service-worker-register";
import { Toaster } from "@/components/ui/sonner";

// One family for the interface that covers both Latin and Arabic.
const readex = Readex_Pro({
  variable: "--font-readex",
  subsets: ["latin", "latin-ext", "arabic"],
});

// Arabic being taught: a clear book hand with well-placed vowel marks.
const naskh = Noto_Naskh_Arabic({
  variable: "--font-naskh",
  subsets: ["arabic"],
});

// The sloping style Urdu is read in. Not preloaded, so only learners who see it download it.
const nastaliq = Noto_Nastaliq_Urdu({
  variable: "--font-nastaliq",
  subsets: ["arabic"],
  preload: false,
});

const devanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari"],
  preload: false,
});

const title = "LearnHub";
const description =
  "Learn to read, write and speak Arabic, Urdu and Hindi in short interactive lessons.";

export const metadata: Metadata = {
  title: { default: `${title}: learn Arabic, Urdu and Hindi`, template: `%s | ${title}` },
  description,
  applicationName: title,
  manifest: "/manifest.webmanifest",
  icons: { apple: [{ url: "/icons/icon-192.png" }] },
  openGraph: { title, description, siteName: title, type: "website" },
  appleWebApp: { capable: true, statusBarStyle: "default", title },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b191b" },
    { media: "(prefers-color-scheme: light)", color: "#eef4f3" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${readex.variable} ${naskh.variable} ${nastaliq.variable} ${devanagari.variable}`}>
      <body className="antialiased">
        <InitColorSchemeScript attribute="data-mui-color-scheme" />
        <TanstackProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            <MuiProvider>
              {children}
              <Toaster position="top-center" />
            </MuiProvider>
          </ThemeProvider>
          <ServiceWorkerRegister />
        </TanstackProvider>
      </body>
    </html>
  );
}
