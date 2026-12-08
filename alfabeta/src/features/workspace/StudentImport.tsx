import { useState } from 'react';
import { Platform, Share } from 'react-native';
import { FileUp } from 'lucide-react-native';
import { Card, Copy, Field, Action, Notice } from '@/shared/ui';
import { MenuRow } from '@/shared/ui/learning';
import { Sheet } from '@/shared/ui/Sheet';
import { repository, operationId } from '@/shared/http/repository';
import { useServerInfo } from '@/shared/http/capabilities';

const TEMPLATE =
  'referencia;nome;nascimento;turma\n2026-001;Nome do estudante;10/03/2019;1º ano A\n';
type Status = 'new' | 'unchanged' | 'conflict' | 'error';
type Report = {
  summary: Record<Status, number>;
  without_teacher?: string[];
  rows: { line: number; name: string; status: Status; message: string }[];
  created?: { id: string }[];
};
type Credential = {
  student_id: string;
  name: string;
  username: string | null;
  password: string | null;
  status: 'created' | 'existing' | 'failed' | 'reset' | 'in_use' | 'missing';
};

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
async function deliver(name: string, text: string) {
  if (Platform.OS === 'web') download(name, text);
  else await Share.share({ title: name, message: text });
}
function pickFile(done: (text: string) => void, fail: (message: string) => void) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.csv,text/csv';
  input.onchange = async () => {
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 200_000) return fail('Arquivo maior que 200 KB. Divida a planilha.');
    const text = await file.text();
    if (text.includes('�')) return fail('Salve a planilha como “CSV UTF-8” e envie novamente.');
    done(text);
  };
  input.click();
}

