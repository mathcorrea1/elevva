import { useRef, useState } from 'react';
import { Card, Copy, Field, Action, Notice } from '@/shared/ui';
import { Reading } from '@/features/accessibility/Reading';
import { learnerSession } from './session';

export function LearnerEntry({ onBusyChange }: { onBusyChange?: (busy: boolean) => void }) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [help, setHelp] = useState(false);
  const entering = useRef(false);
  async function enter() {
    if (entering.current) return;
    entering.current = true;
    onBusyChange?.(true);
    setBusy(true);
    setError('');
    try {
      await learnerSession.redeem(code.replace(/[ -]/g, '').toUpperCase());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      entering.current = false;
      onBusyChange?.(false);
      setBusy(false);
    }
  }
  return (
    <Card>
      <Copy heading>Vamos aprender?</Copy>
      <Copy>Digite o código que seu professor ou responsável preparou.</Copy>
      <Reading text="Digite o código que seu professor ou responsável preparou. Se precisar, peça ajuda." />
      <Field
        label="Código do estudante"
        value={code}
        onChangeText={setCode}
        maxLength={18}
        autoCapitalize="characters"
        autoCorrect={false}
      />
      <Action
        title={busy ? 'Abrindo seu espaço…' : 'Começar'}
        disabled={busy || code.replace(/[ -]/g, '').length !== 12}
        onPress={() => void enter()}
      />
      {!!error && <Notice error text={error} />}
      <Action
        quiet
        title={help ? 'Entendi' : 'Ainda não tenho um código'}
        disabled={busy}
        onPress={() => setHelp(!help)}
      />
      {help && (
        <Copy muted size="caption">
          Peça um código ao seu professor ou responsável. Ele prepara seu acesso; você não precisa
          criar uma conta para aprender.
        </Copy>
      )}
    </Card>
  );
}
