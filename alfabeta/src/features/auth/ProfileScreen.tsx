import { useContext, useState } from 'react';
import { goTo } from '@/app/go';
import { View, Share, Platform } from 'react-native';
import {
  Settings,
  Pencil,
  CircleHelp,
  BookOpen,
  LogOut,
  Fingerprint,
  Repeat,
  Play,
  Hand,
} from 'lucide-react-native';
import { useCommand, useResource } from '@/shared/data/hooks';
import { useWorkspace } from '@/app/Workspace';
import { Page, Card, Copy, Action, Field, Notice } from '@/shared/ui';
import { MenuRow, Badge, SegmentedTabs } from '@/shared/ui/learning';
import { ScreenTitle } from '@/shared/ui/presentation';
import { Sheet } from '@/shared/ui/Sheet';
import { Avatar } from './Avatar';
import { LoadState, SaveState } from '@/shared/ui/ResourceState';
import { ProfileCard } from './ProfileCard';
import { FollowupCard } from '@/features/feedback/FollowupCard';
import { replayOnboarding } from '@/features/onboarding/OnboardingGate';
import { LibrasContext } from '@/features/accessibility/libras-context';
import type { ScreenProps } from '@/app/routes';
import { type AdultJourney, journeyLabels } from '@/features/onboarding/journeys';

export function ProfileScreen({ navigation }: ScreenProps<'Profile'>) {
  const { logout, journey, changeJourney, profileChanged } = useWorkspace();
  const { open: openLibras } = useContext(LibrasContext);
  const data = useResource<{
    id: string;
    display_name: string;
    profession: string;
    avatar_uri?: string | null;
    available_journeys?: AdultJourney[];
  }>('/me');
  const saveFeedback = useCommand();
  const [edit, setEdit] = useState(false);
  const [help, setHelp] = useState(false);
  const [helpTab, setHelpTab] = useState<'guide' | 'feedback'>('guide');
  const [feedback, setFeedback] = useState('');
  const sent = useResource<{ id: string; created_at: string }[]>(
    help && helpTab === 'feedback' ? '/feedback' : null,
  );
  const [invites, setInvites] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [shareStatus, setShareStatus] = useState('');
  const availableJourneys = (data.data?.available_journeys || []).filter((j): j is AdultJourney =>
    j in journeyLabels,
  );
  const canSwitchJourney = availableJourneys.length > 1;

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
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <View style={{ flex: 1, minWidth: 140 }}>
            <Action secondary icon={Pencil} title="Editar perfil" onPress={() => setEdit(true)} />
          </View>
          {canSwitchJourney && (
            <View style={{ flex: 1, minWidth: 140 }}>
              <Action
                secondary
                icon={Repeat}
                title="Trocar espaço"
                accessibilityLabel={
                  'Trocar espaço: ' + availableJourneys.map((j) => journeyLabels[j]).join(', ')
                }
                onPress={changeJourney}
              />
            </View>
          )}
        </View>
        {canSwitchJourney && (
          <Copy muted size="caption">
            Espaços vinculados a esta conta:{' '}
            {availableJourneys.map((j) => journeyLabels[j]).join(' · ')}.
          </Copy>
        )}
      </Card>
      <MenuRow
        icon={Settings}
        title="Configurações e acessibilidade"
        detail="Aparência, texto, leitura em voz alta e Libras"
        onPress={() => navigation.navigate('Settings')}
      />
      <MenuRow
        icon={Fingerprint}
        title="Meu identificador"
        detail="Para receber vínculos de estudantes ou aulas compartilhadas"
        onPress={() => setInvites(true)}
      />
      <MenuRow
        icon={BookOpen}
        title="Orientações pedagógicas"
        detail="Biblioteca de orientações e materiais de apoio"
        onPress={() => navigation.navigate('Library')}
      />
      <MenuRow
        icon={CircleHelp}
        title="Ajuda e sugestões"
        detail="Guia do seu perfil, suporte e envio de sugestões"
        onPress={() => {
          setHelpTab('guide');
          setHelp(true);
        }}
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
          Passe este identificador a quem vai enviar uma aula ou um vínculo de estudante. Nada é
          liberado até você aceitar.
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
          title="Vincular estudante por código"
          onPress={() => {
            setInvites(false);
            goTo(navigation, 'Children', { invite: Date.now() });
          }}
        />
      </Sheet>
      <Sheet visible={help} title="Ajuda e sugestões" close={() => setHelp(false)}>
        <SegmentedTabs
          label="Seções de ajuda"
          value={helpTab}
          onChange={(v) => setHelpTab(v as 'guide' | 'feedback')}
          options={[
            { value: 'guide', label: 'Como usar' },
            { value: 'feedback', label: 'Sugestão' },
          ]}
        />
        {helpTab === 'guide' ? (
          <>
            {journey === 'manager' ? (
              <Copy>
                Use Início para consultar indicadores, Escolas para administrar turmas e equipe, e
                Relatórios para acompanhar resultados gerais e individuais da instituição.
              </Copy>
            ) : journey === 'teacher' ? (
              <Copy>
                Em Aulas, crie manualmente ou com IA e disponibilize para turmas. Em Trilhas,
                organize sequências de aulas. Em Estudantes e Relatórios, acompanhe evidências e
                análises com revisão docente.
              </Copy>
            ) : (
              <Copy>
                Em Estudantes, acompanhe a jornada de quem está vinculado à sua conta, consulte
                orientações do professor e veja os relatórios de atividades realizadas.
              </Copy>
            )}
            <Copy muted>
              Compartilhar uma aula entre professores nunca compartilha dados pessoais de
              estudantes. Vínculos de acompanhamento são aceitos em Estudantes.
            </Copy>
            <Action
              icon={Play}
              title={'Ver guia rápido (' + journeyLabels[journey] + ')'}
              onPress={() => {
                setHelp(false);
                replayOnboarding(journey);
              }}
            />
            <Action
              secondary
              icon={Settings}
              title="Configurações e acessibilidade"
              onPress={() => {
                setHelp(false);
                navigation.navigate('Settings');
              }}
            />
            <Action
              secondary
              icon={Hand}
              title="Tradutor de instruções em Libras"
              onPress={() => {
                setHelp(false);
                openLibras();
              }}
            />
          </>
        ) : (
          <>
            <Copy muted>
              Conte o que ajudaria no seu dia a dia. Não inclua nomes ou dados pessoais de
              estudantes.
            </Copy>
            <Field
              label="Sua sugestão para o Eleva"
              value={feedback}
              onChangeText={setFeedback}
              multiline
              maxLength={2000}
            />
            <Action
              title={saveFeedback.busy ? 'Salvando…' : 'Enviar sugestão'}
              disabled={feedback.trim().length < 10 || saveFeedback.busy}
              onPress={() =>
                void saveFeedback.run('/feedback', { text: feedback }, async () => {
                  setFeedback('');
                  await sent.reload();
                })
              }
            />
            {!!sent.data?.[0] && (
              <Copy muted size="caption">
                Último envio: {new Date(sent.data[0].created_at).toLocaleString('pt-BR')}.
              </Copy>
            )}
            <SaveState command={saveFeedback} />
            <FollowupCard />
          </>
        )}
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
