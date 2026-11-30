import { useState } from 'react';
import { Card, Copy, Field, Action, Notice } from '@/shared/ui';
import { Reading } from '@/features/accessibility/Reading';
import { useEntryIntent } from '@/features/onboarding/EntryIntent';
import { learnerSession } from './session';

export function LearnerEntry() {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { choose } = useEntryIntent();
  async function enter() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await learnerSession.redeem(code.replace(/[ -]/g, '').toUpperCase());
    } catch (e) {
      setError((e as Error).message);
    } finally {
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
      <Action quiet title="Ainda não tenho um código" onPress={() => choose('guardian')} />
      <Copy muted size="caption">
        Um adulto pode preparar seu acesso em Estudantes. Não é preciso informar diagnóstico para
        usar os apoios.
      </Copy>
    </Card>
  );
}
