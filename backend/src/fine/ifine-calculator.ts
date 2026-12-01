import type { FineCalculationInput } from './fine-context.js';

export const FINE_CALCULATOR = Symbol('FINE_CALCULATOR');

export interface IFineCalculator {
  calculate(input: FineCalculationInput): number;
}
