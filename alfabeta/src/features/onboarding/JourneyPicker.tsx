import { View } from 'react-native';
import { BookOpen, Users, School } from 'lucide-react-native';
import { Page, Copy, Notice } from '@/shared/ui';
import { MenuRow, Mascot } from '@/shared/ui/learning';
import { ScreenTitle } from '@/shared/ui/presentation';
import { type AdultJourney, journeyLabels } from './journeys';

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
  return (
    <Page>
      <View style={{ alignItems: 'center' }}>
        <Mascot size={100} />
      </View>
      <ScreenTitle title="Seu espaço no Elevva" subtitle="Como você quer usar esta conta agora?" />
      <MenuRow
        icon={BookOpen}
        title={journeyLabels.teacher}
        detail="Criar aulas e acompanhar estudantes vinculados"
        onPress={() => !busy && choose('teacher')}
      />
      <MenuRow
        icon={Users}
        title={journeyLabels.guardian}
        detail="Aprender em família, com ou sem vínculo escolar"
        onPress={() => !busy && choose('guardian')}
      />
      {available.includes('manager') ? (
        <MenuRow
          icon={School}
          title={journeyLabels.manager}
          detail="Organizar suas instituições, turmas e equipe"
          onPress={() => !busy && choose('manager')}
        />
      ) : (
        <Copy muted size="caption">
          A gestão escolar fica disponível após um vínculo institucional autorizado. Seu
          identificador para convites está no Perfil.
        </Copy>
      )}
      <Copy muted>
        O contexto organiza sua experiência. Cada escola e estudante continuam exigindo autorização
        própria.
      </Copy>
      {busy && <Notice text="Preparando seu espaço…" />}
      {!!error && <Notice error text={error} />}
    </Page>
  );
}
