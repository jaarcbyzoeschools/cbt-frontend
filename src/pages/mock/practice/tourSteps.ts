// The guided tour of the exam screen, shown on a candidate's first practice.
import type { TourStep } from '../../../components/tour/GuidedTour';

export const PRACTICE_TOUR: readonly TourStep[] = [
  { title: 'Welcome to the practice round',
    text: 'This screen works exactly like the real JAMB mock, but nothing here counts. Let\'s look around before you start.' },
  { target: 'timer', title: 'Your time',
    text: 'This shows how much time is left. When it reaches zero, your answers are submitted by themselves, so keep an eye on it.' },
  { target: 'subjects', title: 'Subjects',
    text: 'In the real mock you will see your four subjects here. Click a subject to move to it. Each one shows how many questions you have answered.' },
  { target: 'question', title: 'The question',
    text: 'Read the question here. Some questions have a passage or a picture with them.' },
  { target: 'options', title: 'Choose an answer',
    text: 'Click A, B, C or D to choose. You can change your answer any time before you submit. You can also press the A, B, C or D key.' },
  { target: 'flag', title: 'Not sure? Flag it',
    text: 'Flag a question you want to come back to. It turns yellow in the question list so you can find it again.' },
  { target: 'move', title: 'Previous and next',
    text: 'Move one question back or forward. The keys P (previous) and N (next) do the same.' },
  { target: 'grid', title: 'Jump to any question',
    text: 'Click a number to go straight to that question. Green means answered, yellow means flagged, white means not answered yet.' },
  { target: 'calculator', title: 'Calculator',
    text: 'Subjects like Mathematics and Physics have a calculator here.' },
  { target: 'submit', title: 'Submit',
    text: 'When you have finished, click Submit and confirm. In the real mock you cannot change anything after you submit, so check your answers first.' },
  { title: 'You are ready',
    text: 'Now answer the practice questions. At the end you will see your score and the right answers. You can practise as many times as you like.' },
];
