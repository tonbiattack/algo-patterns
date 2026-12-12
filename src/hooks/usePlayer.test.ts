import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { SPEEDS, SPEED_STORAGE_KEY, usePlayer } from "./usePlayer";

beforeEach(() => {
  window.localStorage.clear();
});

describe("再生速度", () => {
  it("細かい刻みを選べる", () => {
    for (const speed of [0.25, 0.75, 1.25, 1.5, 3]) expect(SPEEDS).toContain(speed);
  });

  it("選んだ速度を保存し、次の再生で引き継ぐ", () => {
    const first = renderHook(() => usePlayer(3));
    act(() => first.result.current.setSpeed(1.5));
    expect(window.localStorage.getItem(SPEED_STORAGE_KEY)).toBe("1.5");
    const second = renderHook(() => usePlayer(3));
    expect(second.result.current.speed).toBe(1.5);
  });

  it("保存値が壊れていたら 1 倍に戻す", () => {
    window.localStorage.setItem(SPEED_STORAGE_KEY, "99");
    const result = renderHook(() => usePlayer(3));
    expect(result.result.current.speed).toBe(1);
  });
});
