// What goes inside an option button: text (with maths) and/or a picture.
import React from 'react';
import type { AnswerOption } from '../../types/exam';
import { RichText } from './RichText';
import { QuestionPicture } from './QuestionPicture';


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
