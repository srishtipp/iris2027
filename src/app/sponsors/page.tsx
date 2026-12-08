import type { Metadata } from "next";
import SponsorsPage from "@/components/SponsorsPage/SponsorsPage";

export const metadata: Metadata = {
  title: "Sponsors & Partners | IRIS 2027",
  description:
    "Meet the sponsors and partners supporting IRIS at IIM Indore.",
};

export default function Sponsors() {
  return <SponsorsPage />;
}