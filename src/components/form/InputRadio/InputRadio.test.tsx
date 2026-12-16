import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import InputRadio from "./InputRadio";
import type { InputRadioProps } from "./InputRadio.types";

const radios = [
  { label: "Essential", value: "essential" },
  { label: "Standard", value: "standard" },
  { label: "Custom", value: "custom" },
];

const renderRadio = (props: Partial<InputRadioProps> = {}) =>
  render(<InputRadio label="Plan" radios={radios} {...props} />);

describe("InputRadio component", () => {
  it("should have no accessibility violations", async () => {
    const { container } = renderRadio({ helpMessage: "Help", defaultValue: "standard" });
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("renders a radio group named by its label, with default classes", () => {
    const { container } = renderRadio();

    const group = screen.getByRole("radiogroup", { name: "Plan" });

    expect(group.tagName).toBe("DIV");
    expect(group).toBe(container.querySelector(".ds-form-item"));
    expect(group).toHaveClass("ds-form-item--group", "ds-form-item--size-md");
    expect(container.querySelector(".ds-form-item__label")).toHaveTextContent("Plan");
    expect(container.querySelector("fieldset")).not.toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(3);
    expect(screen.getAllByRole("radio").every((radio) => radio.matches(".ds-input-radio__input"))).toBe(true);
  });

  it("renders one labelled radio per option", () => {
    renderRadio();

    for (const { label, value } of radios) {
      const radio = screen.getByRole("radio", { name: label });
      expect(radio).toHaveAttribute("value", value);
      expect(radio).not.toBeChecked();
      expect(radio.closest("label")).toHaveClass("ds-input-radio");
    }
  });

  it("renders each option as a label wrapping its radio and its text", () => {
    const { container } = renderRadio();

    const options = container.querySelectorAll("label.ds-input-radio");

    expect(options).toHaveLength(3);
    for (const option of options) {
      expect(option.querySelector("input.ds-input-radio__input")).toBeInTheDocument();
      expect(option.querySelector(".ds-input-radio__label")).toBeInTheDocument();
    }
    expect(container.querySelector(".ds-form-item.ds-input-radio")).not.toBeInTheDocument();
  });

  it("generates the id of each radio from the base id and its value", () => {
    renderRadio({ id: "plan" });

    expect(screen.getByRole("radio", { name: "Essential" })).toHaveAttribute("id", "plan-essential");
    expect(screen.getByRole("radio", { name: "Standard" })).toHaveAttribute("id", "plan-standard");
  });

  it("uses the id of the option when provided", () => {
    renderRadio({ id: "plan", radios: [{ id: "my-radio", label: "Essential", value: "essential" }] });

    expect(screen.getByRole("radio", { name: "Essential" })).toHaveAttribute("id", "my-radio");
  });

  it("renders no tooltip by default", () => {
    const { container } = renderRadio();

    expect(container.querySelector(".ds-input-radio__tooltip")).not.toBeInTheDocument();
    expect(screen.queryByRole("tooltip", { hidden: true })).not.toBeInTheDocument();
  });

  it("renders the tooltip of an option next to its label only", () => {
    const { container } = renderRadio({
      id: "plan",
      radios: [
        { label: "Essential", value: "essential", tooltip: "The **basics**" },
        { label: "Standard", value: "standard" },
      ],
    });

    const tooltips = container.querySelectorAll("label.ds-input-radio .ds-input-radio__tooltip");

    expect(tooltips).toHaveLength(1);
    expect(screen.getByRole("radio", { name: /^Essential/ }).closest("label")).toContainElement(
      tooltips[0] as HTMLElement,
    );
    expect(tooltips[0]).toHaveAttribute("id", "plan-essential-tooltip");
    expect(tooltips[0].querySelector(".ds-input-radio__tooltip__icon")).toBeInTheDocument();
    expect(screen.getByRole("tooltip", { hidden: true })).toHaveTextContent("The basics");
  });

  it("renders the Markdown of the option labels", () => {
    const { container } = renderRadio({ radios: [{ label: "A **bold** choice", value: "a" }] });

    expect(screen.getByRole("radio", { name: "A bold choice" })).toBeInTheDocument();
    expect(container.querySelector(".ds-markdown__strong")).toHaveTextContent("bold");
  });

  it.each(["sm", "md", "lg"] as const)("applies the %s size to the form item", (size) => {
    renderRadio({ size });

    expect(screen.getByRole("radiogroup")).toHaveClass(`ds-form-item--size-${size}`);
  });

  it("shares a generated name between the radios", () => {
    renderRadio();

    const names = screen.getAllByRole("radio").map((radio) => radio.getAttribute("name"));

    expect(names[0]).toBeTruthy();
    expect(new Set(names).size).toBe(1);
  });

  it("generates different names for different groups", () => {
    render(
      <>
        <InputRadio label="First" radios={radios} />
        <InputRadio label="Second" radios={radios} />
      </>,
    );

    const [first, second] = screen.getAllByRole("radiogroup");

    expect(first.querySelector("input")?.name).not.toBe(second.querySelector("input")?.name);
  });

  it("uses the name when provided", () => {
    renderRadio({ name: "plan" });

    for (const radio of screen.getAllByRole("radio")) expect(radio).toHaveAttribute("name", "plan");
  });

  it("uses the id as the base of the message id", () => {
    renderRadio({ id: "plan", helpMessage: "Some **help**" });

    const group = screen.getByRole("radiogroup");

    expect(group).toHaveAttribute("aria-describedby", "plan-message");
    expect(group).toHaveAccessibleDescription("Some help");
    expect(screen.getAllByRole("radio")[0]).toHaveAttribute("name", "plan");
  });

  it("checks the radio matching defaultValue and lets the user change it", async () => {
    const user = userEvent.setup();
    renderRadio({ defaultValue: "standard" });

    expect(screen.getByRole("radio", { name: "Standard" })).toBeChecked();

    await user.click(screen.getByRole("radio", { name: "Custom" }));

    expect(screen.getByRole("radio", { name: "Custom" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Standard" })).not.toBeChecked();
  });

  it("checks no radio without value nor defaultValue", () => {
    renderRadio();

    for (const radio of screen.getAllByRole("radio")) expect(radio).not.toBeChecked();
  });

  it("is controlled by value", () => {
    const onChange = vi.fn();
    const { rerender } = render(<InputRadio label="Plan" radios={radios} value="essential" onChange={onChange} />);

    expect(screen.getByRole("radio", { name: "Essential" })).toBeChecked();

    fireEvent.click(screen.getByRole("radio", { name: "Custom" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("radio", { name: "Essential" })).toBeChecked();

    rerender(<InputRadio label="Plan" radios={radios} value="custom" onChange={onChange} />);

    expect(screen.getByRole("radio", { name: "Custom" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Essential" })).not.toBeChecked();
  });

  it("calls onChange with the event of the selected radio", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderRadio({ onChange });

    await user.click(screen.getByRole("radio", { name: "Standard" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ target: screen.getByRole("radio", { name: "Standard" }) }),
    );
  });

  it("moves the selection with the arrow keys", async () => {
    const user = userEvent.setup();
    renderRadio({ defaultValue: "essential" });

    await user.tab();
    expect(screen.getByRole("radio", { name: "Essential" })).toHaveFocus();

    await user.keyboard("{ArrowDown}");

    expect(screen.getByRole("radio", { name: "Standard" })).toHaveFocus();
    expect(screen.getByRole("radio", { name: "Standard" })).toBeChecked();
  });

  it("flags the group as invalid and announces the error", () => {
    renderRadio({ id: "plan", error: true, errorMessage: "Pick a plan", helpMessage: "Help" });

    const group = screen.getByRole("radiogroup");

    expect(group).toHaveClass("ds-form-item--error");
    expect(group).toHaveAttribute("aria-invalid", "true");
    expect(group).toHaveAccessibleDescription("Pick a plan");
    expect(screen.getByRole("alert")).toHaveTextContent("Pick a plan");
    expect(screen.queryByText("Help")).not.toBeInTheDocument();
  });

  it("shows the success message and the success class", () => {
    renderRadio({ id: "plan", success: true, successMessage: "Great choice" });

    const group = screen.getByRole("radiogroup");

    expect(group).toHaveClass("ds-form-item--success");
    expect(group).not.toHaveAttribute("aria-invalid");
    expect(group).toHaveAccessibleDescription("Great choice");
  });

  it("disables every radio and ignores the error when disabled", () => {
    renderRadio({ disabled: true, error: true, errorMessage: "Invalid" });

    const group = screen.getByRole("radiogroup");

    expect(group).toHaveClass("ds-form-item--disabled");
    expect(group).not.toHaveClass("ds-form-item--error");
    expect(group).not.toHaveAttribute("aria-invalid");
    for (const radio of screen.getAllByRole("radio")) expect(radio).toBeDisabled();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("renders the label helper and the tooltip in the label", () => {
    const { container } = renderRadio({ labelHelper: "(optional)", tooltip: "More info" });

    expect(container.querySelector(".ds-form-item__label .ds-form-item__label__helper")).toHaveTextContent(
      "(optional)",
    );
    expect(container.querySelector(".ds-form-item__label .ds-form-item__label__tooltip")).toBeInTheDocument();
  });

  it("names the group with aria-label when the label is invisible", () => {
    const { container } = renderRadio({ invisibleLabel: true });

    const group = screen.getByRole("radiogroup", { name: "Plan" });

    expect(container.querySelector(".ds-form-item__label")).not.toBeInTheDocument();
    expect(group).toHaveAttribute("aria-label", "Plan");
    expect(group).not.toHaveAttribute("aria-labelledby");
  });

  it("names the group with the visible label rather than aria-label", () => {
    renderRadio({ id: "plan" });

    const group = screen.getByRole("radiogroup");

    expect(group).toHaveAttribute("aria-labelledby", "plan-label");
    expect(group).not.toHaveAttribute("aria-label");
    expect(document.getElementById("plan-label")).toHaveTextContent("Plan");
  });

  it("applies className and style to the container", () => {
    renderRadio({ className: "custom", style: { color: "red" } });

    const group = screen.getByRole("radiogroup");

    expect(group).toHaveClass("ds-form-item", "custom");
    expect(group).toHaveStyle({ color: "rgb(255, 0, 0)" });
    expect(screen.getAllByRole("radio")[0]).not.toHaveClass("custom");
  });

  it("forwards the other attributes to every radio", () => {
    renderRadio({ required: true });

    for (const radio of screen.getAllByRole("radio")) expect(radio).toBeRequired();
  });
});
