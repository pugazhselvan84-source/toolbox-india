import type { Metadata } from "next";
import { KeyRound } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { PasswordGenerator } from "@/components/tools/phase-seven-tools";

export const metadata: Metadata = {
  title: "Password Generator — TOOLBOX INDIA",
  description:
    "Generate strong random passwords locally with the browser cryptographic API.",
};

export default function PasswordGeneratorPage() {
  return (
    <ToolPage
      title="Password Generator"
      description="Generate secure random passwords with configurable length, character groups and ambiguity exclusions."
      category="Security & Developer Tools"
      icon={KeyRound}
    >
      <PasswordGenerator />
    </ToolPage>
  );
}
