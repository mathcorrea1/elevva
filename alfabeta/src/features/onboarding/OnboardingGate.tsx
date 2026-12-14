import { useEffect, useState, type PropsWithChildren } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BookOpen } from 'lucide-react-native';
import { useTheme, tokens } from '@/shared/theme/ThemeProvider';
import { Action, Copy, decorativeProps } from '@/shared/ui';
import { Mascot, Badge } from '@/shared/ui/learning';
import { LibrasAction } from '@/features/accessibility/libras-context';
import type { AdultJourney } from './journeys';

export type OnboardingAudience = AdultJourney | 'learner' | 'general';

type Slide = {
  tag: string;
  title: string;
  description: string;
  badge: string;
};

const slidesByAudience: Record<OnboardingAudience, Slide[]> = {
  general: [
    {
      tag: 'UM MUNDO DE DESCOBERTAS',
      title: 'Pequenos passos.\nNovas descobertas.',
      description: 'Aprender a ler abre novos caminhos. Vamos percorrer esse caminho juntos?',
      badge: 'Prazer, eu sou o Lumi!',
    },
    {
      tag: 'CADA ESTUDANTE, UM CAMINHO',
      title: 'Aprender no\npróprio ritmo.',
      description:
        'Aulas, trilhas e registros ajudam a acompanhar cada descoberta, com apoio de quem está por perto.',
      badge: 'Uma descoberta de cada vez',
    },
    {
      tag: 'DA REDE À SALA DE AULA',
      title: 'Juntos, a gente\nvai mais longe.',
      description:
        'Gestores, professores e responsáveis acompanham somente escolas e estudantes com vínculo autorizado.',
      badge: 'Cuidar. Ensinar. Acompanhar.',
    },
  ],
  teacher: [
    {
      tag: 'GUIA DO PROFESSOR · 1 DE 3',
      title: 'Crie aulas\ne trilhas.',
      description:
        'Em Aulas, monte atividades manualmente ou com apoio da IA. Depois, organize a sequência em Trilhas.',
      badge: 'Autoria com revisão docente',
    },
    {
      tag: 'GUIA DO PROFESSOR · 2 DE 3',
      title: 'Disponibilize\npor turma.',
      description:
        'Escolha escola, turmas e, se precisar, estudantes específicos. Compartilhar com colegas não libera dados de estudantes.',
      badge: 'Escola → Turmas → Estudantes',
    },
    {
      tag: 'GUIA DO PROFESSOR · 3 DE 3',
      title: 'Acompanhe\nnos relatórios.',
      description:
        'Consulte evidências da turma e de cada estudante, revise sugestões da IA e ajuste acessibilidade em Perfil → Configurações.',
      badge: 'Decisão pedagógica humana',
    },
  ],
  manager: [
    {
      tag: 'GUIA DO GESTOR · 1 DE 3',
      title: 'Indicadores\nno Início.',
      description:
        'Veja o resumo da instituição selecionada: turmas, equipe, estudantes vinculados e tarefas concluídas.',
      badge: 'Visão geral institucional',
    },
    {
      tag: 'GUIA DO GESTOR · 2 DE 3',
      title: 'Estrutura\nem Escolas.',
      description:
        'Organize escolas, crie turmas, gerencie a equipe e acompanhe matrículas dentro do seu escopo autorizado.',
      badge: 'Instituição → Escolas → Turmas',
    },
    {
      tag: 'GUIA DO GESTOR · 3 DE 3',
      title: 'Relatórios gerais\ne individuais.',
      description:
        'Filtre por escola, turma, período e habilidades para acompanhar evidências reais de aprendizagem.',
      badge: 'Dados dos mesmos registros',
    },
  ],
  guardian: [
    {
      tag: 'GUIA DO RESPONSÁVEL · 1 DE 3',
      title: 'Acompanhe cada\ndescoberta.',
      description:
        'Em Início e Estudantes, veja as aulas, trilhas e o ponto de partida de quem está vinculado à sua conta.',
      badge: 'Acompanhamento seguro',
    },
    {
      tag: 'GUIA DO RESPONSÁVEL · 2 DE 3',
      title: 'Orientações e\nrelatórios.',
      description:
        'Consulte o histórico de atividades realizadas e as orientações registradas pelo professor.',
      badge: 'Parceria família e escola',
    },
    {
      tag: 'GUIA DO RESPONSÁVEL · 3 DE 3',
      title: 'Acessibilidade\nsob medida.',
      description:
        'Em Perfil → Configurações, ajuste tamanho do texto, contraste, tema, leitura em voz alta e apoio em Libras.',
      badge: 'Cada estudante no seu ritmo',
    },
  ],
  learner: [
    {
      tag: 'GUIA DO ESTUDANTE · 1 DE 3',
      title: 'Suas aulas em\nAprender.',
      description: 'Toque na próxima aula para continuar de onde parou.',
      badge: 'Oi, eu sou o Lumi!',
    },
    {
      tag: 'GUIA DO ESTUDANTE · 2 DE 3',
      title: 'Explore suas\ntrilhas.',
      description: 'Cada trilha mostra o caminho das aulas preparadas para você.',
      badge: 'Um passo de cada vez',
    },
    {
      tag: 'GUIA DO ESTUDANTE · 3 DE 3',
      title: 'Ajuste em\nMeu espaço.',
      description: 'Mude cores, tamanho das letras e leitura das instruções quando precisar.',
      badge: 'Do jeito que fica melhor',
    },
  ],
};

