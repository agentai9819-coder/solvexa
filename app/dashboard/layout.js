import { Instrument_Sans, Red_Hat_Text, Spline_Sans_Mono } from "next/font/google";
import "./obsidian.css";

const redHat = Red_Hat_Text({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-red-hat",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument",
});

const splineMono = Spline_Sans_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-spline-mono",
});

export const metadata = {
  title: "Solvexa — Lead Discovery & Outreach CRM",
  description: "Executive dark-mode B2B outreach and lead discovery CRM.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DashboardLayout({ children }) {
  return (
    <div
      className={`dark obsidian-shell ${redHat.variable} ${instrumentSans.variable} ${splineMono.variable} min-h-screen bg-obsidian text-on-background font-body antialiased selection:bg-primary selection:text-on-primary`}
    >
      {children}
    </div>
  );
}
