import type { Metadata } from "next";
import { JetBrains_Mono, Patrick_Hand, Shantell_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ChalkGritFilter from "@/components/chalk/ChalkGritFilter";

// Two voices: Patrick Hand for headings, Shantell Sans for reading. globals.css maps the roles to them.
const patrickHand = Patrick_Hand({ subsets: ["latin"], variable: "--font-chalk", weight: "400" });
const shantellSans = Shantell_Sans({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-play" });
// JetBrains Mono is only for real code
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code" });

export const metadata: Metadata = {
  title: "Akshat Dhaundiyal | Data scientist moving into AI product",
  description:
    "I turn messy data into decisions people believe. Play with the things I have built, read about them, or say hi.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://akshatdhaundiyal.com"),
  openGraph: {
    title: "Akshat Dhaundiyal | Data scientist moving into AI product",
    description:
      "I turn messy data into decisions people believe. Play with the things I have built, read about them, or say hi.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${patrickHand.variable} ${shantellSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var t = localStorage.getItem('theme');
                if (t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
                // The home page's fight intro plays once per visit
                if (sessionStorage.getItem('introSeen')) document.documentElement.dataset.introSeen = '';
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body className="bg-[#f6f4ee] dark:bg-[#121316] text-neutral-900 dark:text-neutral-100 min-h-screen flex flex-col font-sans selection:bg-[#d94e34]/30 selection:text-white antialiased transition-colors duration-200">
        <ThemeProvider>
          <div className="relative min-h-screen flex flex-col font-sans selection:bg-[#d94e34]/30 selection:text-white antialiased transition-colors duration-200">
            {/* Global Chalk Texture Filter */}
            <ChalkGritFilter />

            {/* Ambient Desk Pattern Background */}
            <div className="fixed inset-0 bg-desk-pattern opacity-70 pointer-events-none z-0" />

            {/* Hand-drawn navigation and footer */}
            <div className="relative z-10 flex flex-col min-h-screen">
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
