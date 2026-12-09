import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";

import Button from "./Button";

describe("Button component", () => {
  it("should have no accessibility violations", async () => {
    const { container } = render(<Button label="Click me" size="md" />);
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("renders a button by default with expected classes", () => {
    render(<Button label="Click me" size="md" />);

    const button = screen.getByRole("button", { name: "Click me" });
    expect(button).toHaveClass(
      "ds-button",
      "ds-button--size-md",
      "ds-button--shape-square",
      "ds-button--variant-brand",
    );
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveAttribute("title", "Click me");
  });

  it("renders an anchor when href is provided", () => {
    render(<Button label="Read docs" size="md" href="/docs" />);

    const link = screen.getByRole("link", { name: "Read docs" });
    expect(link).toHaveAttribute("href", "/docs");
    expect(link).not.toHaveAttribute("type");
  });

  it("adds external link attributes when external is true", () => {
    render(<Button label="External" size="md" href="https://example.com" external />);

    const link = screen.getByRole("link", { name: "External" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("applies loading state with loader and disabled interaction", () => {
    const { container } = render(<Button label="Loading" size="md" loading />);

    const button = screen.getByRole("button", { name: "Loading" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("inert");
    expect(button).toHaveClass("ds-button--loading");
    expect(container.querySelector(".ds-button__loader")).toBeInTheDocument();
  });

  it("applies disabled state when disabled is true", () => {
    render(<Button label="Disabled" size="md" disabled />);

    const button = screen.getByRole("button", { name: "Disabled" });
    expect(button).toBeDisabled();
    expect(button).toHaveClass("ds-button--disabled");
  });

  it("renders iconOnly mode", () => {
    const { container } = render(<Button label="Icon" size="md" iconOnly="face-slightly-smiling" />);

    expect(screen.getByRole("button", { name: "Icon" })).toHaveClass("ds-button--icon-only");
    expect(container.querySelector(".ds-button__icon--only")).toBeInTheDocument();
    expect(container.querySelector(".ds-markdown")).not.toBeInTheDocument();
  });

  it("renders external-link icon when href is external and iconEnd is not provided", () => {
    const { container } = render(<Button label="Docs" size="md" href="https://example.com" external />);

    expect(container.querySelector(".ds-button__icon--external")).toBeInTheDocument();
  });

  it("block modifiers when provided", () => {
    render(<Button label="Pill block" size="md" shape="pill" block />);

    expect(screen.getByRole("button", { name: "Pill block" })).toHaveClass("ds-button--block");
  });

  it("renders start and end icons when iconStart and iconEnd are provided", () => {
    const { container } = render(<Button label="With icons" size="md" iconStart="face-slightly-smiling" iconEnd="x" />);

    expect(container.querySelector(".ds-button__icon--start")).toBeInTheDocument();
    expect(container.querySelector(".ds-button__icon--end")).toBeInTheDocument();
    expect(container.querySelector(".ds-button__icon--external")).not.toBeInTheDocument();
  });

  it("renders slot content on both sides", () => {
    render(<Button label="Slot" size="md" slotStart={<span>Left</span>} slotEnd={<span>Right</span>} />);

    expect(screen.getByText("Left")).toBeInTheDocument();
    expect(screen.getByText("Right")).toBeInTheDocument();
  });

  it("uses explicit title when provided", () => {
    render(<Button label="Click me" size="md" title="Custom title" />);

    expect(screen.getByRole("button", { name: "Click me" })).toHaveAttribute("title", "Custom title");
  });

  it("renders markdown in label", () => {
    render(<Button label="Click **me**" size="md" />);

    expect(screen.getByText("me")).toHaveClass("ds-markdown__strong");
  });

  it("renders the label in an inline wrapper without any div", () => {
    render(<Button label="Click me" size="md" />);

    const button = screen.getByRole("button", { name: "Click me" });
    expect(button.querySelector(".ds-markdown")?.tagName).toBe("SPAN");
    expect(button.querySelector("div")).toBeNull();
  });
});
