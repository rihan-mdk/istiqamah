import type { Metadata, Viewport } from "next";
import "./globals.css";
import { IstiqamahProvider } from "@/context/IstiqamahContext";
import { AppShell } from "@/components/AppShell";
import { SplashOverlay } from "@/components/SplashOverlay";
import { SourceCardsOverlay } from "@/components/SourceCardsOverlay";

export const metadata: Metadata = {
  title: "Istiqamah — Personal Deen Companion",
  description:
    "A calm, minimal Islamic daily companion for Salah, Qur'an recitation, Dhikr, and morning & evening Adhkar.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Istiqamah",
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#4A5233",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Amiri+Quran&family=Amiri:wght@400;700&family=Cormorant+Garamond:wght@500;600&family=PT+Sans:wght@400;700&family=PT+Mono:wght@400;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('istiqamah-theme')==='dark')document.documentElement.classList.add('dark');}catch(e){}`,
          }}
        />
      </head>
      <body className="bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body antialiased">
        <SplashOverlay />
        <SourceCardsOverlay />
        <IstiqamahProvider>
          <AppShell>{children}</AppShell>
        </IstiqamahProvider>
      </body>
    </html>
  );
}
