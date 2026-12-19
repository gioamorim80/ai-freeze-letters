import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Freeze Frontier AI: write to everyone who can act",
  description:
    "Write to your members of Congress, governor, state legislators, mayor and international offices asking for an AI development freeze.",
};

/**
 * Root layout. Props are typed explicitly: Next's generated LayoutProps only exists after a build,
 * and CI type-checks before building.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
