import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { FileChartColumn, Sparkles } from 'lucide-react-native';
import { useCommand, useResource } from '@/shared/data/hooks';
import { useWorkspace } from '@/app/Workspace';
import { Page, Card, Copy, Notice, Action, Stack } from '@/shared/ui';
import { Badge, Disclosure, MenuRow, SegmentedTabs } from '@/shared/ui/learning';
import { Metrics, ScreenTitle } from '@/shared/ui/presentation';
import { LoadState } from '@/shared/ui/ResourceState';
import { plural } from '@/shared/ui/plural';
import { TrendChart as TimelineChart } from './TrendChart';
import { PeriodFilter, periodQuery } from './PeriodFilter';
import type { Report, Student } from '@/shared/contracts';
import type { ScreenProps } from '@/app/routes';
import { ExportPDF } from './ExportPDF';

export type CollectiveEvidenceGroup = {
  id: string;
  title: string;
  skill?: string;
  prompt?: string;
  students: number;
  responses: number;
  correct: number;
  pending_review: number;
};

export type CollectiveResult = {
  state: 'insufficient' | 'suggestion';
  summary: string;
  attention_points?: { group_ids: string[]; note: string }[];
  recommendations?: {
    activity_id: string;
    activity_title: string;
    reason: string;
    group_ids: string[];
  }[];
  limitations?: string[];
};

export type CollectiveSelection = {
  rule?: string;
  groups_total: number;
  groups_included: number;
  activities_total: number;
  activities_included: number;
};

export type CollectiveAnalysis = {
  id: string;
  status: string;
  origin?: string;
  model?: string;
  created_at: string;
  review?: string | null;
  reviewed_at?: string | null;
  review_note?: string | null;
  evidence?: {
    students: number;
    students_with_evidence: number;
    groups?: CollectiveEvidenceGroup[];
  };
  selection?: CollectiveSelection | null;
  result?: CollectiveResult | null;
  revised_result?: CollectiveResult | null;
};

export const collectiveStatusLabels: Record<string, string> = {
  pending: 'Em processamento',
  completed: 'Concluída para revisão',
  interrupted: 'Processamento interrompido',
  timeout: 'Tempo esgotado na análise',
  invalid_response: 'Resposta inválida da IA (descartada)',
  unavailable: 'Serviço de IA indisponível no momento',
  quota: 'Cota temporariamente atingida',
  provider_error: 'Falha no serviço de IA',
  refused: 'Solicitação não atendida pelo serviço',
  truncated: 'Resposta incompleta da IA',
};

const collectiveStatusDetails: Record<string, string> = {
  pending:
    'Esta análise ainda está em processamento no servidor. Atualize a situação em instantes antes de iniciar outra solicitação.',
  interrupted:
    'O processamento foi interrompido antes de concluir. Os relatórios da turma permanecem disponíveis.',
  timeout:
    'O serviço de IA excedeu o tempo limite. Os relatórios da turma permanecem disponíveis.',
  invalid_response:
    'A resposta recebida não passou na validação pedagógica e técnica e foi descartada.',
  unavailable:
    'O serviço de IA não respondeu no momento. Os relatórios da turma continuam disponíveis.',
  quota:
    'A cota do serviço de IA foi atingida no momento. Aguarde antes de iniciar uma nova tentativa.',
  provider_error:
    'Houve uma falha temporária no serviço de IA. Os relatórios da turma permanecem disponíveis.',
  refused: 'O serviço de IA não atendeu esta solicitação.',
  truncated: 'A resposta da IA veio incompleta e foi descartada por segurança.',
};

const originLabels: Record<string, string> = {
  cached: 'Reaproveitada do cache',
  live: 'Chamada à IA',
};

const reviewLabels: Record<string, string> = {
  accepted: 'Aceita',
  edited: 'Ajustada pelo adulto',
  rejected: 'Rejeitada',
};

function formatGroupCounts(group: CollectiveEvidenceGroup) {
  return (
    `${plural(group.correct, 'correta', 'corretas')} de ` +
    `${plural(group.responses, 'respondida', 'respondidas')} · ` +
    `${group.pending_review} aguardando revisão · ` +
    `${plural(group.students, 'estudante', 'estudantes')}`
  );
}

