import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Настолочка — магазин настільних ігор",
    template: "%s | Настолочка",
  },
  description:
    "Знайдіть настільну гру для друзів і родини: каталог, фільтри, обране та кошик.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uk" className="h-full antialiased" suppressHydrationWarning>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
