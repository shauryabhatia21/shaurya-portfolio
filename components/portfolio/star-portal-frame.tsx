"use client";

import * as React from "react";
import { ShaderButtons } from "@designcodeio/threeui/components/ShaderButtons";
import "@designcodeio/threeui/style.css";

export function StarPortalFrame({
  className = "",
}: {
  className?: string;
}) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div
      className={`shader-frame relative overflow-hidden rounded-2xl border-2 border-[#fff4d8]/25 bg-[#0d0a12] shadow-2xl ${className}`}
      style={{ height: "136px" }}
    >
      {mounted ? (
        <ShaderButtons
          mode="dark"
          hue={0}
          saturation={1.0}
          brightness={1.0}
        />
      ) : null}
    </div>
  );
}
