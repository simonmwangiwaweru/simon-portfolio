import type { Metadata } from "next";
import { Cormorant_Garamond, Poppins } from "next/font/google";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import AmbientCranes from "@/components/AmbientCranes";
import { site } from "@/lib/site";
import "./globals.css";

const cormorantGaramond = Cormorant_Garamond({ variable: "--font-display", subsets: ["latin"], weight: ["400", "500", "600"] });
const poppins = Poppins({ variable: "--font-body", subsets: ["latin"], weight: ["300", "400", "500", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Simon Mwangi Waweru â€” Full-Stack Developer & Designer", template: "%s â€” Simon Mwangi Waweru" },
  description: "Full-stack developer who ships real products â€” from USSD marketplaces to AI business tools â€” with a designer's eye. Based in Nairobi, Kenya.",
  openGraph: { title: "Simon Mwangi Waweru â€” Full-Stack Developer & Designer", description: "Full-stack developer who ships real products â€” from USSD marketplaces to AI business tools â€” with a designer's eye.", url: site.url, siteName: "Simon Mwangi Waweru", locale: "en_US", type: "website" },
  twitter: { card: "summary_large_image", title: "Simon Mwangi Waweru â€” Full-Stack Developer & Designer", description: "Full-stack developer who ships real products â€” from USSD marketplaces to AI business tools â€” with a designer's eye." },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${cormorantGaramond.variable} ${poppins.variable} h-full antialiased`}><body className="flex min-h-full flex-col bg-paper font-body text-ink"><AmbientCranes /><Nav /><main className="flex-1">{children}</main><Footer /></body></html>;
}
