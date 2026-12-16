import type { ChangeEvent } from "react";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { splitFormItemProps, useCharacterCounter } from "./FormItem.utils";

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

describe("useCharacterCounter", () => {
  const changeEvent = (value: string) => ({ target: { value } }) as ChangeEvent<HTMLInputElement>;

  it("starts from zero without a value", () => {
    const { result } = renderHook(() => useCharacterCounter({ id: "field", maxLength: 10 }));

    expect(result.current.counter).toEqual({ length: 0, max: 10 });
  });

  it.each([
    ["Hello", 5],
    [1234, 4],
  ])("starts from the length of the default value %j", (defaultValue, length) => {
    const { result } = renderHook(() => useCharacterCounter({ id: "field", maxLength: 10, defaultValue }));

    expect(result.current.counter).toEqual({ length, max: 10 });
  });

  it("follows the value when controlled", () => {
    const { result, rerender } = renderHook(({ value }) => useCharacterCounter({ id: "field", maxLength: 10, value }), {
      initialProps: { value: "Hi" },
    });

    expect(result.current.counter?.length).toBe(2);

    rerender({ value: "Hello" });

    expect(result.current.counter?.length).toBe(5);
  });

  it("counts the typed characters when uncontrolled", () => {
    const { result } = renderHook(() => useCharacterCounter({ id: "field", maxLength: 10 }));

    act(() => result.current.fieldProps.onChange(changeEvent("Hello")));

    expect(result.current.counter?.length).toBe(5);
  });

  it("keeps the length of the value when controlled, whatever is typed", () => {
    const { result } = renderHook(() => useCharacterCounter({ id: "field", maxLength: 10, value: "Hi" }));

    act(() => result.current.fieldProps.onChange(changeEvent("Hello")));

    expect(result.current.counter?.length).toBe(2);
  });

  it("calls the onChange of the consumer", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useCharacterCounter({ id: "field", maxLength: 10, onChange }));
    const event = changeEvent("a");

    act(() => result.current.fieldProps.onChange(event));

    expect(onChange).toHaveBeenCalledExactlyOnceWith(event);
  });

  it("works without onChange", () => {
    const { result } = renderHook(() => useCharacterCounter({ id: "field", maxLength: 10 }));

    expect(() => act(() => result.current.fieldProps.onChange(changeEvent("a")))).not.toThrow();
  });

  it.each([undefined, 0, -1])("has no counter when maxLength is %s", (maxLength) => {
    const { result } = renderHook(() => useCharacterCounter({ id: "field", maxLength, blockOverMax: true }));

    expect(result.current.counter).toBeUndefined();
    expect(result.current.fieldProps.maxLength).toBeUndefined();
    expect(result.current.describedBy).toBe("field-message");
  });

  it("describes the field with the message and the counter", () => {
    const { result } = renderHook(() => useCharacterCounter({ id: "field", maxLength: 10 }));

    expect(result.current.describedBy).toBe("field-message field-counter");
  });

  it("sets the native maxLength only with blockOverMax", () => {
    const soft = renderHook(() => useCharacterCounter({ id: "field", maxLength: 10 }));
    const hard = renderHook(() => useCharacterCounter({ id: "field", maxLength: 10, blockOverMax: true }));

    expect(soft.result.current.fieldProps.maxLength).toBeUndefined();
    expect(hard.result.current.fieldProps.maxLength).toBe(10);
  });
});
