import { useState } from 'react';
import { goTo } from '@/app/go';
import { View, Share, Platform } from 'react-native';
import {
  Settings,
  Pencil,
  CircleHelp,
  BookOpen,
  LogOut,
  Fingerprint,
  Users,
} from 'lucide-react-native';
import { useResource } from '@/shared/data/hooks';
import { useWorkspace } from '@/app/Workspace';
import { Page, Card, Copy, Action, Notice } from '@/shared/ui';
import { MenuRow, Badge } from '@/shared/ui/learning';
import { ScreenTitle } from '@/shared/ui/presentation';
import { Sheet } from '@/shared/ui/Sheet';
import { Avatar } from './Avatar';
import { LoadState } from '@/shared/ui/ResourceState';
import { ProfileCard } from './ProfileCard';
import type { ScreenProps } from '@/app/routes';
import { journeyLabels } from '@/features/onboarding/journeys';
export function ProfileScreen({ navigation }: ScreenProps<'Profile'>) {
  const { logout, journey, changeJourney, profileChanged } = useWorkspace();
  const data = useResource<{
    id: string;
    display_name: string;
    profession: string;
    avatar_uri?: string | null;
  }>('/me');
  const [edit, setEdit] = useState(false);
  const [help, setHelp] = useState(false);
  const [invites, setInvites] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [shareStatus, setShareStatus] = useState('');
  async function shareIdentifier() {
    if (!data.data?.id) return;
    setShareStatus('');
    try {
      if (Platform.OS === 'web' && navigator.clipboard) {
        await navigator.clipboard.writeText(data.data.id);
        setShareStatus('Identificador copiado.');
      } else {
        await Share.share({ message: data.data.id, title: 'Meu identificador no Eleva' });
      }
    } catch {
      setShareStatus('Não foi possível compartilhar. O identificador continua disponível acima.');
    }
  }
  return (
    <Page>
      <ScreenTitle title="Perfil" />
      <LoadState resource={data} />
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Avatar name={data.data?.display_name || 'E'} uri={data.data?.avatar_uri} size={72} />
          <View style={{ flex: 1, gap: 8 }}>
            <Copy heading>{data.data?.display_name || ' '}</Copy>
            <Badge text={journeyLabels[journey]} />
          </View>
        </View>
        <Action secondary icon={Pencil} title="Editar perfil" onPress={() => setEdit(true)} />
      </Card>
      <MenuRow
        icon={Settings}
        title="Configurações"
        detail="Aparência, leitura e acessibilidade"
        onPress={() => navigation.navigate('Settings')}
      />
      <MenuRow
        icon={Fingerprint}
        title="Meu identificador"
        detail="Para receber aulas e vínculos"
        onPress={() => setInvites(true)}
      />
      <MenuRow
        icon={BookOpen}
        title="Orientações pedagógicas"
        detail="Conteúdos para apoiar a aprendizagem"
        onPress={() => navigation.navigate('Library')}
      />
      <MenuRow
        icon={Users}
        title="Trocar de espaço"
        detail="Responsável, professor ou gestor"
        onPress={changeJourney}
      />
      <MenuRow
        icon={CircleHelp}
        title="Ajuda"
        detail="Como usar o Eleva"
        onPress={() => setHelp(true)}
      />
      <Action
        secondary
        destructive
        icon={LogOut}
        title="Sair da conta"
        onPress={() => setConfirm(true)}
      />
      <Sheet visible={edit} title="Editar perfil" close={() => setEdit(false)}>
        <ProfileCard
          changed={async () => {
            await profileChanged();
            await data.reload();
            setEdit(false);
          }}
          photoChanged={data.reload}
        />
      </Sheet>
      <Sheet visible={invites} title="Meu identificador" close={() => setInvites(false)}>
        <Copy>
          Passe este identificador a quem vai enviar uma aula ou um vínculo. Nada é liberado até
          você aceitar.
        </Copy>
        <Card>
          <Copy>{data.data?.id || 'Carregando…'}</Copy>
        </Card>
        <Action
          secondary
          title={Platform.OS === 'web' ? 'Copiar identificador' : 'Compartilhar identificador'}
          disabled={!data.data?.id}
          onPress={() => void shareIdentifier()}
        />
        {!!shareStatus && <Notice text={shareStatus} />}
        <Action
          title="Aceitar convite"
          onPress={() => {
            setInvites(false);
            goTo(navigation, 'Children', { invite: Date.now() });
          }}
        />
      </Sheet>
      <Sheet visible={help} title="Como usar o Eleva" close={() => setHelp(false)}>
        <Copy>
          Em Estudantes, adicione um cadastro ou aceite um convite. Na jornada de cada estudante,
          registre o ponto de partida, abra aulas e acompanhe os resultados.
        </Copy>
        <Copy>
          Professores criam e compartilham aulas. Compartilhar uma aula não compartilha dados
          pessoais de estudantes.
        </Copy>
        <Copy>
          Em Configurações você ajusta aparência, tamanho do texto, leitura e apoio em Libras.
        </Copy>
        <Action
          secondary
          title="Abrir configurações"
          onPress={() => {
            setHelp(false);
            navigation.navigate('Settings');
          }}
        />
      </Sheet>
      <Sheet visible={confirm} title="Sair do Eleva?" close={() => setConfirm(false)}>
        <Copy>
          Seus registros salvos continuam disponíveis ao entrar novamente. Confira se há alterações
          pendentes antes de sair.
        </Copy>
        <Action secondary title="Continuar no Eleva" onPress={() => setConfirm(false)} />
        <Action destructive icon={LogOut} title="Sair da conta" onPress={logout} />
      </Sheet>
    </Page>
  );
}
