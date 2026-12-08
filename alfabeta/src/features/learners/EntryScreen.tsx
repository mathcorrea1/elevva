import { useRef, useState } from 'react';
import { Card, Copy, Field, Action, Notice } from '@/shared/ui';
import { PasswordField } from '@/features/auth/PasswordField';
import { Reading } from '@/features/accessibility/Reading';
import { useServerInfo } from '@/shared/http/capabilities';
import { learnerSession } from './session';

export function LearnerEntry({ onBusyChange }: { onBusyChange?: (busy: boolean) => void }) {
  const server = useServerInfo();
  const passwordAvailable = !!server?.capabilities?.student_password_login;
  const [useCode, setUseCode] = useState(false);
  const byCode = useCode || !passwordAvailable;
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [help, setHelp] = useState(false);
  const entering = useRef(false);
  const ready = byCode
    ? code.replace(/[ -]/g, '').length === 12
    : username.trim().length >= 3 && password.trim().length >= 4;
  async function enter() {
    if (entering.current || !ready) return;
    entering.current = true;
    onBusyChange?.(true);
    setBusy(true);
    setError('');
    try {
      if (byCode) await learnerSession.redeem(code.replace(/[ -]/g, '').toUpperCase());
      else await learnerSession.login(username.trim().toLowerCase(), password.trim());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      entering.current = false;
      onBusyChange?.(false);
      setBusy(false);
    }
  }
  const guidance = byCode
    ? 'Digite o código que seu professor ou responsável preparou.'
    : 'Digite o usuário e a senha do seu cartão.';
  return (
    <Card>
      <Copy heading>Vamos aprender?</Copy>
      <Copy>{guidance}</Copy>
      <Reading text={guidance + ' Se precisar, peça ajuda.'} />
      {byCode ? (
        <Field
          label="Código do estudante"
          value={code}
          onChangeText={setCode}
          maxLength={18}
          autoCapitalize="characters"
          autoCorrect={false}
          onSubmitEditing={() => void enter()}
        />
      ) : (
        <>
          <Field
            label="Usuário"
            value={username}
            onChangeText={setUsername}
            maxLength={40}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            placeholder="Ex.: ana.1234"
          />
          <PasswordField value={password} onChangeText={setPassword} />
        </>
      )}
      <Action
        title={busy ? 'Abrindo seu espaço…' : 'Começar'}
        disabled={busy || !ready}
        onPress={() => void enter()}
      />
      {!!error && <Notice error text={error} />}
      <Action
        quiet
        title={help ? 'Entendi' : 'Preciso de ajuda para entrar'}
        disabled={busy}
        onPress={() => setHelp(!help)}
      />
      {help && (
        <>
          <Copy muted size="caption">
            Peça ajuda ao seu professor ou responsável. Ele consulta seu usuário, cria uma nova
            senha ou prepara um código. Você não precisa de e-mail.
          </Copy>
          {passwordAvailable && (
            <Action
              secondary
              title={byCode ? 'Entrar com usuário e senha' : 'Tenho um código temporário'}
              disabled={busy}
              onPress={() => {
                setUseCode(!byCode);
                setError('');
              }}
            />
          )}
        </>
      )}
    </Card>
  );
}
