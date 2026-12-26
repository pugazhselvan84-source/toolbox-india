import type { Metadata } from "next";
import { Link } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { UrlParser } from "@/components/tools/network-web-tools";

export const metadata: Metadata = {
  title: "URL Parser — TOOLBOX INDIA",
  description:
    "Parse URL components and query parameters locally in your browser.",
};

export default function UrlParserPage() {
  return (
    <ToolPage
      title="URL Parser"
      description="Inspect a URL's protocol, hostname, port, path, query string, parameters and hash."
      category="Network & Web Tools"
      icon={Link}
    >
      <UrlParser />
    </ToolPage>
  );
}
