import type { Metadata } from "next";
import CustomizePage from "@/components/storefront/whiff/CustomizePage";

export const metadata: Metadata = {
  title: "Custom Photo Air Freshener",
  description:
    "Upload your photo and get it printed on a custom air freshener. Double sided, packaged individually, with volume discounts.",
  alternates: { canonical: "/customize" },
};

export default function CustomizeRoute() {
  return <CustomizePage />;
}