function LinkedEvidence({
  groupIds,
  groupMap,
}: {
  groupIds?: string[];
  groupMap: Map<string, CollectiveEvidenceGroup>;
}) {
  const linked = (groupIds || [])
    .map((id) => groupMap.get(id))
    .filter((g): g is CollectiveEvidenceGroup => Boolean(g));
  if (!linked.length) return null;
  return (
    <View style={{ gap: 4, paddingLeft: 10 }}>
      {linked.map((group) => (
        <View key={group.id} style={{ gap: 2 }}>
          <Copy muted size="caption">
            Evidência — {group.title}
            {group.skill ? ` · ${group.skill}` : ''}: {formatGroupCounts(group)}.
          </Copy>
          {!!group.prompt && (
            <Copy muted size="caption">
              Item: {group.prompt}
            </Copy>
          )}
        </View>
      ))}
    </View>
  );
}

function CollectiveResultBlock({
  result,
  groupMap,
  heading,
}: {
  result: CollectiveResult;
  groupMap: Map<string, CollectiveEvidenceGroup>;
  heading: string;
}) {
  return (
    <View style={{ gap: 8 }}>
      <Copy heading>{heading}</Copy>
      <Copy>{result.summary}</Copy>
      {!!result.attention_points?.length && (
        <View style={{ gap: 8 }}>
          <Copy heading>Pontos de atenção</Copy>
          {result.attention_points.map((point, idx) => (
            <View key={idx} style={{ gap: 4 }}>
              <Copy>• {point.note}</Copy>
              <LinkedEvidence groupIds={point.group_ids} groupMap={groupMap} />
            </View>
          ))}
        </View>
      )}
      {!!result.recommendations?.length && (
        <View style={{ gap: 8 }}>
          <Copy heading>Sugestões de retomada</Copy>
          {result.recommendations.map((rec) => (
            <Card key={rec.activity_id + rec.reason}>
              <Copy heading>{rec.activity_title}</Copy>
              <Copy muted>{rec.reason}</Copy>
              <LinkedEvidence groupIds={rec.group_ids} groupMap={groupMap} />
            </Card>
          ))}
        </View>
      )}
      {!!result.limitations?.length && (
        <View style={{ gap: 4 }}>
          {result.limitations.map((lim) => (
            <Copy muted size="caption" key={lim}>
              {lim}
            </Copy>
          ))}
        </View>
      )}
    </View>
  );
}

