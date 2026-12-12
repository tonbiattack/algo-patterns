import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useArrowKeys } from "./useArrowKeys";

function press(key: string, target: EventTarget = window) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true });
  target.dispatchEvent(event);
}

describe("矢印キーでお題を移動する", () => {
  it("→ と ← で next / prev を呼ぶ", () => {
    const next = vi.fn();
    const prev = vi.fn();
    renderHook(() => useArrowKeys({ next, prev }));
    press("ArrowRight");
    press("ArrowLeft");
    expect(next).toHaveBeenCalledTimes(1);
    expect(prev).toHaveBeenCalledTimes(1);
  });

  it("入力欄では動かさない", () => {
    const next = vi.fn();
    renderHook(() => useArrowKeys({ next }));
    const input = document.createElement("input");
    document.body.append(input);
    press("ArrowRight", input);
    input.remove();
    expect(next).not.toHaveBeenCalled();
  });

  it("修飾キー付きでは動かさない", () => {
    const next = vi.fn();
    renderHook(() => useArrowKeys({ next }));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", metaKey: true }));
    expect(next).not.toHaveBeenCalled();
  });
});
