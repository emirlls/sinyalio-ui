import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CountUp } from './CountUp';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const preferReducedMotion = (reduced: boolean) => {
  window.matchMedia = ((query: string) => ({
    matches: reduced && query.includes('reduce'),
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  })) as unknown as typeof window.matchMedia;
};

describe('CountUp', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.useRealTimers();
  });

  it('shows the final value at once under reduced motion', () => {
    preferReducedMotion(true);

    act(() => root.render(<CountUp value={42} />));

    expect(container.textContent).toBe('42');
  });

  it('animates towards a new value', () => {
    preferReducedMotion(false);
    act(() => root.render(<CountUp value={0} durationMs={600} />));

    act(() => root.render(<CountUp value={100} durationMs={600} />));
    act(() => vi.advanceTimersByTime(150));
    const midway = Number(container.textContent);
    act(() => vi.advanceTimersByTime(600));

    expect(midway).toBeGreaterThan(0);
    expect(midway).toBeLessThan(100);
    expect(container.textContent).toBe('100');
  });
});
