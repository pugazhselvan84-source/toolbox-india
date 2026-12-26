import type { Metadata } from "next";
import { Monitor } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { UserAgentViewer } from "@/components/tools/network-web-tools";

export const metadata: Metadata = {
  title: "User Agent Viewer — TOOLBOX INDIA",
  description:
    "View your browser-reported user agent, platform, language and network status locally.",
};

export default function UserAgentViewerPage() {
  return (
    <ToolPage
      title="User Agent Viewer"
      description="View your browser's reported user-agent string and available platform information."
      category="Network & Web Tools"
      icon={Monitor}
    >
      <UserAgentViewer />
    </ToolPage>
  );
}
