import { DailyFinePolicy } from './daily-fine.policy.js';
import { GracePeriodDecorator } from './decorators/grace-period.decorator.js';
import { MaximumFineDecorator } from './decorators/maximum-fine.decorator.js';
import { PhysicalBookOnlyDecorator } from './decorators/physical-book-only.decorator.js';
import { FinePolicy } from './fine-policy.js';
import { FINE_SETTINGS } from './fine.settings.js';

export function createFinePolicy(): FinePolicy {
  return new PhysicalBookOnlyDecorator(
    new MaximumFineDecorator(
      new GracePeriodDecorator(
        new DailyFinePolicy(FINE_SETTINGS.dailyRate),
        FINE_SETTINGS.graceDays,
      ),
      FINE_SETTINGS.maxFine,
    ),
  );
}
