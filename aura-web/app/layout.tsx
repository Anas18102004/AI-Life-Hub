import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import dynamic from 'next/dynamic';

// Dynamically import the ConvaiWidget with SSR disabled
const ConvaiWidget = dynamic(
  () => import('@/components/elevenlabs/ConvaiWidget'),
  { ssr: false }
);

export const metadata: Metadata = {
  title: "AURA - The AI Life Hub",
  description: "Your personal AI life companion. Plan. Automate. Sync. Everywhere.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <Providers>
          {children}
          <ConvaiWidget />
        </Providers>
      </body>
    </html>
  );
}
