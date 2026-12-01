import { BookFormat } from '../../books/book.entity.js';
import { FineContext } from '../fine-context.js';
import { FinePolicy } from '../fine-policy.js';
import { FinePolicyDecorator } from '../fine-policy.decorator.js';

export class PhysicalBookOnlyDecorator extends FinePolicyDecorator {
  constructor(policy: FinePolicy) {
    super(policy);
  }

  calculate(context: FineContext): number {
    if (context.bookFormat !== BookFormat.FISIC) {
      return 0;
    }

    return this.policy.calculate(context);
  }
}
