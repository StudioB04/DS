import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import InputText from "./InputText";

describe("InputText component", () => {
  it("should have no accessibility violations", async () => {
    const { container } = render(<InputText label="Email" helpMessage="Help" />);
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("renders a text input with default classes inside a form item", () => {
    const { container } = render(<InputText label="Email" />);

    const input = screen.getByRole("textbox", { name: "Email" });

    expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--size-md");
    expect(input).toHaveClass("ds-input-text");
    expect(input).toHaveAttribute("type", "text");
    expect(input).toBeEnabled();
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it.each(["text", "email", "number", "search", "date", "datetime-local", "month", "time", "week"] as const)(
    "applies the %s type",
    (type) => {
      render(<InputText label="Field" type={type} />);

      expect(screen.getByLabelText("Field")).toHaveAttribute("type", type);
    },
  );

  it.each(["sm", "md", "lg"] as const)("applies the %s size to the form item", (size) => {
    const { container } = render(<InputText label="Field" size={size} />);

    expect(container.querySelector(".ds-form-item")).toHaveClass(`ds-form-item--size-${size}`);
  });

  it("renders the icons at the start and at the end", () => {
    const { container } = render(<InputText label="Field" iconStart="mail" iconEnd="search" />);

    expect(container.querySelector(".ds-form-item__inner__icon--start")).toBeInTheDocument();
    expect(container.querySelector(".ds-form-item__inner__icon--end")).toBeInTheDocument();
  });

  it("renders no icon by default", () => {
    const { container } = render(<InputText label="Field" />);

    expect(container.querySelector(".ds-form-item__inner__icon")).not.toBeInTheDocument();
  });

  it("generates an id that links the label and the input", () => {
    render(<InputText label="Email" />);

    const input = screen.getByLabelText("Email");

    expect(input.id).not.toBe("");
    expect(screen.getByText("Email").closest("label")).toHaveAttribute("for", input.id);
  });

  it("uses the id when provided", () => {
    render(<InputText label="Email" id="email" />);

    expect(screen.getByLabelText("Email")).toHaveAttribute("id", "email");
  });

  it("generates different ids for different inputs", () => {
    render(
      <>
        <InputText label="First" />
        <InputText label="Second" />
      </>,
    );

    expect(screen.getByLabelText("First").id).not.toBe(screen.getByLabelText("Second").id);
  });

  it("describes the input with the help message", () => {
    render(<InputText label="Email" id="email" helpMessage="Some **help**" />);

    const input = screen.getByLabelText("Email");

    expect(input).toHaveAccessibleDescription("Some help");
    expect(input).toHaveAttribute("aria-describedby", "email-message");
  });

  it("lets the consumer override aria-describedby", () => {
    render(
      <>
        <p id="note">Note</p>
        <InputText label="Email" id="email" helpMessage="Help" aria-describedby="note" />
      </>,
    );

    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-describedby", "note");
    expect(screen.getByLabelText("Email")).toHaveAccessibleDescription("Note");
  });

  it("flags the input as invalid and announces the error", () => {
    const { container } = render(<InputText label="Email" error errorMessage="Invalid email" helpMessage="Help" />);

    const input = screen.getByLabelText("Email");

    expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--error");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Invalid email");
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid email");
    expect(screen.queryByText("Help")).not.toBeInTheDocument();
  });

  it("shows the success message and the success class", () => {
    const { container } = render(<InputText label="Email" success successMessage="Available" />);

    const input = screen.getByLabelText("Email");

    expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--success");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).toHaveAccessibleDescription("Available");
  });

  it("gives priority to the error over the success", () => {
    const { container } = render(
      <InputText label="Email" error errorMessage="Invalid" success successMessage="Available" />,
    );

    const item = container.querySelector(".ds-form-item");

    expect(item).toHaveClass("ds-form-item--error");
    expect(item).not.toHaveClass("ds-form-item--success");
    expect(screen.queryByText("Available")).not.toBeInTheDocument();
  });

  it("disables the input and the form item", () => {
    const { container } = render(<InputText label="Field" disabled />);

    expect(screen.getByLabelText("Field")).toBeDisabled();
    expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--disabled");
  });

  it("ignores the error and the success when disabled", () => {
    const { container } = render(
      <InputText
        label="Field"
        disabled
        error
        errorMessage="Invalid"
        success
        successMessage="Available"
        helpMessage="Help"
      />,
    );

    const input = screen.getByLabelText("Field");
    const item = container.querySelector(".ds-form-item");

    expect(input).not.toHaveAttribute("aria-invalid");
    expect(item).not.toHaveClass("ds-form-item--error");
    expect(item).not.toHaveClass("ds-form-item--success");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(input).toHaveAccessibleDescription("Help");
  });

  it("renders the label helper next to the label", () => {
    const { container } = render(<InputText label="Email" labelHelper="(optional)" />);

    expect(container.querySelector("label .ds-form-item__label__helper")).toHaveTextContent("(optional)");
    expect(screen.getByLabelText(/Email/)).toBeInTheDocument();
  });

  it("renders the tooltip next to the label", () => {
    const { container } = render(<InputText label="Email" tooltip="More info" />);

    expect(container.querySelector("label .ds-form-item__label__tooltip")).toBeInTheDocument();
    expect(screen.getByRole("tooltip", { hidden: true })).toHaveTextContent("More info");
  });

  it("names the input with aria-label when the label is invisible", () => {
    const { container } = render(<InputText label="Search" invisibleLabel />);

    expect(container.querySelector("label")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Search" })).toHaveAttribute("aria-label", "Search");
  });

  it("does not set aria-label when the label is visible", () => {
    render(<InputText label="Search" />);

    expect(screen.getByLabelText("Search")).not.toHaveAttribute("aria-label");
  });

  it("applies className and style to the container", () => {
    const { container } = render(<InputText label="Email" className="custom" style={{ color: "red" }} />);

    const item = container.querySelector(".ds-form-item");

    expect(item).toHaveClass("custom");
    expect(item).toHaveStyle({ color: "rgb(255, 0, 0)" });
    expect(screen.getByLabelText("Email")).not.toHaveClass("custom");
  });

  it("forwards the other attributes to the input", () => {
    render(<InputText label="Email" name="email" placeholder="name@example.com" required />);

    const input = screen.getByLabelText("Email");

    expect(input).toHaveAttribute("name", "email");
    expect(input).toHaveAttribute("placeholder", "name@example.com");
    expect(input).toBeRequired();
  });

  it("calls onChange when typing", async () => {
    const onChange = vi.fn();
    render(<InputText label="Email" onChange={onChange} />);

    await userEvent.type(screen.getByLabelText("Email"), "ab");

    expect(onChange).toHaveBeenCalledTimes(2);
    expect(screen.getByLabelText("Email")).toHaveValue("ab");
  });

  it("supports a controlled value", () => {
    render(<InputText label="Email" value="hello" onChange={() => undefined} />);

    expect(screen.getByLabelText("Email")).toHaveValue("hello");
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "world" } });
    expect(screen.getByLabelText("Email")).toHaveValue("hello");
  });

  describe("character counter", () => {
    it("renders no counter by default", () => {
      const { container } = render(<InputText label="Name" />);

      expect(container.querySelector(".ds-form-item__counter")).not.toBeInTheDocument();
      expect(screen.getByLabelText("Name")).toHaveAttribute("aria-describedby", expect.not.stringContaining("counter"));
    });

    it("renders the counter in the footer of the form item when maxLength is set", () => {
      const { container } = render(<InputText label="Name" maxLength={20} />);

      expect(container.querySelector(".ds-form-item__footer > .ds-form-item__counter")).toHaveTextContent("0/20");
    });

    it("renders the counter on the same line as the message, after it", () => {
      const { container } = render(<InputText label="Name" maxLength={20} helpMessage="Help" />);

      expect(container.querySelector(".ds-form-item__message + .ds-form-item__counter")).toHaveTextContent("0/20");
    });

    it("describes the input with the message and the counter", () => {
      render(<InputText label="Name" id="name" maxLength={20} helpMessage="Help" />);

      expect(screen.getByLabelText("Name")).toHaveAttribute("aria-describedby", "name-message name-counter");
      expect(screen.getByLabelText("Name")).toHaveAccessibleDescription("Help 0/20");
    });

    it("starts the counter from the default value", () => {
      render(<InputText label="Name" maxLength={20} defaultValue="Hello" />);

      expect(screen.getByText("5/20")).toBeInTheDocument();
    });

    it("updates the counter while typing", async () => {
      render(<InputText label="Name" maxLength={20} />);

      await userEvent.type(screen.getByLabelText("Name"), "Hello");

      expect(screen.getByText("5/20")).toBeInTheDocument();
    });

    it("follows the value when controlled", () => {
      const { rerender } = render(<InputText label="Name" maxLength={20} value="Hi" onChange={() => undefined} />);

      expect(screen.getByText("2/20")).toBeInTheDocument();

      rerender(<InputText label="Name" maxLength={20} value="Hello" onChange={() => undefined} />);

      expect(screen.getByText("5/20")).toBeInTheDocument();
    });

    it("marks the counter as exceeded above maxLength only", async () => {
      render(<InputText label="Name" maxLength={5} defaultValue="Hello" />);

      expect(screen.getByText("5/5")).not.toHaveClass("ds-form-item__counter--exceeded");

      await userEvent.type(screen.getByLabelText("Name"), "!");

      expect(screen.getByText("6/5")).toHaveClass("ds-form-item__counter--exceeded");
    });

    it("does not set the native maxlength by default so the text can exceed it", async () => {
      render(<InputText label="Name" maxLength={3} />);

      const input = screen.getByLabelText("Name");
      await userEvent.type(input, "Hello");

      expect(input).not.toHaveAttribute("maxlength");
      expect(input).toHaveValue("Hello");
    });

    it("blocks the edition above maxLength when blockOverMax is set", async () => {
      render(<InputText label="Name" maxLength={3} blockOverMax />);

      const input = screen.getByLabelText("Name");
      await userEvent.type(input, "Hello");

      expect(input).toHaveAttribute("maxlength", "3");
      expect(input).toHaveValue("Hel");
      expect(screen.getByText("3/3")).not.toHaveClass("ds-form-item__counter--exceeded");
    });

    it.each([0, -1])("renders no counter and no native maxlength when maxLength is %i", (maxLength) => {
      const { container } = render(<InputText label="Name" maxLength={maxLength} blockOverMax />);

      expect(container.querySelector(".ds-form-item__counter")).not.toBeInTheDocument();
      expect(screen.getByLabelText("Name")).not.toHaveAttribute("maxlength");
    });

    it("calls the consumer onChange", async () => {
      const onChange = vi.fn();
      render(<InputText label="Name" maxLength={10} onChange={onChange} />);

      await userEvent.type(screen.getByLabelText("Name"), "ab");

      expect(onChange).toHaveBeenCalledTimes(2);
    });
  });
});
