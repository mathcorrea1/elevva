import { useState } from 'react';
import { View } from 'react-native';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { Action, Copy, Notice } from '@/shared/ui';

export type Doubt = { question_id: string; title: string; message: string };

/** Short summary of the answer keys to check; every warning stays one tap away. */
export function AnswerDoubts({ doubts }: { doubts: Doubt[] }) {
  const [open, setOpen] = useState(false);
  if (!doubts.length) return null;
  const questions = new Map<string, { title: string; messages: string[] }>();
  for (const doubt of doubts) {
    const entry = questions.get(doubt.question_id) || { title: doubt.title, messages: [] };
    entry.messages.push(doubt.message);
    questions.set(doubt.question_id, entry);
  }
  return (
    <View style={{ gap: 10 }}>
      <Notice
        error
        text={
          questions.size === 1
            ? 'Revise o gabarito de 1 questão antes de usar.'
            : `Revise o gabarito de ${questions.size} questões antes de usar.`
        }
      />
      <Action
        quiet
        icon={open ? ChevronUp : ChevronDown}
        title={open ? 'Ocultar alertas' : `Ver os alertas (${doubts.length})`}
        onPress={() => setOpen((value) => !value)}
      />
      {open &&
        Array.from(questions, ([id, question]) => (
          <View key={id} style={{ gap: 4 }}>
            <Copy>{question.title}</Copy>
            {question.messages.map((message, index) => (
              <Copy key={index} size="caption">
                • {message}
              </Copy>
            ))}
          </View>
        ))}
    </View>
  );
}
