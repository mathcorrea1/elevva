import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { Camera, Trash2 } from 'lucide-react-native';
import { Copy, Field, Action, Notice } from '@/shared/ui';
import { useResource, useCommand } from '@/features/learning/hooks';
import { pickImage } from '@/features/trails/pickImage';
import { Avatar } from './Avatar';

const MAX_PHOTO = 2 * 1024 * 1024;
type Me = {
  id: string;
  display_name: string;
  profession: 'teacher' | 'guardian';
  avatar_uri?: string | null;
};

/** Name and photo, the same for guardians, teachers and managers. */
export function ProfileCard({
  changed,
  photoChanged,
}: {
  changed?: () => Promise<void>;
  photoChanged?: () => Promise<void>;
}) {
  const result = useResource<Me>('/me');
  const save = useCommand();
  const photo = useCommand();
  const [name, setName] = useState('');
  const [pickError, setPickError] = useState('');
  // The resource is read again after a photo change (and after the picker returns); a name typed
  // and not yet saved must survive that.
  const seeded = useRef({ id: '', name: '' });
  useEffect(() => {
    const me = result.data;
    if (!me) return;
    const previous = seeded.current;
    seeded.current = { id: me.id, name: me.display_name };
    setName((typed) =>
      me.id !== previous.id || typed === previous.name ? me.display_name : typed,
    );
  }, [result.data]);
  async function choose() {
    setPickError('');
    try {
      const picked = await pickImage();
      if (!picked) return;
      if (picked.fileSize > MAX_PHOTO) {
        setPickError('Escolha uma imagem de até 2 MB.');
        return;
      }
      await photo.run(
        '/me/avatar',
        { image_base64: picked.base64 },
        async () => {
          await result.reload();
          await photoChanged?.();
        },
        'PUT',
      );
    } catch (e) {
      setPickError((e as Error).message);
    }
  }
  const hasPhoto = !!result.data?.avatar_uri;
  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Avatar
          name={name || result.data?.display_name || 'E'}
          uri={result.data?.avatar_uri}
          size={72}
        />
        <View style={{ flex: 1, gap: 8 }}>
          <Action
            secondary
            icon={Camera}
            title={hasPhoto ? 'Trocar foto' : 'Adicionar foto'}
            disabled={photo.busy || !result.data}
            onPress={() => void choose()}
          />
        </View>
      </View>
      {hasPhoto && (
        <Action
          quiet
          destructive
          icon={Trash2}
          title="Remover foto"
          disabled={photo.busy}
          onPress={() =>
            void photo.run(
              '/me/avatar',
              { image_base64: null },
              async () => {
                await result.reload();
                await photoChanged?.();
              },
              'PUT',
            )
          }
        />
      )}
      {!!pickError && <Notice error text={pickError} />}
      {!!photo.error && (
        <Notice
          error
          text="Não foi possível salvar a foto. Escolha uma imagem PNG, JPG ou WebP de até 2 MB e tente de novo."
        />
      )}
      <Field label="Nome" value={name} onChangeText={setName} maxLength={100} />
      <Action
        title={save.busy ? 'Salvando…' : 'Salvar'}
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
      {!!save.error && <Notice error text={save.error} />}
      {!save.error && !!save.message && save.message !== 'Salvo.' && (
        <Copy muted>{save.message}</Copy>
      )}
    </View>
  );
}