export function CollectiveScreen({ route, navigation }: ScreenProps<'Collective'>) {
  const { value } = useWorkspace();
  const [start, setStart] = useState(value.start);
  const [end, setEnd] = useState(value.end);
  const [offset, setOffset] = useState(0);
  const [section, setSection] = useState('summary');
  const aiCommand = useCommand();
  const reviewCommand = useCommand();
  const [lastAttempt, setLastAttempt] = useState<CollectiveAnalysis | null>(null);
  const [preservedValid, setPreservedValid] = useState<CollectiveAnalysis | null>(null);
  const [reviewNotice, setReviewNotice] = useState('');
  const data = useResource<{
    students: Report[];
    student_profiles: Student[];
    totals: Record<string, number>;
    series: Report['series'];
    note: string;
    pagination: { total: number; next_offset: number | null };
  }>(
    '/classrooms/' +
      route.params.classroomId +
      '/report' +
      (periodQuery(start, end) || '?') +
      '&offset=' +
      offset,
  );
  const analyses = useResource<CollectiveAnalysis[]>(
    section === 'ai' ? '/classrooms/' + route.params.classroomId + '/analyses' : null,
  );

  useEffect(() => {
    const valid = analyses.data?.find(
      (item) => item.status === 'completed' && !!(item.revised_result || item.result),
    );
    if (valid) setPreservedValid(valid);
  }, [analyses.data]);

  const listItems = analyses.data || [];
  const latestValid =
    listItems.find(
      (item) => item.status === 'completed' && !!(item.revised_result || item.result),
    ) || preservedValid;
  const visibleAnalyses =
    preservedValid && !listItems.some((item) => item.id === preservedValid.id)
      ? [...listItems, preservedValid]
      : listItems;

  function requestAnalysis() {
    setReviewNotice('');
    void aiCommand.run<CollectiveAnalysis>(
      '/classrooms/' + route.params.classroomId + '/analyses',
      {},
      async (created) => {
        setLastAttempt(created);
        if (created.status === 'completed' && (created.revised_result || created.result)) {
          setPreservedValid(created);
        }
        await analyses.reload();
      },
    );
  }

  function submitReview(analysisId: string, decision: 'accepted' | 'rejected') {
    setReviewNotice('');
    void reviewCommand.run<CollectiveAnalysis>(
      '/classrooms/' + route.params.classroomId + '/analyses/' + analysisId + '/review',
      { decision },
      async (updated) => {
        if (updated.status === 'completed' && (updated.revised_result || updated.result)) {
          setPreservedValid(updated);
        }
        setReviewNotice(
          decision === 'accepted'
            ? 'Revisão docente registrada como aceita.'
            : 'Revisão docente registrada como rejeitada.',
        );
        await analyses.reload();
      },
    );
  }

  return (
    <Page>
      <ScreenTitle
        title="Olhar para a turma"
        subtitle={route.params.title}
        action={
          <ExportPDF
            path={'/classrooms/' + route.params.classroomId + '/report-pdf'}
            period={periodQuery(start, end)}
          />
        }
      />
      <PeriodFilter
        start={start}
        end={end}
        apply={(s, e) => {
          setStart(s);
          setEnd(e);
          setOffset(0);
        }}
      />
      <LoadState resource={data} />
      {data.data && (
        <>
          <SegmentedTabs
            label="Seções do relatório da turma"
            value={section}
            onChange={setSection}
            options={[
              { value: 'summary', label: 'Resumo' },
              { value: 'students', label: 'Estudantes' },
              { value: 'ai', label: 'Análise IA' },
            ]}
          />
          {section === 'summary' && (
            <>
              <Metrics
                items={[
                  { value: data.data.totals.students, label: 'Estudantes' },
                  { value: data.data.totals.completed_tasks, label: 'Tarefas concluídas' },
                  { value: data.data.totals.assessments, label: 'Avaliações' },
                ]}
              />
              <Copy muted size="caption">
                {data.data.totals.observations} observações do adulto no período.
              </Copy>
              <TimelineChart series={data.data.series} />
              <Copy muted>
                {data.data.note} Denominador: {data.data.pagination.total} estudantes autorizados
                desta turma.
              </Copy>
            </>
          )}
          {section === 'students' && (
            <>
              {data.data.students.map((r) => {
                const student = data.data?.student_profiles.find((s) => s.id === r.student_id);
                return (
                  <Card key={r.student_id}>
                    <Copy heading>{student?.name || 'Estudante autorizado'}</Copy>
                    <Copy>
                      {r.completed_tasks}{' '}
                      {r.completed_tasks === 1 ? 'tarefa concluída' : 'tarefas concluídas'} ·{' '}
                      {r.assessments} avaliações · {r.observations} observações no período.
                    </Copy>
                    {student && (
                      <MenuRow
                        icon={FileChartColumn}
                        title="Abrir relatório individual"
                        onPress={() =>
                          navigation.navigate('Report', {
                            student,
                            classroomId: route.params.classroomId,
                          })
                        }
                      />
                    )}
                  </Card>
                );
              })}
              {offset > 0 && (
                <Action
                  secondary
                  title="Página anterior de relatórios"
                  disabled={!offset}
                  onPress={() => setOffset(Math.max(0, offset - 20))}
                />
              )}
              {data.data.pagination.next_offset !== null && (
                <Action
                  secondary
                  title="Próxima página de relatórios"
                  disabled={data.data.pagination.next_offset === null}
                  onPress={() => setOffset(data.data!.pagination.next_offset!)}
                />
              )}
            </>
          )}
          {section === 'ai' && (
            <>
              <Badge text="SUGESTÃO DA IA — REVISAR" />
              <Copy muted>
                A análise coletiva utiliza apenas dados agregados de respostas da turma (sem nomes,
                textos livres ou diagnóstico). A decisão pedagógica permanece sempre humana.
              </Copy>
              <Action
                icon={Sparkles}
                title={aiCommand.busy ? 'Gerando análise da turma…' : 'Analisar evidências da turma'}
                disabled={aiCommand.busy}
                onPress={requestAnalysis}
              />
              {aiCommand.busy && (
                <Notice text="Analisando evidências agregadas da turma…" />
              )}
              {!!aiCommand.error && <Notice error text={aiCommand.error} />}
              {!aiCommand.busy && !aiCommand.error && lastAttempt && (
                lastAttempt.status === 'completed' ? (
                  <Notice
                    text={
                      lastAttempt.origin === 'cached'
                        ? 'Análise reaproveitada de recorte recente e pronta para revisão humana.'
                        : 'Análise concluída e pronta para revisão humana.'
                    }
                  />
                ) : (
                  <Stack>
                    <Notice
                      error={lastAttempt.status !== 'pending'}
                      text={
                        `${collectiveStatusLabels[lastAttempt.status] || 'Análise não concluída'}: ` +
                        `${collectiveStatusDetails[lastAttempt.status] || 'Não foi possível concluir a análise desta tentativa.'}` +
                        (latestValid
                          ? ' O último resultado válido anterior permanece preservado abaixo.'
                          : '')
                      }
                    />
                    {lastAttempt.status === 'pending' ? (
                      <Action
                        secondary
                        title="Atualizar situação da análise"
                        disabled={analyses.loading || analyses.refreshing}
                        onPress={() => void analyses.reload()}
                      />
                    ) : (
                      <>
                        <Action
                          secondary
                          title="Tentar novamente"
                          disabled={aiCommand.busy}
                          onPress={requestAnalysis}
                        />
                        <Copy muted size="caption">
                          Novas tentativas respeitam o intervalo mínimo entre solicitações e o
                          limite diário de uso da IA.
                        </Copy>
                      </>
                    )}
                  </Stack>
                )
              )}
              {!!reviewNotice && <Notice text={reviewNotice} />}
              {!!reviewCommand.error && <Notice error text={reviewCommand.error} />}
              <LoadState resource={analyses} />
              {analyses.data?.length === 0 && !visibleAnalyses.length && (
                <Notice text="Ainda não há análises coletivas para esta turma. São necessários ao menos dois estudantes com respostas registradas." />
              )}
              {visibleAnalyses.map((item, index) => {
                const groupMap = new Map(
                  (item.evidence?.groups || []).map((g) => [g.id, g]),
                );
                const statusLabel =
                  collectiveStatusLabels[item.status] || 'Indisponível no momento';
                const statusDetail =
                  collectiveStatusDetails[item.status] ||
                  'Não foi possível concluir a análise desta tentativa.';
                const hasResult = Boolean(item.revised_result || item.result);
                const selection = item.selection;
                const selectionCut = Boolean(
                  selection &&
                    (selection.groups_included < selection.groups_total ||
                      selection.activities_included < selection.activities_total),
                );
                const showCardRetry =
                  !hasResult &&
                  index === 0 &&
                  lastAttempt?.id !== item.id;
                return (
                  <Card key={item.id}>
                    <Badge
                      text={
                        item.revised_result
                          ? 'RESULTADO AJUSTADO PELO ADULTO'
                          : hasResult
                            ? 'SUGESTÃO DA IA — REVISAR'
                            : statusLabel.toUpperCase()
                      }
                    />
                    <Copy muted size="caption">
                      {new Date(item.created_at).toLocaleString('pt-BR')} · {statusLabel}
                      {item.origin ? ` · ${originLabels[item.origin] || item.origin}` : ''}
                      {item.evidence
                        ? ` · ${item.evidence.students_with_evidence}/${item.evidence.students} estudantes com evidências`
                        : ''}
                    </Copy>
                    {selection && (
                      selectionCut ? (
                        <Notice
                          text={
                            `Recorte aplicado pelo orçamento da IA: ${selection.groups_included} de ` +
                            `${selection.groups_total} grupos de evidência e ${selection.activities_included} de ` +
                            `${selection.activities_total} atividades consideradas` +
                            (selection.rule ? ` (${selection.rule})` : '') +
                            '.'
                          }
                        />
                      ) : (
                        <Copy muted size="caption">
                          Recorte considerado: {selection.groups_included} de{' '}
                          {selection.groups_total} grupos de evidência ·{' '}
                          {selection.activities_included} de {selection.activities_total}{' '}
                          atividades.
                        </Copy>
                      )
                    )}
                    {item.revised_result ? (
                      <>
                        <CollectiveResultBlock
                          result={item.revised_result}
                          groupMap={groupMap}
                          heading="Resultado ajustado na revisão docente"
                        />
                        {!!item.review_note && (
                          <Copy muted>Justificativa do ajuste: {item.review_note}</Copy>
                        )}
                        {item.result && (
                          <Disclosure title="Ver sugestão original da IA">
                            <CollectiveResultBlock
                              result={item.result}
                              groupMap={groupMap}
                              heading={
                                item.result.state === 'insufficient'
                                  ? 'Evidências insuficientes (original)'
                                  : 'Sugestão original da IA'
                              }
                            />
                          </Disclosure>
                        )}
                      </>
                    ) : item.result ? (
                      <>
                        <CollectiveResultBlock
                          result={item.result}
                          groupMap={groupMap}
                          heading={
                            item.result.state === 'insufficient'
                              ? 'Evidências insuficientes'
                              : 'Resumo coletivo para revisão'
                          }
                        />
                        {!!item.review_note && (
                          <Copy muted>Observação da revisão: {item.review_note}</Copy>
                        )}
                      </>
                    ) : (
                      <>
                        <Copy>Situação: {statusLabel}.</Copy>
                        <Copy muted>{statusDetail}</Copy>
                        {showCardRetry && (
                          <Stack>
                            {item.status === 'pending' ? (
                              <Action
                                secondary
                                title="Atualizar situação da análise"
                                disabled={analyses.loading || analyses.refreshing}
                                onPress={() => void analyses.reload()}
                              />
                            ) : (
                              <>
                                <Action
                                  secondary
                                  title="Tentar novamente"
                                  disabled={aiCommand.busy}
                                  onPress={requestAnalysis}
                                />
                                <Copy muted size="caption">
                                  Novas tentativas respeitam o intervalo mínimo entre solicitações
                                  e o limite diário de uso da IA.
                                </Copy>
                              </>
                            )}
                          </Stack>
                        )}
                      </>
                    )}
                    {!!item.evidence?.groups?.length && (
                      <Disclosure
                        title={`Evidências agregadas consideradas (${item.evidence.groups.length})`}
                      >
                        {item.evidence.groups.map((group) => (
                          <View key={group.id} style={{ gap: 2 }}>
                            <Copy>
                              {group.title}
                              {group.skill ? ` · ${group.skill}` : ''}: {formatGroupCounts(group)}.
                            </Copy>
                            {!!group.prompt && (
                              <Copy muted size="caption">
                                Item: {group.prompt}
                              </Copy>
                            )}
                          </View>
                        ))}
                        <Copy muted size="caption">
                          Contagens absolutas de respostas por item; não representam percentual de
                          alfabetização.
                        </Copy>
                      </Disclosure>
                    )}
                    {item.status === 'completed' ? (
                      <>
                        <Copy>
                          Revisão docente:{' '}
                          {item.review ? reviewLabels[item.review] || item.review : 'Pendente'}
                        </Copy>
                        {!!item.reviewed_at && (
                          <Copy muted size="caption">
                            Revisada em {new Date(item.reviewed_at).toLocaleString('pt-BR')}
                          </Copy>
                        )}
                      </>
                    ) : (
                      <Copy muted size="caption">
                        {item.status === 'pending'
                          ? 'Aguardando conclusão do processamento para revisão.'
                          : 'Esta tentativa não gerou sugestão revisável.'}
                      </Copy>
                    )}
                    {item.status === 'completed' && !item.review && (
                      <Stack>
                        <Action
                          secondary
                          title="Registrar revisão: aceitar"
                          disabled={reviewCommand.busy}
                          onPress={() => submitReview(item.id, 'accepted')}
                        />
                        <Action
                          secondary
                          title="Registrar revisão: rejeitar"
                          disabled={reviewCommand.busy}
                          onPress={() => submitReview(item.id, 'rejected')}
                        />
                      </Stack>
                    )}
                  </Card>
                );
              })}
            </>
          )}
          {data.data.students.length === 0 && section !== 'ai' && (
            <Notice text="Nenhum estudante autorizado nesta turma. Matrícula isolada não permite acesso." />
          )}
        </>
      )}
    </Page>
  );
}
