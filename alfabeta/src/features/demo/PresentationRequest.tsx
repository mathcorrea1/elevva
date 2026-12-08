import { useRef, useState } from 'react';
import { Copy, Field, Action, Notice } from '@/shared/ui';
import { Pills } from '@/shared/ui/learning';
import { Sheet } from '@/shared/ui/Sheet';
import { repository, operationId } from '@/shared/http/repository';

const kinds = [
  { value: 'municipal_department', label: 'Secretaria municipal' },
  { value: 'state_department', label: 'Secretaria estadual' },
  { value: 'public_school', label: 'Escola pública' },
  { value: 'private_school', label: 'Escola privada' },
  { value: 'school_network', label: 'Rede de ensino' },
  { value: 'other', label: 'Outra' },
];
const empty = {
  name: '',
  email: '',
  phone: '',
  institution: '',
  role: '',
  city: '',
  state: '',
  students: '',
  schools: '',
  notes: '',
};
type Form = typeof empty;
type Receipt = { protocol: string; delivery: 'sent' | 'registered' };

export function validatePresentation(form: Form, kind: string, consent: boolean) {
  const errors: string[] = [];
  if (form.name.trim().length < 3) errors.push('Informe seu nome.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(form.email.trim()))
    errors.push('Informe um e-mail profissional válido.');
  const digits = form.phone.replace(/\D/g, '').length;
  if (form.phone.trim() && (digits < 10 || digits > 13)) errors.push('Informe o telefone com DDD.');
  if (form.institution.trim().length < 2) errors.push('Informe a instituição.');
  if (form.role.trim().length < 2) errors.push('Informe seu cargo ou função.');
  if (form.city.trim().length < 2 || form.state.trim().length !== 2)
    errors.push('Informe o município e a sigla do estado.');
  if (!kind) errors.push('Escolha o tipo de instituição.');
  if (!(Number(form.students) >= 1)) errors.push('Informe a quantidade aproximada de estudantes.');
  if (!consent) errors.push('Autorize o contato para enviar a solicitação.');
  return errors;
}

export function PresentationRequest({ visible, close }: { visible: boolean; close: () => void }) {
  const [form, setForm] = useState<Form>(empty);
  const [kind, setKind] = useState('');
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const key = useRef('');
  const set = (field: keyof Form) => (value: string) => setForm((f) => ({ ...f, [field]: value }));
  async function send() {
    const found = validatePresentation(form, kind, consent);
    setErrors(found);
    setFailure('');
    if (found.length || busy) return;
    setBusy(true);
    // The same key makes a retry after a lost answer safe.
    key.current ||= operationId();
    try {
      setReceipt(
        await repository.command<Receipt>(
          '/commercial/presentation-requests',
          {
            ...form,
            client_key: key.current,
            students: Math.trunc(Number(form.students)),
            schools: form.schools ? Math.trunc(Number(form.schools)) : null,
            institution_type: kind,
            consent,
          },
          key.current,
        ),
      );
    } catch (e) {
      setFailure((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Sheet
      visible={visible}
      title={receipt ? 'Solicitação registrada' : 'Solicitar apresentação'}
      close={() => {
        if (!busy) close();
      }}
      footer={
        receipt ? (
          <Action title="Concluir" onPress={close} />
        ) : (
          <Action
            title={busy ? 'Enviando…' : 'Enviar solicitação'}
            disabled={busy}
            onPress={() => void send()}
          />
        )
      }
    >
      {receipt ? (
        <>
          <Copy heading>Protocolo {receipt.protocol}</Copy>
          <Copy>
            {receipt.delivery === 'sent'
              ? 'Sua solicitação foi encaminhada à equipe comercial do Elevva.'
              : 'Sua solicitação foi salva. O encaminhamento automático à equipe comercial ainda não está configurado: guarde o protocolo e informe-o a quem apresentou o Elevva.'}
          </Copy>
        </>
      ) : (
        <>
          <Copy muted>
            Para gestores, diretores e equipes de secretarias. Não cria conta nem gera contratação.
          </Copy>
          <Pills value={kind} onChange={setKind} options={kinds} />
          <Field label="Seu nome" value={form.name} onChangeText={set('name')} maxLength={100} />
          <Field
            label="E-mail profissional"
            value={form.email}
            onChangeText={set('email')}
            keyboardType="email-address"
            autoCapitalize="none"
            maxLength={160}
          />
          <Field
            label="Telefone com DDD (opcional)"
            value={form.phone}
            onChangeText={set('phone')}
            keyboardType="phone-pad"
            maxLength={30}
          />
          <Field
            label="Instituição ou rede de ensino"
            value={form.institution}
            onChangeText={set('institution')}
            maxLength={160}
          />
          <Field
            label="Cargo ou função"
            value={form.role}
            onChangeText={set('role')}
            maxLength={80}
          />
          <Field label="Município" value={form.city} onChangeText={set('city')} maxLength={80} />
          <Field
            label="Estado (sigla)"
            value={form.state}
            onChangeText={set('state')}
            autoCapitalize="characters"
            maxLength={2}
          />
          <Field
            label="Quantidade aproximada de estudantes"
            value={form.students}
            onChangeText={set('students')}
            keyboardType="number-pad"
            maxLength={7}
          />
          <Field
            label="Quantidade de escolas (opcional)"
            value={form.schools}
            onChangeText={set('schools')}
            keyboardType="number-pad"
            maxLength={5}
          />
          <Field
            label="Informações complementares (opcional)"
            value={form.notes}
            onChangeText={set('notes')}
            multiline
            maxLength={1000}
          />
          <Action
            secondary
            selected={consent}
            title={(consent ? '✓ ' : '') + 'Autorizo o contato sobre esta solicitação'}
            onPress={() => setConsent(!consent)}
          />
          <Copy muted size="caption">
            Os dados são usados somente para responder ao pedido e apagados após o prazo de guarda
            (180 dias, por padrão). Não informe dados de estudantes.
          </Copy>
          {!!errors.length && <Notice error text={errors.join(' ')} />}
          {!!failure && <Notice error text={failure} />}
        </>
      )}
    </Sheet>
  );
}
