import { act, renderHook } from '@testing-library/react-native';
import { useDebounce } from '../src/features/sports/hooks/useDebounce';

describe('useDebounce hook', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('returns the initial value immediately', async () => {
    const { result } = await renderHook(() => useDebounce('Sri Lanka', 400));
    expect(result.current).toBe('Sri Lanka');
  });

  it('delays updating until typing stops for the full delay duration', async () => {
    const { result, rerender } = await renderHook(
      ({ value }: { value: string }) => useDebounce(value, 400),
      { initialProps: { value: '' } },
    );

    await rerender({ value: 'C' });
    await act(async () => {
      jest.advanceTimersByTime(200);
    });
    expect(result.current).toBe('');

    await rerender({ value: 'Co' });
    await act(async () => {
      jest.advanceTimersByTime(200);
    });
    expect(result.current).toBe('');

    await rerender({ value: 'Colombo' });
    await act(async () => {
      jest.advanceTimersByTime(399);
    });
    expect(result.current).toBe('');

    await act(async () => {
      jest.advanceTimersByTime(1);
    });
    expect(result.current).toBe('Colombo');
  });
});
