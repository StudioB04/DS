import { render } from "@testing-library/react";
import iconNodes from "lucide-static/icon-nodes.json";
import { describe, it, expect } from "vitest";
import { axe } from "vitest-axe";

import Icon from "./Icon";

const SMILE_NODES = iconNodes["face-slightly-smiling"] as [string, Record<string, string>][];

const MOCK_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2L2 22h20L12 2z"/></svg>';

describe("Icon component", () => {
  describe("accessibility", () => {
    it("should have no violations in Lucide icon mode", async () => {
      const { container } = render(<Icon src="face-slightly-smiling" />);
      expect(await axe(container)).toHaveNoViolations();
    });

    it("should have no violations in custom URL mode", async () => {
      const { container } = render(<Icon src="lucide-static/icons/beer.svg" />);
      expect(await axe(container)).toHaveNoViolations();
    });

    it("should have no violations in inline SVG string mode", async () => {
      const { container } = render(<Icon src={MOCK_SVG} />);
      expect(await axe(container)).toHaveNoViolations();
    });
  });

  describe("Lucide icon mode", () => {
    it("draws the icon inline with one child element per node of the Lucide icon", () => {
      const { container } = render(<Icon src="face-slightly-smiling" />);
      const svg = container.querySelector("svg") as SVGSVGElement;
      expect(Array.from(svg.children).map((child) => child.tagName)).toEqual(SMILE_NODES.map(([tag]) => tag));
    });

    it("copies the attributes of each node of the Lucide icon", () => {
      const { container } = render(<Icon src="face-slightly-smiling" />);
      const svg = container.querySelector("svg") as SVGSVGElement;
      SMILE_NODES.forEach(([, attributes], index) => {
        Object.entries(attributes).forEach(([name, value]) => {
          expect(svg.children[index]).toHaveAttribute(name, value);
        });
      });
    });

    it("does not reference the sprite with a <use> element", () => {
      const { container } = render(<Icon src="face-slightly-smiling" />);
      expect(container.querySelector("use")).toBeNull();
    });

    it("defaults to size 24", () => {
      const { container } = render(<Icon src="face-slightly-smiling" />);
      const svg = container.querySelector("svg");
      expect(svg).toHaveAttribute("width", "24");
      expect(svg).toHaveAttribute("height", "24");
    });

    it("applies the given size as width and height", () => {
      const { container } = render(<Icon src="face-slightly-smiling" size={48} />);
      const svg = container.querySelector("svg");
      expect(svg).toHaveAttribute("width", "48");
      expect(svg).toHaveAttribute("height", "48");
    });

    it("applies ds-icon and modifier classes", () => {
      const { container } = render(<Icon src="face-slightly-smiling" size={32} />);
      expect(container.querySelector("svg")).toHaveClass(
        "ds-icon",
        "ds-icon--face-slightly-smiling",
        "ds-icon--size-32",
      );
    });

    it("is aria-hidden by default", () => {
      const { container } = render(<Icon src="face-slightly-smiling" />);
      expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    });
  });

  describe("custom URL mode", () => {
    it("renders a <use> with src as href for an unknown string", () => {
      const { container } = render(<Icon src="/icons/sprite.svg#logo" />);
      expect(container.querySelector("use")).toHaveAttribute("href", "/icons/sprite.svg#logo");
    });

    it("applies ds-icon class", () => {
      const { container } = render(<Icon src="/icons/sprite.svg#logo" />);
      expect(container.querySelector("svg")).toHaveClass("ds-icon");
    });
  });

  describe("inline SVG string mode", () => {
    it("renders inner SVG content via dangerouslySetInnerHTML", () => {
      const { container } = render(<Icon src={MOCK_SVG} />);
      expect(container.querySelector("g")).toBeInTheDocument();
    });

    it("returns null for a malformed SVG string with no closing tag", () => {
      const { container } = render(<Icon src="<svg>broken" />);
      expect(container.firstChild).toBeNull();
    });
  });

  describe("fat prop", () => {
    it("adds ds-icon--fat class when fat is true", () => {
      const { container } = render(<Icon src="face-slightly-smiling" fat />);
      expect(container.querySelector("svg")).toHaveClass("ds-icon--fat");
    });

    it("does not add ds-icon--fat class when fat is omitted", () => {
      const { container } = render(<Icon src="face-slightly-smiling" />);
      expect(container.querySelector("svg")).not.toHaveClass("ds-icon--fat");
    });
  });

  describe("className prop", () => {
    it("merges custom className with base classes", () => {
      const { container } = render(<Icon src="face-slightly-smiling" className="my-icon" />);
      expect(container.querySelector("svg")).toHaveClass("ds-icon", "my-icon");
    });
  });

  describe("SVGProps forwarding", () => {
    it("spreads additional props onto the svg element", () => {
      const { container } = render(
        <Icon src="face-slightly-smiling" aria-label="Smile icon" role="img" aria-hidden={false} />,
      );
      const svg = container.querySelector("svg");
      expect(svg).toHaveAttribute("aria-label", "Smile icon");
      expect(svg).toHaveAttribute("role", "img");
    });
  });
});
