import type { StoryObj } from "@storybook/react-vite";
import type { InputFileProps } from "./InputFile.types";
import InputFile from "./InputFile";
import { LucideIconMap } from "$uikit";
import {
  formItemArgTypes,
  formItemDecorators,
  formItemDefaultArgs,
  formItemStories,
} from "$form/FormItem/FormItem.stories.utils";

const { iconStart: _iconStart, ...formItemArgs } = formItemDefaultArgs;

const defaultArgs: InputFileProps = {
  ...formItemArgs,
  label: "Attachment",
  placeholder: "Select a file…",
  icon: undefined,
  multiple: false,
  accept: undefined,
  uploadLabel: "Upload",
  dropLabel: undefined,
  defaultValue: undefined,
};

export default {
  title: "Components/form/InputFile",
  component: InputFile,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          'A file field wrapped in a form item: label, help message, error and success messages (Markdown is supported in the messages).\n\nIt renders a native `<input type="file">`, so the field is named by its label, described by its messages, focusable, and sent with the form (its `files` always reflect the list displayed). In the `sm`, `md` and `lg` sizes it looks like a text field with an **Upload** button inside; in the `xl` size it is a dashed **drop zone** that asks the user to drag a file (`dropLabel`, "Drag files" when `multiple`).\n\nEvery size accepts files dragged and dropped on it. `accept` filters the files of the dialog and the dropped ones. Without `multiple`, a new file replaces the previous one, and only the first dropped file is kept; with `multiple`, the new files are added to the list (a file already in the list is ignored).\n\nOnce files are chosen, `sm`, `md` and `lg` show their name (or their count, with `countLabel`) in a drop-down opened by the field, like `InputSelect`; `xl` lists them in the zone as a bulleted list. Each file has its name, its size, and a trash button labelled by `removeLabel`.\n\nThe list of files is a `File[]`: use `defaultValue` to start with some files (uncontrolled), or `value` and `onChange` to control the field. `onChange` receives the whole new list, after a choice, a drop or a removal.\n\nThe `icon` is displayed at the end of the field (none by default); in the `xl` size it is displayed in the middle of the zone. All the texts can be translated: `placeholder`, `uploadLabel`, `dropLabel`, `countLabel` and `removeLabel`.\n\nThe `id` is generated when omitted. When `invisibleLabel` is set, the label is not rendered but still names the field (`aria-label`). With `error`, the field is flagged `aria-invalid` and the error message is announced. `className` and `style` apply to the form item (the container); all other attributes go to the `<input>`.',
      },
    },
  },
  decorators: formItemDecorators,
  argTypes: {
    ...formItemArgTypes,
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg", "xl"],
      description: "The size of the field. `xl` is a drop zone.",
    },
    placeholder: {
      control: "text",
      description:
        "The text displayed while no file is chosen (`sm`, `md` and `lg`). `Select a file…`, or `Select files…` when `multiple`, when omitted.",
    },
    icon: {
      control: "select",
      options: LucideIconMap,
      description: "The name of the icon displayed at the end of the field, or in the middle of the `xl` zone.",
    },
    multiple: { control: "boolean", description: "Allows to choose several files." },
    accept: {
      control: "text",
      description: "The accepted files: extensions or mime types, separated by commas (e.g. `.pdf,image/*`).",
    },
    uploadLabel: { control: "text", description: "The text of the browse button." },
    dropLabel: {
      control: "text",
      description: 'The message of the `xl` zone. "Drag a file", or "Drag files" when `multiple`, when omitted.',
    },
    countLabel: {
      control: false,
      description: "A function returning the text displayed when several files are chosen, from their count.",
    },
    removeLabel: {
      control: false,
      description: "A function returning the accessible name of a remove button, from the name of its file.",
    },
    defaultValue: { control: false, description: "The files chosen initially (uncontrolled)." },
    value: { control: false, description: "The files chosen (controlled, with `onChange`)." },
    onChange: { control: false, description: "Called with the whole new list of files." },
  },
};

const stories = formItemStories(defaultArgs, "InputFile");

export const Default = stories.Default;
export const Standalone = stories.Standalone;
export const WithError = stories.WithError;
export const WithSuccess = stories.WithSuccess;
export const Disabled = stories.Disabled;
export const WithLabelHelper = stories.WithLabelHelper;
export const WithTooltip = stories.WithTooltip;

export const Multiple: StoryObj<InputFileProps> = {
  args: { ...defaultArgs, multiple: true, placeholder: "Select files…" },
};

export const WithIcon: StoryObj<InputFileProps> = {
  args: { ...defaultArgs, icon: "paperclip" },
};

export const ExtraLarge: StoryObj<InputFileProps> = {
  args: { ...defaultArgs, size: "xl" },
};
