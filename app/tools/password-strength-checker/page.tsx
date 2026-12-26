import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { PasswordStrengthChecker } from "@/components/tools/phase-seven-tools";

export const metadata: Metadata = {
  title: "Password Strength Checker — TOOLBOX INDIA",
  description:
    "Check password length, character variety and common weak patterns locally in your browser.",
};

export default function PasswordStrengthCheckerPage() {
  return (
    <ToolPage
      title="Password Strength Checker"
      description="Get a local estimate based on length, character variety and common patterns."
      category="Security & Developer Tools"
      icon={ShieldCheck}
    >
      <PasswordStrengthChecker />
    </ToolPage>
  );
}
