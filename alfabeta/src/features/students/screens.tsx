import React, { useState } from 'react';
import {
  BookOpen,
  FileText,
  History,
  Sparkles,
  ClipboardList,
  MessageSquare,
  Users,
  Route,
  HeartHandshake,
  Pencil,
} from 'lucide-react-native';
import { Page, Card, Copy, Action, Field, Notice } from '@/shared/ui';
import type { Student, Report } from '@/shared/contracts';
import { useResource, useCommand } from '@/shared/data/hooks';
import { StudentProfile } from './StudentProfile';
import { AttentionCard } from './AttentionCard';
import { levelLabel } from '@/features/assessments/levels';
import type { ScreenProps as Props } from '@/app/routes';
import { LoadState, SaveState } from '@/shared/ui/ResourceState';
import { Sheet } from '@/shared/ui/Sheet';
import { Badge, MenuRow, SegmentedTabs } from '@/shared/ui/learning';
import { ScreenTitle, Metrics } from '@/shared/ui/presentation';
import { LearnerAccessCard } from '@/features/learners/AccessCard';

type Grant = {
  id: string;
  adult_id: string;
  display_name?: string;
  role: string;
  active: boolean;
  can_view_care: boolean;
};
/** Adults arrive to follow up, so records come first; supervised activity is one tap away. */
export function StudentScreen({ route, navigation }: Props<'Student'>) {
  const initial = route.params.student;
  const resource = useResource<Student>('/students/' + initial.id);
  const [tab, setTab] = useState('records');
  // The report is only requested while the tab that shows it is open.
  const report = useResource<Report>(
    tab === 'records' ? '/students/' + initial.id + '/report' : null,
  );
  const [edit, setEdit] = useState(false);
  const student = resource.data;
  const needsAssessment = student?.next_step === 'assessment';
  return (
    <Page>
      <LoadState resource={resource} />
      {!!student && (
        <>
          <ScreenTitle title={student.name} />
          <Badge
            text={
              student.confirmed_level
                ? levelLabel(student.confirmed_level)
                : 'Ponto de partida em construção'
            }
          />
          {needsAssessment && (
            <Card>
              <Copy heading>Próximo passo</Copy>
              <Copy muted>Registre uma observação inicial antes de começar as atividades.</Copy>
              <Action
                title="Registrar avaliação inicial"
                onPress={() => navigation.navigate('Assessment', { student })}
              />
            </Card>
          )}
          <SegmentedTabs
            label="Seções do acompanhamento"
            value={tab}
            onChange={setTab}
            options={[
              { value: 'records', label: 'Registros' },
              { value: 'activities', label: 'Atividades' },
              { value: 'profile', label: 'Cadastro' },
            ]}
          />
          {tab === 'records' && (
            <>
              <LoadState resource={report} />
              {!!report.data && (
                <Metrics
                  items={[
                    { value: report.data.completed_tasks, label: 'Tarefas concluídas' },
                    { value: report.data.assessments, label: 'Avaliações' },
                    { value: report.data.observations, label: 'Observações' },
                  ]}
                />
              )}
              <MenuRow
                icon={FileText}
                title="Relatório"
                detail="Resultados e evidências"
                onPress={() => navigation.navigate('Report', { student })}
              />
              <MenuRow
                icon={History}
                title="Histórico"
                detail="Cada registro, com sua origem"
                onPress={() => navigation.navigate('History', { student })}
              />
              <MenuRow
                icon={MessageSquare}
                title="Registrar observação"
                detail="O que o adulto acompanhou"
                onPress={() => navigation.navigate('Observation', { student })}
              />
              {!needsAssessment && (
                <MenuRow
                  icon={ClipboardList}
                  title="Avaliação"
                  detail="Registrar novas evidências"
                  onPress={() => navigation.navigate('Assessment', { student })}
                />
              )}
              <MenuRow
                icon={BookOpen}
                title="Orientações do professor"
                detail="Apoios registrados para a jornada"
                onPress={() => navigation.navigate('Guidance', { student })}
              />
              <MenuRow
                icon={Sparkles}
                title="Análise assistida por IA"
                detail="Módulo opcional · revisão humana"
                onPress={() => navigation.navigate('Analysis', { student })}
              />
              <AttentionCard studentId={student.id} />
            </>
          )}
          {tab === 'activities' && (
            <>
              <Copy muted>Atividades feitas com a supervisão de um adulto.</Copy>
              <MenuRow
                icon={Route}
                title="Trilhas"
                detail="Escolher ou continuar um caminho"
                onPress={() => navigation.navigate('Trail', { student })}
              />
              <MenuRow
                icon={BookOpen}
                title="Aulas"
                detail="Conteúdo e atividades do professor"
                onPress={() => navigation.navigate('AssignedLessons', { student })}
              />
              <LearnerAccessCard student={student} />
            </>
          )}
          {tab === 'profile' && (
            <>
              <MenuRow
                icon={HeartHandshake}
                title="Comunicação e apoios"
                detail="Adaptações e preferências"
                onPress={() => navigation.navigate('Care', { student })}
              />
              {student.role === 'owner' ? (
                <>
                  <MenuRow
                    icon={Pencil}
                    title="Editar cadastro"
                    detail="Nome, nascimento e apoios gerais"
                    onPress={() => setEdit(true)}
                  />
                  <MenuRow
                    icon={Users}
                    title="Adultos autorizados"
                    detail="Convites e permissões de acompanhamento"
                    onPress={() => navigation.navigate('Links', { student })}
                  />
                </>
              ) : (
                <Copy muted>
                  O adulto gestor do cadastro organiza os vínculos e os dados básicos.
                </Copy>
              )}
            </>
          )}
          <Sheet visible={edit} title={'Cadastro de ' + student.name} close={() => setEdit(false)}>
            <StudentProfile
              startEditing
              student={student}
              changed={async () => {
                await resource.reload();
                setEdit(false);
              }}
            />
          </Sheet>
        </>
      )}
    </Page>
  );
}

