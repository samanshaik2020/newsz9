"use client";
import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { supportsImageOptimization } from "@/lib/image-config";

export default function NewsImage({ optimizeRemote = false, ...props }: ImageProps & { optimizeRemote?: boolean }) {
  const [failure, setFailure] = useState<{ src: ImageProps["src"]; final: boolean }>();
  const failed = failure?.src === props.src ? failure : undefined;
  const { src } = props;
  const remote = typeof src === "string" && /^https?:/.test(src);
  const unoptimized = Boolean(props.unoptimized || (remote && (failed || !optimizeRemote || !supportsImageOptimization(src))));
  if (failed?.final) return <span role="img" aria-label={props.alt} className={props.fill ? "absolute inset-0 grid place-items-center bg-zinc-100 text-red-700" : "grid min-h-48 place-items-center bg-zinc-100 p-8 text-red-700"}>NEWSZ9</span>;
  return <Image {...props} alt={props.alt} unoptimized={unoptimized} onError={() => setFailure({ src, final: !remote || unoptimized })} />;
}
