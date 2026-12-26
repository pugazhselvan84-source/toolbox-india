"use client";

import { useRef, useState, type FormEvent } from "react";
import { Clipboard, Download, RotateCcw } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import {
  ToolButton,
  ToolCard,
  ToolError,
  ToolField,
} from "@/components/tools/tool-ui";

type QrMode = "text" | "url" | "wifi";
type WifiSecurity = "WPA" | "nopass";

const MAX_QR_BYTES = 2000;

function escapeWifiValue(value: string): string {
  return value.replace(/[\\;,:"']/g, "\\$&");
}

function utf8Length(value: string): number {
  return new TextEncoder().encode(value).length;
}

function createExportCanvas(
  source: HTMLCanvasElement,
  size: number,
): HTMLCanvasElement | null {
  const output = document.createElement("canvas");
  output.width = size;
  output.height = size;
  const context = output.getContext("2d");
  if (!context) return null;
  context.drawImage(source, 0, 0, size, size);
  return output;
}

export function QrCodeGenerator() {
  const [mode, setMode] = useState<QrMode>("text");
  const [text, setText] = useState("");
  const [network, setNetwork] = useState("");
  const [password, setPassword] = useState("");
  const [security, setSecurity] = useState<WifiSecurity>("WPA");
  const [size, setSize] = useState(192);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setStatus("");

    let qrValue = mode === "text" ? text : text.trim();
    if (mode === "wifi") {
      if (!network.trim()) {
        setError("Enter the Wi-Fi network name (SSID).");
        setValue("");
        return;
      }
      if (security === "WPA" && !password) {
        setError("Enter a password, or choose Open network.");
        setValue("");
        return;
      }
      qrValue =
        security === "nopass"
          ? `WIFI:T:nopass;S:${escapeWifiValue(network)};;`
          : `WIFI:T:${security};S:${escapeWifiValue(network)};P:${escapeWifiValue(password)};;`;
    } else if (mode === "url") {
      try {
        const url = new URL(qrValue);
        if (url.protocol !== "http:" && url.protocol !== "https:") {
          throw new Error("Unsupported URL protocol");
        }
      } catch {
        setError("Enter a complete web address starting with http:// or https://.");
        setValue("");
        return;
      }
    }

    if (!qrValue) {
      setError(mode === "url" ? "Enter a web address to encode." : "Enter text to encode.");
      setValue("");
      return;
    }
    if (utf8Length(qrValue) > MAX_QR_BYTES) {
      setError("This content is too long for a QR code. Keep it under 2,000 UTF-8 bytes.");
      setValue("");
      return;
    }
    setValue(qrValue);
  }

  function clearInput() {
    setText("");
    setNetwork("");
    setPassword("");
    setValue("");
    setError("");
    setStatus("");
  }

  function updateMode(nextMode: QrMode) {
    setMode(nextMode);
    setValue("");
    setError("");
    setStatus("");
  }

  function downloadPng() {
    const source = canvasRef.current;
    if (!source) {
      setStatus("Generate a QR code before downloading.");
      return;
    }
    try {
      const canvas = createExportCanvas(source, size);
      if (!canvas) {
        setStatus("Could not prepare the QR image. Try generating it again.");
        return;
      }
      const link = document.createElement("a");
      link.download = "toolbox-india-qr-code.png";
      link.href = canvas.toDataURL("image/png");
      document.body.appendChild(link);
      link.click();
      link.remove();
      setStatus("PNG download started.");
    } catch {
      setStatus("Could not create the PNG. Try generating the QR code again.");
    }
  }

  async function copyQr() {
    const source = canvasRef.current;
    if (!source) {
      setStatus("Generate a QR code before copying.");
      return;
    }
    if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") {
      setStatus("Image copying is not supported here. Download the PNG instead.");
      return;
    }
    try {
      const canvas = createExportCanvas(source, size);
      if (!canvas) {
        setStatus("Could not prepare the QR image. Download the PNG instead.");
        return;
      }
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png"),
      );
      if (!blob) {
        setStatus("Could not prepare the QR image. Try downloading the PNG instead.");
        return;
      }
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      setStatus("QR code copied to clipboard.");
    } catch {
      setStatus("Could not copy the image. Download the PNG instead.");
    }
  }

  const handleContentChange = () => {
    setValue("");
    setError("");
    setStatus("");
  };

  return (
    <ToolCard>
      <form onSubmit={generate}>
        <label htmlFor="qr-mode" className="mb-2 block text-sm font-medium text-zinc-200">
          QR code type
        </label>
        <select
          id="qr-mode"
          value={mode}
          onChange={(event) => updateMode(event.target.value as QrMode)}
          className="h-12 w-full rounded-xl border border-white/10 bg-[#111113] px-3.5 text-sm text-white outline-none transition focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10"
        >
          <option value="text">Text</option>
          <option value="url">Website URL</option>
          <option value="wifi">Wi-Fi network</option>
        </select>

        {mode === "wifi" ? (
          <div className="mt-4 space-y-4">
            <ToolField
              label="Network name (SSID)"
              value={network}
              onChange={(event) => {
                setNetwork(event.target.value);
                handleContentChange();
              }}
              autoComplete="off"
            />
            <div>
              <label htmlFor="wifi-security" className="mb-2 block text-sm font-medium text-zinc-200">
                Network security
              </label>
              <select
                id="wifi-security"
                value={security}
                onChange={(event) => {
                  setSecurity(event.target.value as WifiSecurity);
                  handleContentChange();
                }}
                className="h-12 w-full rounded-xl border border-white/10 bg-[#111113] px-3.5 text-sm text-white outline-none transition focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10"
              >
                <option value="WPA">WPA / WPA2</option>
                <option value="nopass">Open network</option>
              </select>
            </div>
            {security === "WPA" && (
              <ToolField
                label="Network password"
                type="password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  handleContentChange();
                }}
                autoComplete="new-password"
              />
            )}
          </div>
        ) : (
          <div className="mt-4">
            <label htmlFor="qr-content" className="mb-2 block text-sm font-medium text-zinc-200">
              {mode === "url" ? "Website address" : "Text"}
            </label>
            <textarea
              id="qr-content"
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                handleContentChange();
              }}
              placeholder={mode === "url" ? "https://example.com" : "Type or paste your text..."}
              className="min-h-28 w-full resize-y rounded-xl border border-white/10 bg-[#111113] p-3.5 text-sm leading-6 text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10"
            />
          </div>
        )}

        <div className="mt-4">
          <label htmlFor="qr-size" className="mb-2 block text-sm font-medium text-zinc-200">
            Image size
          </label>
          <select
            id="qr-size"
            value={size}
            onChange={(event) => setSize(Number(event.target.value))}
            className="h-12 w-full rounded-xl border border-white/10 bg-[#111113] px-3.5 text-sm text-white outline-none transition focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10"
          >
            {[128, 192, 256, 320].map((option) => (
              <option key={option} value={option}>
                {option} × {option} px
              </option>
            ))}
          </select>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <ToolButton type="submit">Generate QR code</ToolButton>
          <ToolButton variant="secondary" onClick={clearInput}>
            <RotateCcw aria-hidden="true" size={15} />
            Clear input
          </ToolButton>
        </div>
      </form>
      <ToolError>{error}</ToolError>

      {value && (
        <div className="mt-6 rounded-xl border border-white/[0.07] bg-white/[0.02] p-5">
          <div className="flex justify-center rounded-xl bg-white p-4">
            <QRCodeCanvas
              ref={canvasRef}
              value={value}
              size={size}
              level="M"
              includeMargin
              bgColor="#ffffff"
              fgColor="#09090b"
              title="Generated QR code"
              className="h-auto max-w-full"
            />
          </div>
          <p className="mt-3 break-all text-center text-xs text-zinc-500">
            Generated in your browser. Nothing is uploaded.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <ToolButton onClick={downloadPng}>
              <Download aria-hidden="true" size={16} />
              Download PNG
            </ToolButton>
            <ToolButton variant="secondary" onClick={copyQr}>
              <Clipboard aria-hidden="true" size={15} />
              Copy QR image
            </ToolButton>
          </div>
        </div>
      )}
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
        {status}
      </p>
      <p className="mt-2 text-xs leading-5 text-zinc-500">
        Choose a type, enter the content, and generate. Wi-Fi QR codes use the
        standard WIFI format; choose Open network when no password is required.
      </p>
    </ToolCard>
  );
}
