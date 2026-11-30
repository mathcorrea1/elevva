import { useEffect, useState } from 'react';
import { Platform, Share } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Copy, Card, Action, Notice } from '@/shared/ui';
import { Badge, Pills, Mascot } from '@/shared/ui/learning';
import { Sheet } from '@/shared/ui/Sheet';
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
const proposal =
  'Quero conhecer uma implantação do Elevva na minha instituição. Gostaria de uma demonstração das jornadas de gestão, professores e estudantes, acessibilidade e apoio de IA, com configuração de escolas, turmas e vínculos autorizados.';
export function DemoTour() {
  const { choose } = useEntryIntent();
  const [tab, setTab] = useState('student');
  const [value, setValue] = useState<ResponseValue>(null);
  const [completed, setCompleted] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [implementation, setImplementation] = useState(false);
  const [sharing, setSharing] = useState('');
  useEffect(() => {
    void AsyncStorage.getItem('eleva.public-demo.completed.v1')
      .then((v) => setCompleted(v === 'done'))
      .catch(() => undefined);
  }, []);
  async function share() {
    try {
      if (Platform.OS === 'web' && navigator.clipboard) {
        await navigator.clipboard.writeText(proposal);
        setSharing('Texto copiado. Compartilhe com a equipe que está apresentando o Elevva.');
      } else await Share.share({ title: 'Conhecer uma implantação do Elevva', message: proposal });
    } catch {
      setSharing(
        'Não foi possível compartilhar. Você pode conversar com a equipe da apresentação.',
      );
    }
  }
  return (
    <>
      <Badge text="VISITA DEMONSTRATIVA" />
      <Copy heading>Conheça seu próximo caminho.</Copy>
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
          <Action title="Como funciona a implantação" onPress={() => setImplementation(true)} />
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
      <Sheet
        visible={implementation}
        title="Conhecer, preparar e acompanhar"
        close={() => setImplementation(false)}
      >
        <Copy>1. A instituição conhece o produto e define seu contexto de utilização.</Copy>
        <Copy>2. A equipe prepara escolas, turmas e usuários com uma importação validada.</Copy>
        <Copy>
          3. São concedidos vínculos explícitos, sem acesso automático a outras escolas ou
          estudantes.
        </Copy>
        <Copy>
          4. A equipe revisa conteúdo, acessibilidade e a demonstração com dados fictícios antes de
          liberar uso real.
        </Copy>
        <Action title="Preparar pedido de demonstração" onPress={() => void share()} />
        {!!sharing && <Notice text={sharing} />}
        <Copy muted size="caption">
          A ação prepara um texto para você compartilhar. Nenhuma mensagem é enviada automaticamente
          e não há contratação neste aplicativo.
        </Copy>
      </Sheet>
    </>
  );
}