const listeners = new Set<(audience: OnboardingAudience) => void>();
export const replayOnboarding = (audience: OnboardingAudience = 'general') =>
  listeners.forEach((show) => show(audience));

function Onboarding({ audience, done }: { audience: OnboardingAudience; done: () => void }) {
  const [step, setStep] = useState(0);
  const { colors, preferences } = useTheme();
  const slides = slidesByAudience[audience] || slidesByAudience.general;
  const slide = slides[step] || slides[0];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.primary }}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, width: '100%', maxWidth: 620, alignSelf: 'center' }}
      >
        <View
          style={{
            padding: 24,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Text
            style={{
              fontFamily: tokens.fontDisplay,
              fontSize: 25 * preferences.font_scale,
              color: colors.onPrimary,
            }}
          >
            eleva
          </Text>
          <LibrasAction />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Pular apresentação"
            onPress={done}
            style={{ padding: 14, borderRadius: 24, borderWidth: 1, borderColor: colors.onPrimary }}
          >
            <Text
              style={{
                color: colors.onPrimary,
                fontFamily: tokens.fontMedium,
                fontSize: 12 * preferences.font_scale,
              }}
            >
              Pular
            </Text>
          </Pressable>
        </View>
        <>
          <View
            style={{
              minHeight: 240,
              padding: 12,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <View
              style={{
                backgroundColor: colors.primarySoft,
                padding: 16,
                borderRadius: 120,
                alignItems: 'center',
              }}
            >
              <Mascot
                size={190}
                label="Lumi, uma capivara com mochila e livro, acena para dar boas-vindas."
              />
            </View>
            <View style={{ alignItems: 'center' }}>
              <Badge text={slide.badge} warm />
            </View>
          </View>
          <View
            style={{
              flexGrow: 1,
              backgroundColor: colors.surface,
              borderTopLeftRadius: 32,
              borderTopRightRadius: 32,
              padding: 28,
              gap: 18,
            }}
          >
            <View
              style={{ flexDirection: 'row', gap: 6 }}
              accessible
              accessibilityLabel={'Apresentação, etapa ' + (step + 1) + ' de ' + slides.length}
            >
              {slides.map((_, i) => (
                <View
                  key={i}
                  style={{
                    width: i === step ? 28 : 8,
                    height: 6,
                    borderRadius: 4,
                    backgroundColor: i === step ? colors.primary : colors.divider,
                  }}
                />
              ))}
            </View>
            <Text
              style={{
                fontFamily: tokens.fontSemibold,
                color: colors.primary,
                letterSpacing: 1.6,
                fontSize: 12 * preferences.font_scale,
              }}
            >
              {slide.tag}
            </Text>
            <Copy heading headingLevel={1} size="display">
              {slide.title}
            </Copy>
            <Copy muted>{slide.description}</Copy>
            <View style={{ flexGrow: 1, minHeight: 8 }} />
            <Action
              title={step === slides.length - 1 ? 'Vamos começar' : 'Continuar →'}
              onPress={() => (step === slides.length - 1 ? done() : setStep(step + 1))}
            />
            <Action
              quiet
              title={audience === 'general' ? 'Já tenho uma conta' : 'Fechar guia'}
              onPress={done}
            />
            <View
              style={{
                flexDirection: 'row',
                gap: 7,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <BookOpen size={14} color={colors.secondary} {...decorativeProps} />
              <Copy muted size="caption">
                Seu próximo capítulo começa aqui.
              </Copy>
            </View>
          </View>
        </>
      </ScrollView>
    </SafeAreaView>
  );
}
export function OnboardingGate({ children }: PropsWithChildren) {
  const [visible, setVisible] = useState(false);
  const [audience, setAudience] = useState<OnboardingAudience>('general');
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    // The welcome tour is optional and never blocks sign-in; users can open a short
    // profile-tailored guide from Help or Settings whenever they want.
    setChecked(true);
    const show = (next: OnboardingAudience) => {
      setAudience(next);
      setVisible(true);
    };
    listeners.add(show);
    return () => {
      listeners.delete(show);
    };
  }, []);
  return (
    <View style={{ flex: 1 }}>
      <View
        style={{ flex: 1, display: checked && !visible ? 'flex' : 'none' }}
        accessibilityElementsHidden={!checked || visible}
      >
        {children}
      </View>
      {checked && visible && (
        <Onboarding
          key={audience}
          audience={audience}
          done={() => {
            setVisible(false);
            void AsyncStorage.setItem('eleva.onboarding.v1', 'done').catch(() => undefined);
          }}
        />
      )}
    </View>
  );
}
