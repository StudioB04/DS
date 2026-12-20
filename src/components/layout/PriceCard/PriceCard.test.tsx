import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";

import PriceCard from "./PriceCard";

describe("PriceCard component", () => {
  it("should have no accessibility violations", async () => {
    const { container } = render(
      <PriceCard title="Basic" price={2.99} priceDetails="per month" footer={<button>Go</button>}>
        <p>Content</p>
      </PriceCard>,
    );
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("renders an article with default classes", () => {
    const { container } = render(<PriceCard title="Basic" price={2.99} />);
    const card = container.querySelector(".ds-price-card");

    expect(card?.tagName).toBe("ARTICLE");
    expect(card).toHaveClass("ds-price-card", "ds-price-card--variant-neutral");
    expect(card).not.toHaveClass("ds-price-card--featured");
  });

  it("renders the title as a strong by default and in the given tag", () => {
    const { rerender } = render(<PriceCard title="Basic" price={2.99} />);

    expect(screen.getByText("Basic").tagName).toBe("STRONG");
    expect(screen.getByText("Basic")).toHaveClass("ds-price-card__header__title");

    rerender(<PriceCard title="Basic" titleTag="h2" price={2.99} />);

    expect(screen.getByRole("heading", { level: 2, name: "Basic" })).toBeInTheDocument();
  });

  it("renders the optional parts only when given", () => {
    const { container, rerender } = render(<PriceCard title="Basic" price={2.99} />);

    expect(container.querySelector(".ds-price-card__header__subtitle")).not.toBeInTheDocument();
    expect(container.querySelector(".ds-price-card__header__description")).not.toBeInTheDocument();
    expect(container.querySelector(".ds-price-card__header__slot")).not.toBeInTheDocument();
    expect(container.querySelector(".ds-price-card__content")).not.toBeInTheDocument();
    expect(container.querySelector(".ds-price-card__footer__details")).not.toBeInTheDocument();
    expect(container.querySelector(".ds-price-card__footer__slot")).not.toBeInTheDocument();

    rerender(
      <PriceCard
        title="Basic"
        subtitle="Starter"
        description="To start."
        headerSlot={<span>Popular</span>}
        price={2.99}
        priceDetails="per month"
        footer={<button>Go</button>}
      >
        <p>Content</p>
      </PriceCard>,
    );

    expect(screen.getByText("Starter")).toHaveClass("ds-price-card__header__subtitle");
    expect(screen.getByText("To start.")).toHaveClass("ds-price-card__header__description");
    expect(screen.getByText("Popular").parentElement).toHaveClass("ds-price-card__header__slot");
    expect(screen.getByText("Content").parentElement).toHaveClass("ds-price-card__content");
    expect(screen.getByText("per month")).toHaveClass("ds-price-card__footer__details");
    expect(screen.getByRole("button", { name: "Go" }).parentElement).toHaveClass("ds-price-card__footer__slot");
  });

  it("formats the price with the currency", () => {
    const { rerender } = render(<PriceCard title="Basic" price={2.99} />);

    expect(screen.getByText("2,99 €")).toHaveClass("ds-price-card__footer__amount");

    rerender(<PriceCard title="Basic" price={10} />);

    expect(screen.getByText("10 €")).toBeInTheDocument();

    rerender(<PriceCard title="Basic" price={9.5} />);

    expect(screen.getByText("9,50 €")).toBeInTheDocument();

    rerender(<PriceCard title="Basic" price={120} currency="$" lang="en-US" />);

    expect(screen.getByText("120 $")).toBeInTheDocument();

    rerender(<PriceCard title="Basic" price={1.5} currency="$" lang="en-US" />);

    expect(screen.getByText("1.50 $")).toBeInTheDocument();
  });

  it.each([
    "neutral",
    "brand",
    "alt",
    "green",
    "success",
    "red",
    "error",
    "orange",
    "warning",
    "blue",
    "info",
    "purple",
    "inverse",
  ] as const)("applies the %s variant class", (variant) => {
    const { container } = render(<PriceCard title="Basic" price={2.99} variant={variant} />);

    expect(container.querySelector(".ds-price-card")).toHaveClass(`ds-price-card--variant-${variant}`);
  });

  it("applies the featured class", () => {
    const { container } = render(<PriceCard title="Basic" price={2.99} featured />);

    expect(container.querySelector(".ds-price-card")).toHaveClass("ds-price-card--featured");
  });

  it("renders the root in the given tag", () => {
    const { container } = render(<PriceCard as="li" title="Basic" price={2.99} />);

    expect(container.querySelector(".ds-price-card")?.tagName).toBe("LI");
  });

  it("merges className and passes the other attributes to the root", () => {
    const { container } = render(
      <PriceCard title="Basic" price={2.99} className="custom" data-testid="card" id="plan" />,
    );
    const card = container.querySelector(".ds-price-card");

    expect(card).toHaveClass("custom");
    expect(card).toHaveAttribute("id", "plan");
    expect(screen.getByTestId("card")).toBe(card);
  });
});
