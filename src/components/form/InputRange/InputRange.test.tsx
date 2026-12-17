import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import InputRange from "./InputRange";
import type { InputRangeProps } from "./InputRange.types";

class TestPointerEvent extends MouseEvent {
  pointerId: number;

  constructor(type: string, init: PointerEventInit = {}) {
    super(type, init);
    this.pointerId = init.pointerId ?? 0;
  }
}

window.PointerEvent ??= TestPointerEvent as typeof PointerEvent;

const TRACK_LEFT = 100;
const TRACK_WIDTH = 220;
const THUMB_SIZE = 20;

const xOf = (value: number, min = 0, max = 100) =>
  TRACK_LEFT + THUMB_SIZE / 2 + ((value - min) / (max - min)) * (TRACK_WIDTH - THUMB_SIZE);

const pointer = (clientX: number, button = 0) => ({ clientX, button, pointerId: 1 });

const rect = (left: number, width: number) =>
  ({ left, width, right: left + width, x: left, y: 0, top: 0, bottom: 0, height: 0 }) as DOMRect;

const renderRange = (props: Partial<InputRangeProps> = {}) =>
  render(<InputRange {...({ label: "Volume", ...props } as InputRangeProps)} />);

const renderDual = (props: Partial<InputRangeProps> = {}) =>
  render(<InputRange {...({ label: "Price", dual: true, ...props } as InputRangeProps)} />);

const getSlider = () => screen.getByRole<HTMLInputElement>("slider");
const getSliders = () => screen.getAllByRole<HTMLInputElement>("slider");
const getBox = () => screen.getByRole<HTMLInputElement>("textbox");
const getBoxes = () => screen.getAllByRole<HTMLInputElement>("textbox");
const getTrack = (container: HTMLElement) =>
  container.querySelector<HTMLElement>(".ds-input-range__track") as HTMLElement;
const getThumb = (container: HTMLElement, index: number) =>
  container.querySelector<HTMLElement>(`[data-thumb="${index}"]`) as HTMLElement;
const getRoot = (container: HTMLElement) => container.querySelector<HTMLElement>(".ds-input-range") as HTMLElement;

