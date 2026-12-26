import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { PublicIpInformation } from "@/components/tools/network-web-tools";

export const metadata: Metadata = {
  title: "Public IP Information — TOOLBOX INDIA",
  description:
    "Look up your public IPv4 or IPv6 address and approximate provider-supplied location information.",
};

export default function PublicIpInformationPage() {
  return (
    <ToolPage
      title="Public IP Information"
      description="Look up the IP address and approximate location information visible to a public provider."
      category="Network & Web Tools"
      icon={MapPin}
    >
      <PublicIpInformation />
    </ToolPage>
  );
}
