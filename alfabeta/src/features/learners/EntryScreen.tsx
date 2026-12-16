import { useRef, useState } from 'react';
import { View } from 'react-native';
import { Card, Copy, Field, Action, Notice } from '@/shared/ui';
import { PasswordField } from '@/features/auth/PasswordField';
import { Reading } from '@/features/accessibility/Reading';
import { learnerSession } from './session';

const guidance = 'Digite seu usuário e senha.';

/** Students sign in only with username and password; there is no code path to fall back to. */
export function LearnerEntry({ onBusyChange }: { onBusyChange?: (busy: boolean) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [help, setHelp] = useState(false);
  const entering = useRef(false);
  const ready = username.trim().length >= 3 && password.trim().length >= 4;
  async function enter() {
    if (entering.current || !ready) return;
    entering.current = true;
    onBusyChange?.(true);
    setBusy(true);
    setError('');
    try {
      await learnerSession.login(username.trim().toLowerCase(), password.trim());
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
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, minWidth: 140 }}>
          <Copy heading>Seu espaço</Copy>
        </View>
        <Reading compact text={guidance + ' Se precisar, peça ajuda.'} />
      </View>
      <Copy muted>{guidance}</Copy>
      <Field
        label="Usuário"
        value={username}
        onChangeText={setUsername}
        maxLength={40}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username"
        placeholder="Ex.: ana.1234"
        returnKeyType="next"
      />
      <PasswordField value={password} onChangeText={setPassword} onSubmit={() => void enter()} />
      <Action
        title={busy ? 'Abrindo seu espaço…' : 'Entrar'}
        disabled={busy || !ready}
        onPress={() => void enter()}
      />
      {!!error && <Notice error text={error} />}
      <Action
        quiet
        title={help ? 'Entendi' : 'Precisa de ajuda para entrar?'}
        disabled={busy}
        onPress={() => setHelp(!help)}
      />
      {help && (
        <Copy muted size="caption">
          Peça ajuda ao seu professor ou responsável. Ele consulta seu usuário ou cria uma nova
          senha. Você não precisa de e-mail.
        </Copy>
      )}
    </Card>
  );
}
