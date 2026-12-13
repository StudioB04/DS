import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";

import Counter from "./Counter";

describe("Counter component", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.documentElement.removeAttribute("lang");
  });

  it("should have no accessibility violations", async () => {
    const { container } = render(<Counter value={1234} prefix="$" suffix="k" />);
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("renders the value in a span with default classes", () => {
    const { container } = render(<Counter value={42} />);
    const counter = container.querySelector(".ds-counter");

    expect(counter?.tagName).toBe("SPAN");
    expect(counter).toHaveClass("ds-counter");
    expect(counter?.querySelector(".ds-counter__value")).toHaveTextContent("42");
  });

  it.each([0, 7, 1234567, 1234.56, -9876543])("formats %s with the number format of the browser", (value) => {
    const { container } = render(<Counter value={value} />);

    expect(container.querySelector(".ds-counter__value")).toHaveTextContent(new Intl.NumberFormat().format(value));
  });

  it.each([
    [98.2, 2, /20$/],
    [98, 2, /00$/],
    [1234.5, 3, /500$/],
    [98.256, 2, /26$/],
  ])("keeps %s with %s decimals", (value, decimals, ending) => {
    const { container } = render(<Counter value={value} decimals={decimals} />);

    expect(container.querySelector(".ds-counter__value")).toHaveTextContent(ending);
  });

  it("rounds the value to the number of decimals, down to none", () => {
    const { container } = render(<Counter value={98.6} decimals={0} />);

    expect(container.querySelector(".ds-counter__value")).toHaveTextContent(/^99$/);
  });

  it("formats the decimals with the number format of the browser", () => {
    const { container } = render(<Counter value={1234.5} decimals={2} />);
    const expected = new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
      1234.5,
    );

    expect(container.querySelector(".ds-counter__value")).toHaveTextContent(expected);
  });

  it.each([
    ["en-US", "1,234.50"],
    ["de-DE", "1.234,50"],
  ])("formats the value with the %s locale", (locale, expected) => {
    const { container } = render(<Counter value={1234.5} decimals={2} locale={locale} />);

    expect(container.querySelector(".ds-counter__value")).toHaveTextContent(expected);
  });

  it("formats the value with the language of the page when no locale is given", () => {
    document.documentElement.lang = "de-DE";
    const { container } = render(<Counter value={1234.5} decimals={2} />);

    expect(container.querySelector(".ds-counter__value")).toHaveTextContent("1.234,50");
  });

  it("lets the locale prop take precedence over the language of the page", () => {
    document.documentElement.lang = "de-DE";
    const { container } = render(<Counter value={1234.5} decimals={2} locale="en-US" />);

    expect(container.querySelector(".ds-counter__value")).toHaveTextContent("1,234.50");
  });

  it("falls back to the language of the browser when the page has no language", () => {
    document.documentElement.lang = "";
    const { container } = render(<Counter value={1234.5} decimals={2} />);

    expect(container.querySelector(".ds-counter__value")).toHaveTextContent(
      new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(1234.5),
    );
  });

  it("renders on the server, where there is no document", () => {
    vi.stubGlobal("document", undefined);

    expect(renderToString(<Counter value={1234.5} decimals={2} locale="en-US" />)).toContain("1,234.50");
    expect(renderToString(<Counter value={1234.5} decimals={2} />)).toContain(
      new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(1234.5),
    );
  });

  it("keeps the formatted value as hidden text and hides the rolling cells from assistive technologies", () => {
    const { container } = render(<Counter value={1234.5} decimals={2} locale="en-US" />);

    expect(container.querySelector(".ds-counter__text")).toHaveTextContent(/^1,234\.50$/);
    expect(container.querySelector(".ds-counter__cells")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector(".ds-counter__cells")).not.toHaveTextContent(/./);
  });

  it("renders one cell per character, with the digits rolling to their value", () => {
    const { container } = render(<Counter value={1234.5} decimals={1} locale="en-US" />);
    const cells = Array.from(container.querySelectorAll<HTMLElement>(".ds-counter__cells > span"));

    expect(cells.map((cell) => cell.dataset.char ?? cell.style.getPropertyValue("--ds-counter-digit"))).toEqual([
      "11",
      ",",
      "12",
      "13",
      "14",
      ".",
      "5",
    ]);
    expect(cells.filter((cell) => cell.matches(".ds-counter__char")).map((cell) => cell.dataset.char)).toEqual([
      ",",
      ".",
    ]);
  });

  it("starts the roll with the last digit, then the previous ones", () => {
    const { container } = render(<Counter value={765} locale="en-US" />);
    const ranks = Array.from(container.querySelectorAll<HTMLElement>(".ds-counter__digit")).map((digit) =>
      digit.style.getPropertyValue("--ds-counter-rank"),
    );

    expect(ranks).toEqual(["2", "1", "0"]);
  });

  it.each([
    [0, "10"],
    [3, "13"],
    [4, "14"],
    [5, "5"],
    [9, "9"],
  ])("rolls the digit %s by at least 5 lines, with a full turn when it is lower", (digit, expected) => {
    const { container } = render(<Counter value={digit} locale="en-US" />);

    expect(
      container.querySelector<HTMLElement>(".ds-counter__digit")?.style.getPropertyValue("--ds-counter-digit"),
    ).toBe(expected);
  });

  describe("when the counter scrolls into view", () => {
    class MockIntersectionObserver {
      static instances: MockIntersectionObserver[] = [];
      observe = vi.fn();
      disconnect = vi.fn();

      constructor(
        public callback: (entries: Pick<IntersectionObserverEntry, "isIntersecting">[]) => void,
        public options: IntersectionObserverInit,
      ) {
        MockIntersectionObserver.instances.push(this);
      }
    }

    beforeEach(() => {
      MockIntersectionObserver.instances = [];
      vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
    });

    it("waits until at least half of the counter is visible before rolling", () => {
      const { container } = render(<Counter value={42} />);
      const [observer] = MockIntersectionObserver.instances;

      expect(observer.options).toEqual({ threshold: 0.5 });
      expect(observer.observe).toHaveBeenCalledWith(container.querySelector(".ds-counter__value"));
      expect(container.querySelector(".ds-counter")).not.toHaveClass("ds-counter--visible");

      act(() => observer.callback([{ isIntersecting: false }]));
      expect(container.querySelector(".ds-counter")).not.toHaveClass("ds-counter--visible");
      expect(observer.disconnect).not.toHaveBeenCalled();

      act(() => observer.callback([{ isIntersecting: true }]));
      expect(container.querySelector(".ds-counter")).toHaveClass("ds-counter--visible");
      expect(observer.disconnect).toHaveBeenCalled();
    });

    it("stops observing when the counter is removed", () => {
      const { unmount } = render(<Counter value={42} />);
      const [observer] = MockIntersectionObserver.instances;

      unmount();

      expect(observer.disconnect).toHaveBeenCalled();
    });
  });

  it("rolls right away when the browser cannot observe the visibility", () => {
    const { container } = render(<Counter value={42} />);

    expect(container.querySelector(".ds-counter")).toHaveClass("ds-counter--visible");
  });

  it("keeps the sign of a negative value as a static character", () => {
    const { container } = render(<Counter value={-42} locale="en-US" />);
    const [sign] = Array.from(container.querySelectorAll<HTMLElement>(".ds-counter__cells > span"));

    expect(sign).toHaveClass("ds-counter__char");
    expect(sign).toHaveAttribute("data-char", "-");
    expect(container.querySelectorAll(".ds-counter__digit")).toHaveLength(2);
  });

  it("renders a value that is not a number without rolling digits", () => {
    const { container } = render(<Counter value={Number.NaN} locale="en-US" />);

    expect(container.querySelectorAll(".ds-counter__digit")).toHaveLength(0);
    expect(container.querySelector(".ds-counter__text")).toHaveTextContent("NaN");
  });

  it("rolls the digits of a locale with its own numbering system to the same figures", () => {
    const { container } = render(<Counter value={1289} locale="ar-EG" />);
    const digits = Array.from(container.querySelectorAll<HTMLElement>(".ds-counter__digit")).map((digit) =>
      digit.style.getPropertyValue("--ds-counter-digit"),
    );

    expect(digits).toEqual(["11", "12", "8", "9"]);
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
