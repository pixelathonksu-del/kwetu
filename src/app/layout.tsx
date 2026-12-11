import type { Metadata } from "next";
import "./inka.css";

export const metadata: Metadata = {
  title: "Inka — Our family, remembered",
  description:
    "A home for family stories, people, traditions and the history that connects generations.",
  icons: {
    icon: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
