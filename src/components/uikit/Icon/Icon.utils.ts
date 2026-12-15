import iconNodes from "lucide-static/icon-nodes.json";
import type { LucideIconName } from "./Icon.types";

export function IconDataUri(name: LucideIconName) {
  const nodes = iconNodes[name] as [tag: string, attributes: Record<string, string>][];
  const content = nodes
    .map(([tag, attributes]) => {
      const attributeList = Object.entries(attributes).map(([key, value]) => `${key}="${value}"`);
      return `<${tag} ${attributeList.join(" ")}/>`;
    })
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
