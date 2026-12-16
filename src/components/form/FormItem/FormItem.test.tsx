import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import FormItem from "./FormItem";
import type { FormItemProps } from "./FormItem.types";

const renderItem = (props: Partial<FormItemProps> = {}) =>
  render(
    <FormItem id="field" label="Email" {...props}>
      <input id="field" />
    </FormItem>,
  );

describe("FormItem component", () => {
  it("should have no accessibility violations", async () => {
    const { container } = renderItem({ helpMessage: "Help" });
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("renders with default classes", () => {
    const { container } = renderItem();

    const item = container.querySelector(".ds-form-item");

    expect(item).toBeInTheDocument();
    expect(item).toHaveClass("ds-form-item--size-md");
    expect(item).not.toHaveClass("ds-form-item--error");
    expect(item).not.toHaveClass("ds-form-item--success");
    expect(item).not.toHaveClass("ds-form-item--disabled");
  });

  it.each(["sm", "md", "lg"] as const)("applies the %s size class", (size) => {
    const { container } = renderItem({ size });

    expect(container.querySelector(".ds-form-item")).toHaveClass(`ds-form-item--size-${size}`);
  });

  it("renders the icons at the start and at the end of the field", () => {
    const { container } = renderItem({ iconStart: "mail", iconEnd: "search" });

    const inner = container.querySelector(".ds-form-item__inner");

    expect(inner?.querySelector(".ds-form-item__inner__icon--start")).toBeInTheDocument();
    expect(inner?.querySelector(".ds-form-item__inner__icon--end")).toBeInTheDocument();
    expect(inner?.firstElementChild).toHaveClass("ds-form-item__inner__icon--start");
    expect(inner?.lastElementChild).toHaveClass("ds-form-item__inner__icon--end");
  });

  it("renders only the start icon", () => {
    const { container } = renderItem({ iconStart: "mail" });

    expect(container.querySelector(".ds-form-item__inner__icon--start")).toBeInTheDocument();
    expect(container.querySelector(".ds-form-item__inner__icon--end")).not.toBeInTheDocument();
  });

  it("renders only the end icon", () => {
    const { container } = renderItem({ iconEnd: "search" });

    expect(container.querySelector(".ds-form-item__inner__icon--start")).not.toBeInTheDocument();
    expect(container.querySelector(".ds-form-item__inner__icon--end")).toBeInTheDocument();
  });

  it("renders no icon by default", () => {
    const { container } = renderItem();

    expect(container.querySelector(".ds-form-item__inner__icon")).not.toBeInTheDocument();
  });

  it("applies the disabled class", () => {
    const { container } = renderItem({ disabled: true });

    expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--disabled");
  });

  it("ignores the error and the success when disabled", () => {
    const { container } = renderItem({
      disabled: true,
      helpMessage: "Help",
      error: true,
      errorMessage: "Error",
      success: true,
      successMessage: "Success",
    });

    const item = container.querySelector(".ds-form-item");

    expect(item).toHaveClass("ds-form-item--disabled");
    expect(item).not.toHaveClass("ds-form-item--error");
    expect(item).not.toHaveClass("ds-form-item--success");
    expect(screen.getByText("Help")).toBeInTheDocument();
    expect(screen.queryByText("Error")).not.toBeInTheDocument();
    expect(screen.queryByText("Success")).not.toBeInTheDocument();
  });

  it("renders the label linked to the field", () => {
    renderItem();

    expect(screen.getByLabelText("Email")).toHaveAttribute("id", "field");
  });

  it("renders the label helper inside the label, with markdown", () => {
    const { container } = renderItem({ labelHelper: "(*optional*)" });

    const helper = container.querySelector("label .ds-form-item__label__helper");

    expect(helper).toBeInTheDocument();
    expect(helper?.querySelector("em")).toHaveTextContent("optional");
    expect(screen.getByLabelText(/Email/)).toHaveAttribute("id", "field");
  });

  it("renders no label helper by default", () => {
    const { container } = renderItem();

    expect(container.querySelector(".ds-form-item__label__helper")).not.toBeInTheDocument();
  });

  it("does not render the label helper when invisibleLabel is set", () => {
    const { container } = renderItem({ labelHelper: "(optional)", invisibleLabel: true });

    expect(container.querySelector(".ds-form-item__label__helper")).not.toBeInTheDocument();
    expect(screen.queryByText("(optional)")).not.toBeInTheDocument();
  });

  it("renders the tooltip inside the label", () => {
    const { container } = renderItem({ tooltip: "More *info*" });

    const tooltip = container.querySelector("label .ds-form-item__label__tooltip");

    expect(tooltip).toBeInTheDocument();
    expect(tooltip?.querySelector(".ds-form-item__label__tooltip__icon")).toBeInTheDocument();
    expect(screen.getByRole("tooltip", { hidden: true })).toHaveTextContent("More info");
  });

  it("renders no tooltip by default", () => {
    const { container } = renderItem();

    expect(container.querySelector(".ds-form-item__label__tooltip")).not.toBeInTheDocument();
    expect(screen.queryByRole("tooltip", { hidden: true })).not.toBeInTheDocument();
  });

  it("does not render the tooltip when invisibleLabel is set", () => {
    const { container } = renderItem({ tooltip: "More info", invisibleLabel: true });

    expect(container.querySelector(".ds-form-item__label__tooltip")).not.toBeInTheDocument();
    expect(screen.queryByRole("tooltip", { hidden: true })).not.toBeInTheDocument();
  });

  it("does not render the label when invisibleLabel is set", () => {
    const { container } = renderItem({ invisibleLabel: true });

    expect(container.querySelector("label")).not.toBeInTheDocument();
  });

  it("renders the children in the inner container", () => {
    const { container } = renderItem();

    expect(container.querySelector(".ds-form-item__inner input")).toBeInTheDocument();
  });

  it("renders the help message with markdown and the message id", () => {
    const { container } = renderItem({ helpMessage: "Some **help**" });

    const message = container.querySelector(".ds-form-item__message--help");

    expect(message).toHaveAttribute("id", "field-message");
    expect(message?.querySelector("strong")).toHaveTextContent("help");
  });

  it("renders no message when there is none", () => {
    const { container } = renderItem();

    expect(container.querySelector(".ds-form-item__message")).not.toBeInTheDocument();
  });

  it("renders the error message instead of the help message", () => {
    const { container } = renderItem({ helpMessage: "Help", error: true, errorMessage: "Some *error*" });

    const item = container.querySelector(".ds-form-item");

    expect(item).toHaveClass("ds-form-item--error");
    expect(screen.getByRole("alert")).toHaveAttribute("id", "field-message");
    expect(screen.getByRole("alert").querySelector("em")).toHaveTextContent("error");
    expect(container.querySelector(".ds-form-item__message--error svg")).toBeInTheDocument();
    expect(screen.queryByText("Help")).not.toBeInTheDocument();
  });

  it("renders no message when there is an error without error message", () => {
    const { container } = renderItem({ helpMessage: "Help", error: true });

    expect(container.querySelector(".ds-form-item__message")).not.toBeInTheDocument();
  });

  it("renders the success message instead of the help message", () => {
    const { container } = renderItem({ helpMessage: "Help", success: true, successMessage: "Looks **good**" });

    expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--success");
    expect(container.querySelector(".ds-form-item__message--success")).toHaveAttribute("id", "field-message");
    expect(container.querySelector(".ds-form-item__message--success strong")).toHaveTextContent("good");
    expect(container.querySelector(".ds-form-item__message--success svg")).toBeInTheDocument();
    expect(screen.queryByText("Help")).not.toBeInTheDocument();
  });

  it("renders no message when there is a success without success message", () => {
    const { container } = renderItem({ helpMessage: "Help", success: true });

    expect(container.querySelector(".ds-form-item__message")).not.toBeInTheDocument();
  });

  it("gives priority to the error over the success", () => {
    const { container } = renderItem({
      error: true,
      errorMessage: "Error",
      success: true,
      successMessage: "Success",
    });

    expect(screen.getByText("Error")).toBeInTheDocument();
    expect(screen.queryByText("Success")).not.toBeInTheDocument();
    expect(container.querySelector(".ds-form-item__message--success")).not.toBeInTheDocument();
  });

  it("renders no counter by default", () => {
    const { container } = renderItem();

    expect(container.querySelector(".ds-form-item__counter")).not.toBeInTheDocument();
  });

  it("renders the counter with its id", () => {
    const { container } = renderItem({ counter: { length: 3, max: 10 } });

    const counter = container.querySelector(".ds-form-item__counter");

    expect(counter).toHaveTextContent("3/10");
    expect(counter).toHaveAttribute("id", "field-counter");
    expect(counter).not.toHaveClass("ds-form-item__counter--exceeded");
  });

  it("renders the counter after the message, in the same footer", () => {
    const { container } = renderItem({ helpMessage: "Help", counter: { length: 3, max: 10 } });

    const footer = container.querySelector(".ds-form-item__footer");

    expect(Array.from(footer?.children ?? []).map((child) => child.className)).toEqual([
      "ds-form-item__message ds-form-item__message--help",
      "ds-form-item__counter",
    ]);
    expect(footer?.parentElement).toHaveClass("ds-form-item");
    expect(container.querySelector(".ds-form-item__inner .ds-form-item__counter")).not.toBeInTheDocument();
  });

  it("renders the counter after the error message", () => {
    const { container } = renderItem({ error: true, errorMessage: "Error", counter: { length: 3, max: 10 } });

    expect(container.querySelector(".ds-form-item__message--error + .ds-form-item__counter")).toBeInTheDocument();
  });

  it("renders the counter alone when there is no message", () => {
    const { container } = renderItem({ counter: { length: 0, max: 10 } });

    const footer = container.querySelector(".ds-form-item__footer");

    expect(footer?.children).toHaveLength(1);
    expect(footer?.firstElementChild).toHaveClass("ds-form-item__counter");
  });

  it("does not mark the counter as exceeded up to the max", () => {
    const { container } = renderItem({ counter: { length: 10, max: 10 } });

    expect(container.querySelector(".ds-form-item__counter")).not.toHaveClass("ds-form-item__counter--exceeded");
  });

  it("marks the counter as exceeded above the max", () => {
    const { container } = renderItem({ counter: { length: 11, max: 10 } });

    expect(container.querySelector(".ds-form-item__counter")).toHaveClass("ds-form-item__counter--exceeded");
  });

  it("renders an empty footer when there is neither message nor counter", () => {
    const { container } = renderItem();

    expect(container.querySelector(".ds-form-item__footer")).toBeEmptyDOMElement();
  });

  it("applies a custom class and forwards other attributes", () => {
    const { container } = renderItem({ className: "custom", "data-testid": "item" } as Partial<FormItemProps>);

    expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item", "custom");
    expect(screen.getByTestId("item")).toBe(container.querySelector(".ds-form-item"));
  });

  describe("group mode", () => {
    const renderGroup = (props: Partial<FormItemProps> = {}) =>
      render(
        <FormItem id="group" label="Plan" group {...props}>
          <input type="radio" name="plan" aria-label="One" />
        </FormItem>,
      );

    it("renders the label as a named block instead of a label element", () => {
      const { container } = renderGroup({ labelHelper: "(optional)", tooltip: "More info" });

      const root = container.querySelector(".ds-form-item");
      const label = container.querySelector(".ds-form-item__label");

      expect(root?.tagName).toBe("DIV");
      expect(root).toHaveClass("ds-form-item--group");
      expect(label?.tagName).toBe("DIV");
      expect(label).toHaveAttribute("id", "group-label");
      expect(label).not.toHaveAttribute("for");
      expect(label).toHaveTextContent("Plan");
      expect(label?.querySelector(".ds-form-item__label__helper")).toHaveTextContent("(optional)");
      expect(label?.querySelector(".ds-form-item__label__tooltip")).toBeInTheDocument();
      expect(container.querySelector("label")).not.toBeInTheDocument();
    });

    it("renders the children in a group container, without the bordered box nor the icons", () => {
      const { container } = renderGroup({ iconStart: "mail", iconEnd: "search" });

      expect(container.querySelector(".ds-form-item__group")).toContainElement(screen.getByRole("radio"));
      expect(container.querySelector(".ds-form-item__inner")).not.toBeInTheDocument();
      expect(container.querySelector(".ds-form-item__inner__icon")).not.toBeInTheDocument();
    });

    it("does not render the label when invisibleLabel is set", () => {
      const { container } = renderGroup({ invisibleLabel: true });

      expect(container.querySelector(".ds-form-item__label")).not.toBeInTheDocument();
    });

    it("renders the messages in the footer", () => {
      renderGroup({ error: true, errorMessage: "Pick one" });

      expect(screen.getByRole("alert")).toHaveTextContent("Pick one");
    });

    it("renders a label linked to the field by default", () => {
      const { container } = renderItem();

      expect(container.querySelector(".ds-form-item")).not.toHaveClass("ds-form-item--group");
      expect(container.querySelector("label.ds-form-item__label")).toHaveAttribute("for", "field");
      expect(container.querySelector(".ds-form-item__label")).not.toHaveAttribute("id");
    });
  });
});
