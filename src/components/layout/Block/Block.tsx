import clsx from "clsx";
import type { ElementType } from "react";
import { Icon, Markdown, type IconProps } from "$uikit";
import type { BlockProps } from "./Block.types";

import "./Block.css";

export default function Block({
  as = "div",
  variant = "neutral",
  size = "md",
  title,
  titleTag,
  description,
  icon,
  headerSlot,
  className,
  children,
  footer,
  ...restProps
}: BlockProps) {
  const Element = as as ElementType;
  const Title = titleTag ?? "strong";

  const defaultIcons: Partial<Record<string, IconProps["src"]>> = {
    error: "triangle-exclamation-point",
    warning: "circle-exclamation-point",
    info: "info",
    success: "circle-check-big",
  };

  const headerIcon = icon ?? defaultIcons[variant];

  return (
    <Element
      className={clsx("ds-block", `ds-block--size-${size}`, `ds-block--variant-${variant}`, className)}
      {...restProps}
    >
      {Boolean(title ?? headerSlot ?? icon) && (
        <div className="ds-block__header">
          {headerIcon && (
            <div className="ds-block__header__icon">
              <Icon size={{ sm: 16, md: 20, lg: 24 }[size] as IconProps["size"]} src={headerIcon} />
            </div>
          )}
          {headerSlot && <div className="ds-block__header__slot">{headerSlot}</div>}
          {title && (
            <Title className="ds-block__header__title">
              <Markdown inline>{title}</Markdown>
            </Title>
          )}
          {description && <Markdown className="ds-block__header__description">{description}</Markdown>}
        </div>
      )}

      <div className="ds-block__body">{children}</div>

      {footer && <div className="ds-block__footer">{footer}</div>}
    </Element>
  );
}
