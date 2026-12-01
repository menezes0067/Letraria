import { Module } from '@nestjs/common';

import { createFinePolicy } from './create-fine-policy.js';
import { FineCalculator } from './fine-calculator.js';
import { FINE_POLICY } from './fine-policy.js';
import { FINE_CALCULATOR } from './ifine-calculator.js';

@Module({
  providers: [
    FineCalculator,
    {
      provide: FINE_CALCULATOR,
      useExisting: FineCalculator,
    },
    {
      provide: FINE_POLICY,
      useFactory: createFinePolicy,
    },
  ],
  exports: [FINE_CALCULATOR],
})
export class FineModule {}
