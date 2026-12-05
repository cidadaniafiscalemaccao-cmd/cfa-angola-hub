import { ReactNode } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import PartnersStrip from "./PartnersStrip";

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <PartnersStrip />
      <Footer />
    </div>
  );
};

export default Layout;
