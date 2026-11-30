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
    title: 'Entrar como estudante',
    detail: 'Usar o acesso preparado pela escola ou por um adulto',
    icon: Play,
  },
  {
    id: 'teacher',
    title: 'Entrar como professor ou gestor',
    detail: 'Acesso fornecido pela escola · professores e gestão',
    icon: BookOpen,
  },
  {
    id: 'manager',
    title: 'Acesso da escola',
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
      <Copy heading>Como você quer entrar?</Copy>
      <Copy muted>Escolha seu acesso para continuar.</Copy>
      {[entryOptions[1], entryOptions[0], entryOptions[3], entryOptions[4]].map((option) => (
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
        A escola prepara os acessos da equipe e dos estudantes. Uso em família continua disponível
        na entrada de responsável.
      </Copy>
    </>
  );
}
