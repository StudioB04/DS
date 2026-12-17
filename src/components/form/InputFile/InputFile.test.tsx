import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import InputFile from "./InputFile";
import type { InputFileProps } from "./InputFile.types";

const filesStore = new WeakMap<HTMLInputElement, File[]>();
const originalFiles = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "files");

const createFile = (name: string, size = 1500, type = "application/pdf", lastModified = 1) => {
  const created = new File(["x"], name, { type, lastModified });
  Object.defineProperty(created, "size", { value: size });
  return created;
};

const report = createFile("report.pdf", 1500);
const photo = createFile("photo.png", 4_800_000, "image/png");
const notes = createFile("notes.txt", 12, "text/plain");

const renderFile = (props: Partial<InputFileProps> = {}) => render(<InputFile label="Attachment" {...props} />);

const getInput = () => screen.getByLabelText<HTMLInputElement>("Attachment");

const choose = (files: File[]) => fireEvent.change(getInput(), { target: { files } });

const getRoot = (container: HTMLElement) => container.querySelector<HTMLElement>(".ds-input-file") as HTMLElement;

describe("InputFile component", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "DataTransfer",
      class {
        list: File[] = [];
        items = { add: (item: File) => this.list.push(item) };
        get files() {
          return this.list;
        }
      },
    );
    Object.defineProperty(HTMLInputElement.prototype, "files", {
      configurable: true,
      get(this: HTMLInputElement) {
        return filesStore.get(this) ?? [];
      },
      set(this: HTMLInputElement, files: File[]) {
        filesStore.set(this, files);
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Object.defineProperty(HTMLInputElement.prototype, "files", originalFiles as PropertyDescriptor);
  });

  it("should have no accessibility violations", async () => {
    const { container } = renderFile({ helpMessage: "Help", defaultValue: [report, photo] });
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("should have no accessibility violations when empty, extra large or in error", async () => {
    const { container } = render(
      <>
        <InputFile label="Empty" />
        <InputFile label="Extra large" size="xl" defaultValue={[report]} />
        <InputFile label="Error" error errorMessage="Required" />
        <InputFile label="Disabled" disabled defaultValue={[report]} />
      </>,
    );
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("renders a file input named by its label, with the default classes", () => {
    const { container } = renderFile();

    const input = getInput();

    expect(input).toHaveAttribute("type", "file");
    expect(input).toHaveClass("ds-input-file__input");
    expect(input).not.toBeDisabled();
    expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--size-md");
    expect(getRoot(container)).toHaveClass("ds-input-file", "ds-input-file--size-md");
    expect(getRoot(container)).not.toHaveClass("ds-input-file--has-files", "ds-input-file--dragging");
    expect(container.querySelector(".ds-input-file__button")).toHaveTextContent("Upload");
    expect(container.querySelector(".ds-input-file__button")).toContainElement(input);
    expect(container.querySelector(".ds-input-file__placeholder")).toHaveTextContent("Select a file…");
    expect(container.querySelector(".ds-input-file__icon")).not.toBeInTheDocument();
    expect(container.querySelector(".ds-input-file__trigger")).not.toBeInTheDocument();
    expect(container.querySelector(".ds-input-file__files")).not.toBeInTheDocument();
  });

  it.each(["sm", "md", "lg"] as const)("applies the %s size to the form item and to the field", (size) => {
    const { container } = renderFile({ size });

    expect(container.querySelector(".ds-form-item")).toHaveClass(`ds-form-item--size-${size}`);
    expect(getRoot(container)).toHaveClass(`ds-input-file--size-${size}`);
  });

  it("renders the extra large size as a drop zone on a medium form item", () => {
    const { container } = renderFile({ size: "xl" });

    expect(container.querySelector(".ds-form-item")).toHaveClass("ds-form-item--size-md");
    expect(getRoot(container)).toHaveClass("ds-input-file--size-xl");
    expect(container.querySelector(".ds-input-file__drop")).toContainElement(getInput());
    expect(container.querySelector(".ds-input-file__drop .ds-input-file__button")).not.toContainElement(getInput());
    expect(container.querySelector(".ds-input-file__drop__label")).toHaveTextContent("Drag a file");
    expect(container.querySelector(".ds-input-file__drop .ds-input-file__button")).toHaveTextContent("Upload");
    expect(container.querySelector(".ds-input-file__icon")).not.toBeInTheDocument();
  });

  it("asks for several files in the extra large size when multiple", () => {
    const { container } = renderFile({ size: "xl", multiple: true });

    expect(container.querySelector(".ds-input-file__drop__label")).toHaveTextContent("Drag files");
  });

  it("uses the custom texts and the custom icon", () => {
    const { container } = renderFile({
      placeholder: "Aucun fichier",
      uploadLabel: "Parcourir",
      icon: "paperclip",
    });

    expect(container.querySelector(".ds-input-file__placeholder")).toHaveTextContent("Aucun fichier");
    expect(container.querySelector(".ds-input-file__button")).toHaveTextContent("Parcourir");
    expect(container.querySelector(".ds-input-file__icon")).toHaveClass("ds-icon--paperclip");
  });

  it("uses the custom texts and the custom icon in the extra large size", () => {
    const { container } = renderFile({
      size: "xl",
      dropLabel: "Déposez un fichier",
      uploadLabel: "Parcourir",
      icon: "paperclip",
    });

    expect(container.querySelector(".ds-input-file__drop__label")).toHaveTextContent("Déposez un fichier");
    expect(container.querySelector(".ds-input-file__drop .ds-input-file__button")).toHaveTextContent("Parcourir");
    expect(container.querySelector(".ds-input-file__icon")).toHaveClass("ds-icon--paperclip");
  });

  it("asks for several files in the placeholder when multiple", () => {
    const { container } = renderFile({ multiple: true });

    expect(container.querySelector(".ds-input-file__placeholder")).toHaveTextContent("Select files…");
  });

  it("forwards the native attributes to the input", () => {
    renderFile({ name: "attachments", accept: ".pdf,image/*", multiple: true, required: true });

    const input = getInput();

    expect(input).toHaveAttribute("name", "attachments");
    expect(input).toHaveAttribute("accept", ".pdf,image/*");
    expect(input).toHaveAttribute("multiple");
    expect(input).toBeRequired();
  });

  it("uses the id for the input and the message", () => {
    renderFile({ id: "attachment", helpMessage: "Some **help**" });

    const input = getInput();

    expect(input).toHaveAttribute("id", "attachment");
    expect(input).toHaveAttribute("aria-describedby", "attachment-message");
    expect(input).toHaveAccessibleDescription("Some help");
  });

  it("generates an id when omitted", () => {
    renderFile();

    expect(getInput().id).toBeTruthy();
  });

  it("names the input with aria-label when the label is invisible", () => {
    const { container } = renderFile({ invisibleLabel: true });

    expect(container.querySelector(".ds-form-item__label")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Attachment")).toHaveAttribute("type", "file");
  });

  it("flags the input as invalid on error and announces the message", () => {
    renderFile({ error: true, errorMessage: "A file is required" });

    expect(getInput()).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("A file is required");
  });

  it("does not flag a disabled input as invalid", () => {
    renderFile({ error: true, disabled: true });

    expect(getInput()).toBeDisabled();
    expect(getInput()).not.toHaveAttribute("aria-invalid");
  });

  it("applies the className and the style to the form item", () => {
    const { container } = renderFile({ className: "custom", style: { color: "red" } });

    expect(container.querySelector(".ds-form-item")).toHaveClass("custom");
    expect(container.querySelector(".ds-form-item")).toHaveStyle({ color: "rgb(255, 0, 0)" });
  });

  describe("choosing files", () => {
    it("shows the name of the chosen file and calls onChange", () => {
      const onChange = vi.fn();
      const { container } = renderFile({ onChange });

      choose([report]);

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith([report]);
      expect(getRoot(container)).toHaveClass("ds-input-file--has-files");
      expect(container.querySelector(".ds-input-file__placeholder")).not.toBeInTheDocument();
      expect(container.querySelector(".ds-input-file__icon")).not.toBeInTheDocument();
      expect(container.querySelector(".ds-input-file__trigger__text")).toHaveTextContent("report.pdf");
      expect(Array.from(getInput().files as unknown as File[])).toEqual([report]);
    });

    it("replaces the file when not multiple", () => {
      const onChange = vi.fn();
      const { container } = renderFile({ onChange });

      choose([report]);
      choose([photo, notes]);

      expect(onChange).toHaveBeenLastCalledWith([photo]);
      expect(container.querySelector(".ds-input-file__trigger__text")).toHaveTextContent("photo.png");
      expect(container.querySelectorAll(".ds-input-file__file")).toHaveLength(1);
    });

    it("adds the files when multiple, and shows their count", () => {
      const onChange = vi.fn();
      const { container } = renderFile({ multiple: true, onChange });

      choose([report]);

      expect(container.querySelector(".ds-input-file__trigger__text")).toHaveTextContent("report.pdf");

      choose([photo, notes]);

      expect(onChange).toHaveBeenLastCalledWith([report, photo, notes]);
      expect(container.querySelector(".ds-input-file__trigger__text")).toHaveTextContent("3 files");
      expect(Array.from(getInput().files as unknown as File[])).toEqual([report, photo, notes]);
    });

    it("uses the custom count label", () => {
      const { container } = renderFile({ multiple: true, countLabel: (count) => `${count} fichiers` });

      choose([report, photo]);

      expect(container.querySelector(".ds-input-file__trigger__text")).toHaveTextContent("2 fichiers");
    });

    it("ignores the files already chosen when multiple", () => {
      const onChange = vi.fn();
      renderFile({ multiple: true, defaultValue: [report], onChange });

      choose([createFile("report.pdf", 1500)]);

      expect(onChange).not.toHaveBeenCalled();
      expect(Array.from(getInput().files as unknown as File[])).toEqual([report]);

      choose([createFile("report.pdf", 1500), photo]);

      expect(onChange).toHaveBeenCalledWith([report, photo]);
    });

    it.each([false, true])("keeps the files when the dialog is cancelled (multiple: %s)", (multiple) => {
      const onChange = vi.fn();
      renderFile({ multiple, defaultValue: [report], onChange });

      choose([]);

      expect(onChange).not.toHaveBeenCalled();
      expect(Array.from(getInput().files as unknown as File[])).toEqual([report]);
    });

    it("starts with the default files", () => {
      const { container } = renderFile({ defaultValue: [report] });

      expect(container.querySelector(".ds-input-file__trigger__text")).toHaveTextContent("report.pdf");
      expect(Array.from(getInput().files as unknown as File[])).toEqual([report]);
    });
  });

  describe("controlled", () => {
    it("displays the value and only asks for the changes", () => {
      const onChange = vi.fn();
      const { container } = renderFile({ value: [report], onChange });

      choose([photo]);

      expect(onChange).toHaveBeenCalledWith([photo]);
      expect(container.querySelector(".ds-input-file__trigger__text")).toHaveTextContent("report.pdf");
    });

    it("follows the value", () => {
      const { container, rerender } = renderFile({ value: [report] });

      rerender(<InputFile label="Attachment" value={[photo, notes]} />);

      expect(container.querySelector(".ds-input-file__trigger__text")).toHaveTextContent("2 files");
      expect(Array.from(getInput().files as unknown as File[])).toEqual([photo, notes]);

      rerender(<InputFile label="Attachment" value={[]} />);

      expect(container.querySelector(".ds-input-file__placeholder")).toBeInTheDocument();
      expect(Array.from(getInput().files as unknown as File[])).toEqual([]);
    });
  });

  describe("list of files", () => {
    it("renders the list in a popover opened by the field", () => {
      const { container } = renderFile({ id: "attachment", defaultValue: [report, photo] });

      const trigger = container.querySelector(".ds-input-file__trigger") as HTMLElement;
      const list = container.querySelector(".ds-input-file__files") as HTMLElement;

      expect(trigger.tagName).toBe("BUTTON");
      expect(trigger).toHaveAttribute("popovertarget", "attachment-files");
      expect(trigger).not.toBeDisabled();
      expect(trigger.querySelector(".ds-icon--chevron-down")).toBeInTheDocument();
      expect(list).toHaveAttribute("id", "attachment-files");
      expect(list).toHaveAttribute("popover", "auto");
      expect(trigger.nextElementSibling).toBe(list);
    });

    it("renders a row per file with its icon, its name, its size and a remove button", () => {
      const { container } = renderFile({ defaultValue: [report, photo] });

      const rows = container.querySelectorAll(".ds-input-file__file");

      expect(rows).toHaveLength(2);
      expect(rows[0].querySelector(".ds-icon--file")).toBeInTheDocument();
      expect(rows[0].querySelector(".ds-input-file__file__name")).toHaveTextContent("report.pdf");
      expect(rows[1].querySelector(".ds-input-file__file__name")).toHaveTextContent("photo.png");
      expect(rows[0].querySelector(".ds-input-file__file__size")).toHaveTextContent(
        new Intl.NumberFormat(undefined, {
          style: "unit",
          unit: "kilobyte",
          unitDisplay: "short",
          maximumFractionDigits: 1,
        }).format(1.5),
      );
      expect(screen.getByRole("button", { name: "Remove report.pdf" })).toContainElement(
        rows[0].querySelector(".ds-icon--trash"),
      );
    });

    it("does not render the file names as Markdown", () => {
      renderFile({ defaultValue: [createFile("**bold**.pdf")] });

      expect(screen.getByRole("button", { name: "Remove **bold**.pdf" })).toBeInTheDocument();
    });

    it("uses the custom remove label", () => {
      renderFile({ defaultValue: [report], removeLabel: (name) => `Supprimer ${name}` });

      expect(screen.getByRole("button", { name: "Supprimer report.pdf" })).toBeInTheDocument();
    });

    it("disables the field and the remove buttons when disabled", () => {
      const { container } = renderFile({ defaultValue: [report], disabled: true });

      expect(container.querySelector(".ds-input-file__trigger")).toBeDisabled();
      expect(screen.getByRole("button", { name: "Remove report.pdf" })).toBeDisabled();
    });
  });

  describe("removing files", () => {
    it("removes the file and goes back to the empty field, focusing the input", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { container } = renderFile({ defaultValue: [report], onChange });

      await user.click(screen.getByRole("button", { name: "Remove report.pdf" }));

      expect(onChange).toHaveBeenCalledWith([]);
      expect(container.querySelector(".ds-input-file__placeholder")).toBeInTheDocument();
      expect(container.querySelector(".ds-input-file__files")).not.toBeInTheDocument();
      expect(Array.from(getInput().files as unknown as File[])).toEqual([]);
      expect(getInput()).toHaveFocus();
    });

    it("focuses the remove button of the next file", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      renderFile({ defaultValue: [report, photo, notes], onChange });

      await user.click(screen.getByRole("button", { name: "Remove report.pdf" }));

      expect(onChange).toHaveBeenCalledWith([photo, notes]);
      expect(screen.getByRole("button", { name: "Remove photo.png" })).toHaveFocus();
    });

    it("focuses the remove button of the previous file when removing the last one", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      renderFile({ defaultValue: [report, photo, notes], onChange });

      await user.click(screen.getByRole("button", { name: "Remove notes.txt" }));

      expect(onChange).toHaveBeenCalledWith([report, photo]);
      expect(screen.getByRole("button", { name: "Remove photo.png" })).toHaveFocus();
    });

    it("removes a file in controlled mode by asking onChange", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { container } = renderFile({ value: [report, photo], onChange });

      await user.click(screen.getByRole("button", { name: "Remove photo.png" }));

      expect(onChange).toHaveBeenCalledWith([report]);
      expect(container.querySelectorAll(".ds-input-file__file")).toHaveLength(2);
    });
  });

  describe("extra large size", () => {
    it("lists the files in the zone, followed by the drop row", () => {
      const { container } = renderFile({ size: "xl", defaultValue: [report, photo], multiple: true });

      const root = getRoot(container);
      const list = container.querySelector(".ds-input-file__files") as HTMLElement;

      expect(root).toHaveClass("ds-input-file--has-files");
      expect(list).not.toHaveAttribute("popover");
      expect(list).not.toHaveAttribute("id");
      expect(container.querySelector(".ds-input-file__trigger")).not.toBeInTheDocument();
      expect(list.querySelectorAll(".ds-input-file__file")).toHaveLength(2);
      expect(list.querySelector(".ds-icon--file")).not.toBeInTheDocument();
      expect(list.nextElementSibling).toBe(container.querySelector(".ds-input-file__drop"));
      expect(container.querySelector(".ds-input-file__drop__label")).toHaveTextContent("Drag files");
    });

    it("adds, then removes files", async () => {
      const user = userEvent.setup();
      const { container } = renderFile({ size: "xl", multiple: true });

      choose([report, photo]);

      expect(container.querySelectorAll(".ds-input-file__file")).toHaveLength(2);

      await user.click(screen.getByRole("button", { name: "Remove report.pdf" }));

      expect(container.querySelectorAll(".ds-input-file__file")).toHaveLength(1);
      expect(screen.getByRole("button", { name: "Remove photo.png" })).toHaveFocus();

      await user.click(screen.getByRole("button", { name: "Remove photo.png" }));

      expect(container.querySelector(".ds-input-file__files")).not.toBeInTheDocument();
      expect(getInput()).toHaveFocus();
    });

    it("disables the remove buttons when disabled", () => {
      renderFile({ size: "xl", defaultValue: [report], disabled: true });

      expect(screen.getByRole("button", { name: "Remove report.pdf" })).toBeDisabled();
    });
  });

  describe("drag and drop", () => {
    const dropFiles = (target: Element, files: File[]) => fireEvent.drop(target, { dataTransfer: { files } });

    it("highlights the field while files are dragged over it", () => {
      const { container } = renderFile();

      const root = getRoot(container);
      const event = createEvent.dragOver(root);

      fireEvent(root, event);

      expect(event.defaultPrevented).toBe(true);
      expect(root).toHaveClass("ds-input-file--dragging");
    });

    it("stops highlighting when the drag leaves the field", () => {
      const { container } = renderFile();

      const root = getRoot(container);

      fireEvent.dragOver(root);
      fireEvent.dragLeave(root);

      expect(root).not.toHaveClass("ds-input-file--dragging");
    });

    it("keeps highlighting when the drag moves onto a child of the field", () => {
      const { container } = renderFile();

      const root = getRoot(container);
      const event = createEvent.dragLeave(root);

      Object.defineProperty(event, "relatedTarget", { value: container.querySelector(".ds-input-file__button") });
      fireEvent.dragOver(root);
      fireEvent(root, event);

      expect(root).toHaveClass("ds-input-file--dragging");
    });

    it("adds the dropped file", () => {
      const onChange = vi.fn();
      const { container } = renderFile({ onChange });

      const root = getRoot(container);

      fireEvent.dragOver(root);
      dropFiles(root, [report]);

      expect(onChange).toHaveBeenCalledWith([report]);
      expect(root).not.toHaveClass("ds-input-file--dragging");
      expect(container.querySelector(".ds-input-file__trigger__text")).toHaveTextContent("report.pdf");
      expect(Array.from(getInput().files as unknown as File[])).toEqual([report]);
    });

    it("keeps only the first dropped file when not multiple", () => {
      const onChange = vi.fn();
      const { container } = renderFile({ onChange });

      dropFiles(getRoot(container), [report, photo]);

      expect(onChange).toHaveBeenCalledWith([report]);
    });

    it("adds every dropped file when multiple", () => {
      const onChange = vi.fn();
      const { container } = renderFile({ multiple: true, onChange, size: "xl" });

      dropFiles(getRoot(container), [report, photo]);

      expect(onChange).toHaveBeenCalledWith([report, photo]);
    });

    it("ignores the dropped files that are not accepted", () => {
      const onChange = vi.fn();
      const { container } = renderFile({ multiple: true, accept: "image/*,.txt", onChange });

      dropFiles(getRoot(container), [report, photo, notes]);

      expect(onChange).toHaveBeenCalledWith([photo, notes]);
    });

    it("ignores a drop without any accepted file", () => {
      const onChange = vi.fn();
      const { container } = renderFile({ accept: "image/*", defaultValue: [photo], onChange });

      dropFiles(getRoot(container), [report]);

      expect(onChange).not.toHaveBeenCalled();
      expect(Array.from(getInput().files as unknown as File[])).toEqual([photo]);
    });

    it("does not highlight nor accept anything when disabled, but still cancels the browser default", () => {
      const onChange = vi.fn();
      const { container } = renderFile({ disabled: true, onChange });

      const root = getRoot(container);
      const dragOver = createEvent.dragOver(root);
      const drop = createEvent.drop(root, { dataTransfer: { files: [report] } });

      fireEvent(root, dragOver);

      expect(root).not.toHaveClass("ds-input-file--dragging");
      expect(dragOver.defaultPrevented).toBe(true);

      fireEvent(root, drop);

      expect(drop.defaultPrevented).toBe(true);
      expect(onChange).not.toHaveBeenCalled();
      expect(container.querySelector(".ds-input-file__placeholder")).toBeInTheDocument();
    });
  });
});
