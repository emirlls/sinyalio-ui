import { MapPin, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { Button } from '@/shared/ui/Button';
import { Field, Select } from '@/shared/ui/Form';
import { SearchField } from '@/shared/ui/SearchField';
import { useAreaChildren, useAreaSearch, useCities } from '../queries';
import { AREA_SEARCH_MIN_LENGTH, AreaType, type Area } from '../types';

interface AreaPickerProps {
  value: Area | null;
  onChange: (area: Area | null) => void;
  /** City the step-by-step lists start in (the user's preferred city). */
  initialCityId?: string | null;
}

const SEARCH_RESULT_LIMIT = 8;

/**
 * Chooses a city, district or neighbourhood: by typing part of its name, or step by step through the city, district
 * and neighbourhood lists. The deepest area chosen is the value.
 */
export function AreaPicker({ value, onChange, initialCityId = null }: AreaPickerProps) {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const [cityId, setCityId] = useState<string | null>(initialCityId);
  const [districtId, setDistrictId] = useState<string | null>(null);
  const search = useAreaSearch(useDebouncedValue(text));
  const cities = useCities();
  const districts = useAreaChildren(cityId, cityId !== null);
  const neighborhoods = useAreaChildren(districtId, districtId !== null);

  const choose = (area: Area | null) => {
    onChange(area);
    if (area?.type === AreaType.City) {
      setCityId(area.id);
      setDistrictId(null);
    } else if (area?.type === AreaType.District) {
      setCityId(area.parentId);
      setDistrictId(area.id);
    }
  };

  const pickFrom = (list: Area[] | undefined, id: string, parent: Area | null) =>
    choose(list?.find((a) => a.id === id) ?? parent);

  const city = cities.data?.find((c) => c.id === cityId) ?? null;
  const district = districts.data?.find((d) => d.id === districtId) ?? null;
  const showResults = text.trim().length >= AREA_SEARCH_MIN_LENGTH;

  return (
    <div className="space-y-4">
      <div className="relative">
        <SearchField value={text} onChange={setText} placeholder={t('areas.search')} />
        {showResults && (
          <ul
            className="mt-2 max-h-72 overflow-auto rounded-xl border border-border bg-surface"
            role="listbox"
          >
            {search.data?.length === 0 && (
              <li className="px-4 py-3 text-sm text-muted">{t('areas.noResults')}</li>
            )}
            {search.data?.slice(0, SEARCH_RESULT_LIMIT).map((area) => (
              <li key={area.id} role="option" aria-selected={value?.id === area.id}>
                <button
                  type="button"
                  className="flex w-full items-start gap-2 px-4 py-2.5 text-left text-sm hover:bg-surface-muted"
                  onClick={() => {
                    choose(area);
                    setText('');
                  }}
                >
                  <MapPin className="mt-0.5 size-4 shrink-0 text-subtle" />
                  <span>{area.displayPath}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t('areas.city')}>
          <Select
            value={cityId ?? ''}
            disabled={cities.isPending}
            onChange={(e) => {
              setDistrictId(null);
              setCityId(e.target.value || null);
              pickFrom(cities.data, e.target.value, null);
            }}
          >
            <option value="">{t('areas.chooseCity')}</option>
            {cities.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t('areas.district')}>
          <Select
            value={districtId ?? ''}
            disabled={!cityId || districts.isPending}
            onChange={(e) => {
              setDistrictId(e.target.value || null);
              pickFrom(districts.data, e.target.value, city);
            }}
          >
            <option value="">{t('areas.chooseDistrict')}</option>
            {districts.data?.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t('areas.neighborhood')}>
          <Select
            value={value?.type === AreaType.Neighborhood && value.parentId === districtId ? value.id : ''}
            disabled={!districtId || neighborhoods.isPending}
            onChange={(e) => pickFrom(neighborhoods.data, e.target.value, district)}
          >
            <option value="">{t('areas.chooseNeighborhood')}</option>
            {neighborhoods.data?.map((n) => (
              <option key={n.id} value={n.id}>
                {n.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      {value && (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-primary-soft px-4 py-3 text-sm">
          <span>
            <span className="text-muted">{t('areas.selected')} </span>
            <span className="font-medium text-foreground">{value.displayPath}</span>
          </span>
          <Button variant="ghost" size="sm" onClick={() => choose(null)} aria-label={t('areas.clear')}>
            <X className="size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
