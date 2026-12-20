import clsx from "clsx";
import type { ElementType } from "react";
import type { PriceCardProps } from "./PriceCard.types";

import "./PriceCard.css";

export default function PriceCard({
  as = "article",
  title,
  titleTag,
  subtitle,
  description,
  price,
  currency = "€",
  priceDetails,
  children,
  headerSlot,
  footer,
  variant = "neutral",
  featured = false,
  className,
  ...restProps
}: PriceCardProps) {
  const Element = as as ElementType;
  const Title = titleTag ?? "strong";
  const amount = new Intl.NumberFormat(restProps.lang ?? "fr-FR", {
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(price);

  return (
    <Element
      className={clsx(
        "ds-price-card",
        `ds-price-card--variant-${variant}`,
        featured && "ds-price-card--featured",
        className,
      )}
      {...restProps}
    >
      <div className="ds-price-card__body">
        <div className="ds-price-card__header">
          {headerSlot && <div className="ds-price-card__header__slot">{headerSlot}</div>}
          {subtitle && <p className="ds-price-card__header__subtitle">{subtitle}</p>}
          <Title className="ds-price-card__header__title">{title}</Title>
          {description && <p className="ds-price-card__header__description">{description}</p>}
        </div>

        {children && <div className="ds-price-card__content">{children}</div>}
      </div>

      <div className="ds-price-card__footer">
        <p className="ds-price-card__footer__amount">{`${amount}\u00a0${currency}`}</p>
        {priceDetails && <p className="ds-price-card__footer__details">{priceDetails}</p>}
        {footer && <div className="ds-price-card__footer__slot">{footer}</div>}
      </div>
    </Element>
  );
}
