import { useState } from 'react';
import { UsersRound } from 'lucide-react-native';
import { Card, Copy, Field, Action, Notice } from '@/shared/ui';
import { MenuRow } from '@/shared/ui/learning';
import { Sheet } from '@/shared/ui/Sheet';
import { repository, operationId } from '@/shared/http/repository';
import { useServerInfo } from '@/shared/http/capabilities';

type Report = {
  summary: Record<'new' | 'unchanged' | 'conflict' | 'error', number>;
  rows: { line: number; name: string; status: string; message: string }[];
};

export function TeacherImport({ schoolId }: { schoolId: string }) {
  const base = '/schools/' + schoolId + '/teacher-imports';
  const server = useServerInfo();
  const [visible, setVisible] = useState(false);
  const [csv, setCsv] = useState('');
  const [report, setReport] = useState<Report | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [key, setKey] = useState('');
  function change(value: string) {
    setCsv(value);
    setReport(null);
    setDone(false);
    setError('');
  }
  async function send(apply: boolean) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const path = apply ? base : base + '/preview';
      setReport(await repository.command<Report>(path, { csv }, apply ? key : operationId()));
      setDone(apply);
      if (!apply) setKey(operationId());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function close() {
    if (busy) return;
    setVisible(false);
    change('');
  }
  if (!server?.capabilities?.teacher_import) return null;
  return (
    <>
      <MenuRow
        icon={UsersRound}
        title="Importar professores"
        detail="Associe contas docentes já criadas"
        onPress={() => setVisible(true)}
      />
      <Sheet
        visible={visible}
        title="Importar professores"
        close={close}
        footer={
          done ? (
            <Action secondary title="Concluir" onPress={close} />
          ) : report ? (
            <Action
              title={busy ? 'Associando…' : `Associar ${report.summary.new} linha(s)`}
              disabled={busy || !report.summary.new}
              onPress={() => void send(true)}
            />
          ) : (
            <Action
              title={busy ? 'Conferindo…' : 'Conferir lista'}
              disabled={busy || !csv.trim()}
              onPress={() => void send(false)}
            />
          )
        }
      >
        {!done && (
          <>
            <Copy muted>
              Uma linha por professor e turma: identificador;turma;titular (sim ou não). Cada
              professor cria a própria conta e informa o identificador que aparece no perfil.
            </Copy>
            <Field
              label="Lista de professores"
              value={csv}
              onChangeText={change}
              multiline
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="identificador;turma;titular"
              style={{ maxHeight: 180 }}
            />
          </>
        )}
        {!!error && <Notice error text={error} />}
        {report && (
          <Card>
            <Copy heading>{done ? 'Associação concluída' : 'Conferência'}</Copy>
            <Copy>
              {report.summary.new} {done ? 'associada(s)' : 'nova(s)'} · {report.summary.unchanged}{' '}
              sem mudança · {report.summary.conflict} conflito(s) · {report.summary.error} com erro
            </Copy>
            {report.rows.slice(0, 30).map((row) => (
              <Copy key={row.line} size="caption">
                Linha {row.line}: {row.message}
              </Copy>
            ))}
          </Card>
        )}
      </Sheet>
    </>
  );
}
