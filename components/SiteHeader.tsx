"use client";

import { usePathname } from "next/navigation";
import LandingHeader from "@/components/storefront/whiff/LandingHeader";
import CustomizeHeader from "@/components/storefront/whiff/CustomizeHeader";

/** The customize page has its own header design; every other page uses the landing header. */
export default function SiteHeader() {
  const pathname = usePathname();
  return pathname === "/customize" ? <CustomizeHeader /> : <LandingHeader />;
}
