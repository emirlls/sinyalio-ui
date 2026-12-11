import { describe, expect, it } from 'vitest';
import { AreaType, type Area } from '../types';
import { pickerLists } from './pickerLists';

const area = (type: AreaType, id: string, parentId: string | null, cityId: string | null): Area => ({
  id,
  parentId,
  cityId,
  type,
  name: id,
  displayPath: id,
  latitude: null,
  longitude: null,
  bounds: null,
});

describe('pickerLists', () => {
  it('opens a city with no district chosen', () => {
    expect(pickerLists(area(AreaType.City, 'city', null, 'city'))).toEqual({
      cityId: 'city',
      districtId: null,
    });
  });

  it('opens a district inside its city', () => {
    expect(pickerLists(area(AreaType.District, 'district', 'city', 'city'))).toEqual({
      cityId: 'city',
      districtId: 'district',
    });
  });

  it('opens a neighbourhood found by search inside its city and district', () => {
    expect(pickerLists(area(AreaType.Neighborhood, 'hood', 'district', 'city'))).toEqual({
      cityId: 'city',
      districtId: 'district',
    });
  });

  it('leaves the lists alone when nothing is chosen', () => {
    expect(pickerLists(null)).toBeNull();
  });
});
