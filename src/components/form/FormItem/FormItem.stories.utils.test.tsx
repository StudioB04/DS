import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { formItemStories } from "./FormItem.stories.utils";

function Icon({ src }: { src: string }) {
  return <svg data-src={src} />;
}

function sourceOf(children?: ReactNode, args: Record<string, unknown> = {}) {
  const defaultArgs = { label: "Label", ...args, children };
  return formItemStories(defaultArgs, "Field").Default.parameters.docs.source.code;
}

describe("formItemStories source code", () => {
  it("writes the import, the story and a self-closing element without children", () => {
    expect(sourceOf()).toBe(
      'import { Field } from "@studio_b04/ds/form";\n\nconst Default = () => (\n  <Field\n    label="Label"\n  />\n);',
    );
  });

  it("names each story", () => {
    const stories = formItemStories({ label: "Label" }, "Field");
    expect(stories.WithError.parameters.docs.source.code).toContain("const WithError = () => (");
    expect(stories.WithError.parameters.docs.source.code).toContain("    error\n");
    expect(stories.Standalone.parameters.docs.source.code).toContain("    invisibleLabel\n");
  });

  it("writes each kind of prop", () => {
    const code = sourceOf(undefined, {
      help: 'Say "hi"',
      count: 2,
      list: ["a", 1],
      onChange: () => undefined,
      hidden: false,
      empty: "",
      missing: undefined,
    });
    expect(code).toContain('    help="Say &quot;hi&quot;"\n');
    expect(code).toContain("    count={2}\n");
    expect(code).toContain('    list={["a", 1]}\n');
    expect(code).toContain("    onChange={() => {}}\n");
    expect(code).not.toContain("hidden");
    expect(code).not.toContain("empty");
    expect(code).not.toContain("missing");
  });

  it("writes objects and arrays as JavaScript literals, one item per line when they are long", () => {
    const code = sourceOf(undefined, {
      short: { label: "A", "data-x": 1 },
      empty: [],
      radios: [
        { label: "Essential", value: "essential" },
        { label: "Standard", value: "standard" },
      ],
    });
    expect(code).toContain('    short={{ label: "A", "data-x": 1 }}\n');
    expect(code).toContain("    empty={[]}\n");
    expect(code).toContain(
      '    radios={[\n      { label: "Essential", value: "essential" },\n      { label: "Standard", value: "standard" },\n    ]}\n',
    );
  });

  it("writes a self-closing element on one line when there is no prop", () => {
    expect(formItemStories({} as { label: string }, "Field").Default.parameters.docs.source.code).toContain(
      "<Field />",
    );
  });

  it("writes the children, one element per line, fragments flattened", () => {
    const code = sourceOf(
      <>
        <option value="1">One</option>
        <>
          <option value="2">Two</option>
          <option value="3">Three</option>
        </>
        {null}
        {false}
      </>,
    );
    expect(code).toContain(
      '  >\n    <option value="1">One</option>\n    <option value="2">Two</option>\n    <option value="3">Three</option>\n  </Field>',
    );
  });

  it("accepts a single element or an array as children", () => {
    expect(sourceOf(<option value="1">One</option>)).toContain('    <option value="1">One</option>\n  </Field>');
    expect(sourceOf([<option key="1">One</option>, <option key="2">Two</option>])).toContain(
      "    <option>One</option>\n    <option>Two</option>\n  </Field>",
    );
  });

  it("keeps empty strings and boolean attributes on the children", () => {
    const code = sourceOf(
      <>
        <option value="">None</option>
        <option value="x" disabled>
          X
        </option>
        <option value="y" hidden={false}>
          Y
        </option>
      </>,
    );
    expect(code).toContain('<option value="">None</option>');
    expect(code).toContain('<option value="x" disabled>X</option>');
    expect(code).toContain('<option value="y">Y</option>');
  });

  it("writes an element without children as self-closing", () => {
    expect(sourceOf(<Icon src="calendar" />)).toContain('    <Icon src="calendar" />\n  </Field>');
  });

  it("keeps text and elements of mixed content on the same line", () => {
    const code = sourceOf(
      <option value="a">
        <Icon src="smartphone" /> Apple <small>iOS 18</small>
      </option>,
    );
    expect(code).toContain('<option value="a"><Icon src="smartphone" /> Apple <small>iOS 18</small></option>');
  });

  it("breaks long mixed content in a block, keeping its text flow on one line", () => {
    const code = sourceOf(
      <option value="other" disabled>
        <Icon src="circle-question-mark" /> Other choices <small>soon</small>
      </option>,
    );
    expect(code).toContain(
      '    <option value="other" disabled>\n      <Icon src="circle-question-mark" /> Other choices <small>soon</small>\n    </option>',
    );
  });

  it("breaks nested elements in a block when they are too long for one line", () => {
    const code = sourceOf(
      <optgroup label="Frequencies of the notifications">
        <option value="day">Each day</option>
        <option value="week">Each week</option>
      </optgroup>,
    );
    expect(code).toContain(
      [
        '    <optgroup label="Frequencies of the notifications">',
        '      <option value="day">Each day</option>',
        '      <option value="week">Each week</option>',
        "    </optgroup>",
      ].join("\n"),
    );
  });

  it("keeps short nested elements on one line", () => {
    expect(
      sourceOf(
        <optgroup label="A">
          <option value="1">One</option>
        </optgroup>,
      ),
    ).toContain('    <optgroup label="A"><option value="1">One</option></optgroup>');
  });

  it("writes numbers and escapes the characters JSX reads as syntax", () => {
    const code = sourceOf(
      <>
        <option value="1">{1}</option>
        <option value="2">{"a < b"}</option>
        <option value="3">{"{braces}"}</option>
      </>,
    );
    expect(code).toContain('<option value="1">1</option>');
    expect(code).toContain('<option value="2">{"a < b"}</option>');
    expect(code).toContain('<option value="3">{"{braces}"}</option>');
  });

  it("names a component after its displayName, then its function name", () => {
    function Named() {
      return null;
    }
    Named.displayName = "Display";
    expect(sourceOf(<Named />)).toContain("<Display />");
    expect(sourceOf(<Icon src="x" />)).toContain('<Icon src="x" />');
  });
});
