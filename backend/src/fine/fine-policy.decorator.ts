import { FineContext } from './fine-context.js';
import { FinePolicy } from './fine-policy.js';

export abstract class FinePolicyDecorator implements FinePolicy {
  protected constructor(protected readonly policy: FinePolicy) {}

  abstract calculate(context: FineContext): number;
}
