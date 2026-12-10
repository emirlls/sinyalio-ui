import { describe, expect, it } from 'vitest';
import type { CategoryMatching } from '../matching';
import { inTreeOrder } from './matchingOrder';

const row = (id: string, parentId: string | null = null) => ({ id, parentId }) as CategoryMatching;

describe('inTreeOrder', () => {
  it('puts each subcategory right under its category, keeping the given order', () => {
    const rows = [row('lamp', 'infra'), row('roads'), row('pothole', 'roads'), row('infra')];
    expect(inTreeOrder(rows).map((r) => r.id)).toEqual(['roads', 'pothole', 'infra', 'lamp']);
  });
});
