import "@fontsource-variable/cormorant-garamond/wght.css";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "@fontsource-variable/inter/wght.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "./style.css";

export const metadata = {
  metadataBase: new URL("https://solvexa.dpdns.org"),
  alternates: { canonical: "/" },
  title: "Solvexa — Bespoke Digital Flagships",
  description: "Bespoke, conversion-engineered websites for established businesses across the US and Europe. See your custom homepage concept before you decide."
};

export default function Layout({ children }) {
  return <html lang="en"><body suppressHydrationWarning>{children}</body></html>;
}
