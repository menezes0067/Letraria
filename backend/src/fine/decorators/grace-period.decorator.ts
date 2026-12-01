import { FineContext } from '../fine-context.js';
import { FinePolicy } from '../fine-policy.js';
import { FinePolicyDecorator } from '../fine-policy.decorator.js';

export class GracePeriodDecorator extends FinePolicyDecorator {
  constructor(
    policy: FinePolicy,
    private readonly graceDays: number,
  ) {
    super(policy);
  }

  calculate(context: FineContext): number {
    return this.policy.calculate({
      ...context,
      overdueDays: Math.max(0, context.overdueDays - this.graceDays),
    });
  }
}
