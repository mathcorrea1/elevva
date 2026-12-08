import { useEffect, useState } from 'react';
import { View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Copy, Card, Action, Notice } from '@/shared/ui';
import { Badge, Pills, Mascot } from '@/shared/ui/learning';
import { PresentationRequest } from './PresentationRequest';
import { useServerInfo } from '@/shared/http/capabilities';
import { Activity } from '@/features/lessons/Activity';
import { Reading } from '@/features/accessibility/Reading';
import { useEntryIntent } from '@/features/onboarding/EntryIntent';
import type { Question, ResponseValue } from '@/features/lessons/types';

const question: Question = {
  id: 'public-demo-letter',
  kind: 'single',
  prompt: 'Encontre a letra A.',
  instruction: 'Escolha uma opção e confirme.',
  skill: 'Exemplo de interação',
  image: null,
  options: [
    { id: 'b', text: 'B' },
    { id: 'a', text: 'A' },
    { id: 'm', text: 'M' },
  ],
  targets: [],
  required: false,
  reading_allowed: true,
  normalization: {
    ignore_case: true,
    ignore_accents: false,
    collapse_spaces: true,
    unmatched: 'human_review',
  },
  feedback_correct: 'Você encontrou!',
  feedback_incorrect: 'Observe e tente novamente.',
  hint: '',
  allow_retry: true,
  max_attempts: null,
};
export function DemoTour() {
  const server = useServerInfo();
  const canRequest = !!server?.capabilities?.presentation_requests;
  const { choose } = useEntryIntent();
  const [tab, setTab] = useState('student');
  const [value, setValue] = useState<ResponseValue>(null);
  const [completed, setCompleted] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [implementation, setImplementation] = useState(false);
  useEffect(() => {
    void AsyncStorage.getItem('eleva.public-demo.completed.v1')
      .then((v) => setCompleted(v === 'done'))
      .catch(() => undefined);
  }, []);
  return (
    <View style={{ gap: 16 }}>
      <Badge text="PARA ESCOLAS E SECRETARIAS" />
      <Copy heading>Leve o Elevva para a sua rede.</Copy>
      {canRequest ? (
        <Action title="Solicitar uma apresentação" onPress={() => setImplementation(true)} />
      ) : (
        <Copy muted>
          {server
            ? 'O envio de solicitações ainda não está disponível neste servidor.'
            : 'Conectando…'}
        </Copy>
      )}
      <Copy heading>Ou faça uma visita agora</Copy>
      <Copy muted>Exemplos ilustrativos, sem acessar contas, escolas ou estudantes reais.</Copy>
      <Pills
        value={tab}
        onChange={setTab}
        options={[
          { value: 'student', label: 'Aprender' },
          { value: 'teacher', label: 'Ensinar' },
          { value: 'manager', label: 'Gerir' },
        ]}
      />
      {tab === 'student' && (
        <Card>
          <Mascot size={90} />
          <Copy heading>{question.prompt}</Copy>
          <Reading text={question.prompt + ' ' + question.instruction} />
          <Activity question={question} value={value} onChange={setValue} />
          <Action
            title="Confirmar descoberta"
            disabled={!value}
            onPress={() => {
              const correct = value === 'a';
              setFeedback(correct ? question.feedback_correct : question.feedback_incorrect);
              if (correct) {
                setCompleted(true);
                void AsyncStorage.setItem('eleva.public-demo.completed.v1', 'done');
              }
            }}
          />
          {!!feedback && <Notice text={feedback} />}
          {completed && <Badge text="EXEMPLO CONCLUÍDO NESTE APARELHO" />}
          <Copy muted size="caption">
            Esta experiência fica apenas no aparelho. Não é avaliação, nível ou relatório de um
            estudante.
          </Copy>
          <Action secondary title="Começar em família" onPress={() => choose('guardian')} />
        </Card>
      )}
      {tab === 'teacher' && (
        <Card>
          <Copy heading>Da ideia à aula, com revisão.</Copy>
          <Copy>1. Escolha um objetivo e monte as telas, manualmente ou com apoio da IA.</Copy>
          <Copy>2. Revise conteúdo, respostas e apoios antes de disponibilizar.</Copy>
          <Copy>
            3. Atribua a estudantes ou turmas autorizadas e acompanhe as mesmas evidências nos
            relatórios.
          </Copy>
          <Notice text="Esta visita explica o fluxo. Não gerou uma aula ou análise de IA." />
          <Action title="Entrar para criar uma aula" onPress={() => choose('teacher')} />
        </Card>
      )}
      {tab === 'manager' && (
        <Card>
          <Copy heading>Uma instituição. Muitos caminhos.</Copy>
          <Copy>
            Organize escolas, turmas e equipe. Professores acompanham os estudantes autorizados; a
            gestão consulta seu contexto institucional.
          </Copy>
          <Copy muted>
            O compartilhamento de uma aula não compartilha dados pessoais de estudantes.
          </Copy>
          <Action
            secondary
            title="Entrar com meu vínculo de gestão"
            onPress={() => choose('manager')}
          />
        </Card>
      )}
      <Copy muted size="caption">
        Conteúdos de demonstração aguardam revisão pedagógica para uso real. Adaptações de acesso
        não dependem de diagnóstico.
      </Copy>
      <PresentationRequest visible={implementation} close={() => setImplementation(false)} />
    </View>
  );
}
