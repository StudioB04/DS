"use client";

import clsx from "clsx";
import type { CSSProperties } from "react";
import type { TimelineProps } from "./Timeline.types";
import Icon from "$uikit/Icon/Icon";
import Markdown from "$uikit/Markdown/Markdown";

import "./Timeline.css";

export default function Timeline({
  steps,
  variant = "brand",
  orientation = "auto",
  className,
  style,
  ...restProps
}: TimelineProps) {
  return (
    <div
      className={clsx(
        "ds-timeline",
        `ds-timeline--variant-${variant}`,
        `ds-timeline--orientation-${orientation}`,
        className,
      )}
      style={{ ...style, "--ds-timeline-count": steps.length } as CSSProperties}
      {...restProps}
    >
      <div className="ds-timeline__inner">
        <ol className="ds-timeline__list">
          {steps.map(({ title, description, icon }) => (
            <li key={title} className="ds-timeline__item">
              <span className="ds-timeline__marker" aria-hidden="true">
                {icon && <Icon src={icon} className="ds-timeline__icon" />}
              </span>

              <div className="ds-timeline__body">
                <Markdown inline className="ds-timeline__title">
                  {title}
                </Markdown>

                {description && (
                  <Markdown inline className="ds-timeline__description">
                    {description}
                  </Markdown>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
