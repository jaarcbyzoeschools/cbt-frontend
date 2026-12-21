// What goes inside an option button: text (with maths) and/or a picture.
import React from 'react';
import type { AnswerOption, Question } from '../../types/exam';
import { RichText } from './RichText';
import { QuestionPicture } from './QuestionPicture';

export function optionImage(q: Question, label: AnswerOption): string | null {
  switch (label) {
    case 'A': return q.option_a_image ?? null;
    case 'B': return q.option_b_image ?? null;
    case 'C': return q.option_c_image ?? null;
    case 'D': return q.option_d_image ?? null;
  }
}

interface Props {
  readonly text     : string;
  readonly image    : string | null;
  readonly label    : AnswerOption;
  readonly className?: string;
}

export function OptionBody({ text, image, label, className = '' }: Props): React.JSX.Element {
  return (
    <span className={`flex flex-col gap-2 items-start ${className}`}>
      {text !== '' && <RichText text={text} />}
      <QuestionPicture src={image} alt={`Option ${label}`} small />
    </span>
  );
}
