import React from 'react';
import { renderHook, act } from '@testing-library/react-native';
import { useDebounce } from '../useDebounce';

describe('useDebounce', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('returns initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('hello', 300));
    expect(result.current).toBe('hello');
  });

  it('does not update before delay elapses', () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 300), {
      initialProps: { value: 'initial' },
    });
    rerender({ value: 'updated' });
    act(() => { jest.advanceTimersByTime(200); });
    expect(result.current).toBe('initial');
  });

  it('updates after delay elapses', () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 300), {
      initialProps: { value: 'initial' },
    });
    rerender({ value: 'updated' });
    act(() => { jest.advanceTimersByTime(300); });
    expect(result.current).toBe('updated');
  });

  it('resets timer on rapid value changes', () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 300), {
      initialProps: { value: 'a' },
    });
    rerender({ value: 'b' });
    act(() => { jest.advanceTimersByTime(200); });
    rerender({ value: 'c' });
    act(() => { jest.advanceTimersByTime(200); });
    // only 400ms since 'b' but only 200ms since 'c' — still debouncing
    expect(result.current).toBe('a');
    act(() => { jest.advanceTimersByTime(100); });
    expect(result.current).toBe('c');
  });

  it('works with number values', () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 500), {
      initialProps: { value: 1 },
    });
    rerender({ value: 42 });
    act(() => { jest.advanceTimersByTime(500); });
    expect(result.current).toBe(42);
  });

  it('works with object values', () => {
    const obj = { name: 'test' };
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 100), {
      initialProps: { value: {} as { name?: string } },
    });
    rerender({ value: obj });
    act(() => { jest.advanceTimersByTime(100); });
    expect(result.current).toBe(obj);
  });
});
