import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/Footer";
import "./storefront.css";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="min-h-svh flex-1">{children}</main>
      <Footer />
    </>
  );
}
