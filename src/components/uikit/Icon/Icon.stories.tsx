import type { StoryObj } from "@storybook/react-vite";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Icon, Link } from "$uikit";
import { LucideIconMap, type IconProps, type LucideIconName } from "./Icon.types";
import { Album } from "lucide-static";

import "./Icon.stories.css";

const defaultArgs: IconProps = {
  src: "face-slightly-smiling",
  size: 24,
  fat: false,
};

interface CopyStatus {
  name: LucideIconName;
  ok: boolean;
}

function IconGallery() {
  const [status, setStatus] = useState<CopyStatus | null>(null);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  const icons = useMemo(() => {
    const terms = deferredQuery.toLowerCase().split(/\s+/).filter(Boolean);
    return LucideIconMap.filter((name) => terms.every((term) => name.includes(term)));
  }, [deferredQuery]);

  useEffect(() => () => clearTimeout(timeout.current), []);

  const showStatus = (next: CopyStatus) => {
    clearTimeout(timeout.current);
    setStatus(next);
    timeout.current = setTimeout(() => setStatus(null), 1500);
  };

  const copy = (name: LucideIconName) => {
    navigator.clipboard.writeText(name).then(
      () => showStatus({ name, ok: true }),
      () => showStatus({ name, ok: false }),
    );
  };

  const count =
    icons.length === LucideIconMap.length
      ? `${icons.length} icons`
      : `${icons.length} of ${LucideIconMap.length} icons`;
  let message = icons.length
    ? `${count}. Click an icon to copy its name.`
    : `No icon matches "${deferredQuery.trim()}".`;
  if (status) message = status.ok ? `Copied "${status.name}"` : `Could not copy "${status.name}"`;

  return (
    <section className="sb-unstyled sb-icon-gallery" aria-label="All icons">
      <div className="sb-icon-gallery__header" role="status">
        <p role="status" className="sb-icon-gallery__status">
          {message}
        </p>

        <Link href="https://lucide.dev/icons" external label="Lucide Icons" />

        <input
          type="search"
          className="sb-icon-gallery__search"
          aria-label="Filter icons"
          placeholder="Filter icons"
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      <ul className="sb-icon-gallery__grid">
        {icons.map((name) => (
          <li key={name} className="sb-icon-gallery__cell">
            <button
              type="button"
              className="sb-icon-gallery__item"
              data-copied={status?.ok && status.name === name ? "" : undefined}
              aria-label={`Copy ${name}`}
              onClick={() => copy(name)}
            >
              <Icon src={name} size={48} />
              <span className="sb-icon-gallery__name">{name}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default {
  title: "Components/uikit/Icon",
  component: Icon,
  parameters: {
    docs: {
      description: {
        component:
          'Renders an SVG icon with a consistent size and a stroke width adapted to that size (`fat` makes it thicker). The icon is decorative (`aria-hidden="true"`) and uses the current text color.\n\n`src` accepts three kinds of sources: a [Lucide](https://lucide.dev/icons) icon name (rendered from the bundled sprite), a sprite URL with a fragment (`/sprite.svg#id`), or a raw `<svg>` string.\n\nThe `Gallery` story lists every Lucide icon: filter them by name and click one to copy its name.',
      },
    },
  },
  argTypes: {
    src: {
      control: "select",
      options: LucideIconMap,
    },
  },
};

export const Default: StoryObj<IconProps> = {
  args: {
    ...defaultArgs,
    size: 48,
  },
};

export const Gallery: StoryObj<IconProps> = {
  args: {
    ...defaultArgs,
  },
  parameters: {
    layout: "padded",
    controls: { disable: true },
    a11y: { disable: true },
    docs: {
      source: {
        code: '<Icon src="face-slightly-smiling" />',
      },
    },
  },
  render: () => <IconGallery />,
};

export const CustomFromPath: StoryObj<IconProps> = {
  args: {
    ...defaultArgs,
    src: "lucide-static/icons/beer.svg",
    size: 48,
  },
  argTypes: {
    src: {
      control: "text",
    },
  },
};

export const CustomFromSvgInline: StoryObj<IconProps> = {
  args: {
    ...defaultArgs,
    src: Album,
    size: 48,
  },
};
