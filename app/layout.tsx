import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TOOLBOX INDIA — Simple Tools. Smarter Life.",
  description:
    "Free, simple and powerful online tools for everyday tasks. Discover the tools coming soon to TOOLBOX INDIA.",
  applicationName: "TOOLBOX INDIA",
  keywords: [
    "free online tools",
    "image tools",
    "PDF tools",
    "calculators",
    "student tools",
  ],
  openGraph: {
    title: "TOOLBOX INDIA — Simple Tools. Smarter Life.",
    description: "Free, simple and powerful online tools for everyday tasks.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="bg-canvas font-sans text-white antialiased">{children}</body>
    </html>
  );
}
