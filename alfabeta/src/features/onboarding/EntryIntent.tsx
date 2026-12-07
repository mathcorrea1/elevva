import { createContext, useContext, useState, type PropsWithChildren } from 'react';

export type EntryIntent = 'student' | 'teacher' | 'manager' | 'guardian' | 'demo';
const Context = createContext<{ intent: EntryIntent; choose: (value: EntryIntent) => void }>({
  intent: 'student',
  choose: () => {},
});

/** A fresh public entry starts with Student. Restoring an authenticated session is independent. */
export function EntryIntentProvider({ children }: PropsWithChildren) {
  const [intent, choose] = useState<EntryIntent>('student');
  return <Context.Provider value={{ intent, choose }}>{children}</Context.Provider>;
}
export const useEntryIntent = () => useContext(Context);
