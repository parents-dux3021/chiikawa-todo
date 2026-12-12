import type { Metadata } from "next";
import { Archivo, IBM_Plex_Sans_KR, Source_Code_Pro } from "next/font/google";
import { AppStateProvider } from "@/components/providers/AppStateProvider";
import { Header } from "@/components/layout/Header";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const ibmPlexSansKR = IBM_Plex_Sans_KR({
  variable: "--font-ibm-plex-sans-kr",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const sourceCodePro = Source_Code_Pro({
  variable: "--font-source-code-pro",
  subsets: ["latin"],
  weight: ["500", "600"],
});

export const metadata: Metadata = {
  title: "Kusa Labor — 오늘의 노동 일지",
  description:
    "제초와 토벌 퀘스트를 완료하고 보수를 모아 파트너와 함께 성장하는 감성 할 일 관리 앱",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${archivo.variable} ${ibmPlexSansKR.variable} ${sourceCodePro.variable} h-full antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
        <AppStateProvider>
          <Header />
          <main className="flex-1 max-w-[1200px] w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg md:py-gutter-xl">
            {children}
          </main>
        </AppStateProvider>
      </body>
    </html>
  );
}
