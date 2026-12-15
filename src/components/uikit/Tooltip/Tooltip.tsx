"use client";

import clsx from "clsx";
import { useEffect, useId, useRef } from "react";
import type { CSSProperties } from "react";
import Markdown from "$uikit/Markdown/Markdown";
import type { TooltipProps } from "./Tooltip.types";

import "./Tooltip.css";
import Icon from "$uikit/Icon/Icon";

export default function Tooltip({
  title,
  content,
  position = "top",
  className,
  style,
  clickToOpen,
  children,
  ...restProps
}: TooltipProps) {
  const id = useId();
  const [side, alignment = "center"] = position.split("-");
  const anchorName = `--ds-tooltip-${id.replace(/\W/g, "")}`;
  const anchorRef = useRef<HTMLSpanElement>(null);
  const popoverRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const anchor = anchorRef.current as HTMLSpanElement;
    const popover = popoverRef.current as HTMLSpanElement;
    const ac = new AbortController();

    const show = () => popover.togglePopover(true);
    const hide = () => popover.togglePopover(false);

    if (clickToOpen) {
      anchor.addEventListener("click", show, { signal: ac.signal });
      document.addEventListener(
        "click",
        (event) => {
          if (!anchor.contains(event.target as Node) && !popover.contains(event.target as Node)) {
            hide();
          }
        },
        { signal: ac.signal },
      );

      document.addEventListener(
        "keydown",
        (event) => {
          if (event.key === "Escape") hide();
        },
        { signal: ac.signal },
      );
    }

    if (!clickToOpen) {
      anchor.addEventListener("mouseenter", show, { signal: ac.signal });
      anchor.addEventListener("mouseleave", hide, { signal: ac.signal });
      anchor.addEventListener("focusin", show, { signal: ac.signal });
      anchor.addEventListener("focusout", hide, { signal: ac.signal });
    }

    return () => ac.abort();
  }, [clickToOpen]);

  return (
    <span
      ref={anchorRef}
      className={clsx("ds-tooltip", `ds-tooltip--position-${side}`, `ds-tooltip--alignment-${alignment}`, className)}
      style={{ ...style, "--ds-tooltip-anchor": anchorName } as CSSProperties}
      aria-describedby={id}
      {...restProps}
    >
      {children ?? <Icon src="info" size={16} />}
      <span ref={popoverRef} id={id} role="tooltip" popover="manual" className="ds-tooltip__popover">
        <Markdown inline allowTags={["strong", "em", "br"]} className="ds-tooltip__title">
          {title}
        </Markdown>

        {content && <span className="ds-tooltip__content">{content}</span>}
      </span>
    </span>
  );
}
