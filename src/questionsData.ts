import { Question } from './types';
import { PDF_QUESTIONS_PART1 } from './pdfQuestionsDataPart1';
import { PDF_QUESTIONS_PART2 } from './pdfQuestionsDataPart2';
import { PDF_QUESTIONS_6TH_PART1 } from './pdfQuestions6thGradePart1';
import { PDF_QUESTIONS_6TH_PART2 } from './pdfQuestions6thGradePart2';
import { PDF_QUESTIONS_7TH_PART1 } from './pdfQuestions7thGradePart1';
import { PDF_QUESTIONS_7TH_PART2 } from './pdfQuestions7thGradePart2';
import { PDF_QUESTIONS_8TH_9TH_PART1 } from './pdfQuestions8th9thGradePart1';
import { PDF_QUESTIONS_8TH_9TH_PART2 } from './pdfQuestions8th9thGradePart2';
import { PDF_QUESTIONS_8TH_9TH_PART3 } from './pdfQuestions8th9thGradePart3';
import { PDF_QUESTIONS_DESAFIO } from './pdfQuestionsDesafio';

export const DEFAULT_QUESTIONS: Question[] = [
  ...PDF_QUESTIONS_PART1,
  ...PDF_QUESTIONS_PART2,
  ...PDF_QUESTIONS_6TH_PART1,
  ...PDF_QUESTIONS_6TH_PART2,
  ...PDF_QUESTIONS_7TH_PART1,
  ...PDF_QUESTIONS_7TH_PART2,
  ...PDF_QUESTIONS_8TH_9TH_PART1,
  ...PDF_QUESTIONS_8TH_9TH_PART2,
  ...PDF_QUESTIONS_8TH_9TH_PART3,
  ...PDF_QUESTIONS_DESAFIO
];

