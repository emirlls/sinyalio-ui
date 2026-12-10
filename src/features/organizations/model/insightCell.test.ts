import { describe, expect, it } from 'vitest';
import { busiestCell, cellShade } from './insightCell';

const shown = (signalCount: number) => ({ signalCount, suppressed: false });
const hidden = { signalCount: null, suppressed: true };

describe('trend cells', () => {
  it('shades a cell by its share of the busiest one', () => {
    const max = busiestCell([[shown(2), hidden], [shown(4)]]);
    expect(max).toBe(4);
    expect(cellShade(shown(2), max)).toBe(0.5);
  });

  it('never shades a suppressed or empty cell', () => {
    expect(cellShade(hidden, 4)).toBe(0);
    expect(cellShade(shown(0), 4)).toBe(0);
    expect(busiestCell([])).toBe(0);
  });
});
