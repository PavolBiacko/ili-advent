import { Great_Vibes, Lora, Nunito, Playfair_Display } from "next/font/google";
import { cookies, headers } from "next/headers";
import type { ReactNode } from "react";
import Background from "@/components/Background";
import { LANG_COOKIE } from "@/lib/config";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { resolveLang, TRANSLATIONS } from "@/i18n/languages";
import "./globals.css";

// latin-ext covers Turkish (ş ğ ı İ) and Slovak (č ľ ť ž ô) letters.
const script = Great_Vibes({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--font-script" });
const serif = Playfair_Display({ subsets: ["latin", "latin-ext"], variable: "--font-serif" });
const sans = Nunito({ subsets: ["latin", "latin-ext"], variable: "--font-sans" });
const letter = Lora({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], variable: "--font-letter" });

export async function generateMetadata() {
  const lang = await currentLang();
  return {
    title: TRANSLATIONS[lang].title,
    description: "24 little gifts until Christmas",
    robots: { index: false, follow: false },
  };
}

export const viewport = {
  themeColor: "#2a0a18",
  width: "device-width",
  initialScale: 1,
};

async function currentLang() {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  return resolveLang(cookieStore.get(LANG_COOKIE)?.value, headerStore.get("accept-language"));
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const lang = await currentLang();
  return (
    <html lang={lang} className={[script, serif, sans, letter].map((f) => f.variable).join(" ")}>
      <body>
        <Background />
        <LanguageProvider initialLang={lang}>{children}</LanguageProvider>
      </body>
    </html>
  );
}
