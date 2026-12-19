import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Freeze Frontier AI: write to everyone who can act",
  description:
    "Write to your members of Congress, governor, state legislators, mayor and international offices asking for an AI development freeze.",
};

/** Root layout. */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
