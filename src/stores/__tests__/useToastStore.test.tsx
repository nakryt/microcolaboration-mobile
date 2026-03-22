import { act, renderHook } from '@testing-library/react-native';
import { useToastStore, useToast } from '@/stores/useToastStore';

// Reset store state and module-level ID counter between tests
beforeEach(() => {
  useToastStore.setState({ toasts: [], timers: {} });
  jest.useFakeTimers();
});

afterEach(() => {
  jest.runOnlyPendingTimers();
  jest.useRealTimers();
});

describe('useToastStore', () => {
  describe('show', () => {
    it('adds a toast to the store', () => {
      const { result } = renderHook(() => useToastStore());

      act(() => {
        result.current.show('Hello world');
      });

      expect(result.current.toasts).toHaveLength(1);
      expect(result.current.toasts[0]?.message).toBe('Hello world');
    });

    it('defaults type to "info" when no type is provided', () => {
      const { result } = renderHook(() => useToastStore());

      act(() => {
        result.current.show('Info message');
      });

      expect(result.current.toasts[0]?.type).toBe('info');
    });

    it('assigns the provided type to the toast', () => {
      const { result } = renderHook(() => useToastStore());

      act(() => {
        result.current.show('Success!', 'success');
      });

      expect(result.current.toasts[0]?.type).toBe('success');
    });

    it('trims whitespace from the message', () => {
      const { result } = renderHook(() => useToastStore());

      act(() => {
        result.current.show('  padded message  ');
      });

      expect(result.current.toasts[0]?.message).toBe('padded message');
    });

    it('truncates messages longer than 200 characters', () => {
      const { result } = renderHook(() => useToastStore());
      const longMessage = 'a'.repeat(250);

      act(() => {
        result.current.show(longMessage);
      });

      expect(result.current.toasts[0]?.message).toHaveLength(200);
      expect(result.current.toasts[0]?.message).toBe('a'.repeat(200));
    });

    it('does not truncate messages exactly at 200 characters', () => {
      const { result } = renderHook(() => useToastStore());
      const exactMessage = 'b'.repeat(200);

      act(() => {
        result.current.show(exactMessage);
      });

      expect(result.current.toasts[0]?.message).toHaveLength(200);
    });

    it('allows multiple toasts to coexist', () => {
      const { result } = renderHook(() => useToastStore());

      act(() => {
        result.current.show('First', 'info');
        result.current.show('Second', 'success');
        result.current.show('Third', 'error');
      });

      expect(result.current.toasts).toHaveLength(3);
    });

    it('assigns unique ids to each toast', () => {
      const { result } = renderHook(() => useToastStore());

      act(() => {
        result.current.show('First');
        result.current.show('Second');
      });

      const ids = result.current.toasts.map((t) => t.id);
      expect(new Set(ids).size).toBe(2);
    });

    it('auto-dismisses after 3000ms', () => {
      const { result } = renderHook(() => useToastStore());

      act(() => {
        result.current.show('Temporary');
      });

      expect(result.current.toasts).toHaveLength(1);

      act(() => {
        jest.advanceTimersByTime(3000);
      });

      expect(result.current.toasts).toHaveLength(0);
    });

    it('does not auto-dismiss before 3000ms', () => {
      const { result } = renderHook(() => useToastStore());

      act(() => {
        result.current.show('Temporary');
      });

      act(() => {
        jest.advanceTimersByTime(2999);
      });

      expect(result.current.toasts).toHaveLength(1);
    });
  });

  describe('dismiss', () => {
    it('removes a toast by id', () => {
      const { result } = renderHook(() => useToastStore());

      act(() => {
        result.current.show('Toast to dismiss');
      });

      const id = result.current.toasts[0]!.id;

      act(() => {
        result.current.dismiss(id);
      });

      expect(result.current.toasts).toHaveLength(0);
    });

    it('removes the correct toast when multiple are present', () => {
      const { result } = renderHook(() => useToastStore());

      act(() => {
        result.current.show('First');
        result.current.show('Second');
      });

      const firstId = result.current.toasts[0]!.id;

      act(() => {
        result.current.dismiss(firstId);
      });

      expect(result.current.toasts).toHaveLength(1);
      expect(result.current.toasts[0]?.message).toBe('Second');
    });

    it('clears the timer so auto-dismiss does not fire after manual dismiss', () => {
      const { result } = renderHook(() => useToastStore());

      act(() => {
        result.current.show('Will be dismissed early');
      });

      const id = result.current.toasts[0]!.id;

      act(() => {
        result.current.dismiss(id);
      });

      // Advancing past auto-dismiss threshold should not throw or re-add toast
      act(() => {
        jest.advanceTimersByTime(5000);
      });

      expect(result.current.toasts).toHaveLength(0);
    });

    it('removes the timer entry from the timers record after dismiss', () => {
      const { result } = renderHook(() => useToastStore());

      act(() => {
        result.current.show('Check timer cleanup');
      });

      const id = result.current.toasts[0]!.id;

      act(() => {
        result.current.dismiss(id);
      });

      expect(result.current.timers).not.toHaveProperty(id);
    });

    it('is a no-op when called with an unknown id', () => {
      const { result } = renderHook(() => useToastStore());

      act(() => {
        result.current.show('Existing toast');
      });

      expect(() => {
        act(() => {
          result.current.dismiss('non-existent-id');
        });
      }).not.toThrow();

      expect(result.current.toasts).toHaveLength(1);
    });
  });
});

describe('useToast', () => {
  it('returns show and dismiss functions', () => {
    const { result } = renderHook(() => useToast());

    expect(typeof result.current.show).toBe('function');
    expect(typeof result.current.dismiss).toBe('function');
  });

  it('show from useToast adds a toast to the store', () => {
    const { result: toastHook } = renderHook(() => useToast());
    const { result: storeHook } = renderHook(() => useToastStore());

    act(() => {
      toastHook.current.show('From useToast', 'error');
    });

    expect(storeHook.current.toasts).toHaveLength(1);
    expect(storeHook.current.toasts[0]?.message).toBe('From useToast');
    expect(storeHook.current.toasts[0]?.type).toBe('error');
  });

  it('dismiss from useToast removes the correct toast from the store', () => {
    const { result: toastHook } = renderHook(() => useToast());
    const { result: storeHook } = renderHook(() => useToastStore());

    act(() => {
      toastHook.current.show('To be dismissed');
    });

    const id = storeHook.current.toasts[0]!.id;

    act(() => {
      toastHook.current.dismiss(id);
    });

    expect(storeHook.current.toasts).toHaveLength(0);
  });
});
