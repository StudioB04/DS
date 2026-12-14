import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import type { TimelineItem } from "./Timeline.types";
import Timeline from "./Timeline";

const items: TimelineItem[] = [
  { title: "Discovery", description: "Your goals." },
  { title: "Mockup", description: "Structure and design." },
  { title: "Launch" },
];

describe("Timeline component", () => {
  it("should have no accessibility violations", async () => {
    const { container } = render(<Timeline items={items} />);
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("renders with default classes", () => {
    const { container } = render(<Timeline items={items} />);

    expect(container.querySelector(".ds-timeline")).toHaveClass(
      "ds-timeline",
      "ds-timeline--variant-brand",
      "ds-timeline--orientation-auto",
    );
  });

  it("renders an ordered list with one item per step", () => {
    render(<Timeline items={items} />);

    const list = screen.getByRole("list");

    expect(list.tagName).toBe("OL");
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
  });

  it("renders the title and the description of each step", () => {
    const { container } = render(<Timeline items={items} />);

    expect(container.querySelectorAll(".ds-timeline__title")).toHaveLength(3);
    expect(screen.getByText("Discovery")).toBeInTheDocument();
    expect(screen.getByText("Your goals.")).toBeInTheDocument();
    expect(screen.getByText("Structure and design.")).toBeInTheDocument();
  });

  it("does not render the description when omitted", () => {
    const { container } = render(<Timeline items={[{ title: "Launch" }]} />);

    expect(container.querySelector(".ds-timeline__description")).not.toBeInTheDocument();
  });

  it("supports markdown in the title and the description", () => {
    const { container } = render(<Timeline items={[{ title: "**Bold** title", description: "*Italic* text" }]} />);

    expect(container.querySelector(".ds-timeline__title strong")).toHaveTextContent("Bold");
    expect(container.querySelector(".ds-timeline__description em")).toHaveTextContent("Italic");
  });

  it("renders an empty marker hidden from assistive technologies when there is no icon", () => {
    const { container } = render(<Timeline items={items} />);

    const markers = container.querySelectorAll(".ds-timeline__marker");

    expect(markers).toHaveLength(3);
    markers.forEach((marker) => {
      expect(marker).toHaveAttribute("aria-hidden", "true");
      expect(marker).toBeEmptyDOMElement();
    });
  });

  it("renders the icon in the marker when provided", () => {
    const { container } = render(<Timeline items={[{ title: "Discovery", icon: "rocket" }, { title: "Launch" }]} />);

    const markers = container.querySelectorAll(".ds-timeline__marker");

    expect(markers[0].querySelector(".ds-timeline__icon")).toBeInTheDocument();
    expect(markers[1].querySelector(".ds-timeline__icon")).not.toBeInTheDocument();
  });

  it.each([
    "neutral",
    "inverse",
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
  ] as const)("applies %s variant class", (variant) => {
    const { container } = render(<Timeline items={items} variant={variant} />);

    expect(container.querySelector(".ds-timeline")).toHaveClass(`ds-timeline--variant-${variant}`);
  });

  it.each(["horizontal", "vertical"] as const)("applies %s orientation class", (orientation) => {
    const { container } = render(<Timeline items={items} orientation={orientation} />);

    expect(container.querySelector(".ds-timeline")).toHaveClass(`ds-timeline--orientation-${orientation}`);
  });

  it("exposes the number of steps as a custom property", () => {
    const { container } = render(<Timeline items={items} />);

    expect(container.querySelector<HTMLElement>(".ds-timeline")?.style.getPropertyValue("--ds-timeline-count")).toBe(
      "3",
    );
  });

  it("merges the custom style with the number of steps", () => {
    const { container } = render(<Timeline items={items} style={{ color: "red" }} />);

    const timeline = container.querySelector<HTMLElement>(".ds-timeline");

    expect(timeline?.style.color).toBe("red");
    expect(timeline?.style.getPropertyValue("--ds-timeline-count")).toBe("3");
  });

  it("applies a custom class and forwards other attributes", () => {
    const { container } = render(<Timeline items={items} className="custom" data-testid="timeline" id="steps" />);

    const timeline = container.querySelector(".ds-timeline");

    expect(timeline).toHaveClass("ds-timeline", "custom");
    expect(timeline).toHaveAttribute("id", "steps");
    expect(screen.getByTestId("timeline")).toBe(timeline);
  });
});
