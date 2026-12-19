import Script from "next/script";
import { buildClarityInitScript, isValidClarityProjectId } from "@/lib/clarity";

export function ClarityScript() {
  const projectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID?.trim();
  if (!projectId || !isValidClarityProjectId(projectId)) {
    return null;
  }

  const inlineScript = buildClarityInitScript(projectId);
  if (!inlineScript) {
    return null;
  }

  return (
    <Script
      id="microsoft-clarity"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{ __html: inlineScript }}
    />
  );
}
