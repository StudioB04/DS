import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import InputCheckbox from "./InputCheckbox";
import type { InputCheckboxProps } from "./InputCheckbox.types";

const checkboxes = [
  { label: "Design", value: "design" },
  { label: "Development", value: "development" },
  { label: "Writing", value: "writing" },
];

const renderCheckbox = (props: Partial<InputCheckboxProps> = {}) =>
  render(<InputCheckbox label="Interests" checkboxes={checkboxes} {...props} />);

describe("InputCheckbox component", () => {
  it("should have no accessibility violations", async () => {
    const { container } = renderCheckbox({
      helpMessage: "Help",
      defaultValue: ["design"],
      error: true,
      errorMessage: "Pick one",
      checkboxes: [
        { label: "Design", value: "design" },
        { label: "Development", value: "development", indeterminate: true },
        { label: "Writing", value: "writing", disabled: true },
      ],
    });
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("renders a group named by its label, with default classes", () => {
    const { container } = renderCheckbox();

    const group = screen.getByRole("group", { name: "Interests" });

    expect(group.tagName).toBe("DIV");
    expect(group).toBe(container.querySelector(".ds-form-item"));
    expect(group).toHaveClass("ds-form-item--group", "ds-form-item--size-md");
    expect(container.querySelector(".ds-form-item__label")).toHaveTextContent("Interests");
    expect(container.querySelector("fieldset")).not.toBeInTheDocument();
    expect(screen.getAllByRole("checkbox")).toHaveLength(3);
    expect(screen.getAllByRole("checkbox").every((box) => box.matches(".ds-input-checkbox__input"))).toBe(true);
  });

  it("renders one empty labelled checkbox per option", () => {
    renderCheckbox();

    for (const { label, value } of checkboxes) {
      const box = screen.getByRole("checkbox", { name: label });
      expect(box).toHaveAttribute("value", value);
      expect(box).not.toBeChecked();
      expect(box).not.toBePartiallyChecked();
      expect(box).toBeEnabled();
      expect(box.closest("label")).toHaveClass("ds-input-checkbox");
    }
  });

  it("renders each option as a label wrapping its checkbox and its text", () => {
    const { container } = renderCheckbox();

    const options = container.querySelectorAll("label.ds-input-checkbox");

    expect(options).toHaveLength(3);
    for (const option of options) {
      expect(option.querySelector("input.ds-input-checkbox__input")).toBeInTheDocument();
      expect(option.querySelector(".ds-input-checkbox__label")).toBeInTheDocument();
    }
  });

  it("renders the Markdown of the option labels", () => {
    const { container } = renderCheckbox({ checkboxes: [{ label: "A **bold** choice", value: "a" }] });

    expect(screen.getByRole("checkbox", { name: "A bold choice" })).toBeInTheDocument();
    expect(container.querySelector(".ds-markdown__strong")).toHaveTextContent("bold");
  });

  it.each(["sm", "md", "lg"] as const)("applies the %s size to the form item", (size) => {
    renderCheckbox({ size });

    expect(screen.getByRole("group")).toHaveClass(`ds-form-item--size-${size}`);
  });

  it("shares a generated name between the checkboxes", () => {
    renderCheckbox();

    const names = screen.getAllByRole("checkbox").map((box) => box.getAttribute("name"));

    expect(names[0]).toBeTruthy();
    expect(new Set(names).size).toBe(1);
  });

  it("generates different names for different groups", () => {
    render(
      <>
        <InputCheckbox label="First" checkboxes={checkboxes} />
        <InputCheckbox label="Second" checkboxes={checkboxes} />
      </>,
    );

    const [first, second] = screen.getAllByRole("group");

    expect(first.querySelector("input")?.name).not.toBe(second.querySelector("input")?.name);
  });

  it("uses the name when provided", () => {
    renderCheckbox({ name: "interests" });

    for (const box of screen.getAllByRole("checkbox")) expect(box).toHaveAttribute("name", "interests");
  });

  it("uses the id as the base of the message id and of the checkbox ids", () => {
    renderCheckbox({ id: "interests", helpMessage: "Some **help**" });

    const group = screen.getByRole("group");

    expect(group).toHaveAttribute("aria-describedby", "interests-message");
    expect(group).toHaveAccessibleDescription("Some help");
    expect(screen.getByRole("checkbox", { name: "Design" })).toHaveAttribute("id", "interests-design");
    expect(screen.getByRole("checkbox", { name: "Writing" })).toHaveAttribute("id", "interests-writing");
  });

  it("uses the id of the option when provided", () => {
    renderCheckbox({ id: "interests", checkboxes: [{ id: "my-box", label: "Design", value: "design" }] });

    expect(screen.getByRole("checkbox", { name: "Design" })).toHaveAttribute("id", "my-box");
  });

  it("checks the checkboxes listed in defaultValue and lets the user toggle them", async () => {
    const user = userEvent.setup();
    renderCheckbox({ defaultValue: ["design", "writing"] });

    expect(screen.getByRole("checkbox", { name: "Design" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Development" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Writing" })).toBeChecked();

    await user.click(screen.getByRole("checkbox", { name: "Development" }));
    await user.click(screen.getByRole("checkbox", { name: "Design" }));

    expect(screen.getByRole("checkbox", { name: "Development" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Design" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Writing" })).toBeChecked();
  });

  it("checks no checkbox without value nor defaultValue", () => {
    renderCheckbox();

    for (const box of screen.getAllByRole("checkbox")) expect(box).not.toBeChecked();
  });

  it("toggles the focused checkbox with the space key", async () => {
    const user = userEvent.setup();
    renderCheckbox();

    await user.tab();
    expect(screen.getByRole("checkbox", { name: "Design" })).toHaveFocus();

    await user.keyboard(" ");
    expect(screen.getByRole("checkbox", { name: "Design" })).toBeChecked();

    await user.keyboard(" ");
    expect(screen.getByRole("checkbox", { name: "Design" })).not.toBeChecked();
  });

  it("is controlled by value", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <InputCheckbox label="Interests" checkboxes={checkboxes} value={["design"]} onChange={onChange} />,
    );

    expect(screen.getByRole("checkbox", { name: "Design" })).toBeChecked();

    fireEvent.click(screen.getByRole("checkbox", { name: "Writing" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("checkbox", { name: "Writing" })).not.toBeChecked();

    rerender(
      <InputCheckbox label="Interests" checkboxes={checkboxes} value={["design", "writing"]} onChange={onChange} />,
    );

    expect(screen.getByRole("checkbox", { name: "Writing" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Design" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Development" })).not.toBeChecked();
  });

  it("calls onChange with the event of the toggled checkbox", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderCheckbox({ onChange });

    await user.click(screen.getByRole("checkbox", { name: "Development" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ target: screen.getByRole("checkbox", { name: "Development" }) }),
    );
  });

  it("marks the indeterminate checkboxes as partially checked", () => {
    renderCheckbox({
      checkboxes: [
        { label: "Design", value: "design", indeterminate: true },
        { label: "Development", value: "development" },
      ],
    });

    expect(screen.getByRole("checkbox", { name: "Design" })).toBePartiallyChecked();
    expect(screen.getByRole("checkbox", { name: "Development" })).not.toBePartiallyChecked();
  });

  it("updates the indeterminate state when the option changes", () => {
    const { rerender } = render(
      <InputCheckbox label="Interests" checkboxes={[{ label: "Design", value: "design", indeterminate: true }]} />,
    );

    expect(screen.getByRole("checkbox", { name: "Design" })).toBePartiallyChecked();

    rerender(<InputCheckbox label="Interests" checkboxes={[{ label: "Design", value: "design" }]} />);

    expect(screen.getByRole("checkbox", { name: "Design" })).not.toBePartiallyChecked();
  });

  it("renders without error when unmounted", () => {
    const { unmount } = renderCheckbox({ checkboxes: [{ label: "Design", value: "design", indeterminate: true }] });

    expect(() => unmount()).not.toThrow();
  });

  it("disables only the options marked as disabled", () => {
    renderCheckbox({
      defaultValue: ["writing"],
      checkboxes: [
        { label: "Design", value: "design" },
        { label: "Writing", value: "writing", disabled: true },
      ],
    });

    expect(screen.getByRole("checkbox", { name: "Design" })).toBeEnabled();
    expect(screen.getByRole("checkbox", { name: "Writing" })).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: "Writing" })).toBeChecked();
    expect(screen.getByRole("group")).not.toHaveClass("ds-form-item--disabled");
  });

  it("does not toggle a disabled checkbox", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderCheckbox({ onChange, checkboxes: [{ label: "Writing", value: "writing", disabled: true }] });

    await user.click(screen.getByRole("checkbox", { name: "Writing" }));

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("checkbox", { name: "Writing" })).not.toBeChecked();
  });

  it("flags the checkboxes as invalid and announces the error", () => {
    renderCheckbox({ id: "interests", error: true, errorMessage: "Pick one", helpMessage: "Help" });

    const group = screen.getByRole("group");

    expect(group).toHaveClass("ds-form-item--error");
    expect(group).toHaveAccessibleDescription("Pick one");
    expect(screen.getByRole("alert")).toHaveTextContent("Pick one");
    expect(screen.queryByText("Help")).not.toBeInTheDocument();
    for (const box of screen.getAllByRole("checkbox")) expect(box).toHaveAttribute("aria-invalid", "true");
  });

  it("does not flag the checkboxes as invalid without error", () => {
    renderCheckbox();

    for (const box of screen.getAllByRole("checkbox")) expect(box).not.toHaveAttribute("aria-invalid");
  });

  it("shows the success message and the success class", () => {
    renderCheckbox({ id: "interests", success: true, successMessage: "Great choice" });

    const group = screen.getByRole("group");

    expect(group).toHaveClass("ds-form-item--success");
    expect(group).toHaveAccessibleDescription("Great choice");
    for (const box of screen.getAllByRole("checkbox")) expect(box).not.toHaveAttribute("aria-invalid");
  });

  it("disables every checkbox and ignores the error when disabled", () => {
    renderCheckbox({ disabled: true, error: true, errorMessage: "Invalid" });

    const group = screen.getByRole("group");

    expect(group).toHaveClass("ds-form-item--disabled");
    expect(group).not.toHaveClass("ds-form-item--error");
    for (const box of screen.getAllByRole("checkbox")) {
      expect(box).toBeDisabled();
      expect(box).not.toHaveAttribute("aria-invalid");
    }
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("renders no tooltip by default", () => {
    const { container } = renderCheckbox();

    expect(container.querySelector(".ds-input-checkbox__tooltip")).not.toBeInTheDocument();
    expect(screen.queryByRole("tooltip", { hidden: true })).not.toBeInTheDocument();
  });

  it("renders the tooltip of an option next to its label only", () => {
    const { container } = renderCheckbox({
      id: "interests",
      checkboxes: [
        { label: "Design", value: "design", tooltip: "The **visual** side" },
        { label: "Writing", value: "writing" },
      ],
    });

    const tooltips = container.querySelectorAll("label.ds-input-checkbox .ds-input-checkbox__tooltip");

    expect(tooltips).toHaveLength(1);
    expect(screen.getByRole("checkbox", { name: /^Design/ }).closest("label")).toContainElement(
      tooltips[0] as HTMLElement,
    );
    expect(tooltips[0]).toHaveAttribute("id", "interests-design-tooltip");
    expect(tooltips[0].querySelector(".ds-input-checkbox__tooltip__icon")).toBeInTheDocument();
    expect(screen.getByRole("tooltip", { hidden: true })).toHaveTextContent("The visual side");
  });

  it("renders the label helper and the tooltip in the label", () => {
    const { container } = renderCheckbox({ labelHelper: "(optional)", tooltip: "More info" });

    expect(container.querySelector(".ds-form-item__label .ds-form-item__label__helper")).toHaveTextContent(
      "(optional)",
    );
    expect(container.querySelector(".ds-form-item__label .ds-form-item__label__tooltip")).toBeInTheDocument();
  });

  it("names the group with aria-label when the label is invisible", () => {
    const { container } = renderCheckbox({ invisibleLabel: true });

    const group = screen.getByRole("group", { name: "Interests" });

    expect(container.querySelector(".ds-form-item__label")).not.toBeInTheDocument();
    expect(group).toHaveAttribute("aria-label", "Interests");
    expect(group).not.toHaveAttribute("aria-labelledby");
  });

  it("names the group with the visible label rather than aria-label", () => {
    renderCheckbox({ id: "interests" });

    const group = screen.getByRole("group");

    expect(group).toHaveAttribute("aria-labelledby", "interests-label");
    expect(group).not.toHaveAttribute("aria-label");
    expect(document.getElementById("interests-label")).toHaveTextContent("Interests");
  });

  it("applies className and style to the container", () => {
    renderCheckbox({ className: "custom", style: { color: "red" } });

    const group = screen.getByRole("group");

    expect(group).toHaveClass("ds-form-item", "custom");
    expect(group).toHaveStyle({ color: "rgb(255, 0, 0)" });
    expect(screen.getAllByRole("checkbox")[0]).not.toHaveClass("custom");
  });

  it("forwards the other attributes to every checkbox", () => {
    renderCheckbox({ "data-field": "interests" } as Partial<InputCheckboxProps>);

    for (const box of screen.getAllByRole("checkbox")) expect(box).toHaveAttribute("data-field", "interests");
  });
});
