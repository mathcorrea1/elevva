import React, { useMemo, useState, useCallback, useRef, useEffect } from 'react';
import { View, Platform, Linking, useWindowDimensions } from 'react-native';
import { Hand, RotateCcw } from 'lucide-react-native';
import { WebView } from 'react-native-webview';
import { Action, Copy, Field, Notice } from '@/shared/ui';
import { Sheet } from '@/shared/ui/Sheet';
import { Badge, Pills, SegmentedTabs, Disclosure } from '@/shared/ui/learning';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { allowedFragment, isolatedFrameURL } from './translation';
import { Libras } from './Libras';
import { LibrasContext as Context } from './libras-context';
import { publicLibrasHelp as help, isPublicLibrasHelp } from './libras-help';

const ADULT_CUSTOM_LIMIT = 500;

export function LibrasProvider({ children }: React.PropsWithChildren) {
  const { colors, dark, preferences, preferenceOwner } = useTheme();
  const { height } = useWindowDimensions();
  const learner = preferenceOwner?.startsWith('learner:');
  const adult = !!preferenceOwner && !learner;
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<'preset' | 'custom'>('preset');
  const [topic, setTopic] = useState('navigation');
  const [customText, setCustomText] = useState('');
  const [consent, setConsent] = useState(false);
  const [frameURL, setFrameURL] = useState('');
  const [failed, setFailed] = useState('');
  const [frameStatus, setFrameStatus] = useState('');
  const frame = useRef<HTMLIFrameElement>(null);
  const nativeFrame = useRef<WebView>(null);

  const activeText =
    adult && mode === 'custom' ? customText.trim() : help[topic] || help.navigation;
  const canSendText =
    adult && mode === 'custom'
      ? activeText.length <= ADULT_CUSTOM_LIMIT && allowedFragment(activeText)
      : isPublicLibrasHelp(activeText);
  const customBlocked =
    adult &&
    mode === 'custom' &&
    customText.trim().length > 0 &&
    (customText.trim().length > ADULT_CUSTOM_LIMIT || !allowedFragment(customText.trim()));

  const open = useCallback(() => {
    setVisible(true);
    setFrameURL('');
    setFailed('');
    setFrameStatus('');
    setConsent(false);
    setMode('preset');
    setTopic(learner ? 'learner' : 'navigation');
  }, [adult, learner]);

  const context = useMemo(() => ({ open }), [open]);
  const nativeEnabled =
    Platform.OS !== 'web' && process.env.EXPO_PUBLIC_LIBRAS_WEBVIEW_ENABLED === 'true';

  useEffect(() => {
    if (Platform.OS !== 'web' || !frameURL) return;
    const expectedOrigin = new URL(frameURL).origin;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== expectedOrigin) return;
      if (event.data?.type === 'elevva-libras-status' && typeof event.data.message === 'string') {
        setFrameStatus(event.data.message);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [frameURL]);

  function send() {
    if (!frameURL || !consent || !canSendText) return;
    const data = {
      type: 'elevva-libras-fragment',
      text: activeText,
      consent: true,
      dark,
      contrast: preferences.contrast,
      scale: preferences.font_scale,
    };
    if (Platform.OS === 'web')
      frame.current?.contentWindow?.postMessage(data, new URL(frameURL).origin);
    else
      nativeFrame.current?.injectJavaScript(
        'window.elevvaSetFragment && window.elevvaSetFragment(' + JSON.stringify(data) + '); true;',
      );
  }

  function translate() {
    if (!frameURL || !consent || !canSendText) return;
    if (Platform.OS === 'web')
      frame.current?.contentWindow?.postMessage(
        { type: 'elevva-libras-translate' },
        new URL(frameURL).origin,
      );
    else
      nativeFrame.current?.injectJavaScript(
        'window.elevvaTranslateFragment && window.elevvaTranslateFragment(); true;',
      );
  }

  useEffect(() => {
    setVisible(false);
    setFrameURL('');
    setConsent(false);
    setCustomText('');
    setFrameStatus('');
  }, [preferenceOwner]);

  function start() {
    setFailed('');
    setFrameStatus('');
    if (!consent || !canSendText) {
      setFailed(
        adult && mode === 'custom'
          ? 'Digite uma instrução curta sem links ou dados de contato e autorize o envio.'
          : 'Selecione uma instrução pública e autorize a tradução.',
      );
      return;
    }
    try {
      const configured =
        process.env.EXPO_PUBLIC_LIBRAS_FRAME_URL ||
        (__DEV__ && Platform.OS === 'web' ? 'http://127.0.0.1:8081/libras-frame.html' : '');
      const url = isolatedFrameURL(
        configured,
        Platform.OS === 'web' ? window.location.origin : undefined,
      );
      const privateOrigins = [process.env.EXPO_PUBLIC_API_URL, process.env.EXPO_PUBLIC_AUTH_URL]
        .filter(Boolean)
        .map((value) => new URL(value!).origin);
      if (privateOrigins.includes(new URL(url).origin))
        throw new Error(
          'Use uma origem pública exclusiva para Libras, diferente da API e da identidade.',
        );
      if (
        (!__DEV__ && !url.startsWith('https://')) ||
        (Platform.OS !== 'web' && /localhost|127\.0\.0\.1/.test(url))
      )
        throw new Error(
          'Configure EXPO_PUBLIC_LIBRAS_FRAME_URL com URL HTTPS pública acessível ao aparelho.',
        );
      setFrameURL(url);
    } catch (error) {
      setFailed((error as Error).message);
    }
  }

  return (
    <Context.Provider value={context}>
      {children}
      <Sheet
        visible={visible}
        title="Tradutor em Libras (VLibras)"
        close={() => {
          setVisible(false);
          setFrameURL('');
          setFrameStatus('');
        }}
      >
        {frameURL ? (
          <>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              <View style={{ flex: 1, minWidth: 130 }}>
                <Action
                  secondary
                  icon={RotateCcw}
                  title="Outro trecho"
                  accessibilityLabel="Escolher outro trecho"
                  onPress={() => {
                    setFrameURL('');
                    setFrameStatus('');
                  }}
                />
              </View>
              <View style={{ flex: 1, minWidth: 130 }}>
                <Action icon={Hand} title="Traduzir trecho" onPress={translate} />
              </View>
            </View>
            {!!frameStatus && <Notice text={frameStatus} />}
            <View
              style={{
                height: Math.max(300, Math.min(480, height * 0.55)),
                minHeight: 300,
                borderColor: colors.border,
                borderWidth: 1,
                borderRadius: 12,
                overflow: 'hidden',
              }}
            >
              {Platform.OS === 'web' ? (
                <iframe
                  ref={frame}
                  title="VLibras · trecho selecionado"
                  sandbox="allow-scripts allow-same-origin"
                  referrerPolicy="no-referrer"
                  src={frameURL}
                  onLoad={send}
                  style={{ width: '100%', height: '100%', border: 0 }}
                />
              ) : nativeEnabled ? (
                <WebView
                  ref={nativeFrame}
                  source={{ uri: frameURL }}
                  onLoadEnd={send}
                  onMessage={(event) => {
                    try {
                      const parsed = JSON.parse(event.nativeEvent.data);
                      if (
                        parsed?.type === 'elevva-libras-status' &&
                        typeof parsed.message === 'string'
                      )
                        setFrameStatus(parsed.message);
                    } catch {
                      /* Ignore malformed postMessage payloads from external widget. */
                    }
                  }}
                  javaScriptEnabled
                  mixedContentMode="never"
                  allowFileAccess={false}
                  allowFileAccessFromFileURLs={false}
                  allowUniversalAccessFromFileURLs={false}
                  setSupportMultipleWindows={false}
                  sharedCookiesEnabled={false}
                  thirdPartyCookiesEnabled={false}
                  incognito
                  onError={() => setFailed('Não foi possível carregar o player do VLibras.')}
                  onHttpError={() => setFailed('Não foi possível carregar o player do VLibras.')}
                  onShouldStartLoadWithRequest={(request) =>
                    request.url === frameURL ||
                    request.url === 'about:blank' ||
                    /^https:\/\/([a-z0-9-]+\.)*vlibras\.gov\.br\//i.test(request.url)
                  }
                />
              ) : null}
            </View>
            {!!failed && <Notice error text={failed} />}
            <Copy size="caption" muted>
              Use os controles do VLibras para reproduzir, pausar e repetir. O serviço depende de
              internet e pode ficar indisponível; tradução automática não substitui intérprete.
            </Copy>
          </>
        ) : (
          <>
            {adult && (
              <SegmentedTabs
                label="Modo de tradução em Libras"
                value={mode}
                onChange={(v) => {
                  setMode(v as 'preset' | 'custom');
                  setConsent(false);
                  setFailed('');
                }}
                options={[
                  { value: 'custom', label: 'Digitar instrução' },
                  { value: 'preset', label: 'Guias prontos' },
                ]}
              />
            )}
            {adult && mode === 'custom' ? (
              <>
                <Copy muted>
                  Digite uma instrução pedagógica curta para visualizar no avatar do VLibras.
                </Copy>
                <Field
                  label="Instrução para traduzir (até 500 caracteres)"
                  placeholder="Ex.: Leia a palavra com atenção e marque a letra inicial."
                  value={customText}
                  onChangeText={(next) => {
                    setCustomText(next);
                    setConsent(false);
                  }}
                  multiline
                  maxLength={ADULT_CUSTOM_LIMIT}
                />
                <Copy muted size="caption">
                  {customText.trim().length}/{ADULT_CUSTOM_LIMIT} caracteres · Não inclua nomes de
                  estudantes, escola, telefone, e-mail, links ou dados de relatórios.
                </Copy>
                {customBlocked && (
                  <Notice
                    error
                    text="Remova links, e-mails, telefones ou números de documento antes de enviar ao VLibras."
                  />
                )}
              </>
            ) : (
              <>
                <Copy muted>Escolha uma instrução pública de apoio para enviar ao VLibras.</Copy>
                <Pills
                  scrollable
                  value={topic}
                  options={[
                    { value: learner ? 'learner' : 'navigation', label: 'Navegação' },
                    { value: 'lessons', label: 'Aulas' },
                    ...(!learner ? [{ value: 'reports', label: 'Relatórios' }] : []),
                    { value: 'settings', label: 'Configurações' },
                  ]}
                  onChange={(value) => {
                    setTopic(value);
                    setConsent(false);
                  }}
                />
                <Copy>{activeText}</Copy>
              </>
            )}
            <Action
              secondary
              title="Revisei o trecho e autorizo o envio ao VLibras"
              selected={consent}
              disabled={!canSendText}
              onPress={() => setConsent(!consent)}
            />
            {Platform.OS === 'web' || nativeEnabled ? (
              <>
                {nativeEnabled && <Badge text="APOIO AUTOMÁTICO · REQUER INTERNET" />}
                <Action
                  icon={Hand}
                  title="Abrir tradução no VLibras"
                  disabled={!consent || !canSendText}
                  onPress={start}
                />
                {!!failed && <Notice error text={failed} />}
              </>
            ) : (
              <>
                <Notice text="O avatar automático do VLibras é um widget web e ainda não foi validado neste aparelho Android. Nenhum dado é enviado automaticamente." />
                <Action
                  secondary
                  title="Conhecer o VLibras oficial"
                  onPress={() =>
                    void Linking.openURL(
                      'https://www.gov.br/governodigital/pt-br/acessibilidade-e-usuario/vlibras/vlibras',
                    )
                  }
                />
              </>
            )}
            <Copy size="caption" muted>
              Somente o trecho autorizado acima vai ao serviço externo. Aulas privadas, respostas,
              perfis e relatórios nunca são enviados automaticamente.
            </Copy>
            <Disclosure title="Sobre o apoio em Libras">
              <Libras showLauncher={false} />
            </Disclosure>
          </>
        )}
      </Sheet>
    </Context.Provider>
  );
}
