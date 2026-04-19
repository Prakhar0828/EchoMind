import type { Metadata } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import { AppHeader } from "@/components/AppHeader";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "EchoMind — Voice notes",
  description: "One-tap voice capture, transcription, and structured notes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${spaceGrotesk.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-body bg-background text-on-background">
        <AppHeader />
        <div className="flex-1 flex flex-col pt-[4.5rem]">{children}</div>
      </body>
    </html>
  );
}
