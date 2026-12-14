import { View } from 'react-native';
import { BookOpen, Users, School, type LucideIcon } from 'lucide-react-native';
import { Page, Copy, Notice } from '@/shared/ui';
import { MenuRow, Mascot } from '@/shared/ui/learning';
import { ScreenTitle } from '@/shared/ui/presentation';
import { type AdultJourney, journeyLabels } from './journeys';

const journeyMeta: Record<AdultJourney, { icon: LucideIcon; detail: string }> = {
  manager: {
    icon: School,
    detail: 'Acompanhar indicadores, escolas, turmas, equipe e relatórios',
  },
  teacher: {
    icon: BookOpen,
    detail: 'Criar aulas e trilhas, disponibilizar às turmas e acompanhar relatórios',
  },
  guardian: {
    icon: Users,
    detail: 'Acompanhar descobertas, orientações e relatórios dos estudantes vinculados',
  },
};

const preferredOrder: AdultJourney[] = ['manager', 'teacher', 'guardian'];

export function JourneyPicker({
  available,
  choose,
  busy,
  error,
}: {
  available: AdultJourney[];
  choose: (journey: AdultJourney) => void;
  busy: boolean;
  error: string;
}) {
  const options = preferredOrder.filter((role) => available.includes(role));
  return (
    <Page>
      <View style={{ alignItems: 'center' }}>
        <Mascot size={100} />
      </View>
      <ScreenTitle
        title="Seu espaço no Elevva"
        subtitle="Escolha qual espaço vinculado à sua conta deseja abrir agora."
      />
      {options.map((role) => (
        <MenuRow
          key={role}
          icon={journeyMeta[role].icon}
          title={journeyLabels[role]}
          detail={journeyMeta[role].detail}
          onPress={() => !busy && choose(role)}
        />
      ))}
      {!options.length && (
        <Notice text="Nenhum espaço ativo foi encontrado nesta conta. Solicite um vínculo à coordenação da escola." />
      )}
      <Copy muted>
        Apenas os perfis efetivamente vinculados à sua conta aparecem aqui. Escolas e estudantes
        continuam exigindo autorização própria.
      </Copy>
      {busy && <Notice text="Preparando seu espaço…" />}
      {!!error && <Notice error text={error} />}
    </Page>
  );
}