export function StudentImport({ schoolId }: { schoolId: string }) {
  const base = '/schools/' + schoolId + '/imports';
  const server = useServerInfo();
  const [visible, setVisible] = useState(false);
  const [csv, setCsv] = useState('');
  const [preview, setPreview] = useState<Report | null>(null);
  const [done, setDone] = useState<Report | null>(null);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [key, setKey] = useState('');
  const [recoverKey, setRecoverKey] = useState('');
  function change(value: string) {
    setCsv(value);
    setPreview(null);
    setDone(null);
    setError('');
  }
  async function attempt(work: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await work();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const check = () =>
    attempt(async () => {
      setPreview(await repository.command<Report>(base + '/preview', { csv }, operationId()));
      setKey(operationId());
    });
  const apply = () =>
    attempt(async () => {
      setDone(await repository.command<Report>(base, { csv }, key));
      setPreview(null);
    });
  // Results are merged per student, so a later failure never hides a password already shown.
  function merge(items: Credential[]) {
    setCredentials((list) => {
      const byId = new Map(list.map((c) => [c.student_id, c]));
      for (const item of items) {
        if (byId.get(item.student_id)?.password && !item.password) continue;
        byId.set(item.student_id, item);
      }
      return [...byId.values()];
    });
  }
  async function inBatches(path: string, ids: string[], keyFor: (index: number) => string) {
    for (let index = 0; index < ids.length; index += 40) {
      const batch = await repository.command<{ items: Credential[] }>(
        path,
        { student_ids: ids.slice(index, index + 40) },
        keyFor(index),
      );
      merge(batch.items);
    }
  }
  const createAccess = () =>
    attempt(async () => {
      const ids = (done?.created || []).map((s) => s.id);
      await inBatches(base + '/credentials', ids, () => operationId());
      setRecoverKey(operationId());
    });
  const recover = (ids: string[]) =>
    attempt(async () => {
      const stable = recoverKey || operationId();
      setRecoverKey(stable);
      await inBatches(base + '/credentials/recover', ids, (index) => stable + '-' + index);
      setRecoverKey(operationId());
    });
  function close() {
    if (busy) return;
    setVisible(false);
    setCredentials([]);
    change('');
  }
  const report = done || preview;
  const ready = credentials.filter((c) => c.password);
  const failed = credentials.filter((c) => c.status === 'failed' && !c.username);
  const undelivered = credentials.filter((c) => c.username && !c.password && c.status !== 'in_use');
  const problems =
    report?.rows.filter((r) => r.status === 'error' || r.status === 'conflict') || [];
  if (!server?.capabilities?.institution_import) return null;
  return (
    <>
      <MenuRow
        icon={FileUp}
        title="Importar estudantes"
        detail="Planilha CSV com conferência antes de gravar"
        onPress={() => setVisible(true)}
      />
      <Sheet
        visible={visible}
        title="Importar estudantes"
        close={close}
        footer={
          done ? (
            <Action secondary title="Concluir" disabled={busy} onPress={close} />
          ) : preview ? (
            <Action
              title={busy ? 'Importando…' : `Cadastrar ${preview.summary.new} estudante(s)`}
              disabled={busy || !preview.summary.new}
              onPress={() => void apply()}
            />
          ) : (
            <Action
              title={busy ? 'Conferindo…' : 'Conferir planilha'}
              disabled={busy || !csv.trim()}
              onPress={() => void check()}
            />
          )
        }
      >
        {!done && (
          <>
            <Copy muted>
              Colunas: referência da matrícula, nome, nascimento (opcional) e turma já criada nesta
              escola. Nada é gravado antes da confirmação e cadastros existentes não são alterados.
              O professor titular de cada turma recebe acesso aos estudantes importados nela.
            </Copy>
            <Action
              secondary
              title="Obter modelo de planilha"
              onPress={() => void deliver('modelo-estudantes.csv', TEMPLATE)}
            />
            {Platform.OS === 'web' && (
              <Action
                secondary
                title="Escolher arquivo CSV"
                disabled={busy}
                onPress={() => pickFile(change, setError)}
              />
            )}
            <Field
              label="Conteúdo da planilha"
              value={csv}
              onChangeText={change}
              multiline
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="referencia;nome;nascimento;turma"
              style={{ maxHeight: 180 }}
            />
          </>
        )}
        {!!error && <Notice error text={error} />}
        {report && (
          <Card>
            <Copy heading>{done ? 'Importação concluída' : 'Conferência'}</Copy>
            <Copy>
              {done
                ? `${done.created?.length || 0} cadastrado(s)`
                : `${report.summary.new} novo(s)`}{' '}
              · {report.summary.unchanged} já existente(s) · {report.summary.conflict} conflito(s) ·{' '}
              {report.summary.error} com erro
            </Copy>
            {!!report.without_teacher?.length && (
              <Notice
                text={`Sem professor titular ativo: ${report.without_teacher.join(', ')}. Só a gestão terá acesso até você definir um titular na equipe.`}
              />
            )}
            {problems.slice(0, 30).map((row) => (
              <Copy key={row.line} size="caption">
                Linha {row.line}
                {row.name ? ' · ' + row.name : ''}: {row.message}
              </Copy>
            ))}
            {problems.length > 30 && (
              <Copy size="caption" muted>
                E mais {problems.length - 30} linha(s). Corrija a planilha e confira novamente.
              </Copy>
            )}
          </Card>
        )}
        {!!done?.created?.length && (!credentials.length || !!failed.length) && (
          <Action
            title={
              busy
                ? 'Criando acessos…'
                : failed.length
                  ? 'Tentar os que faltaram'
                  : 'Criar usuários e senhas'
            }
            disabled={busy}
            onPress={() => void createAccess()}
          />
        )}
        {!!credentials.length && (
          <Card>
            <Copy heading>{ready.length} senha(s) para entregar</Copy>
            {!!ready.length && (
              <>
                <Notice text="Guarde agora: as senhas não podem ser consultadas depois. Entregue cada cartão somente ao estudante ou responsável." />
                <Action
                  secondary
                  title={Platform.OS === 'web' ? 'Baixar lista de acessos' : 'Compartilhar lista'}
                  onPress={() =>
                    void deliver(
                      'acessos-estudantes.csv',
                      'nome;usuario;senha\n' +
                        ready.map((c) => `${c.name};${c.username};${c.password}`).join('\n'),
                    )
                  }
                />
                {ready.slice(0, 10).map((c) => (
                  <Copy key={c.student_id} size="caption">
                    {c.name} · {c.username} · {c.password}
                  </Copy>
                ))}
              </>
            )}
            {!!failed.length && (
              <Notice
                error
                text={`${failed.length} acesso(s) não foram criados. Os já exibidos continuam valendo.`}
              />
            )}
            {!!undelivered.length && (
              <>
                <Copy size="caption">
                  {undelivered.length} estudante(s) já tinham acesso e a senha não pode ser exibida.
                </Copy>
                <Action
                  secondary
                  title="Gerar senha nova para quem nunca entrou"
                  disabled={busy}
                  onPress={() => void recover(undelivered.map((c) => c.student_id))}
                />
              </>
            )}
          </Card>
        )}
      </Sheet>
    </>
  );
}
