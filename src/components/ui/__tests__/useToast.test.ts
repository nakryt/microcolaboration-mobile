import { useToastStore } from '@/stores/useToastStore';

describe('useToastStore', () => {
  beforeEach(() => {
    useToastStore.setState({ toasts: [] });
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('show() adds a toast to the store', () => {
    useToastStore.getState().show('Hello world', 'success');
    const { toasts } = useToastStore.getState();
    expect(toasts).toHaveLength(1);
    expect(toasts[0].message).toBe('Hello world');
    expect(toasts[0].type).toBe('success');
    expect(toasts[0].id).toBeDefined();
  });

  it('dismiss() removes toast by id', () => {
    useToastStore.getState().show('To be dismissed', 'info');
    const { toasts } = useToastStore.getState();
    const id = toasts[0].id;
    useToastStore.getState().dismiss(id);
    expect(useToastStore.getState().toasts).toHaveLength(0);
  });

  it('show() auto-dismisses after 3000ms', () => {
    useToastStore.getState().show('Auto dismiss', 'error');
    expect(useToastStore.getState().toasts).toHaveLength(1);
    jest.advanceTimersByTime(3000);
    expect(useToastStore.getState().toasts).toHaveLength(0);
  });
});
