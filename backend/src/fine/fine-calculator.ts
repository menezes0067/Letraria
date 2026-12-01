import { Inject, Injectable } from '@nestjs/common';

import {
  createFineContext,
  type FineCalculationInput,
} from './fine-context.js';
import { FINE_POLICY, type FinePolicy } from './fine-policy.js';
import type { IFineCalculator } from './ifine-calculator.js';

@Injectable()
export class FineCalculator implements IFineCalculator {
  constructor(@Inject(FINE_POLICY) private readonly policy: FinePolicy) {}

  calculate(input: FineCalculationInput): number {
    const value = this.policy.calculate(createFineContext(input));
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }
}
