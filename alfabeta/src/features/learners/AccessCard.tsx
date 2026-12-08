import { useState } from 'react';
import { Share, Platform } from 'react-native';
import { KeyRound } from 'lucide-react-native';
import { Copy, Action, Notice } from '@/shared/ui';
import { MenuRow } from '@/shared/ui/learning';
import { Sheet } from '@/shared/ui/Sheet';
import { SaveState } from '@/shared/ui/ResourceState';
import { useCommand } from '@/shared/data/hooks';
import type { Student } from '@/shared/contracts';
import { PasswordAccess } from './PasswordAccess';

type Access = { id: string; code: string; expires_at: string; session_hours: number };
export function LearnerAccessCard({ student }: { student: Student }) {
  const [visible, setVisible] = useState(false);
  const [access, setAccess] = useState<Access | null>(null);
  const [message, setMessage] = useState('');
  const command = useCommand();
  async function share() {
    if (!access) return;
    try {
      if (Platform.OS === 'web' && navigator.clipboard) {
        await navigator.clipboard.writeText(access.code);
        setMessage('Código copiado.');
      } else await Share.share({ message: access.code, title: 'Acesso do estudante no Elevva' });
    } catch {
      setMessage('Não foi possível compartilhar. O código continua disponível.');
    }
  }
  return (
    <>
      <MenuRow
        icon={KeyRound}
        title="Preparar acesso do estudante"
        detail="Usuário e senha, ou código temporário"
        onPress={() => setVisible(true)}
      />
      <Sheet visible={visible} title="Acesso para aprender" close={() => setVisible(false)}>
        <PasswordAccess student={student} visible={visible} />
        <Copy heading>Código temporário</Copy>
        <Copy>
          Para uma aula acompanhada: o estudante abre “Estudante” e usa o código uma vez. Sua conta
          adulta e os relatórios não ficam disponíveis nesse acesso.
        </Copy>
        {access && (
          <>
            <Copy heading size="display">
              {access.code.match(/.{1,4}/g)?.join(' ')}
            </Copy>
            <Copy muted>
              Use até{' '}
              {new Date(access.expires_at).toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
              })}
              . Depois de entrar, o acesso dura até {access.session_hours} horas e depende do
              vínculo ativo.
            </Copy>
            <Action secondary title="Copiar ou compartilhar código" onPress={() => void share()} />
            <Action
              secondary
              destructive
              title="Encerrar este acesso"
              disabled={command.busy}
              onPress={() =>
                void command.run(
                  '/students/' + student.id + '/learner-access/' + access.id + '/revoke',
                  {},
                  () => {
                    setAccess(null);
                    setMessage('Acesso encerrado.');
                  },
                )
              }
            />
          </>
        )}
        <Action
          title={access ? 'Gerar outro código' : 'Gerar código'}
          disabled={command.busy}
          onPress={() => {
            setMessage('');
            void command.run<Access>('/students/' + student.id + '/learner-access', {}, setAccess);
          }}
        />
        <SaveState command={command} />
        {!!message && <Notice text={message} />}
      </Sheet>
    </>
  );
}
