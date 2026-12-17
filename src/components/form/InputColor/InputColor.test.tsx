import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import InputColor from "./InputColor";
import type { InputColorProps } from "./InputColor.types";

const renderColor = (props: Partial<InputColorProps> = {}) => render(<InputColor label="Accent" {...props} />);

const getText = () => screen.getByRole<HTMLInputElement>("textbox");
const getPicker = (container: HTMLElement) =>
  container.querySelector<HTMLInputElement>(".ds-input-color__picker") as HTMLInputElement;
const getSwatch = (container: HTMLElement) =>
  container.querySelector<HTMLElement>(".ds-input-color__swatch") as HTMLElement;
const getRoot = (container: HTMLElement) => container.querySelector<HTMLElement>(".ds-input-color") as HTMLElement;

const type = (text: string) => fireEvent.change(getText(), { target: { value: text } });
const press = (key: string) => fireEvent.keyDown(getText(), { key });

function Controlled({ onChange, ...props }: Partial<InputColorProps>) {
  const [value, setValue] = useState("#be123c");

  return (
    <InputColor
      label="Accent"
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
      {...props}
    />
  );
}

describe("InputColor component", () => {
  it("should have no accessibility violations", async () => {
    const { container } = renderColor({ helpMessage: "Help", defaultValue: "#be123c" });
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("should have no accessibility violations in error, disabled or with an invisible label", async () => {
    const { container } = render(
      <>
        <InputColor label="Error" error errorMessage="Too light" />
        <InputColor label="Disabled" disabled />
        <InputColor label="Hidden label" invisibleLabel />
        <InputColor label="Format" format="oklch" />
      </>,
    );
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  describe("rendering", () => {
    it("renders a swatch with a native color input and a text input, with the default classes", () => {
      const { container } = renderColor();

      expect(getRoot(container)).toHaveClass("ds-input-color");
      expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--size-md");
      expect(getSwatch(container)).toContainElement(getPicker(container));
      expect(getPicker(container)).toHaveAttribute("type", "color");
      expect(getText()).toHaveClass("ds-input-color__text");
      expect(getText()).toHaveAttribute("type", "text");
    });

    it.each(["sm", "md", "lg"] as const)("applies the %s size", (size) => {
      const { container } = renderColor({ size });

      expect(container.querySelector(".ds-form-item")).toHaveClass(`ds-form-item--size-${size}`);
    });

    it("shows black without a value", () => {
      const { container } = renderColor();

      expect(getText()).toHaveValue("#000000");
      expect(getPicker(container)).toHaveValue("#000000");
    });

    it("shows black when the value is not a color", () => {
      renderColor({ defaultValue: "nothing" });

      expect(getText()).toHaveValue("#000000");
    });

    it("shows the default value, written in lowercase", () => {
      const { container } = renderColor({ defaultValue: "#BE123C" });

      expect(getText()).toHaveValue("#be123c");
      expect(getPicker(container)).toHaveValue("#be123c");
    });

    it("draws the swatch from the color", () => {
      const { container } = renderColor({ defaultValue: "#be123c" });

      expect(getRoot(container).style.getPropertyValue("--ds-input-color-value")).toBe("rgb(190 18 60)");
    });

    it("links the label to the text input, and names the picker after the label", () => {
      const { container } = renderColor({ id: "accent" });

      expect(getText()).toHaveAttribute("id", "accent");
      expect(screen.getByLabelText("Accent")).toBe(getText());
      expect(getPicker(container)).toHaveAccessibleName("Accent, Choose a color");
    });

    it("shows an icon at the end of the field only when asked", () => {
      const { container, rerender } = renderColor();

      expect(container.querySelector(".ds-form-item__inner__icon--end")).not.toBeInTheDocument();

      rerender(<InputColor label="Accent" iconEnd="palette" />);

      expect(container.querySelector(".ds-form-item__inner__icon--end")).toBeInTheDocument();
      expect(container.querySelector(".ds-form-item__inner__icon--start")).not.toBeInTheDocument();
    });

    it("generates an id when omitted", () => {
      renderColor();

      expect(getText().id).not.toBe("");
    });

    it("translates the name of the picker", () => {
      const { container } = renderColor({ pickerLabel: "Choisir une couleur" });

      expect(getPicker(container)).toHaveAccessibleName("Accent, Choisir une couleur");
    });

    it("names the text input with aria-label only when the label is invisible", () => {
      const { rerender } = renderColor();

      expect(getText()).not.toHaveAttribute("aria-label");

      rerender(<InputColor label="Accent" invisibleLabel />);

      expect(getText()).toHaveAttribute("aria-label", "Accent");
    });

    it("describes both inputs with the message of the form item", () => {
      const { container } = renderColor({ id: "accent", helpMessage: "Help" });

      expect(getText()).toHaveAttribute("aria-describedby", "accent-message");
      expect(getPicker(container)).toHaveAttribute("aria-describedby", "accent-message");
      expect(screen.getByText("Help").parentElement).toHaveAttribute("id", "accent-message");
    });

    it("passes the className and style to the form item, and the other attributes to the text input", () => {
      const { container } = renderColor({ className: "custom", style: { margin: 4 }, name: "accent" });

      expect(container.querySelector(".ds-form-item")).toHaveClass("custom");
      expect(container.querySelector(".ds-form-item")).toHaveStyle({ margin: "4px" });
      expect(getText()).toHaveAttribute("name", "accent");
      expect(getPicker(container)).not.toHaveAttribute("name");
    });

    it("flags the inputs invalid in error, but not when disabled", () => {
      const { container, rerender } = renderColor({ error: true, errorMessage: "Too light" });

      expect(getText()).toHaveAttribute("aria-invalid", "true");
      expect(getPicker(container)).toHaveAttribute("aria-invalid", "true");

      rerender(<InputColor label="Accent" error disabled />);

      expect(getText()).not.toHaveAttribute("aria-invalid");
      expect(getPicker(container)).not.toHaveAttribute("aria-invalid");
    });

    it("disables both inputs", () => {
      const { container } = renderColor({ disabled: true });

      expect(getText()).toBeDisabled();
      expect(getPicker(container)).toBeDisabled();
      expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--disabled");
    });

    it("shows the status classes on the form item", () => {
      const { container, rerender } = renderColor({ error: true });

      expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--error");

      rerender(<InputColor label="Accent" success />);

      expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--success");
    });
  });

  describe("format", () => {
    it.each([
      ["hex", "#be123c"],
      ["rgb", "rgb(190 18 60)"],
      ["hsl", "hsl(345 83% 41%)"],
      ["oklch", "oklch(0.514 0.198 17)"],
    ] as const)("writes the %s format", (format, expected) => {
      renderColor({ format, defaultValue: "#be123c" });

      expect(getText()).toHaveValue(expected);
    });

    it("converts a value written in another format", () => {
      renderColor({ format: "hex", defaultValue: "rgb(190 18 60)" });

      expect(getText()).toHaveValue("#be123c");
    });
  });

  describe("alpha", () => {
    it("shows an opaque color when the value has an alpha", () => {
      const { container } = renderColor({ defaultValue: "#be123c80" });

      expect(getText()).toHaveValue("#be123c");
      expect(getPicker(container)).toHaveValue("#be123c");
      expect(getRoot(container).style.getPropertyValue("--ds-input-color-value")).toBe("rgb(190 18 60)");
    });

    it("ignores the alpha of a typed color", () => {
      const onChange = vi.fn();
      renderColor({ defaultValue: "#be123c", onChange });

      type("rgb(0 0 255 / 0.25)");
      press("Enter");

      expect(onChange).toHaveBeenCalledWith("#0000ff");
      expect(getText()).toHaveValue("#0000ff");
    });
  });

  describe("color picker", () => {
    it("changes the color with the picker", () => {
      const onChange = vi.fn();
      const { container } = renderColor({ defaultValue: "#be123c", onChange });

      fireEvent.change(getPicker(container), { target: { value: "#00ff00" } });

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith("#00ff00");
      expect(getText()).toHaveValue("#00ff00");
      expect(getPicker(container)).toHaveValue("#00ff00");
      expect(getRoot(container).style.getPropertyValue("--ds-input-color-value")).toBe("rgb(0 255 0)");
    });

    it("works without onChange", () => {
      const { container } = renderColor({ defaultValue: "#be123c" });

      fireEvent.change(getPicker(container), { target: { value: "#00ff00" } });

      expect(getText()).toHaveValue("#00ff00");
    });

    it("does not call onChange when the color does not change", () => {
      const onChange = vi.fn();
      const { container } = renderColor({ defaultValue: "#be123c", onChange });

      fireEvent.change(getPicker(container), { target: { value: "#be123c" } });

      expect(onChange).not.toHaveBeenCalled();
    });

    it("gives the picked color in the format of the field", () => {
      const onChange = vi.fn();
      const { container } = renderColor({ format: "rgb", defaultValue: "rgb(190 18 60)", onChange });

      fireEvent.change(getPicker(container), { target: { value: "#00ff00" } });

      expect(onChange).toHaveBeenCalledWith("rgb(0 255 0)");
      expect(getText()).toHaveValue("rgb(0 255 0)");
    });

    it("keeps the value of a controlled field until its parent changes it", () => {
      const onChange = vi.fn();
      const { container, rerender } = renderColor({ value: "#be123c", onChange });

      fireEvent.change(getPicker(container), { target: { value: "#00ff00" } });

      expect(onChange).toHaveBeenCalledWith("#00ff00");
      expect(getText()).toHaveValue("#be123c");

      rerender(<InputColor label="Accent" value="#00ff00" onChange={onChange} />);

      expect(getText()).toHaveValue("#00ff00");
      expect(getPicker(container)).toHaveValue("#00ff00");
    });

    it("follows the parent that echoes the value", () => {
      const onChange = vi.fn();
      const { container } = render(<Controlled onChange={onChange} />);

      fireEvent.change(getPicker(container), { target: { value: "#00ff00" } });
      expect(getText()).toHaveValue("#00ff00");

      fireEvent.change(getPicker(container), { target: { value: "#0000ff" } });
      expect(getText()).toHaveValue("#0000ff");
      expect(onChange).toHaveBeenCalledTimes(2);
    });

    it("keeps the exact color picked in a format that loses information", () => {
      const { container } = render(<Controlled format="hsl" />);

      fireEvent.change(getPicker(container), { target: { value: "#808080" } });

      expect(getText()).toHaveValue("hsl(0 0% 50%)");
      expect(getPicker(container)).toHaveValue("#808080");
    });
  });

  describe("text", () => {
    it("validates the typed color with Enter", () => {
      const onChange = vi.fn();
      const { container } = renderColor({ defaultValue: "#be123c", onChange });

      type("#00ff00");
      expect(getText()).toHaveValue("#00ff00");
      expect(onChange).not.toHaveBeenCalled();
      expect(getPicker(container)).toHaveValue("#be123c");

      press("Enter");

      expect(onChange).toHaveBeenCalledWith("#00ff00");
      expect(getPicker(container)).toHaveValue("#00ff00");
    });

    it("does not submit the form with Enter", () => {
      renderColor();

      expect(fireEvent.keyDown(getText(), { key: "Enter" })).toBe(false);
    });

    it("validates the typed color when the text input loses the focus", () => {
      const { container } = renderColor({ defaultValue: "#be123c" });

      type("0000ff");
      fireEvent.blur(getText());

      expect(getText()).toHaveValue("#0000ff");
      expect(getPicker(container)).toHaveValue("#0000ff");
    });

    it("does nothing when the text input loses the focus without being edited", () => {
      const onChange = vi.fn();
      renderColor({ defaultValue: "#be123c", onChange });

      fireEvent.blur(getText());

      expect(onChange).not.toHaveBeenCalled();
      expect(getText()).toHaveValue("#be123c");
    });

    it("completes a short hex color", () => {
      renderColor({ defaultValue: "#be123c" });

      type("#c0f");
      press("Enter");

      expect(getText()).toHaveValue("#cc00ff");
    });

    it("rewrites a color typed in another format in the format of the field", () => {
      const onChange = vi.fn();
      renderColor({ format: "hex", defaultValue: "#be123c", onChange });

      type("rgb(0 0 255)");
      press("Enter");

      expect(onChange).toHaveBeenCalledWith("#0000ff");
      expect(getText()).toHaveValue("#0000ff");
    });

    it("restores the previous color when the text is not a color", () => {
      const onChange = vi.fn();
      renderColor({ defaultValue: "#be123c", onChange });

      type("nothing");
      press("Enter");

      expect(getText()).toHaveValue("#be123c");
      expect(onChange).not.toHaveBeenCalled();
    });

    it("does not call onChange when the typed color is the current one", () => {
      const onChange = vi.fn();
      renderColor({ defaultValue: "#be123c", onChange });

      type("BE123C");
      press("Enter");

      expect(onChange).not.toHaveBeenCalled();
      expect(getText()).toHaveValue("#be123c");
    });

    it("restores the previous color with Escape", () => {
      renderColor({ defaultValue: "#be123c" });

      type("#00ff00");
      press("Escape");

      expect(getText()).toHaveValue("#be123c");
    });

    it("ignores the other keys", () => {
      renderColor({ defaultValue: "#be123c" });

      type("#00ff00");
      press("a");

      expect(getText()).toHaveValue("#00ff00");
    });
  });
});
