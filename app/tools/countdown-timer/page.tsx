import type { Metadata } from "next";
import { Timer } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { CountdownTimer } from "@/components/tools/phase-six-tools";

export const metadata: Metadata = {
  title: "Countdown Timer — TOOLBOX INDIA",
  description:
    "Set a local countdown with start, pause, resume, reset and optional browser sound or notifications.",
};

export default function CountdownTimerPage() {
  return (
    <ToolPage
      title="Countdown Timer"
      description="Set a custom countdown and start, pause, resume or reset it."
      category="Date & Time Tools"
      icon={Timer}
    >
      <CountdownTimer />
    </ToolPage>
  );
}
