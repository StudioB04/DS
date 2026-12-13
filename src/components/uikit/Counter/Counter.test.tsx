import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";

import Counter from "./Counter";

describe("Counter component", () => {
  it("should have no accessibility violations", async () => {
    const { container } = render(<Counter value={1234} prefix="$" suffix="k" />);
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("renders the value in a span with default classes", () => {
    const { container } = render(<Counter value={42} />);
    const counter = container.querySelector(".ds-counter");

    expect(counter?.tagName).toBe("SPAN");
    expect(counter).toHaveClass("ds-counter", "ds-counter--variant-neutral");
    expect(counter?.querySelector(".ds-counter__value")).toHaveTextContent("42");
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
  ] as const)("applies %s variant class", (variant) => {
    const { container } = render(<Counter value={1} variant={variant} />);
    expect(container.querySelector(".ds-counter")).toHaveClass(`ds-counter--variant-${variant}`);
  });

  it.each([0, 7, 1234567, 1234.56, -9876543])("formats %s with the number format of the browser", (value) => {
    const { container } = render(<Counter value={value} />);

    expect(container.querySelector(".ds-counter__value")).toHaveTextContent(new Intl.NumberFormat().format(value));
  });

  it("renders the prefix before the value and the suffix after it", () => {
    const { container } = render(<Counter value={50} prefix="$" suffix="%" />);
    const [prefix, value, suffix] = Array.from(container.querySelector(".ds-counter")?.children ?? []);

    expect(prefix).toHaveClass("ds-counter__prefix");
    expect(prefix).toHaveTextContent("$");
    expect(value).toHaveClass("ds-counter__value");
    expect(suffix).toHaveClass("ds-counter__suffix");
    expect(suffix).toHaveTextContent("%");
  });

  it("renders no prefix or suffix when they are not given", () => {
    const { container } = render(<Counter value={50} />);

    expect(container.querySelector(".ds-counter__prefix")).not.toBeInTheDocument();
    expect(container.querySelector(".ds-counter__suffix")).not.toBeInTheDocument();
  });

  it("keeps the custom class name and attributes on the root", () => {
    render(<Counter value={3} className="custom" data-testid="counter" aria-label="Visitors" role="img" />);
    const counter = screen.getByTestId("counter");

    expect(counter).toHaveClass("ds-counter", "custom");
    expect(screen.getByRole("img", { name: "Visitors" })).toBe(counter);
  });
});
