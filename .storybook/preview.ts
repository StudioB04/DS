import type { Preview } from "@storybook/react-vite";
import { ProviderDecorator, ThemeDecorator } from "./decorators";

export const globalTypes = {
  theme: {
    name: "Theme",
    description: "Set color scheme",
    toolbar: {
      items: [
        { value: "light", title: "Light", icon: "sun" },
        { value: "dark", title: "Dark", icon: "moon" },
      ],
      showName: true,
      dynamicTitle: true,
    },
  },
};

export const initialGlobals = { theme: "light" };

const preview: Preview = {
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    controls: {
      expanded: true,
      exclude: ["children", "className"],
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  decorators: [ThemeDecorator, ProviderDecorator],
};

export default preview;
