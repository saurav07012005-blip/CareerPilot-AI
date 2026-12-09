import { APTITUDE_QUANT_BANK } from './aptitudeQuantBank.js';
import { APTITUDE_LOGICAL_BANK, APTITUDE_VERBAL_BANK } from './aptitudeLogicalVerbalBank.js';
import { APTITUDE_DI_BANK, APTITUDE_TECH_BANK } from './aptitudeDiTechBank.js';

export const APTITUDE_QUESTIONS_BANK = [
  ...APTITUDE_QUANT_BANK,
  ...APTITUDE_LOGICAL_BANK,
  ...APTITUDE_VERBAL_BANK,
  ...APTITUDE_DI_BANK,
  ...APTITUDE_TECH_BANK
];
