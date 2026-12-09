import { beforeEach, describe, expect, it, vi } from "vitest";

import { masonryPolyfill } from "./polyfill";

const { apply, destroy, refresh, supports } = vi.hoisted(() => ({
  apply: vi.fn(),
  destroy: vi.fn(),
  refresh: vi.fn(),
  supports: vi.fn(),
}));

vi.mock("grid-lanes-polyfill", () => ({ apply }));

describe("masonryPolyfill", () => {
  let element: HTMLElement;

  beforeEach(() => {
    supports.mockReturnValue(false);
    apply.mockReturnValue({ destroy, refresh });
    vi.stubGlobal("CSS", { supports });
    element = document.createElement("section");
    element.className = "ds-masonry ds-masonry--gap-md";
  });

  it("does nothing when the browser supports grid-lanes", async () => {
    supports.mockReturnValue(true);

    expect(masonryPolyfill(element)).toBeUndefined();
    await vi.dynamicImportSettled();

    expect(supports).toHaveBeenCalledWith("display", "grid-lanes");
    expect(apply).not.toHaveBeenCalled();
    expect(element).not.toHaveClass("ds-masonry--polyfilled");
  });

  it("applies the polyfill on the element and marks it as polyfilled", async () => {
    masonryPolyfill(element);
    await vi.waitFor(() => expect(apply).toHaveBeenCalledOnce());

    expect(apply).toHaveBeenCalledWith(element, { force: true });
    expect(element).toHaveClass("ds-masonry", "ds-masonry--polyfilled");
  });

  it("lays the items out again and keeps the class when React rewrites the class name", async () => {
    masonryPolyfill(element);
    await vi.waitFor(() => expect(element).toHaveClass("ds-masonry--polyfilled"));

    element.className = "ds-masonry ds-masonry--gap-lg";
    await vi.waitFor(() => expect(refresh).toHaveBeenCalledOnce());

    expect(element).toHaveClass("ds-masonry--gap-lg", "ds-masonry--polyfilled");
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(refresh).toHaveBeenCalledOnce();
  });

  it("lays the items out again when another class is added", async () => {
    masonryPolyfill(element);
    await vi.waitFor(() => expect(element).toHaveClass("ds-masonry--polyfilled"));

    element.classList.add("custom");
    await vi.waitFor(() => expect(refresh).toHaveBeenCalledOnce());

    expect(element).toHaveClass("custom", "ds-masonry--polyfilled");
  });

  it("destroys the polyfill, removes the class and stops observing on cleanup", async () => {
    const cleanup = masonryPolyfill(element);
    await vi.waitFor(() => expect(element).toHaveClass("ds-masonry--polyfilled"));

    cleanup?.();
    expect(destroy).toHaveBeenCalledOnce();
    expect(element).not.toHaveClass("ds-masonry--polyfilled");

    element.classList.add("custom");
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(refresh).not.toHaveBeenCalled();
    expect(element).not.toHaveClass("ds-masonry--polyfilled");
  });

  it("does not apply the polyfill when cleaned up before it has loaded", async () => {
    const cleanup = masonryPolyfill(element);
    cleanup?.();
    await vi.dynamicImportSettled();

    expect(apply).not.toHaveBeenCalled();
    expect(destroy).not.toHaveBeenCalled();
    expect(element).not.toHaveClass("ds-masonry--polyfilled");
  });
});
