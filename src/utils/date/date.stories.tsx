import type { StoryObj } from "@storybook/react-vite";
import { UtilResult, formatCall, usage } from "../../../.storybook/UtilDemo";
import { formatDate } from "./date";

interface DateArgs {
  isoDate: string;
  locale: string;
}

const defaultArgs: DateArgs = {
  isoDate: "2026-11-24",
  locale: "fr-FR",
};

export default {
  title: "Utils/Date",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          'Helpers to display dates. They are exported from `@studio_b04/ds/utils`:\n\n```ts\nimport { formatDate } from "@studio_b04/ds/utils";\n```',
      },
    },
  },
  argTypes: {
    isoDate: {
      control: "text",
      description: "The date to format, written `YYYY-MM-DD` (the function also accepts a `Date`).",
    },
    locale: {
      control: "select",
      options: ["fr-FR", "en-US", "en-GB", "es-ES", "de-DE", "it-IT", "ja-JP"],
      description: "The language of the date (BCP 47 tag). Defaults to `en`.",
    },
  },
};

function render({ isoDate, locale }: DateArgs) {
  let result: string;
  try {
    result = formatDate(isoDate, locale);
  } catch (error) {
    result = error instanceof Error ? `${error.name}: ${error.message}` : "Error";
  }

  return <UtilResult call={formatCall("formatDate", [isoDate, locale])} result={result} />;
}

export const FormatDate: StoryObj<DateArgs> = {
  args: { ...defaultArgs },
  parameters: {
    docs: {
      description: {
        story:
          "`formatDate(date, locale?)` returns the long date in the requested language, with a capital letter on every word (`Mardi 24 Novembre 2026`). `date` is a string written `YYYY-MM-DD` or a `Date`. A string is never shifted by the time zone; a `Date` is read in local time. An invalid date throws a `RangeError`. It uses the Temporal API when the browser provides it, otherwise `Date`; the result is the same.",
      },
      source: usage<DateArgs>("formatDate", ({ isoDate, locale }) => [isoDate, locale]),
    },
  },
  render,
};
