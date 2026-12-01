import { FineContext } from './fine-context.js';

export const FINE_POLICY = Symbol('FINE_POLICY');

export interface FinePolicy {
  calculate(context: FineContext): number;
}
