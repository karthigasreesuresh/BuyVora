import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import Toast from "@/components/Toast";

export const metadata: Metadata = {
  title: "BuyVora | Premium Luxury E-Commerce",
  description: "Exquisite designs, premium essentials, and luxury lifestyle pieces crafted for the modern individual.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#faf9f6] text-[#1c1917] dark:bg-[#0f0f0e] dark:text-[#f5f5f4] flex flex-col font-sans">
        <AppProvider>
          {children}
          <Toast />
        </AppProvider>
      </body>
    </html>
  );
}
