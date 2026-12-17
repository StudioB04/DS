import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["./Introduction.mdx", "../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y", "@storybook/addon-vitest", "@chromatic-com/storybook"],
  framework: "@storybook/react-vite",

  previewAnnotations: (entries = []) => [fileURLToPath(new URL("./global.ts", import.meta.url)), ...entries],

  typescript: {
    reactDocgen: "react-docgen-typescript",
    reactDocgenTypescriptOptions: {
      shouldExtractLiteralValuesFromEnum: true,
      shouldExtractValuesFromUnion: true,
      shouldSortUnions: true,
      shouldRemoveUndefinedFromOptional: true,
    },
  },

  core: {
    disableTelemetry: true,
  },

  features: {
    docgenServer: true,
  },
  storySorts: [{ order: ["Introduction", "Foundations", "Components", "Utils"] }],
};

export default config;
