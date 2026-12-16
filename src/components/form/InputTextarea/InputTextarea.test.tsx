import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import InputTextarea from "./InputTextarea";

describe("InputTextarea component", () => {
  it("should have no accessibility violations", async () => {
    const { container } = render(<InputTextarea label="Message" helpMessage="Help" />);
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("renders a textarea with default classes inside a form item", () => {
    const { container } = render(<InputTextarea label="Message" />);

    const textarea = screen.getByRole("textbox", { name: "Message" });

    expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--size-md");
    expect(textarea.tagName).toBe("TEXTAREA");
    expect(textarea).toHaveClass("ds-input-textarea");
    expect(textarea).toBeEnabled();
    expect(textarea).not.toHaveAttribute("aria-invalid");
  });

  it("renders four rows by default", () => {
    render(<InputTextarea label="Message" />);

    expect(screen.getByLabelText("Message")).toHaveAttribute("rows", "4");
  });

  it("applies the given number of rows", () => {
    render(<InputTextarea label="Message" rows={6} />);

    expect(screen.getByLabelText("Message")).toHaveAttribute("rows", "6");
  });

  it.each(["sm", "md", "lg"] as const)("applies the %s size to the form item", (size) => {
    const { container } = render(<InputTextarea label="Field" size={size} />);

    expect(container.querySelector(".ds-form-item")).toHaveClass(`ds-form-item--size-${size}`);
  });

  it("generates an id that links the label and the textarea", () => {
    render(<InputTextarea label="Message" />);

    const textarea = screen.getByLabelText("Message");

    expect(textarea.id).not.toBe("");
    expect(screen.getByText("Message").closest("label")).toHaveAttribute("for", textarea.id);
  });

  it("uses the id when provided", () => {
    render(<InputTextarea label="Message" id="message" />);

    expect(screen.getByLabelText("Message")).toHaveAttribute("id", "message");
  });

  it("generates different ids for different textareas", () => {
    render(
      <>
        <InputTextarea label="First" />
        <InputTextarea label="Second" />
      </>,
    );

    expect(screen.getByLabelText("First").id).not.toBe(screen.getByLabelText("Second").id);
  });

  it("describes the textarea with the help message", () => {
    render(<InputTextarea label="Message" id="message" helpMessage="Some **help**" />);

    const textarea = screen.getByLabelText("Message");

    expect(textarea).toHaveAccessibleDescription("Some help");
    expect(textarea).toHaveAttribute("aria-describedby", "message-message");
  });

  it("lets the consumer override aria-describedby", () => {
    render(
      <>
        <p id="note">Note</p>
        <InputTextarea label="Message" id="message" helpMessage="Help" aria-describedby="note" />
      </>,
    );

    expect(screen.getByLabelText("Message")).toHaveAttribute("aria-describedby", "note");
    expect(screen.getByLabelText("Message")).toHaveAccessibleDescription("Note");
  });

  it("flags the textarea as invalid and announces the error", () => {
    const { container } = render(
      <InputTextarea label="Message" error errorMessage="Invalid message" helpMessage="Help" />,
    );

    const textarea = screen.getByLabelText("Message");

    expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--error");
    expect(textarea).toHaveAttribute("aria-invalid", "true");
    expect(textarea).toHaveAccessibleDescription("Invalid message");
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid message");
    expect(screen.queryByText("Help")).not.toBeInTheDocument();
  });

  it("shows the success message and the success class", () => {
    const { container } = render(<InputTextarea label="Message" success successMessage="Available" />);

    const textarea = screen.getByLabelText("Message");

    expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--success");
    expect(textarea).not.toHaveAttribute("aria-invalid");
    expect(textarea).toHaveAccessibleDescription("Available");
  });

  it("gives priority to the error over the success", () => {
    const { container } = render(
      <InputTextarea label="Message" error errorMessage="Invalid" success successMessage="Available" />,
    );

    const item = container.querySelector(".ds-form-item");

    expect(item).toHaveClass("ds-form-item--error");
    expect(item).not.toHaveClass("ds-form-item--success");
    expect(screen.queryByText("Available")).not.toBeInTheDocument();
  });

  it("disables the textarea and the form item", () => {
    const { container } = render(<InputTextarea label="Field" disabled />);

    expect(screen.getByLabelText("Field")).toBeDisabled();
    expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--disabled");
  });

  it("ignores the error and the success when disabled", () => {
    const { container } = render(
      <InputTextarea
        label="Field"
        disabled
        error
        errorMessage="Invalid"
        success
        successMessage="Available"
        helpMessage="Help"
      />,
    );

    const textarea = screen.getByLabelText("Field");
    const item = container.querySelector(".ds-form-item");

    expect(textarea).not.toHaveAttribute("aria-invalid");
    expect(item).not.toHaveClass("ds-form-item--error");
    expect(item).not.toHaveClass("ds-form-item--success");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(textarea).toHaveAccessibleDescription("Help");
  });

  it("renders the label helper next to the label", () => {
    const { container } = render(<InputTextarea label="Message" labelHelper="(optional)" />);

    expect(container.querySelector("label .ds-form-item__label__helper")).toHaveTextContent("(optional)");
    expect(screen.getByLabelText(/Message/)).toBeInTheDocument();
  });

  it("renders the tooltip next to the label", () => {
    const { container } = render(<InputTextarea label="Message" tooltip="More info" />);

    expect(container.querySelector("label .ds-form-item__label__tooltip")).toBeInTheDocument();
    expect(screen.getByRole("tooltip", { hidden: true })).toHaveTextContent("More info");
  });

  it("names the textarea with aria-label when the label is invisible", () => {
    const { container } = render(<InputTextarea label="Search" invisibleLabel />);

    expect(container.querySelector("label")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Search" })).toHaveAttribute("aria-label", "Search");
  });

  it("does not set aria-label when the label is visible", () => {
    render(<InputTextarea label="Search" />);

    expect(screen.getByLabelText("Search")).not.toHaveAttribute("aria-label");
  });

  it("applies className and style to the container", () => {
    const { container } = render(<InputTextarea label="Message" className="custom" style={{ color: "red" }} />);

    const item = container.querySelector(".ds-form-item");

    expect(item).toHaveClass("custom");
    expect(item).toHaveStyle({ color: "rgb(255, 0, 0)" });
    expect(screen.getByLabelText("Message")).not.toHaveClass("custom");
  });

  it("forwards the other attributes to the textarea", () => {
    render(<InputTextarea label="Message" name="message" placeholder="Your message" required />);

    const textarea = screen.getByLabelText("Message");

    expect(textarea).toHaveAttribute("name", "message");
    expect(textarea).toHaveAttribute("placeholder", "Your message");
    expect(textarea).toBeRequired();
  });

  it("calls onChange when typing", async () => {
    const onChange = vi.fn();
    render(<InputTextarea label="Message" onChange={onChange} />);

    await userEvent.type(screen.getByLabelText("Message"), "ab");

    expect(onChange).toHaveBeenCalledTimes(2);
    expect(screen.getByLabelText("Message")).toHaveValue("ab");
  });

  it("supports a controlled value", () => {
    render(<InputTextarea label="Message" value="hello" onChange={() => undefined} />);

    expect(screen.getByLabelText("Message")).toHaveValue("hello");
    fireEvent.change(screen.getByLabelText("Message"), { target: { value: "world" } });
    expect(screen.getByLabelText("Message")).toHaveValue("hello");
  });

  it("renders no counter by default", () => {
    const { container } = render(<InputTextarea label="Message" />);

    expect(container.querySelector(".ds-form-item__counter")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Message")).toHaveAttribute(
      "aria-describedby",
      expect.not.stringContaining("counter"),
    );
  });

  it("renders the counter in the footer of the form item when maxLength is set", () => {
    const { container } = render(<InputTextarea label="Message" maxLength={20} />);

    expect(container.querySelector(".ds-form-item__footer > .ds-form-item__counter")).toHaveTextContent("0/20");
    expect(container.querySelector(".ds-form-item__inner .ds-form-item__counter")).not.toBeInTheDocument();
  });

  it("renders the counter on the same line as the message, after it", () => {
    const { container } = render(<InputTextarea label="Message" maxLength={20} helpMessage="Help" />);

    expect(container.querySelector(".ds-form-item__message + .ds-form-item__counter")).toHaveTextContent("0/20");
    expect(screen.getByText("Help")).toBeInTheDocument();
  });

  it("describes the textarea with the message and the counter", () => {
    render(<InputTextarea label="Message" id="message" maxLength={20} helpMessage="Help" />);

    expect(screen.getByLabelText("Message")).toHaveAttribute("aria-describedby", "message-message message-counter");
    expect(screen.getByLabelText("Message")).toHaveAccessibleDescription("Help 0/20");
  });

  it("starts the counter from the default value", () => {
    render(<InputTextarea label="Message" maxLength={20} defaultValue="Hello" />);

    expect(screen.getByText("5/20")).toBeInTheDocument();
  });

  it("updates the counter while typing", async () => {
    render(<InputTextarea label="Message" maxLength={20} />);

    await userEvent.type(screen.getByLabelText("Message"), "Hello");

    expect(screen.getByText("5/20")).toBeInTheDocument();
  });

  it("follows the value when controlled", () => {
    const { rerender } = render(<InputTextarea label="Message" maxLength={20} value="Hi" onChange={() => undefined} />);

    expect(screen.getByText("2/20")).toBeInTheDocument();

    rerender(<InputTextarea label="Message" maxLength={20} value="Hello" onChange={() => undefined} />);

    expect(screen.getByText("5/20")).toBeInTheDocument();
  });

  it("does not mark the counter as exceeded up to maxLength", () => {
    render(<InputTextarea label="Message" maxLength={5} defaultValue="Hello" />);

    expect(screen.getByText("5/5")).not.toHaveClass("ds-form-item__counter--exceeded");
  });

  it("marks the counter as exceeded above maxLength", async () => {
    render(<InputTextarea label="Message" maxLength={5} defaultValue="Hello" />);

    await userEvent.type(screen.getByLabelText("Message"), "!");

    expect(screen.getByText("6/5")).toHaveClass("ds-form-item__counter--exceeded");
  });

  it("does not set the native maxlength by default so the text can exceed it", async () => {
    render(<InputTextarea label="Message" maxLength={3} />);

    const textarea = screen.getByLabelText("Message");
    await userEvent.type(textarea, "Hello");

    expect(textarea).not.toHaveAttribute("maxlength");
    expect(textarea).toHaveValue("Hello");
  });

  it("blocks the edition above maxLength when blockOverMax is set", async () => {
    render(<InputTextarea label="Message" maxLength={3} blockOverMax />);

    const textarea = screen.getByLabelText("Message");
    await userEvent.type(textarea, "Hello");

    expect(textarea).toHaveAttribute("maxlength", "3");
    expect(textarea).toHaveValue("Hel");
    expect(screen.getByText("3/3")).not.toHaveClass("ds-form-item__counter--exceeded");
  });

  it("does not set the native maxlength when blockOverMax is set without maxLength", () => {
    render(<InputTextarea label="Message" blockOverMax />);

    expect(screen.getByLabelText("Message")).not.toHaveAttribute("maxlength");
  });

  it.each([0, -1])("renders no counter and nothing else when maxLength is %i", (maxLength) => {
    const { container } = render(<InputTextarea label="Message" maxLength={maxLength} blockOverMax />);

    const textarea = screen.getByLabelText("Message");

    expect(container.querySelector(".ds-form-item__counter")).not.toBeInTheDocument();
    expect(container.querySelector(".ds-form-item__inner__field")).toHaveTextContent("");
    expect(textarea).not.toHaveAttribute("maxlength");
  });

  it("truncates a paste above maxLength when blockOverMax is set", async () => {
    render(<InputTextarea label="Message" maxLength={3} blockOverMax />);

    const textarea = screen.getByLabelText("Message");
    await userEvent.click(textarea);
    await userEvent.paste("Hello");

    expect(textarea).toHaveValue("Hel");
  });

  it("keeps a value longer than maxLength untouched", () => {
    render(<InputTextarea label="Message" maxLength={3} blockOverMax defaultValue="Hello" />);

    expect(screen.getByLabelText("Message")).toHaveValue("Hello");
    expect(screen.getByText("5/3")).toHaveClass("ds-form-item__counter--exceeded");
  });

  it("calls the consumer onChange", async () => {
    const onChange = vi.fn();
    render(<InputTextarea label="Message" maxLength={10} onChange={onChange} />);

    await userEvent.type(screen.getByLabelText("Message"), "ab");

    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("renders at least one row", () => {
    render(<InputTextarea label="Message" rows={0} />);

    expect(screen.getByLabelText("Message")).toHaveAttribute("rows", "1");
  });
});
