import React, { useEffect, useState } from 'react';
import { Card, Copy, Field, Action, Notice } from '@/shared/ui';
import { useResource, useCommand } from '@/features/learning/hooks';
export function ProfileCard({ changed }: { changed?: () => Promise<void> }) {
  const result = useResource<{
    id: string;
    display_name: string;
    profession: 'teacher' | 'guardian';
  }>('/me');
  const save = useCommand();
  const [name, setName] = useState('');
  useEffect(() => {
    if (result.data) {
      setName(result.data.display_name);
    }
  }, [result.data]);
  return (
    <Card>
      <Copy heading>Minha conta adulta</Copy>
      <Field label="Seu nome no Eleva" value={name} onChangeText={setName} maxLength={100} />
      <Action
        title="Salvar perfil"
        disabled={save.busy || !name.trim() || !result.data}
        onPress={() =>
          void save.run(
            '/me',
            { display_name: name, profession: result.data!.profession },
            changed,
            'PATCH',
          )
        }
      />
      {!!save.message && <Notice text={save.message} />}
      {!!save.error && <Notice error text={save.error} />}
    </Card>
  );
}
