import { useRef, useState } from "react";
import type { MouseEvent, PointerEvent, ReactNode } from "react";
import type { Decorator, StoryObj } from "@storybook/react-vite";
import type { TooltipProps } from "./Tooltip.types";
import Tooltip from "./Tooltip";
import Button from "$uikit/Button/Button";

const defaultArgs: TooltipProps = {
  title: "Tooltip title",
  content: "A short explanation displayed next to the element.",
  position: "top",
  children: <Button label="Hover or focus me" />,
  clickToOpen: false,
};

function Draggable({ children }: { children: ReactNode }) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragged = useRef(false);

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    const start = { x: event.clientX, y: event.clientY, left: offset.x, top: offset.y };
    const ac = new AbortController();
    dragged.current = false;

    window.addEventListener(
      "pointermove",
      (move) => {
        const dx = move.clientX - start.x;
        const dy = move.clientY - start.y;

        if (Math.hypot(dx, dy) > 4) dragged.current = true;
        if (dragged.current) setOffset({ x: start.left + dx, y: start.top + dy });
      },
      { signal: ac.signal },
    );
    window.addEventListener("pointerup", () => ac.abort(), { signal: ac.signal });
  };

  const preventClickAfterDrag = (event: MouseEvent<HTMLDivElement>) => {
    if (dragged.current) {
      event.preventDefault();
      event.stopPropagation();
      dragged.current = false;
    }
  };

  return (
    <div
      onPointerDown={startDrag}
      onClickCapture={preventClickAfterDrag}
      style={{
        position: "relative",
        left: offset.x,
        top: offset.y,
        cursor: "grab",
        touchAction: "none",
        userSelect: "none",
      }}
    >
      {children}
    </div>
  );
}

const DraggableDecorator: Decorator = (Story) => (
  <Draggable>
    <Story />
  </Draggable>
);

export default {
  title: "Components/uikit/Tooltip",
  component: Tooltip,
  decorators: [DraggableDecorator],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A short message displayed next to the `children`. The message is a native popover (`popover="manual"`) positioned next to the `children` with CSS anchor positioning: `position` sets the preferred side (`top`, `bottom`, `start`, `end`); `top` and `bottom` can also be aligned on the edge of the `children` (`top-start`, `top-end`, `bottom-start`, `bottom-end`), otherwise the tooltip is centered. When the tooltip would overflow the viewport it is moved to the opposite side with `position-try-fallbacks`.\n\n`title` is the text of the tooltip (Markdown is supported) and `content` is an optional extra content (any React node). The tooltip is linked to the `children` with `aria-describedby`.\n\nIn Storybook, the element can be dragged anywhere in the window (hold the click and move) to test how the tooltip is repositioned near the edges.\n\nBy default it opens on hover and on keyboard focus. With `clickToOpen`, it opens when the `children` are clicked, and closes when something else is clicked or when `Escape` is pressed.',
      },
    },
  },
  argTypes: {
    title: {
      control: "text",
      description: "The text of the tooltip. Markdown is supported.",
    },
    content: {
      control: "text",
      description: "Custom content (ReactNode) displayed below the title.",
    },
    position: {
      control: "select",
      options: ["top", "bottom", "start", "end", "top-start", "top-end", "bottom-start", "bottom-end"],
      description:
        "The preferred side relative to the children. `top` and `bottom` can be aligned on the start or end edge (`top-start`, `bottom-end`…), otherwise the tooltip is centered.",
    },
    clickToOpen: {
      control: "boolean",
      description: "Opens the tooltip on click instead of on hover and focus.",
    },
    children: {
      control: false,
      description: "The element that shows the tooltip.",
    },
  },
};

export const Default: StoryObj<TooltipProps> = {
  args: { ...defaultArgs },
};

export const WithoutChildren: StoryObj<TooltipProps> = {
  args: { ...defaultArgs, children: undefined },
};

export const ClickToOpen: StoryObj<TooltipProps> = {
  args: { ...defaultArgs, clickToOpen: true, children: <Button label="Click me !" /> },
};

export const WithReactNodeContent: StoryObj<TooltipProps> = {
  args: {
    ...defaultArgs,
    content: <img src="https://placehold.co/400" alt="Placeholder" />,
  },
};
