import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDebouncedValue } from "./use-debounced-value";

describe("useDebouncedValue", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("devuelve el valor inicial sin esperar", () => {
    const { result } = renderHook(() => useDebouncedValue("examen", 300));
    expect(result.current).toBe("examen");
  });

  it("solo publica el último valor cuando se deja de escribir", () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 300), {
      initialProps: { value: "" },
    });
    rerender({ value: "c" });
    act(() => vi.advanceTimersByTime(200));
    rerender({ value: "ca" });
    act(() => vi.advanceTimersByTime(200));
    expect(result.current).toBe("");
    act(() => vi.advanceTimersByTime(100));
    expect(result.current).toBe("ca");
  });
});
