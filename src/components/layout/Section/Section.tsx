import clsx from "clsx";
import type { ElementType } from "react";
import type { SectionProps } from "./Section.types";

import "./Section.css";

export default function Section({
  as = "section",
  title,
  titleTag,
  subtitle,
  description,
  variant = "neutral",
  headerSlot,
  layout = "simple",
  className,
  children,
  ...restProps
}: SectionProps) {
  const Element = as as ElementType;
  const Title = titleTag ?? "h2";

  return (
    <Element
      className={clsx("ds-section", `ds-section--layout-${layout}`, `ds-section--variant-${variant}`, className)}
      {...restProps}
    >
      <div className="ds-section__inner">
        <div className="ds-section__inner__header">
          {subtitle && <p className="ds-section__inner__header__subtitle">{subtitle}</p>}
          <Title className="ds-section__inner__header__title">{title}</Title>
          {description && <p className="ds-section__inner__header__description">{description}</p>}
          {headerSlot && <div className="ds-section__inner__header__slot">{headerSlot}</div>}
        </div>

        <div className="ds-section__inner__body">{children}</div>
      </div>
    </Element>
  );
}
