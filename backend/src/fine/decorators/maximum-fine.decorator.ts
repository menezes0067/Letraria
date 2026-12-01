import { FineContext } from '../fine-context.js';
import { FinePolicy } from '../fine-policy.js';
import { FinePolicyDecorator } from '../fine-policy.decorator.js';

export class MaximumFineDecorator extends FinePolicyDecorator {
  constructor(
    policy: FinePolicy,
    private readonly maxFine: number,
  ) {
    super(policy);
  }

  calculate(context: FineContext): number {
    return Math.min(this.policy.calculate(context), this.maxFine);
  }
}
