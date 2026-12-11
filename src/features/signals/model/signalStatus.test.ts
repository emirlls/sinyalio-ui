import { describe, expect, it } from 'vitest';
import { en } from '@/shared/i18n/locales/en';
import { tr } from '@/shared/i18n/locales/tr';
import { SignalStatus } from '../types';
import { signalStatusView, statusesFor } from './signalStatus';

describe('signal status', () => {
  it('has a label and a tone for every status in both languages', () => {
    for (const status of Object.values(SignalStatus)) {
      const view = signalStatusView(status);
      expect(tr.signals.status[view.key]).toBeTruthy();
      expect(en.signals.status[view.key]).toBeTruthy();
      expect(view.tone).toBeTruthy();
    }
  });

  it('turns the open / resolved / all filter into the statuses the API takes', () => {
    expect(statusesFor('open')).toEqual([
      SignalStatus.Emerging,
      SignalStatus.Active,
      SignalStatus.Stabilizing,
    ]);
    expect(statusesFor('resolved')).toEqual([SignalStatus.Resolved, SignalStatus.Monitoring]);
    expect(statusesFor('all')).toBeUndefined();
  });
});
