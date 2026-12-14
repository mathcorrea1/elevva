import { useState } from 'react';
import { Page, Card, Copy, Action, Notice } from '@/shared/ui';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { useCommand } from '@/shared/data/hooks';
import { useWorkspace } from '@/app/Workspace';
import { Reading } from './Reading';
import { Libras } from './Libras';
import { EnvironmentStatus } from './EnvironmentStatus';
import { SaveState } from '@/shared/ui/ResourceState';
import { Pills, MenuRow, SegmentedTabs } from '@/shared/ui/learning';
import { ScreenTitle } from '@/shared/ui/presentation';
import { Sheet } from '@/shared/ui/Sheet';
import { Info, Play } from 'lucide-react-native';
import { replayOnboarding } from '@/features/onboarding/OnboardingGate';

export function SettingsScreen({ audience = 'adult' }: { audience?: 'adult' | 'learner' }) {
  const { preferences, update } = useTheme();
  const { journey } = useWorkspace();
  const appearanceSave = useCommand();
  const [section, setSection] = useState('appearance');
  const [about, setAbout] = useState(false);

  return (
    <Page>
      <ScreenTitle
        title="Configurações"
        subtitle="Acessibilidade, aparência, leitura em voz alta e Libras."
        action={
          <Action
            title={appearanceSave.busy ? 'Salvando…' : 'Salvar'}
            disabled={appearanceSave.busy}
            onPress={() =>
              void appearanceSave.run('/me/preferences', preferences, undefined, 'PUT')
            }
          />
        }
      />
      <SaveState command={appearanceSave} />
      <SegmentedTabs
        label="Categorias de configurações"
        value={section}
        onChange={setSection}
        options={[
          { value: 'appearance', label: 'Aparência' },
          { value: 'reading', label: 'Leitura' },
          { value: 'libras', label: 'Libras' },
        ]}
      />
      {section === 'appearance' && (
        <>
          <Card>
            <Copy heading>Tema e contraste</Copy>
            <Pills
              options={[
                { value: 'system', label: 'Sistema' },
                { value: 'light', label: 'Claro' },
                { value: 'dark', label: 'Escuro' },
              ]}
              value={preferences.theme}
              onChange={(value) => update({ theme: value as 'system' | 'light' | 'dark' })}
            />
            <Action
              secondary
              title={'Alto contraste: ' + (preferences.contrast ? 'ativado' : 'desativado')}
              selected={preferences.contrast}
              onPress={() => update({ contrast: !preferences.contrast })}
            />
            <Copy muted size="caption">
              O alto contraste funciona de forma independente nos modos claro e escuro.
            </Copy>
          </Card>
          <Card>
            <Copy heading>Texto e movimento</Copy>
            <Copy muted>Ampliação adicional ao tamanho de fonte configurado no aparelho.</Copy>
            <Pills
              options={[
                { value: '1', label: 'Padrão' },
                { value: '1.25', label: 'Maior' },
                { value: '1.5', label: 'Muito maior' },
              ]}
              value={String(preferences.font_scale)}
              onChange={(v) => update({ font_scale: Number(v) as 1 | 1.25 | 1.5 })}
            />
            <Action
              secondary
              title={
                'Reduzir movimento: ' + (preferences.reduce_motion ? 'ativado' : 'seguir sistema')
              }
              selected={preferences.reduce_motion}
              onPress={() => update({ reduce_motion: !preferences.reduce_motion })}
            />
          </Card>
          <Copy muted size="caption">
            {'As mudanças entram em vigor na hora neste aparelho. Toque em Salvar para manter estas preferências na ' +
              (audience === 'learner' ? 'sessão deste estudante.' : 'sua conta.')}
          </Copy>
        </>
      )}
      {section === 'reading' && (
        <>
          <Card>
            <Copy heading>Ouvir instruções (síntese de voz)</Copy>
            <Copy muted>
              Exibe o botão Ouvir/Parar/Repetir com a voz em português do aparelho quando a
              atividade permite apoio de leitura.
            </Copy>
            <Action
              secondary
              title={'Botão de leitura nas atividades: ' + (preferences.read_enabled ? 'visível' : 'oculto')}
              selected={preferences.read_enabled}
              onPress={() => update({ read_enabled: !preferences.read_enabled })}
            />
            <Copy>Exemplo: Escolha uma resposta e confirme. Você pode ouvir novamente.</Copy>
            <Reading text="Escolha uma resposta e confirme. Você pode ouvir novamente." />
          </Card>
          <Card>
            <Copy heading>Leitor de tela do aparelho</Copy>
            <Copy muted>
              A leitura de instruções acima é diferente do leitor de tela do sistema (TalkBack no
              Android e VoiceOver no iOS). O Eleva mantém rótulos, ordem de foco e botões nativos
              para funcionar com o leitor ativado no seu aparelho.
            </Copy>
          </Card>
        </>
      )}
      {section === 'libras' && <Libras />}
      {audience === 'adult' && (
        <>
          <MenuRow
            icon={Play}
            title="Ver guia rápido do aplicativo"
            detail="Apresentação curta e opcional do seu perfil"
            onPress={() => replayOnboarding(journey)}
          />
          <MenuRow
            icon={Info}
            title="Sobre esta versão"
            detail="Status de recursos e revisão pedagógica"
            onPress={() => setAbout(true)}
          />
          <Sheet visible={about} title="Sobre o Eleva" close={() => setAbout(false)}>
            <Copy>
              Uma aplicação para aprender e acompanhar, com respeito ao ritmo de cada estudante.
            </Copy>
            <Notice text="Conteúdos pedagógicos e vídeos essenciais de Libras passam por revisão humana antes do uso real." />
            <EnvironmentStatus />
          </Sheet>
        </>
      )}
    </Page>
  );
}
