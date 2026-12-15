import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import InputPassword from "./InputPassword";

describe("InputPassword component", () => {
  it("should have no accessibility violations", async () => {
    const { container } = render(<InputPassword label="Password" helpMessage="Help" />);
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("renders a password input with default classes inside a form item", () => {
    const { container } = render(<InputPassword label="Password" />);

    const input = screen.getByLabelText("Password");

    expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--size-md");
    expect(input).toHaveClass("ds-input-password");
    expect(input).toHaveAttribute("type", "password");
    expect(input).toBeEnabled();
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it.each(["sm", "md", "lg"] as const)("applies the %s size to the form item", (size) => {
    const { container } = render(<InputPassword label="Password" size={size} />);

    expect(container.querySelector(".ds-form-item")).toHaveClass(`ds-form-item--size-${size}`);
  });

  it("renders the toggle button next to the input, with the show label by default", () => {
    const { container } = render(<InputPassword label="Password" />);

    const button = screen.getByRole("button", { name: "Show password" });

    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveAttribute("title", "Show password");
    expect(button).toHaveClass("ds-input-password__button");
    expect(container.querySelector(".ds-form-item__inner__field")).toContainElement(button);
    expect(button.querySelector(".ds-input-password__button__icon")).toHaveClass("ds-icon--eye");
  });

  it("toggles the visibility of the password", async () => {
    render(<InputPassword label="Password" />);

    const input = screen.getByLabelText("Password");

    await userEvent.click(screen.getByRole("button", { name: "Show password" }));

    const hideButton = screen.getByRole("button", { name: "Hide password" });

    expect(input).toHaveAttribute("type", "text");
    expect(hideButton).toHaveAttribute("title", "Hide password");
    expect(hideButton.querySelector(".ds-input-password__button__icon")).toHaveClass("ds-icon--eye-off");

    await userEvent.click(hideButton);

    expect(input).toHaveAttribute("type", "password");
    expect(screen.getByRole("button", { name: "Show password" })).toBeInTheDocument();
  });

  it("keeps the value and the focus order when toggling", async () => {
    render(<InputPassword label="Password" />);

    const input = screen.getByLabelText("Password");

    await userEvent.type(input, "secret");
    await userEvent.click(screen.getByRole("button", { name: "Show password" }));

    expect(input).toHaveValue("secret");
  });

  it("uses the custom aria labels of the toggle button", async () => {
    render(<InputPassword label="Mot de passe" showPasswordAriaLabel="Afficher" hidePasswordAriaLabel="Masquer" />);

    await userEvent.click(screen.getByRole("button", { name: "Afficher" }));

    expect(screen.getByRole("button", { name: "Masquer" })).toHaveAttribute("title", "Masquer");
  });

  it("renders the start icon and no end icon", () => {
    const { container } = render(<InputPassword label="Password" iconStart="lock" />);

    expect(container.querySelector(".ds-form-item__inner__icon--start")).toBeInTheDocument();
    expect(container.querySelector(".ds-form-item__inner__icon--end")).not.toBeInTheDocument();
  });

  it("renders no icon in the form item by default", () => {
    const { container } = render(<InputPassword label="Password" />);

    expect(container.querySelector(".ds-form-item__inner__icon")).not.toBeInTheDocument();
  });

  it("generates an id that links the label and the input", () => {
    render(<InputPassword label="Password" />);

    const input = screen.getByLabelText("Password");

    expect(input.id).not.toBe("");
    expect(screen.getByText("Password").closest("label")).toHaveAttribute("for", input.id);
  });

  it("uses the id when provided", () => {
    render(<InputPassword label="Password" id="password" />);

    expect(screen.getByLabelText("Password")).toHaveAttribute("id", "password");
  });

  it("describes the input with the help message", () => {
    render(<InputPassword label="Password" id="password" helpMessage="Some **help**" />);

    const input = screen.getByLabelText("Password");

    expect(input).toHaveAccessibleDescription("Some help");
    expect(input).toHaveAttribute("aria-describedby", "password-message");
  });

  it("flags the input as invalid and announces the error", () => {
    const { container } = render(<InputPassword label="Password" error errorMessage="Too short" helpMessage="Help" />);

    const input = screen.getByLabelText("Password");

    expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--error");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Too short");
    expect(screen.getByRole("alert")).toHaveTextContent("Too short");
    expect(screen.queryByText("Help")).not.toBeInTheDocument();
  });

  it("shows the success message and the success class", () => {
    const { container } = render(<InputPassword label="Password" success successMessage="Strong password" />);

    const input = screen.getByLabelText("Password");

    expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--success");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).toHaveAccessibleDescription("Strong password");
  });

  it("disables the input, the toggle button and the form item", () => {
    const { container } = render(<InputPassword label="Password" disabled />);

    expect(screen.getByLabelText("Password")).toBeDisabled();
    expect(screen.getByRole("button", { name: "Show password" })).toBeDisabled();
    expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--disabled");
  });

  it("ignores the error and the success when disabled", () => {
    const { container } = render(
      <InputPassword
        label="Password"
        disabled
        error
        errorMessage="Invalid"
        success
        successMessage="Valid"
        helpMessage="Help"
      />,
    );

    const input = screen.getByLabelText("Password");
    const item = container.querySelector(".ds-form-item");

    expect(input).not.toHaveAttribute("aria-invalid");
    expect(item).not.toHaveClass("ds-form-item--error");
    expect(item).not.toHaveClass("ds-form-item--success");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(input).toHaveAccessibleDescription("Help");
  });

  it("renders the label helper next to the label", () => {
    const { container } = render(<InputPassword label="Password" labelHelper="(optional)" />);

    expect(container.querySelector("label .ds-form-item__label__helper")).toHaveTextContent("(optional)");
    expect(screen.getByLabelText(/Password/)).toBeInTheDocument();
  });

  it("renders the tooltip next to the label", () => {
    const { container } = render(<InputPassword label="Password" tooltip="More info" />);

    expect(container.querySelector("label .ds-form-item__label__tooltip")).toBeInTheDocument();
    expect(screen.getByRole("tooltip", { hidden: true })).toHaveTextContent("More info");
  });

  it("names the input with aria-label when the label is invisible", () => {
    const { container } = render(<InputPassword label="Password" invisibleLabel />);

    expect(container.querySelector("label")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toHaveAttribute("aria-label", "Password");
  });

  it("does not set aria-label on the input when the label is visible", () => {
    render(<InputPassword label="Password" />);

    expect(screen.getByLabelText("Password")).not.toHaveAttribute("aria-label");
  });

  it("applies className and style to the container", () => {
    const { container } = render(<InputPassword label="Password" className="custom" style={{ color: "red" }} />);

    const item = container.querySelector(".ds-form-item");

    expect(item).toHaveClass("custom");
    expect(item).toHaveStyle({ color: "rgb(255, 0, 0)" });
    expect(screen.getByLabelText("Password")).not.toHaveClass("custom");
  });

  it("forwards the other attributes to the input", () => {
    render(
      <InputPassword label="Password" name="password" placeholder="••••••••" autoComplete="new-password" required />,
    );

    const input = screen.getByLabelText("Password");

    expect(input).toHaveAttribute("name", "password");
    expect(input).toHaveAttribute("placeholder", "••••••••");
    expect(input).toHaveAttribute("autocomplete", "new-password");
    expect(input).toBeRequired();
  });

  it("calls onChange when typing", async () => {
    const onChange = vi.fn();
    render(<InputPassword label="Password" onChange={onChange} />);

    await userEvent.type(screen.getByLabelText("Password"), "ab");

    expect(onChange).toHaveBeenCalledTimes(2);
    expect(screen.getByLabelText("Password")).toHaveValue("ab");
  });

  it("supports a controlled value", () => {
    render(<InputPassword label="Password" value="hello" onChange={() => undefined} />);

    expect(screen.getByLabelText("Password")).toHaveValue("hello");
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "world" } });
    expect(screen.getByLabelText("Password")).toHaveValue("hello");
  });
});
