import "../styles/globals.css";
import { QueryProvider } from "../components/QueryProvider";
import { ReactNode } from "react";
import { AuthProvider } from "../hooks/useAuth";

export const metadata = {
  title: "GeM Vendor Intelligence Agent",
  description: "Tender intelligence for Indian government vendors"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          <AuthProvider>{children}</AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}

