import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";

import FocusTrap from "./FocusTrap";
import { getInteractiveDomNodes } from "./FocusTrap.utils";

describe("FocusTrap component", () => {
  it("should have no accessibility violations", async () => {
    const { container } = render(
      <FocusTrap>
        <button type="button">First action</button>
        <button type="button">Second action</button>
      </FocusTrap>,
    );

    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("does not move the focus on mount", () => {
    render(
      <>
        <button type="button">Before</button>
        <FocusTrap>
          <button type="button">First action</button>
          <button type="button">Second action</button>
        </FocusTrap>
      </>,
    );

    expect(document.body).toHaveFocus();
  });

  it("loops from the top anchor to the last interactive element when the focus comes from inside", () => {
    const { container, getByRole } = render(
      <FocusTrap>
        <button type="button">First action</button>
        <button type="button">Second action</button>
      </FocusTrap>,
    );

    getByRole("button", { name: "First action" }).focus();
    container.querySelectorAll<HTMLButtonElement>(".ds-focus-trap__button")[0].focus();

    expect(getByRole("button", { name: "Second action" })).toHaveFocus();
  });

  it("loops from the bottom anchor to the first interactive element when the focus comes from inside", () => {
    const { container, getByRole } = render(
      <FocusTrap>
        <button type="button">First action</button>
        <button type="button">Second action</button>
      </FocusTrap>,
    );

    getByRole("button", { name: "Second action" }).focus();
    container.querySelectorAll<HTMLButtonElement>(".ds-focus-trap__button")[1].focus();

    expect(getByRole("button", { name: "First action" })).toHaveFocus();
  });

  it("enters on the first interactive element through the top anchor", () => {
    const { container, getByRole } = render(
      <>
        <button type="button">Before</button>
        <FocusTrap>
          <button type="button">First action</button>
          <button type="button">Second action</button>
        </FocusTrap>
      </>,
    );

    getByRole("button", { name: "Before" }).focus();
    container.querySelectorAll<HTMLButtonElement>(".ds-focus-trap__button")[0].focus();

    expect(getByRole("button", { name: "First action" })).toHaveFocus();
  });

  it("enters on the last interactive element through the bottom anchor", () => {
    const { container, getByRole } = render(
      <>
        <FocusTrap>
          <button type="button">First action</button>
          <button type="button">Second action</button>
        </FocusTrap>
        <button type="button">After</button>
      </>,
    );

    getByRole("button", { name: "After" }).focus();
    container.querySelectorAll<HTMLButtonElement>(".ds-focus-trap__button")[1].focus();

    expect(getByRole("button", { name: "Second action" })).toHaveFocus();
  });

  it("enters on the first interactive element through the top anchor when no element had the focus", () => {
    const { container, getByRole } = render(
      <FocusTrap>
        <button type="button">First action</button>
        <button type="button">Second action</button>
      </FocusTrap>,
    );

    container.querySelectorAll<HTMLButtonElement>(".ds-focus-trap__button")[0].focus();

    expect(getByRole("button", { name: "First action" })).toHaveFocus();
  });

  describe("keyboard navigation", () => {
    const renderAround = () =>
      render(
        <>
          <button type="button">Before</button>
          <FocusTrap>
            <button type="button">First action</button>
            <button type="button">Second action</button>
          </FocusTrap>
          <button type="button">After</button>
        </>,
      );

    it("enters on the first interactive element with Tab from the element before", async () => {
      const user = userEvent.setup();
      const { getByRole } = renderAround();

      getByRole("button", { name: "Before" }).focus();
      await user.tab();

      expect(getByRole("button", { name: "First action" })).toHaveFocus();
    });

    it("enters on the last interactive element with Shift+Tab from the element after", async () => {
      const user = userEvent.setup();
      const { getByRole } = renderAround();

      getByRole("button", { name: "After" }).focus();
      await user.tab({ shift: true });

      expect(getByRole("button", { name: "Second action" })).toHaveFocus();
    });

    it("loops from the last to the first interactive element with Tab", async () => {
      const user = userEvent.setup();
      const { getByRole } = renderAround();

      getByRole("button", { name: "Second action" }).focus();
      await user.tab();

      expect(getByRole("button", { name: "First action" })).toHaveFocus();
    });

    it("loops from the first to the last interactive element with Shift+Tab", async () => {
      const user = userEvent.setup();
      const { getByRole } = renderAround();

      getByRole("button", { name: "First action" }).focus();
      await user.tab({ shift: true });

      expect(getByRole("button", { name: "Second action" })).toHaveFocus();
    });
  });

  it("keeps anchor focus when there is no interactive child element", () => {
    const { container } = render(
      <FocusTrap>
        <p>No focusable element</p>
      </FocusTrap>,
    );

    const anchors = container.querySelectorAll<HTMLButtonElement>(".ds-focus-trap__button");
    const topAnchor = anchors[0];
    const bottomAnchor = anchors[1];

    topAnchor.focus();
    expect(topAnchor).toHaveFocus();

    bottomAnchor.focus();
    expect(bottomAnchor).toHaveFocus();
  });

  it("getInteractiveDomNodes returns only focusable elements", () => {
    const host = document.createElement("div");
    host.innerHTML = `
      <button type="button">enabled</button>
      <button type="button" disabled>disabled</button>
      <a href="/docs">link</a>
      <input />
      <textarea></textarea>
      <div tabindex="0">div focusable</div>
      <div tabindex="-1">div not focusable</div>
    `;

    const focusables = getInteractiveDomNodes(host);
    expect(focusables).toHaveLength(5);
    expect(focusables.map((node) => node.tagName)).toEqual(["BUTTON", "A", "INPUT", "TEXTAREA", "DIV"]);
  });
});
