import { Children, Fragment, createElement, isValidElement } from "react";
import type { FC, ReactElement, ReactNode } from "react";
import type { ArgTypes } from "@storybook/react-vite";
import type { IconProps } from "$uikit";
import type { FormItemFieldProps } from "./FormItem.types";

export const formItemDefaultArgs = {
  label: "Lorem Ipsum",
  labelHelper: "",
  tooltip: "",
  size: "md",
  iconStart: undefined,
  placeholder: "Lorem Ipsum dolor sit amet",
  invisibleLabel: false,
  helpMessage: "Lorem ipsum dolor sit amet consectetur adipisicing elit.",
  error: false,
  errorMessage: "Magnam ipsam reprehenderit, in deleniti asperiores officia.",
  success: false,
  successMessage: "Laboriosam adipisci porro, doloribus quos itaque voluptatem.",
  disabled: false,
} satisfies FormItemFieldProps & { iconStart?: IconProps["src"]; placeholder: string };

export const formItemArgTypes = {
  label: { control: "text", description: "The text of the label." },
  labelHelper: { control: "text", description: "A secondary text displayed next to the label" },
  tooltip: { control: "text", description: "A tooltip help displayed next to the label" },
  size: { control: "inline-radio", options: ["sm", "md", "lg"], description: "The size of the input." },
  placeholder: { control: "text", description: "The placeholder of the input." },
  invisibleLabel: { control: "boolean", description: "Hides the label visually; it still names the field." },
  helpMessage: { control: "text", description: "The help message. Markdown is supported." },
  error: { control: "boolean", description: "Flags the field as invalid and shows `errorMessage`." },
  errorMessage: { control: "text", description: "The error message. Markdown is supported." },
  success: { control: "boolean", description: "Flags the field as valid and shows `successMessage`." },
  successMessage: { control: "text", description: "The success message. Markdown is supported." },
  disabled: { control: "boolean", description: "Disables the input." },
} satisfies ArgTypes;

export const formItemDecorators = [
  (Story: FC) =>
    createElement("div", { style: { inlineSize: "30rem", maxInlineSize: "100dvw" } }, createElement(Story)),
];

interface JsxPart {
  text: boolean;
  code: string;
}

const INLINE_MAX_LENGTH = 80;

const LITERAL_MAX_LENGTH = 60;

function literal(value: unknown): string {
  if (Array.isArray(value) || (typeof value === "object" && value !== null)) {
    const [open, close, items] = Array.isArray(value)
      ? ["[", "]", (value as unknown[]).map(literal)]
      : [
          "{",
          "}",
          Object.entries(value).map(
            ([key, item]) => `${/^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key)}: ${literal(item)}`,
          ),
        ];
    if (items.length === 0) return `${open}${close}`;
    const inline = open === "[" ? `[${items.join(", ")}]` : `{ ${items.join(", ")} }`;
    if (!inline.includes("\n") && inline.length <= LITERAL_MAX_LENGTH) return inline;
    return `${open}\n${items.map((item) => `${item},`.replace(/^/gm, "  ")).join("\n")}\n${close}`;
  }
  return JSON.stringify(value);
}

function formatProp(name: string, value: unknown): string | undefined {
  if (value === undefined || value === false) return undefined;
  if (value === true) return name;
  if (typeof value === "string") return `${name}="${value.replace(/"/g, "&quot;")}"`;
  if (typeof value === "function") return `${name}={() => {}}`;
  return `${name}={${literal(value)}}`;
}

function formatProps(props: object) {
  return Object.entries(props)
    .map(([name, value]) => formatProp(name, value))
    .filter((prop): prop is string => prop !== undefined);
}

function elementName(type: ReactElement["type"]) {
  if (typeof type === "string") return type;
  const component = type as { displayName?: string; name?: string };
  return component.displayName ?? component.name ?? "Component";
}

function textCode(text: string) {
  return /[{}<>]/.test(text) ? `{${JSON.stringify(text)}}` : text;
}

function partsBody(parts: JsxPart[]) {
  const codes = parts.map((part) => part.code);
  return parts.some((part) => part.text) ? codes.join("").trim() : codes.join("\n");
}

function toParts(node: ReactNode): JsxPart[] {
  return Children.toArray(node).flatMap((child): JsxPart[] => {
    if (typeof child === "string" || typeof child === "number" || typeof child === "bigint") {
      return [{ text: true, code: textCode(String(child)) }];
    }
    if (!isValidElement<Record<string, unknown>>(child)) return [];
    if (child.type === Fragment) return toParts(child.props.children as ReactNode);
    return [{ text: false, code: elementToJsx(child) }];
  });
}

function elementToJsx({ type, props }: ReactElement<Record<string, unknown>>): string {
  const { children, ...restProps } = props;
  const name = elementName(type);
  const opening = [name, ...formatProps(restProps)].join(" ");
  const parts = toParts(children as ReactNode);
  if (parts.length === 0) return `<${opening} />`;
  const inline = `<${opening}>${parts.map((part) => part.code).join("")}</${name}>`;
  if (!inline.includes("\n") && inline.length <= INLINE_MAX_LENGTH) return inline;
  return `<${opening}>\n${partsBody(parts).replace(/^/gm, "  ")}\n</${name}>`;
}

function toJsx(component: string, storyName: string, args: object) {
  const { children, ...restArgs } = args as Record<string, unknown>;
  const props = formatProps(Object.fromEntries(Object.entries(restArgs).filter(([, value]) => value !== "")));
  const parts = toParts(children as ReactNode);
  const opening = props.length
    ? `<${component}\n${props.map((prop) => `    ${prop.replace(/\n/g, "\n    ")}`).join("\n")}\n  `
    : `<${component}`;
  const element = parts.length
    ? `${opening}>\n${partsBody(parts).replace(/^/gm, "    ")}\n  </${component}>`
    : `${opening}${props.length ? "" : " "}/>`;
  return `import { ${component} } from "@studio_b04/ds/form";\n\nconst ${storyName} = () => (\n  ${element}\n);`;
}

export function formItemStories<T extends Omit<FormItemFieldProps, "size"> & { size?: string }>(
  defaultArgs: T,
  component: string,
) {
  const story = (storyName: string, args: Partial<FormItemFieldProps> = {}) => {
    const merged = { ...defaultArgs, ...args };
    return { args: merged, parameters: { docs: { source: { code: toJsx(component, storyName, merged) } } } };
  };

  return {
    Default: story("Default"),
    Standalone: story("Standalone", { invisibleLabel: true, helpMessage: undefined }),
    WithError: story("WithError", { error: true }),
    WithSuccess: story("WithSuccess", { success: true }),
    Disabled: story("Disabled", { disabled: true }),
    WithLabelHelper: story("WithLabelHelper", { labelHelper: "(optional)" }),
    WithTooltip: story("WithTooltip", { tooltip: "Lorem ipsum **dolor** sit amet" }),
  };
}
