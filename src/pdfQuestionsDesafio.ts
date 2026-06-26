import { Question } from './types';

export const PDF_QUESTIONS_DESAFIO: Question[] = [
  {
    id: 'desafio_001',
    subject: 'Desafio',
    category: 'Música',
    text: 'A Palavra Cantada: O mediador diz uma palavra comum (ex: "amor", "sol", "casa"). O aluno deve cantar pelo menos 5 segundos de uma música que contenha essa palavra.',
    correctAnswer: 'Cantar pelo menos 5 segundos de uma música com a palavra escolhida.',
    difficulty: 'Fácil',
    points: 30
  },
  {
    id: 'desafio_002',
    subject: 'Desafio',
    category: 'Mímica',
    text: 'Profissão Maluca: O aluno deve representar uma profissão usando apenas mímica, enquanto os colegas de equipe tentam adivinhar.',
    correctAnswer: 'A equipe deve adivinhar corretamente a profissão representada pelo ator.',
    difficulty: 'Médio',
    points: 30
  },
  {
    id: 'desafio_003',
    subject: 'Desafio',
    category: 'Raciocínio Rápido',
    text: 'Soletrando ao Contrário: O aluno deve soletrar uma palavra simples (ex: "BOLA", "ESCOLA") de trás para frente.',
    correctAnswer: 'Soletrar a palavra sorteada de trás para frente corretamente.',
    difficulty: 'Difícil',
    points: 30
  }
];