describe("InputRange component", () => {
  const togglePopover = vi.fn();
  const setPointerCapture = vi.fn();

  beforeEach(() => {
    togglePopover.mockClear();
    setPointerCapture.mockClear();
    HTMLElement.prototype.togglePopover = togglePopover;
    HTMLElement.prototype.setPointerCapture = setPointerCapture;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      if (this.hasAttribute("data-thumb")) {
        const percent = Number(this.style.getPropertyValue("--ds-input-range-percent"));

        return rect(TRACK_LEFT + ((TRACK_WIDTH - THUMB_SIZE) * percent) / 100, THUMB_SIZE);
      }

      return this.classList.contains("ds-input-range__track") ? rect(TRACK_LEFT, TRACK_WIDTH) : rect(0, 0);
    });
  });

  afterEach(() => {
    Reflect.deleteProperty(HTMLElement.prototype, "togglePopover");
    Reflect.deleteProperty(HTMLElement.prototype, "setPointerCapture");
  });

  it("should have no accessibility violations", async () => {
    const { container } = renderRange({ helpMessage: "Help", showBounds: true });
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("should have no accessibility violations when dual, without text boxes, in error or disabled", async () => {
    const { container } = render(
      <>
        <InputRange label="Dual" dual />
        <InputRange label="Without boxes" showInput={false} />
        <InputRange label="Dual without boxes" dual showInput={false} />
        <InputRange label="Error" error errorMessage="Too loud" />
        <InputRange label="Disabled" disabled />
        <InputRange label="Hidden label" invisibleLabel />
      </>,
    );
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  describe("single range", () => {
    it("renders a range input named by its label, with the default classes", () => {
      const { container } = renderRange();
      const slider = screen.getByRole<HTMLInputElement>("slider", { name: "Volume" });

      expect(slider).toHaveAttribute("type", "range");
      expect(slider).toHaveClass("ds-input-range__input");
      expect(getRoot(container)).toHaveClass(
        "ds-input-range",
        "ds-input-range--size-md",
        "ds-input-range--single",
        "ds-input-range--input",
      );
      expect(getRoot(container)).not.toHaveClass("ds-input-range--dual", "ds-input-range--dragging");
      expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--size-md");
      expect(screen.getAllByRole("slider")).toHaveLength(1);
    });

    it("has a range from 0 to 100 by step of 1, starting in the middle", () => {
      renderRange();

      expect(getSlider()).toHaveAttribute("min", "0");
      expect(getSlider()).toHaveAttribute("max", "100");
      expect(getSlider()).toHaveAttribute("step", "1");
      expect(getSlider()).toHaveValue("50");
      expect(getBox()).toHaveValue("50");
    });

    it("applies the min, max, step and default value", () => {
      renderRange({ min: 10, max: 50, step: 5, defaultValue: 30 });

      expect(getSlider()).toHaveAttribute("min", "10");
      expect(getSlider()).toHaveAttribute("max", "50");
      expect(getSlider()).toHaveAttribute("step", "5");
      expect(getSlider()).toHaveValue("30");
    });

    it.each(["sm", "md", "lg"] as const)("applies the %s size", (size) => {
      const { container } = renderRange({ size });

      expect(getRoot(container)).toHaveClass(`ds-input-range--size-${size}`);
      expect(container.querySelector(".ds-form-item")).toHaveClass(`ds-form-item--size-${size}`);
    });

    it("uses the id on the input, so the label is linked to it", () => {
      renderRange({ id: "volume" });

      expect(getSlider()).toHaveAttribute("id", "volume");
      expect(screen.getAllByLabelText("Volume")[0]).toBe(getSlider());
    });

    it("generates an id when omitted", () => {
      renderRange();

      expect(getSlider().id).not.toBe("");
    });

    it("describes the input with the message of the form item", () => {
      renderRange({ id: "volume", helpMessage: "Help" });

      expect(getSlider()).toHaveAttribute("aria-describedby", "volume-message");
      expect(getBox()).toHaveAttribute("aria-describedby", "volume-message");
      expect(screen.getByText("Help").parentElement).toHaveAttribute("id", "volume-message");
    });

    it("names the input with aria-label only when the label is invisible", () => {
      const { rerender } = renderRange();

      expect(getSlider()).not.toHaveAttribute("aria-label");

      rerender(<InputRange label="Volume" invisibleLabel />);

      expect(getSlider()).toHaveAttribute("aria-label", "Volume");
      expect(getBox()).toHaveAttribute("aria-label", "Volume");
    });

    it("names the text box with the label", () => {
      renderRange();

      expect(screen.getByRole("textbox", { name: "Volume" })).toBeInTheDocument();
    });

    it("passes the className and style to the form item, and the other attributes to the input", () => {
      const { container } = renderRange({ className: "custom", style: { margin: 4 }, name: "volume" });

      expect(container.querySelector(".ds-form-item")).toHaveClass("custom");
      expect(container.querySelector(".ds-form-item")).toHaveStyle({ margin: "4px" });
      expect(getSlider()).toHaveAttribute("name", "volume");
    });

    it("flags the input invalid in error, but not when disabled", () => {
      const { rerender } = renderRange({ error: true, errorMessage: "Too loud" });

      expect(getSlider()).toHaveAttribute("aria-invalid", "true");
      expect(getBox()).toHaveAttribute("aria-invalid", "true");

      rerender(<InputRange label="Volume" error disabled />);

      expect(getSlider()).not.toHaveAttribute("aria-invalid");
      expect(getBox()).not.toHaveAttribute("aria-invalid");
    });

    it("disables the input and the text box", () => {
      renderRange({ disabled: true });

      expect(getSlider()).toBeDisabled();
      expect(getBox()).toBeDisabled();
    });

    it("shows the status classes on the form item", () => {
      const { container, rerender } = renderRange({ error: true });

      expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--error");

      rerender(<InputRange label="Volume" success />);

      expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--success");
    });

    it("positions the thumb and the fill from the value", () => {
      const { container } = renderRange({ defaultValue: 40 });

      expect(getThumb(container, 0).style.getPropertyValue("--ds-input-range-percent")).toBe("40");
      expect(
        container.querySelector<HTMLElement>(".ds-input-range__fill")?.style.getPropertyValue("--ds-input-range-to"),
      ).toBe("40");
      expect(
        container.querySelector<HTMLElement>(".ds-input-range__fill")?.style.getPropertyValue("--ds-input-range-from"),
      ).toBe("0");
    });

    it("sizes the text box from the longest bound", () => {
      const { container } = renderRange();

      expect(getRoot(container).style.getPropertyValue("--ds-input-range-digits")).toBe("3");

      render(<InputRange label="Big" max={12000} />);

      expect(
        document.querySelectorAll<HTMLElement>(".ds-input-range")[1].style.getPropertyValue("--ds-input-range-digits"),
      ).toBe("5");
    });

    it("shows the bounds under the track when asked", () => {
      const { container } = renderRange({ showBounds: true, min: 10, max: 90 });
      const bounds = container.querySelector(".ds-input-range__bounds");

      expect(bounds).toHaveAttribute("aria-hidden", "true");
      expect(bounds).toHaveTextContent("1090");
    });

    it("shows no bounds by default", () => {
      const { container } = renderRange();

      expect(container.querySelector(".ds-input-range__bounds")).not.toBeInTheDocument();
    });

    it("shows the decimals of the step", () => {
      renderRange({ min: 0, max: 1, step: 0.25, defaultValue: 0.5, showBounds: true });

      expect(getBox()).toHaveValue("0.50");
      expect(getBox()).toHaveAttribute("inputmode", "decimal");
      expect(screen.getByText("1.00")).toBeInTheDocument();
    });

    it("asks for a numeric keyboard when the step is an integer", () => {
      renderRange();

      expect(getBox()).toHaveAttribute("inputmode", "numeric");
    });
  });

  describe("text box and tooltip", () => {
    it("renders a text box and no tooltip by default", () => {
      const { container } = renderRange();

      expect(getBox()).toBeInTheDocument();
      expect(container.querySelector(".ds-tooltip")).not.toBeInTheDocument();
    });

    it("renders no text box but a tooltip with the value on the thumb when showInput is false", () => {
      const { container } = renderRange({ showInput: false, defaultValue: 58 });
      const thumb = getThumb(container, 0);

      expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
      expect(getRoot(container)).not.toHaveClass("ds-input-range--input");
      expect(thumb).toHaveClass("ds-tooltip", "ds-input-range__thumb");
      expect(thumb).toContainElement(getSlider());
      expect(screen.getByRole("tooltip", { hidden: true })).toHaveTextContent("58");
    });

    it("shows the tooltip of a thumb when it is hovered or focused", () => {
      const { container } = renderRange({ showInput: false });

      fireEvent.mouseEnter(getThumb(container, 0));
      expect(togglePopover).toHaveBeenLastCalledWith(true);

      fireEvent.mouseLeave(getThumb(container, 0));
      expect(togglePopover).toHaveBeenLastCalledWith(false);

      fireEvent.focusIn(getSlider());
      expect(togglePopover).toHaveBeenLastCalledWith(true);
    });

    it("updates the tooltip with the value", () => {
      renderRange({ showInput: false, defaultValue: 10 });

      fireEvent.change(getSlider(), { target: { value: "75" } });

      expect(screen.getByRole("tooltip", { hidden: true })).toHaveTextContent("75");
    });
  });

  describe("native input", () => {
    it("changes the value with the input", () => {
      const onChange = vi.fn();
      renderRange({ defaultValue: 40, onChange });

      fireEvent.change(getSlider(), { target: { value: "60" } });

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(60);
      expect(getSlider()).toHaveValue("60");
      expect(getBox()).toHaveValue("60");
    });

    it("works without onChange", () => {
      renderRange({ defaultValue: 40 });

      fireEvent.change(getSlider(), { target: { value: "61" } });

      expect(getSlider()).toHaveValue("61");
    });

    it("does not call onChange when the value does not change", () => {
      const onChange = vi.fn();
      renderRange({ defaultValue: 40, onChange });

      fireEvent.change(getSlider(), { target: { value: "40.2" } });

      expect(onChange).not.toHaveBeenCalled();
    });

    it("keeps the value of a controlled field until its parent changes it", () => {
      const onChange = vi.fn();
      const { rerender } = renderRange({ value: 20, onChange });

      fireEvent.change(getSlider(), { target: { value: "30" } });

      expect(onChange).toHaveBeenCalledWith(30);
      expect(getSlider()).toHaveValue("20");

      rerender(<InputRange label="Volume" value={30} onChange={onChange} />);

      expect(getSlider()).toHaveValue("30");
      expect(getBox()).toHaveValue("30");
    });
  });

  describe("text box editing", () => {
    it("validates the typed value with Enter", () => {
      const onChange = vi.fn();
      renderRange({ defaultValue: 40, onChange });

      fireEvent.change(getBox(), { target: { value: "72" } });
      expect(getBox()).toHaveValue("72");
      expect(onChange).not.toHaveBeenCalled();

      fireEvent.keyDown(getBox(), { key: "Enter" });

      expect(onChange).toHaveBeenCalledWith(72);
      expect(getSlider()).toHaveValue("72");
    });

    it("does not submit the form with Enter", () => {
      renderRange();

      const notPrevented = fireEvent.keyDown(getBox(), { key: "Enter" });

      expect(notPrevented).toBe(false);
    });

    it("validates the typed value when the box loses the focus", () => {
      renderRange({ defaultValue: 40 });

      fireEvent.change(getBox(), { target: { value: "15" } });
      fireEvent.blur(getBox());

      expect(getSlider()).toHaveValue("15");
      expect(getBox()).toHaveValue("15");
    });

    it("does nothing when the box loses the focus without being edited", () => {
      const onChange = vi.fn();
      renderRange({ defaultValue: 40, onChange });

      fireEvent.blur(getBox());

      expect(onChange).not.toHaveBeenCalled();
      expect(getBox()).toHaveValue("40");
    });

    it("rounds the typed value to the step and keeps it in the range", () => {
      renderRange({ defaultValue: 40, step: 10 });

      fireEvent.change(getBox(), { target: { value: "47" } });
      fireEvent.keyDown(getBox(), { key: "Enter" });
      expect(getBox()).toHaveValue("50");

      fireEvent.change(getBox(), { target: { value: "500" } });
      fireEvent.keyDown(getBox(), { key: "Enter" });
      expect(getBox()).toHaveValue("100");

      fireEvent.change(getBox(), { target: { value: "-30" } });
      fireEvent.keyDown(getBox(), { key: "Enter" });
      expect(getBox()).toHaveValue("0");
    });

    it("accepts a comma as the decimal separator", () => {
      renderRange({ min: 0, max: 1, step: 0.1, defaultValue: 0.5 });

      fireEvent.change(getBox(), { target: { value: "0,7" } });
      fireEvent.keyDown(getBox(), { key: "Enter" });

      expect(getBox()).toHaveValue("0.7");
    });

    it("restores the previous value when the text is not a number", () => {
      const onChange = vi.fn();
      renderRange({ defaultValue: 40, onChange });

      fireEvent.change(getBox(), { target: { value: "abc" } });
      fireEvent.keyDown(getBox(), { key: "Enter" });

      expect(getBox()).toHaveValue("40");
      expect(onChange).not.toHaveBeenCalled();
    });

    it("restores the previous value with Escape", () => {
      renderRange({ defaultValue: 40 });

      fireEvent.change(getBox(), { target: { value: "88" } });
      fireEvent.keyDown(getBox(), { key: "Escape" });

      expect(getBox()).toHaveValue("40");
      expect(getSlider()).toHaveValue("40");
    });

    it("ignores the other keys", () => {
      renderRange({ defaultValue: 40 });

      fireEvent.change(getBox(), { target: { value: "88" } });
      fireEvent.keyDown(getBox(), { key: "a" });

      expect(getBox()).toHaveValue("88");
    });

    it("changes the value by a step with the arrow keys", () => {
      renderRange({ defaultValue: 40, step: 5 });

      fireEvent.keyDown(getBox(), { key: "ArrowUp" });
      expect(getBox()).toHaveValue("45");

      fireEvent.keyDown(getBox(), { key: "ArrowDown" });
      fireEvent.keyDown(getBox(), { key: "ArrowDown" });
      expect(getBox()).toHaveValue("35");
      expect(getSlider()).toHaveValue("35");
    });

    it("starts from the typed value with the arrow keys", () => {
      renderRange({ defaultValue: 40 });

      fireEvent.change(getBox(), { target: { value: "70" } });
      fireEvent.keyDown(getBox(), { key: "ArrowUp" });

      expect(getBox()).toHaveValue("71");
    });

    it("starts from the current value with the arrow keys when the text is not a number", () => {
      renderRange({ defaultValue: 40 });

      fireEvent.change(getBox(), { target: { value: "abc" } });
      fireEvent.keyDown(getBox(), { key: "ArrowDown" });

      expect(getBox()).toHaveValue("39");
    });
  });

  describe("pointer", () => {
    it("moves the thumb to the clicked place on the track", () => {
      const onChange = vi.fn();
      const { container } = renderRange({ defaultValue: 10, onChange });

      fireEvent.pointerDown(getTrack(container), pointer(xOf(80)));

      expect(onChange).toHaveBeenCalledWith(80);
      expect(getSlider()).toHaveValue("80");
    });

    it("focuses the input, captures the pointer and marks the field as dragged", () => {
      const { container } = renderRange({ defaultValue: 10 });

      fireEvent.pointerDown(getTrack(container), pointer(xOf(80)));

      expect(getSlider()).toHaveFocus();
      expect(setPointerCapture).toHaveBeenCalledWith(1);
      expect(getRoot(container)).toHaveClass("ds-input-range--dragging", "ds-input-range--pointer");
      expect(getThumb(container, 0)).toHaveClass("ds-input-range__thumb--dragging");
    });

    it("follows the pointer while it is dragged, then stops", () => {
      const { container } = renderRange({ defaultValue: 10 });
      const track = getTrack(container);

      fireEvent.pointerDown(track, pointer(xOf(20)));
      fireEvent.pointerMove(track, pointer(xOf(35)));
      expect(getSlider()).toHaveValue("35");

      fireEvent.lostPointerCapture(track, pointer(0));
      expect(getRoot(container)).not.toHaveClass("ds-input-range--dragging");

      fireEvent.pointerMove(track, pointer(xOf(90)));
      expect(getSlider()).toHaveValue("35");
    });

    it("ignores a pointer that moves without being pressed", () => {
      const onChange = vi.fn();
      const { container } = renderRange({ defaultValue: 10, onChange });

      fireEvent.pointerMove(getTrack(container), pointer(xOf(90)));

      expect(onChange).not.toHaveBeenCalled();
    });

    it("limits the value to the range", () => {
      const { container } = renderRange({ defaultValue: 10 });
      const track = getTrack(container);

      fireEvent.pointerDown(track, pointer(xOf(50)));
      fireEvent.pointerMove(track, pointer(TRACK_LEFT + TRACK_WIDTH + 500));
      expect(getSlider()).toHaveValue("100");

      fireEvent.pointerMove(track, pointer(-500));
      expect(getSlider()).toHaveValue("0");
    });

    it("keeps the grabbed point of the thumb when it is pressed", () => {
      const onChange = vi.fn();
      const { container } = renderRange({ defaultValue: 50, onChange });

      fireEvent.pointerDown(getThumb(container, 0), pointer(xOf(50) + 8));
      expect(onChange).not.toHaveBeenCalled();
      expect(getSlider()).toHaveFocus();

      fireEvent.pointerMove(getTrack(container), pointer(xOf(70) + 8));
      expect(getSlider()).toHaveValue("70");
    });

    it("ignores the secondary buttons", () => {
      const onChange = vi.fn();
      const { container } = renderRange({ defaultValue: 10, onChange });

      fireEvent.pointerDown(getTrack(container), pointer(xOf(80), 2));

      expect(onChange).not.toHaveBeenCalled();
      expect(getRoot(container)).not.toHaveClass("ds-input-range--dragging");
    });

    it("ignores the pointer when disabled", () => {
      const onChange = vi.fn();
      const { container } = renderRange({ defaultValue: 10, disabled: true, onChange });

      fireEvent.pointerDown(getTrack(container), pointer(xOf(80)));

      expect(onChange).not.toHaveBeenCalled();
      expect(getSlider()).toHaveValue("10");
    });

    it("works from right to left", () => {
      vi.spyOn(window, "getComputedStyle").mockReturnValue({ direction: "rtl" } as CSSStyleDeclaration);
      const { container } = renderRange({ defaultValue: 50 });

      fireEvent.pointerDown(getTrack(container), pointer(xOf(80)));

      expect(getSlider()).toHaveValue("20");
    });

    it("keeps the focus ring for the keyboard only", () => {
      const { container } = renderRange({ defaultValue: 10 });

      fireEvent.pointerDown(getTrack(container), pointer(xOf(80)));
      expect(getRoot(container)).toHaveClass("ds-input-range--pointer");

      fireEvent.keyDown(getSlider(), { key: "ArrowLeft" });
      expect(getRoot(container)).not.toHaveClass("ds-input-range--pointer");

      fireEvent.pointerDown(getTrack(container), pointer(xOf(30)));
      expect(getRoot(container)).toHaveClass("ds-input-range--pointer");

      fireEvent.blur(getSlider());
      expect(getRoot(container)).not.toHaveClass("ds-input-range--pointer");
    });
  });

  describe("dual range", () => {
    it("renders two range inputs and two text boxes", () => {
      const { container } = renderDual();

      expect(getSliders()).toHaveLength(2);
      expect(getBoxes()).toHaveLength(2);
      expect(getRoot(container)).toHaveClass("ds-input-range--dual");
      expect(getRoot(container)).not.toHaveClass("ds-input-range--single");
    });

    it("puts the boxes on each side of the track, the minimum first", () => {
      const { container } = renderDual({ defaultValue: [20, 70] });
      const root = getRoot(container);

      expect(root.firstElementChild).toBe(getBoxes()[0]);
      expect(root.lastElementChild).toBe(getBoxes()[1]);
      expect(getBoxes().map((box) => box.value)).toEqual(["20", "70"]);
    });

    it("starts between a quarter and three quarters of the range", () => {
      renderDual();

      expect(getSliders().map((slider) => slider.value)).toEqual(["25", "75"]);
    });

    it("names each input and each box after the label", () => {
      renderDual();

      expect(screen.getByRole("slider", { name: "Price, Minimum" })).toBe(getSliders()[0]);
      expect(screen.getByRole("slider", { name: "Price, Maximum" })).toBe(getSliders()[1]);
      expect(screen.getByRole("textbox", { name: "Price, Minimum" })).toBe(getBoxes()[0]);
      expect(screen.getByRole("textbox", { name: "Price, Maximum" })).toBe(getBoxes()[1]);
    });

    it("translates the names of the thumbs", () => {
      renderDual({ minLabel: "Mini", maxLabel: "Maxi" });

      expect(screen.getByRole("slider", { name: "Price, Mini" })).toBeInTheDocument();
      expect(screen.getByRole("slider", { name: "Price, Maxi" })).toBeInTheDocument();
    });

    it("gives the id to the minimum input and a derived id to the maximum one", () => {
      renderDual({ id: "price" });

      expect(getSliders()[0]).toHaveAttribute("id", "price");
      expect(getSliders()[1]).toHaveAttribute("id", "price-max");
    });

    it("gives the name to both inputs", () => {
      renderDual({ name: "price" });

      expect(getSliders().map((slider) => slider.getAttribute("name"))).toEqual(["price", "price"]);
    });

    it("positions the two thumbs and the fill between them", () => {
      const { container } = renderDual({ defaultValue: [20, 70] });
      const fill = container.querySelector<HTMLElement>(".ds-input-range__fill") as HTMLElement;

      expect(getThumb(container, 0).style.getPropertyValue("--ds-input-range-percent")).toBe("20");
      expect(getThumb(container, 1).style.getPropertyValue("--ds-input-range-percent")).toBe("70");
      expect(fill.style.getPropertyValue("--ds-input-range-from")).toBe("20");
      expect(fill.style.getPropertyValue("--ds-input-range-to")).toBe("70");
    });

    it("calls onChange with the pair", () => {
      const onChange = vi.fn();
      renderDual({ defaultValue: [20, 70], onChange });

      fireEvent.change(getSliders()[0], { target: { value: "30" } });
      expect(onChange).toHaveBeenLastCalledWith([30, 70]);

      fireEvent.change(getSliders()[1], { target: { value: "90" } });
      expect(onChange).toHaveBeenLastCalledWith([30, 90]);
    });

    it("controls the pair from the parent", () => {
      const { rerender } = renderDual({ value: [20, 70] });

      rerender(<InputRange label="Price" dual value={[10, 60]} />);

      expect(getSliders().map((slider) => slider.value)).toEqual(["10", "60"]);
      expect(getBoxes().map((box) => box.value)).toEqual(["10", "60"]);
    });

    it("stops the minimum on the maximum, and the maximum on the minimum", () => {
      renderDual({ defaultValue: [20, 70] });

      fireEvent.change(getSliders()[0], { target: { value: "90" } });
      expect(getSliders().map((slider) => slider.value)).toEqual(["70", "70"]);

      fireEvent.change(getSliders()[1], { target: { value: "10" } });
      expect(getSliders().map((slider) => slider.value)).toEqual(["70", "70"]);
    });

    it("limits the typed values in the same way", () => {
      renderDual({ defaultValue: [20, 70] });

      fireEvent.change(getBoxes()[0], { target: { value: "95" } });
      fireEvent.keyDown(getBoxes()[0], { key: "Enter" });
      expect(getBoxes().map((box) => box.value)).toEqual(["70", "70"]);

      fireEvent.change(getBoxes()[1], { target: { value: "5" } });
      fireEvent.keyDown(getBoxes()[1], { key: "Enter" });
      expect(getBoxes().map((box) => box.value)).toEqual(["70", "70"]);
    });

    it("keeps the minimum gap between the two values", () => {
      renderDual({ defaultValue: [20, 70], minGap: 30 });

      fireEvent.change(getSliders()[0], { target: { value: "90" } });
      expect(getSliders().map((slider) => slider.value)).toEqual(["40", "70"]);

      fireEvent.change(getSliders()[1], { target: { value: "0" } });
      expect(getSliders().map((slider) => slider.value)).toEqual(["40", "70"]);
    });

    it("ignores the minimum gap of a single range", () => {
      renderRange({ defaultValue: 40 });

      fireEvent.change(getSlider(), { target: { value: "41" } });

      expect(getSlider()).toHaveValue("41");
    });

    it("raises the lower thumb when both thumbs are at the maximum", () => {
      const { container } = renderDual({ defaultValue: [100, 100] });

      expect(getThumb(container, 0)).toHaveClass("ds-input-range__thumb--raised");
      expect(getThumb(container, 1)).not.toHaveClass("ds-input-range__thumb--raised");
    });

    it("does not raise the lower thumb otherwise", () => {
      const { container } = renderDual({ defaultValue: [20, 70] });

      expect(getThumb(container, 0)).not.toHaveClass("ds-input-range__thumb--raised");
    });

    it("moves the closest thumb when the track is pressed", () => {
      const { container } = renderDual({ defaultValue: [20, 80] });
      const track = getTrack(container);

      fireEvent.pointerDown(track, pointer(xOf(10)));
      expect(getSliders().map((slider) => slider.value)).toEqual(["10", "80"]);
      expect(getSliders()[0]).toHaveFocus();

      fireEvent.pointerDown(track, pointer(xOf(95)));
      expect(getSliders().map((slider) => slider.value)).toEqual(["10", "95"]);
      expect(getSliders()[1]).toHaveFocus();
    });

    it("drags the thumb that is pressed", () => {
      const { container } = renderDual({ defaultValue: [20, 80] });

      fireEvent.pointerDown(getThumb(container, 1), pointer(xOf(80)));
      fireEvent.pointerMove(getTrack(container), pointer(xOf(60)));
      expect(getSliders().map((slider) => slider.value)).toEqual(["20", "60"]);

      fireEvent.lostPointerCapture(getTrack(container), pointer(0));
      fireEvent.pointerDown(getThumb(container, 0), pointer(xOf(20)));
      fireEvent.pointerMove(getTrack(container), pointer(xOf(95)));
      expect(getSliders().map((slider) => slider.value)).toEqual(["60", "60"]);
    });

    it("shows a tooltip on each thumb without text boxes", () => {
      renderDual({ defaultValue: [20, 70], showInput: false });

      expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
      expect(screen.getAllByRole("tooltip", { hidden: true }).map((tooltip) => tooltip.textContent)).toEqual([
        "20",
        "70",
      ]);
    });
  });
});
