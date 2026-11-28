import type { Metadata, Viewport } from "next";
import ServiceWorkerRegister from "@/components/common/ServiceWorkerRegister";
import "./globals.css";

export const metadata: Metadata = {
  title: "Interior Quotation Maker",
  description: "Offline-first quotation maker for interior contractors",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Quotation",
  },
};

export const viewport: Viewport = {
  themeColor: "#F5EEE3",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased" style={{ colorScheme: 'light' }} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#F5EEE3" />
        <meta name="color-scheme" content="light" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-bg text-ink" suppressHydrationWarning>
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
