import { useState } from 'react';
import { KeyRound } from 'lucide-react-native';
import { MenuRow } from '@/shared/ui/learning';
import { Sheet } from '@/shared/ui/Sheet';
import type { Student } from '@/shared/contracts';
import { PasswordAccess } from './PasswordAccess';

export function LearnerAccessCard({ student }: { student: Student }) {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <MenuRow
        icon={KeyRound}
        title="Acesso do estudante"
        detail="Usuário e senha para entrar"
        onPress={() => setVisible(true)}
      />
      <Sheet visible={visible} title="Acesso do estudante" close={() => setVisible(false)}>
        <PasswordAccess student={student} visible={visible} />
      </Sheet>
    </>
  );
}
