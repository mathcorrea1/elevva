import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BookOpen, Users, School, Play, Compass } from 'lucide-react-native';
import { Copy } from '@/shared/ui';
import { MenuRow } from '@/shared/ui/learning';

export const entryOptions = [
  {
    id: 'student',
    title: 'Sou estudante',
    detail: 'Aprender com um acesso preparado para mim',
    icon: Play,
  },
  {
    id: 'teacher',
    title: 'Sou professor',
    detail: 'Criar aulas e acompanhar minhas turmas',
    icon: BookOpen,
  },
  {
    id: 'manager',
    title: 'Sou gestor escolar',
    detail: 'Acompanhar uma instituição autorizada',
    icon: School,
  },
  {
    id: 'guardian',
    title: 'Sou responsável',
    detail: 'Aprender em família e acompanhar um estudante',
    icon: Users,
  },
  {
    id: 'demo',
    title: 'Quero conhecer o Elevva',
    detail: 'Explorar exemplos fictícios, sem dados pessoais',
    icon: Compass,
  },
] as const;
export type EntryIntent = (typeof entryOptions)[number]['id'];
const Context = createContext<{ intent: EntryIntent | null; choose: (value: EntryIntent) => void }>(
  { intent: null, choose: () => {} },
);
export function EntryIntentProvider({ children }: PropsWithChildren) {
  const [intent, setIntent] = useState<EntryIntent | null>(null);
  const chosen = useRef(false);
  useEffect(() => {
    let alive = true;
    void AsyncStorage.getItem('eleva.entry-intent.v1')
      .then((value) => {
        if (alive && !chosen.current && entryOptions.some((o) => o.id === value))
          setIntent(value as EntryIntent);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  function choose(value: EntryIntent) {
    chosen.current = true;
    setIntent(value);
    void AsyncStorage.setItem('eleva.entry-intent.v1', value).catch(() => undefined);
  }
  return <Context.Provider value={{ intent, choose }}>{children}</Context.Provider>;
}
export const useEntryIntent = () => useContext(Context);
export function EntryChoices({ selected }: { selected: () => void }) {
  const { choose } = useEntryIntent();
  return (
    <>
      <Copy heading>Como vamos começar?</Copy>
      <Copy muted>Escolha seu caminho. Você poderá mudar depois.</Copy>
      {entryOptions.map((option) => (
        <MenuRow
          key={option.id}
          icon={option.icon}
          title={option.title}
          detail={option.detail}
          onPress={() => {
            choose(option.id);
            selected();
          }}
        />
      ))}
      <Copy muted size="caption">
        A escolha apresenta sua intenção. O acesso a escolas e estudantes depende de autorização.
      </Copy>
    </>
  );
}
