// The question itself: text (with maths) and its picture.
import React from 'react';
import type { Question } from '../../types/exam';
import { RichText } from './RichText';
import { QuestionPicture } from './QuestionPicture';

export function QuestionStem({ question, className = '' }: { readonly question: Question; readonly className?: string }): React.JSX.Element {
  return (
    <div className="space-y-3">
      {question.question_text && <p className={className}><RichText text={question.question_text} /></p>}
      <QuestionPicture src={question.image_url} alt="Question diagram" />
    </div>
  );
}
