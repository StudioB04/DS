"use client";

import { useEffect, useRef } from "react";
import type { FocusTrapProps } from "./FocusTrap.types";
import { getInteractiveDomNodes } from "./FocusTrap.utils";

import "./FocusTrap.css";

export default function FocusTrap({ children }: FocusTrapProps) {
  const topAnchor = useRef<HTMLButtonElement>(null);
  const bottomAnchor = useRef<HTMLButtonElement>(null);
  const childrenRef = useRef<HTMLDivElement>(null);
  const focusableElems = useRef<HTMLElement[]>([]);

  const reachFocus = (target: "start" | "end") => {
    if (focusableElems.current.length) {
      if (target === "start") {
        focusableElems.current[0].focus();
      }
      if (target === "end") {
        focusableElems.current[focusableElems.current.length - 1].focus();
      }
    }
  };

  useEffect(() => {
    const ac = new AbortController();
    const comesFromInside = (event: FocusEvent) =>
      (childrenRef.current as HTMLDivElement).contains(event.relatedTarget as Node | null);
    topAnchor?.current?.addEventListener("focus", (event) => reachFocus(comesFromInside(event) ? "end" : "start"), {
      signal: ac.signal,
    });
    bottomAnchor?.current?.addEventListener("focus", (event) => reachFocus(comesFromInside(event) ? "start" : "end"), {
      signal: ac.signal,
    });

    return () => {
      ac.abort();
    };
  }, [topAnchor, bottomAnchor]);

  useEffect(() => {
    focusableElems.current = getInteractiveDomNodes(childrenRef.current as HTMLDivElement);
  }, [childrenRef, children]);

  return (
    <div className="ds-focus-trap">
      <button ref={topAnchor} type="button" className="ds-focus-trap__button" aria-hidden="true" />
      <div className="ds-focus-trap__content" ref={childrenRef}>
        {children}
      </div>
      <button ref={bottomAnchor} type="button" className="ds-focus-trap__button" aria-hidden="true" />
    </div>
  );
}
