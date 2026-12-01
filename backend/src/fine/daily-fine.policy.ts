import { FineContext } from './fine-context.js';
import { FinePolicy } from './fine-policy.js';

export class DailyFinePolicy implements FinePolicy {
  constructor(private readonly dailyRate: number) {}

  calculate({ overdueDays }: FineContext): number {
    return overdueDays * this.dailyRate;
  }
}
