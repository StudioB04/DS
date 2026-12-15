import type { ChangeEvent } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import InputSelect from "./InputSelect";

const options = (
  <>
    <option value="day">Each day</option>
    <option value="week">Each week</option>
  </>
);

describe("InputSelect component", () => {
  it("should have no accessibility violations", async () => {
    const { container } = render(
      <InputSelect label="Frequency" placeholder="Pick one" helpMessage="Help">
        {options}
      </InputSelect>,
    );
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("renders a select with default classes inside a form item", () => {
    const { container } = render(<InputSelect label="Frequency">{options}</InputSelect>);

    const select = screen.getByRole("combobox", { name: "Frequency" });

    expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--size-md");
    expect(select).toHaveClass("ds-input-select");
    expect(select).toBeEnabled();
    expect(select).not.toHaveAttribute("aria-invalid");
    expect(screen.getAllByRole("option")).toHaveLength(2);
  });

  it.each(["sm", "md", "lg"] as const)("applies the %s size to the form item", (size) => {
    const { container } = render(
      <InputSelect label="Field" size={size}>
        {options}
      </InputSelect>,
    );

    expect(container.querySelector(".ds-form-item")).toHaveClass(`ds-form-item--size-${size}`);
  });

  it("renders the icon at the start", () => {
    const { container } = render(
      <InputSelect label="Field" iconStart="calendar">
        {options}
      </InputSelect>,
    );

    expect(container.querySelector(".ds-form-item__inner__icon--start")).toBeInTheDocument();
    expect(container.querySelector(".ds-form-item__inner__icon--end")).not.toBeInTheDocument();
  });

  it("renders no icon by default", () => {
    const { container } = render(<InputSelect label="Field">{options}</InputSelect>);

    expect(container.querySelector(".ds-form-item__inner__icon")).not.toBeInTheDocument();
  });

  it("generates an id that links the label and the select", () => {
    render(<InputSelect label="Frequency">{options}</InputSelect>);

    const select = screen.getByLabelText("Frequency");

    expect(select.id).not.toBe("");
    expect(screen.getByText("Frequency").closest("label")).toHaveAttribute("for", select.id);
  });

  it("uses the id when provided", () => {
    render(
      <InputSelect label="Frequency" id="frequency">
        {options}
      </InputSelect>,
    );

    expect(screen.getByLabelText("Frequency")).toHaveAttribute("id", "frequency");
  });

  it("generates different ids for different selects", () => {
    render(
      <>
        <InputSelect label="One">{options}</InputSelect>
        <InputSelect label="Two">{options}</InputSelect>
      </>,
    );

    expect(screen.getByLabelText("One").id).not.toBe(screen.getByLabelText("Two").id);
  });

  describe("placeholder", () => {
    it("adds an empty disabled hidden option selected by default", () => {
      const { container } = render(
        <InputSelect label="Frequency" placeholder="Pick one">
          {options}
        </InputSelect>,
      );

      const placeholder = container.querySelector<HTMLOptionElement>(".ds-input-select__placeholder");

      expect(placeholder).toHaveTextContent("Pick one");
      expect(placeholder).toHaveValue("");
      expect(placeholder).toBeDisabled();
      expect(placeholder).toHaveAttribute("hidden");
      expect(placeholder?.selected).toBe(true);
      expect(screen.getByRole("combobox", { name: "Frequency" })).toHaveValue("");
    });

    it("is not rendered when omitted, and the first option is selected", () => {
      const { container } = render(<InputSelect label="Frequency">{options}</InputSelect>);

      expect(container.querySelector(".ds-input-select__placeholder")).not.toBeInTheDocument();
      expect(screen.getByRole("combobox", { name: "Frequency" })).toHaveValue("day");
    });

    it("is not rendered when empty", () => {
      const { container } = render(
        <InputSelect label="Frequency" placeholder="">
          {options}
        </InputSelect>,
      );

      expect(container.querySelector(".ds-input-select__placeholder")).not.toBeInTheDocument();
    });

    it("is replaced by the selected option when the user chooses a value", async () => {
      const { container } = render(
        <InputSelect label="Frequency" placeholder="Pick one">
          {options}
        </InputSelect>,
      );

      await userEvent.selectOptions(screen.getByRole("combobox", { name: "Frequency" }), "week");

      expect(screen.getByRole("combobox", { name: "Frequency" })).toHaveValue("week");
      expect(container.querySelector<HTMLOptionElement>(".ds-input-select__placeholder")?.selected).toBe(false);
    });
  });

  describe("value", () => {
    it("selects the default value instead of the placeholder", () => {
      render(
        <InputSelect label="Frequency" placeholder="Pick one" defaultValue="week">
          {options}
        </InputSelect>,
      );

      expect(screen.getByRole("combobox", { name: "Frequency" })).toHaveValue("week");
    });

    it("selects the default value without placeholder", () => {
      render(
        <InputSelect label="Frequency" defaultValue="week">
          {options}
        </InputSelect>,
      );

      expect(screen.getByRole("combobox", { name: "Frequency" })).toHaveValue("week");
    });

    it("calls onChange with the new value when uncontrolled", async () => {
      const onChange = vi.fn<(event: ChangeEvent<HTMLSelectElement>) => void>();
      render(
        <InputSelect label="Frequency" placeholder="Pick one" onChange={onChange}>
          {options}
        </InputSelect>,
      );

      await userEvent.selectOptions(screen.getByRole("combobox", { name: "Frequency" }), "day");

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange.mock.calls[0][0].target).toHaveValue("day");
    });

    it("shows the controlled value, and the placeholder when it is empty", () => {
      const { rerender } = render(
        <InputSelect label="Frequency" placeholder="Pick one" value="week" onChange={vi.fn()}>
          {options}
        </InputSelect>,
      );

      expect(screen.getByRole("combobox", { name: "Frequency" })).toHaveValue("week");

      rerender(
        <InputSelect label="Frequency" placeholder="Pick one" value="" onChange={vi.fn()}>
          {options}
        </InputSelect>,
      );

      expect(screen.getByRole("combobox", { name: "Frequency" })).toHaveValue("");
    });

    it("keeps the controlled value until the parent changes it", async () => {
      const onChange = vi.fn();
      render(
        <InputSelect label="Frequency" value="day" onChange={onChange}>
          {options}
        </InputSelect>,
      );

      await userEvent.selectOptions(screen.getByRole("combobox", { name: "Frequency" }), "week");

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(screen.getByRole("combobox", { name: "Frequency" })).toHaveValue("day");
    });
  });

  describe("options", () => {
    it("renders option groups", () => {
      render(
        <InputSelect label="Frequency">
          <optgroup label="Often">
            <option value="day">Each day</option>
          </optgroup>
          <optgroup label="Rarely">
            <option value="year">Once a year</option>
          </optgroup>
        </InputSelect>,
      );

      expect(screen.getByRole("group", { name: "Often" })).toBeInTheDocument();
      expect(screen.getByRole("group", { name: "Rarely" })).toBeInTheDocument();
    });

    it("renders options with rich content", () => {
      const { container } = render(
        <InputSelect label="Platform">
          <option value="apple">
            <span className="rich">Apple</span> <small>iOS</small>
          </option>
        </InputSelect>,
      );

      expect(container.querySelector("option .rich")).toHaveTextContent("Apple");
      expect(container.querySelector("option small")).toHaveTextContent("iOS");
    });
  });

  it("passes the chevron and the checkmark icons to the CSS as custom properties", () => {
    render(<InputSelect label="Frequency">{options}</InputSelect>);

    const select = screen.getByRole("combobox", { name: "Frequency" });

    expect(select.style.getPropertyValue("--ds-input-select-chevron")).toContain("data:image/svg+xml,");
    expect(select.style.getPropertyValue("--ds-input-select-check")).toContain("data:image/svg+xml,");
  });

  it("disables the select", () => {
    const { container } = render(
      <InputSelect label="Frequency" disabled>
        {options}
      </InputSelect>,
    );

    expect(screen.getByRole("combobox", { name: "Frequency" })).toBeDisabled();
    expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--disabled");
  });

  it("names the select with aria-label when the label is invisible", () => {
    const { container } = render(
      <InputSelect label="Frequency" invisibleLabel>
        {options}
      </InputSelect>,
    );

    expect(container.querySelector("label")).not.toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Frequency" })).toHaveAttribute("aria-label", "Frequency");
  });

  it("does not set aria-label when the label is visible", () => {
    render(<InputSelect label="Frequency">{options}</InputSelect>);

    expect(screen.getByRole("combobox", { name: "Frequency" })).not.toHaveAttribute("aria-label");
  });

  it("flags the select as invalid with an error", () => {
    render(
      <InputSelect label="Frequency" error errorMessage="Required">
        {options}
      </InputSelect>,
    );

    expect(screen.getByRole("combobox", { name: "Frequency" })).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Required");
  });

  it("does not flag a disabled select as invalid", () => {
    render(
      <InputSelect label="Frequency" error disabled>
        {options}
      </InputSelect>,
    );

    expect(screen.getByRole("combobox", { name: "Frequency" })).not.toHaveAttribute("aria-invalid");
  });

  it("links the select to its message", () => {
    render(
      <InputSelect label="Frequency" helpMessage="Pick how often">
        {options}
      </InputSelect>,
    );

    const select = screen.getByRole("combobox", { name: "Frequency" });

    expect(select).toHaveAccessibleDescription("Pick how often");
  });

  it("puts className and style on the form item and other attributes on the select", () => {
    const { container } = render(
      <InputSelect label="Frequency" className="custom" style={{ maxInlineSize: "20rem" }} name="frequency" required>
        {options}
      </InputSelect>,
    );

    const formItem = container.querySelector(".ds-form-item");
    const select = screen.getByRole("combobox", { name: "Frequency" });

    expect(formItem).toHaveClass("custom");
    expect(formItem).toHaveStyle({ maxInlineSize: "20rem" });
    expect(select).not.toHaveClass("custom");
    expect(select).toHaveAttribute("name", "frequency");
    expect(select).toBeRequired();
  });
});
