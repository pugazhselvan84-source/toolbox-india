import type { Metadata } from "next";
import { Globe } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { HttpStatusChecker } from "@/components/tools/network-web-tools";

export const metadata: Metadata = {
  title: "HTTP Status Checker — TOOLBOX INDIA",
  description:
    "Check a URL's HTTP status directly from your browser, subject to CORS and network restrictions.",
};

export default function HttpStatusCheckerPage() {
  return (
    <ToolPage
      title="HTTP Status Checker"
      description="Send a direct browser request to check a URL's HTTP response status and timing."
      category="Network & Web Tools"
      icon={Globe}
    >
      <HttpStatusChecker />
    </ToolPage>
  );
}
