import "./globals.css";

export const metadata = {
  title: "AI Support Triage Hub",
  description: "Agent dashboard for AI triage",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