export function LinksScreen({ route }: Props<'Links'>) {
  const sid = route.params.student.id;
  const result = useResource<Grant[]>('/students/' + sid + '/grants');
  const save = useCommand();
  const [token, setToken] = useState('');
  const [confirm, setConfirm] = useState<string | null>(null);
  const [recipient, setRecipient] = useState('');
  return (
    <Page title="Adultos autorizados">
      <Copy>
        Convites expiram em 24 horas e só podem ser aceitos uma vez. Compartilhe o código apenas com
        o adulto desejado.
      </Copy>
      <Field
        label="Identificador da conta do adulto destinatário"
        value={recipient}
        onChangeText={setRecipient}
        autoCapitalize="none"
        maxLength={128}
      />
      <Copy muted>O adulto encontra o identificador em Perfil. Só essa conta poderá aceitar.</Copy>
      {(['guardian', 'teacher'] as const).map((role) => (
        <Action
          key={role}
          title={
            role === 'teacher' ? 'Criar convite para professor' : 'Criar convite para responsável'
          }
          disabled={save.busy || !recipient.trim()}
          onPress={() =>
            void save.run<{ token: string }>(
              '/students/' + sid + '/invitations',
              { role, recipient_id: recipient },
              (result) => setToken(result.token),
            )
          }
        />
      ))}
      {!!token && (
        <Card>
          <Copy>Código do convite: {token}</Copy>
        </Card>
      )}
      <LoadState resource={result} />
      {result.data?.map((g) => (
        <Card key={g.id}>
          <Copy>
            {g.display_name || 'Adulto autorizado'} ·{' '}
            {g.role === 'owner'
              ? 'Gestor do cadastro'
              : g.role === 'teacher'
                ? 'Professor'
                : 'Responsável'}{' '}
            · {g.active ? 'Ativo' : 'Revogado'}
          </Copy>
          {g.role !== 'owner' && g.active && (
            <>
              <Action
                secondary
                title={'Compartilhar informações restritas: ' + (g.can_view_care ? 'sim' : 'não')}
                selected={g.can_view_care}
                disabled={save.busy}
                onPress={() =>
                  void save.run(
                    '/students/' + sid + '/grants/' + g.id + '/care-permission',
                    { allowed: !g.can_view_care },
                    result.reload,
                  )
                }
              />
              <Action secondary title="Revogar vínculo" onPress={() => setConfirm(g.id)} />
            </>
          )}
          <Sheet visible={confirm === g.id} title="Revogar acesso?" close={() => setConfirm(null)}>
            <Notice text="Após confirmar, esta conta perderá acesso ao estudante e aos relatórios." />
            <Action
              title="Confirmar revogação"
              destructive
              icon={Users}
              disabled={save.busy}
              onPress={() =>
                void save.run(
                  '/students/' + sid + '/grants/' + g.id,
                  {},
                  async () => {
                    setConfirm(null);
                    await result.reload();
                  },
                  'DELETE',
                )
              }
            />
            <Action secondary title="Cancelar" onPress={() => setConfirm(null)} />
          </Sheet>
        </Card>
      ))}
      <SaveState command={save} />
    </Page>
  );
}
