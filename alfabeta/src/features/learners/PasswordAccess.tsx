import { useEffect, useState } from 'react';
import { Platform, Share } from 'react-native';
import { Card, Copy, Action, Notice } from '@/shared/ui';
import { SaveState } from '@/shared/ui/ResourceState';
import { useCommand } from '@/shared/data/hooks';
import { repository } from '@/shared/http/repository';
import type { Student } from '@/shared/contracts';

type Issued = { username: string; password: string | null };
type Current = { username: string | null; active: boolean };

export function PasswordAccess({ student, visible }: { student: Student; visible: boolean }) {
  const path = '/students/' + student.id + '/credentials';
  const [current, setCurrent] = useState<Current | null>(null);
  const [issued, setIssued] = useState<Issued | null>(null);
  const [message, setMessage] = useState('');
  const [confirming, setConfirming] = useState(false);
  const command = useCommand();
  useEffect(() => {
    setIssued(null);
    setMessage('');
    setConfirming(false);
    if (!visible) return;
    let alive = true;
    void repository
      .get<Current>(path)
      .then((value) => alive && setCurrent(value))
      .catch(() => alive && setCurrent(null));
    return () => {
      alive = false;
    };
  }, [visible, path]);
  async function share() {
    if (!issued) return;
    const text = `Elevva\nUsuário: ${issued.username}\nSenha: ${issued.password}`;
    try {
      if (Platform.OS === 'web' && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setMessage('Cartão copiado.');
      } else await Share.share({ message: text, title: 'Acesso do estudante' });
    } catch {
      setMessage('Não foi possível compartilhar. Anote os dados exibidos.');
    }
  }
  // An API without this feature answers with an error; the temporary code remains available.
  if (!current) return null;
  const exists = !!current.username;
  return (
    <>
      <Copy heading>Usuário e senha</Copy>
      {issued ? (
        <Card>
          <Copy>Usuário</Copy>
          <Copy heading>{issued.username}</Copy>
          <Copy>Senha</Copy>
          <Copy heading>{issued.password}</Copy>
          <Copy muted size="caption">
            Anote ou entregue agora: a senha não poderá ser consultada depois, somente trocada.
          </Copy>
          <Action secondary title="Copiar cartão de acesso" onPress={() => void share()} />
        </Card>
      ) : (
        <Copy muted>
          {exists
            ? `Usuário: ${current.username}${current.active ? '' : ' (desativado)'}`
            : 'Este estudante ainda não tem senha. Não é necessário e-mail.'}
        </Copy>
      )}
      {confirming && (
        <Notice text="A senha atual deixa de funcionar e o estudante precisará entrar de novo." />
      )}
      <Action
        title={
          !exists
            ? 'Criar usuário e senha'
            : confirming
              ? 'Confirmar nova senha'
              : 'Gerar nova senha'
        }
        disabled={command.busy}
        onPress={() => {
          if (exists && !confirming) return setConfirming(true);
          setMessage('');
          void command.run<Issued>(exists ? path + '/reset' : path, {}, (value) => {
            // A repeated request is confirmed without the password, which is never stored.
            setIssued(value.password ? value : null);
            if (!value.password)
              setMessage('A senha já havia sido trocada. Se não a anotou, gere outra.');
            setCurrent({ username: value.username, active: true });
            setConfirming(false);
          });
        }}
      />
      {exists && current.active && (
        <Action
          quiet
          destructive
          title="Desativar acesso com senha"
          disabled={command.busy}
          onPress={() =>
            void command.run<Current>(path + '/disable', {}, (value) => {
              setCurrent(value);
              setIssued(null);
              setMessage('Acesso com senha desativado.');
            })
          }
        />
      )}
      <SaveState command={command} />
      {!!message && <Notice text={message} />}
    </>
  );
}
