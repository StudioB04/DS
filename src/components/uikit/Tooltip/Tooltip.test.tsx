import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";

import Tooltip from "./Tooltip";

describe("Tooltip component", () => {
  const togglePopover = vi.fn();

  beforeEach(() => {
    togglePopover.mockClear();
    HTMLElement.prototype.togglePopover = togglePopover;
  });

  afterEach(() => {
    Reflect.deleteProperty(HTMLElement.prototype, "togglePopover");
  });

  const renderTooltip = (props = {}) =>
    render(
      <Tooltip title="Title" {...props}>
        <button>Trigger</button>
      </Tooltip>,
    );

  it("should have no accessibility violations", async () => {
    const { container } = renderTooltip({ content: "Content" });
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("renders the children in a span with default classes", () => {
    const { container } = renderTooltip();
    const tooltip = container.querySelector(".ds-tooltip");

    expect(tooltip?.tagName).toBe("SPAN");
    expect(tooltip).toHaveClass("ds-tooltip", "ds-tooltip--position-top", "ds-tooltip--alignment-center");
    expect(tooltip).toContainElement(screen.getByRole("button", { name: "Trigger" }));
  });

  it.each([
    ["top", "top", "center"],
    ["bottom", "bottom", "center"],
    ["start", "start", "center"],
    ["end", "end", "center"],
    ["top-start", "top", "start"],
    ["top-end", "top", "end"],
    ["bottom-start", "bottom", "start"],
    ["bottom-end", "bottom", "end"],
  ] as const)("applies position and alignment classes for %s", (position, side, alignment) => {
    const { container } = renderTooltip({ position });

    expect(container.querySelector(".ds-tooltip")).toHaveClass(
      `ds-tooltip--position-${side}`,
      `ds-tooltip--alignment-${alignment}`,
    );
  });

  it("renders an info icon when there are no children", () => {
    const { container } = render(<Tooltip title="Title" />);

    expect(container.querySelector(".ds-tooltip > .ds-icon")).toBeInTheDocument();
  });

  it("renders a manual popover with the tooltip role", () => {
    const { container } = renderTooltip();
    const popover = container.querySelector(".ds-tooltip__popover");

    expect(popover).toHaveAttribute("popover", "manual");
    expect(popover).toHaveAttribute("role", "tooltip");
  });

  it("describes the children with the tooltip", () => {
    const { container } = renderTooltip();
    const popover = container.querySelector(".ds-tooltip__popover");

    expect(popover?.id).toBeTruthy();
    expect(container.querySelector(".ds-tooltip")).toHaveAttribute("aria-describedby", popover?.id);
  });

  it("gives each tooltip its own anchor name", () => {
    const { container } = render(
      <>
        <Tooltip title="One">One</Tooltip>
        <Tooltip title="Two">Two</Tooltip>
      </>,
    );
    const [first, second] = Array.from(container.querySelectorAll<HTMLElement>(".ds-tooltip")).map((tooltip) =>
      tooltip.style.getPropertyValue("--ds-tooltip-anchor"),
    );

    expect(first).toMatch(/^--ds-tooltip-\w+$/);
    expect(second).toMatch(/^--ds-tooltip-\w+$/);
    expect(first).not.toBe(second);
  });

  it("renders the title with markdown", () => {
    const { container } = renderTooltip({ title: "A **bold** title" });

    expect(container.querySelector(".ds-tooltip__title")).toHaveTextContent("A bold title");
    expect(container.querySelector(".ds-markdown__strong")).toHaveTextContent("bold");
  });

  it("renders the content after the title", () => {
    const { container } = renderTooltip({ content: <em>Extra</em> });
    const popover = container.querySelector(".ds-tooltip__popover");

    expect(container.querySelector(".ds-tooltip__content")).toContainElement(screen.getByText("Extra"));
    expect(Array.from(popover?.children ?? []).map((child) => child.className)).toEqual([
      "ds-markdown ds-tooltip__title",
      "ds-tooltip__content",
    ]);
  });

  it("renders no content element when there is no content", () => {
    const { container } = renderTooltip();

    expect(container.querySelector(".ds-tooltip__content")).not.toBeInTheDocument();
  });

  it("opens when the children are hovered and closes when the pointer leaves", () => {
    const { container } = renderTooltip();
    const tooltip = container.querySelector(".ds-tooltip") as HTMLElement;

    fireEvent.mouseEnter(tooltip);
    expect(togglePopover).toHaveBeenLastCalledWith(true);

    fireEvent.mouseLeave(tooltip);
    expect(togglePopover).toHaveBeenLastCalledWith(false);
  });

  it("opens when the children get the focus and closes when they lose it", () => {
    renderTooltip();
    const button = screen.getByRole("button", { name: "Trigger" });

    act(() => button.focus());
    expect(togglePopover).toHaveBeenLastCalledWith(true);

    act(() => button.blur());
    expect(togglePopover).toHaveBeenLastCalledWith(false);
  });

  it("does not listen to the clicks when it opens on hover", () => {
    const { container } = renderTooltip();

    fireEvent.click(container.querySelector(".ds-tooltip") as HTMLElement);
    fireEvent.click(document.body);

    expect(togglePopover).not.toHaveBeenCalled();
  });

  it("stops listening when it is removed", () => {
    const { container, unmount } = renderTooltip();
    const tooltip = container.querySelector(".ds-tooltip") as HTMLElement;

    unmount();
    fireEvent.mouseEnter(tooltip);

    expect(togglePopover).not.toHaveBeenCalled();
  });

  describe("when it opens on click", () => {
    it("opens when the children are clicked", () => {
      const { container } = renderTooltip({ clickToOpen: true });

      fireEvent.click(container.querySelector(".ds-tooltip") as HTMLElement);

      expect(togglePopover).toHaveBeenCalledTimes(1);
      expect(togglePopover).toHaveBeenLastCalledWith(true);
    });

    it("does not open on hover or focus", () => {
      const { container } = renderTooltip({ clickToOpen: true });
      const tooltip = container.querySelector(".ds-tooltip") as HTMLElement;

      fireEvent.mouseEnter(tooltip);
      fireEvent.mouseLeave(tooltip);
      act(() => screen.getByRole("button", { name: "Trigger" }).focus());
      act(() => screen.getByRole("button", { name: "Trigger" }).blur());

      expect(togglePopover).not.toHaveBeenCalled();
    });

    it("closes when something else is clicked", () => {
      renderTooltip({ clickToOpen: true });

      fireEvent.click(document.body);

      expect(togglePopover).toHaveBeenCalledTimes(1);
      expect(togglePopover).toHaveBeenLastCalledWith(false);
    });

    it("stays open when the children or the tooltip itself are clicked", () => {
      const { container } = renderTooltip({ clickToOpen: true });

      fireEvent.click(screen.getByRole("button", { name: "Trigger" }));
      fireEvent.click(container.querySelector(".ds-tooltip__popover") as HTMLElement);

      expect(togglePopover).not.toHaveBeenCalledWith(false);
    });

    it("closes when Escape is pressed", () => {
      renderTooltip({ clickToOpen: true });

      fireEvent.keyDown(document, { key: "Escape" });

      expect(togglePopover).toHaveBeenCalledTimes(1);
      expect(togglePopover).toHaveBeenLastCalledWith(false);
    });

    it("ignores the other keys", () => {
      renderTooltip({ clickToOpen: true });

      fireEvent.keyDown(document, { key: "Enter" });

      expect(togglePopover).not.toHaveBeenCalled();
    });

    it("stops listening when it is removed", () => {
      const { container, unmount } = renderTooltip({ clickToOpen: true });
      const tooltip = container.querySelector(".ds-tooltip") as HTMLElement;

      unmount();
      fireEvent.click(tooltip);
      fireEvent.click(document.body);
      fireEvent.keyDown(document, { key: "Escape" });

      expect(togglePopover).not.toHaveBeenCalled();
    });

    it("switches between hover and click when the prop changes", () => {
      const { container, rerender } = renderTooltip();
      const tooltip = container.querySelector(".ds-tooltip") as HTMLElement;

      rerender(
        <Tooltip title="Title" clickToOpen>
          <button>Trigger</button>
        </Tooltip>,
      );
      fireEvent.mouseEnter(tooltip);
      expect(togglePopover).not.toHaveBeenCalled();

      fireEvent.click(tooltip);
      expect(togglePopover).toHaveBeenLastCalledWith(true);
    });
  });

  it("keeps the custom class name, style and attributes on the root", () => {
    const { container } = renderTooltip({ className: "custom", style: { color: "red" }, "data-testid": "tooltip" });
    const tooltip = container.querySelector<HTMLElement>(".ds-tooltip");

    expect(tooltip).toHaveClass("ds-tooltip", "custom");
    expect(tooltip?.style.color).toBe("red");
    expect(tooltip).toHaveAttribute("data-testid", "tooltip");
    expect(tooltip?.style.getPropertyValue("--ds-tooltip-anchor")).toMatch(/^--ds-tooltip-/);
  });
});
