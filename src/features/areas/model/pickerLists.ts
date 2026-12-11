import { AreaType, type Area } from '../types';

/** Which city and district lists a picker shows for a chosen area. */
export interface PickerLists {
  cityId: string | null;
  districtId: string | null;
}

/** The lists that hold `area`, so its own select shows it; null keeps the lists as they are. */
export function pickerLists(area: Area | null): PickerLists | null {
  switch (area?.type) {
    case AreaType.City:
      return { cityId: area.id, districtId: null };
    case AreaType.District:
      return { cityId: area.cityId ?? area.parentId, districtId: area.id };
    case AreaType.Neighborhood:
      return { cityId: area.cityId, districtId: area.parentId };
    default:
      return null;
  }
}
