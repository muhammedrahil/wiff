import type { Metadata } from "next";
import WhiffLanding from "@/components/storefront/whiff/WhiffLanding";

export const metadata: Metadata = {
  description:
    "Turn your favorite photos, logos, or moods into fresh air. Custom air fresheners that smell as good as they look.",
};

export default function Home() {
  return <WhiffLanding />;
}
