import { describe, expect, it } from "vitest";
import { splitFormItemProps } from "./FormItem.utils";

describe("splitFormItemProps", () => {
  it("separates the form item props from the field props", () => {
    const style = { color: "red" };

    const [formItemProps, fieldProps] = splitFormItemProps({
      label: "Label",
      labelHelper: "(optional)",
      tooltip: "Tooltip",
      size: "lg",
      invisibleLabel: true,
      helpMessage: "Help",
      error: true,
      errorMessage: "Error",
      success: true,
      successMessage: "Success",
      disabled: true,
      className: "custom",
      style,
      name: "email",
      placeholder: "Placeholder",
    });

    expect(formItemProps).toEqual({
      label: "Label",
      labelHelper: "(optional)",
      tooltip: "Tooltip",
      size: "lg",
      invisibleLabel: true,
      helpMessage: "Help",
      error: true,
      errorMessage: "Error",
      success: true,
      successMessage: "Success",
      disabled: true,
      className: "custom",
      style,
    });
    expect(fieldProps).toEqual({ name: "email", placeholder: "Placeholder" });
  });

  it("returns empty field props when there is only form item props", () => {
    const [formItemProps, fieldProps] = splitFormItemProps({ label: "Label" });

    expect(formItemProps).toEqual({ label: "Label" });
    expect(fieldProps).toEqual({});
  });

  it("does not mutate the given props", () => {
    const props = { label: "Label", name: "email" };

    splitFormItemProps(props);

    expect(props).toEqual({ label: "Label", name: "email" });
  });
});
