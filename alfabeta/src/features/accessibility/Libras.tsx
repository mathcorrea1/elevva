import React, { useContext } from 'react';
import { Platform, Linking } from 'react-native';
import { Hand } from 'lucide-react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Card, Copy, Action } from '@/shared/ui';
import { librasManifest } from './libras-manifest';
import type { LibrasVideo } from './libras-manifest';
import { LibrasContext } from './libras-context';

function ReviewedVideo({ video }: { video: LibrasVideo }) {
  const player = useVideoPlayer(video.url);
  return (
    <Card>
      <Copy>{video.title}</Copy>
      <VideoView
        player={player}
        nativeControls
        style={{ width: '100%', minHeight: 240 }}
        accessibilityLabel={'Vídeo em Libras: ' + video.title}
      />
      <Copy>{video.transcript}</Copy>
      <Copy muted>
        Revisão: {video.reviewer}, {video.reviewedAt}. Licença: {video.license}
      </Copy>
    </Card>
  );
}

export function Libras({ showLauncher = true }: { showLauncher?: boolean }) {
  const { open } = useContext(LibrasContext);
  return (
    <>
      {showLauncher && (
        <Card>
          <Copy heading>Tradutor de instruções (VLibras)</Copy>
          <Copy muted>
            Selecione uma instrução pública ou, no acesso adulto, digite uma instrução curta para
            enviar com seu consentimento ao avatar do VLibras em ambiente isolado.
          </Copy>
          <Action icon={Hand} title="Abrir tradutor em Libras" onPress={open} />
          <Copy muted size="caption">
            O VLibras é um recurso web externo: requer internet, não traduz automaticamente telas
            privadas do aplicativo e não substitui intérprete humano.
          </Copy>
        </Card>
      )}
      <Card>
        <Copy heading>Sobre o apoio em Libras</Copy>
        <Copy>
          {librasManifest.length
            ? 'Conteúdos essenciais com vídeos revisados.'
            : 'Vídeos com interpretação humana ainda não estão disponíveis. O avatar automático requer internet e não substitui um intérprete.'}
        </Copy>
        {librasManifest.map((v) => (
          <ReviewedVideo key={v.id} video={v} />
        ))}
        <Action
          secondary
          title="Conhecer o VLibras oficial"
          onPress={() => {
            if (Platform.OS === 'web')
              window.open(
                'https://www.gov.br/governodigital/pt-br/acessibilidade-e-usuario/vlibras/vlibras',
                '_blank',
                'noopener,noreferrer',
              );
            else
              void Linking.openURL(
                'https://www.gov.br/governodigital/pt-br/acessibilidade-e-usuario/vlibras/vlibras',
              );
          }}
        />
      </Card>
    </>
  );
}
