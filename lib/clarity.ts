const CLARITY_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export function isValidClarityProjectId(id: string | null | undefined): boolean {
  if (typeof id !== "string") {
    return false;
  }
  const trimmed = id.trim();
  return trimmed.length > 0 && CLARITY_ID_PATTERN.test(trimmed);
}

export function buildClarityInitScript(projectId: string): string {
  if (!isValidClarityProjectId(projectId)) {
    return "";
  }
  const cleanId = projectId.trim();
  return [
    "(function(c,l,a,r,i,t,y){",
    "c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};",
    "t=l.createElement(r);t.async=1;t.src=\"https://www.clarity.ms/tag/\"+i;",
    "y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);",
    `})(window,document,"clarity","script",${JSON.stringify(cleanId)});`,
  ].join("");
}
