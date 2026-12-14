import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AdultJourney } from '@/features/onboarding/journeys';
import { invalidateCache } from '@/shared/data/cache';
type Context = {
  schoolId: string;
  classroomId: string;
  studentId: string;
  start: string;
  end: string;
};
const empty: Context = { schoolId: '', classroomId: '', studentId: '', start: '', end: '' };
const State = createContext<{
  value: Context;
  update: (patch: Partial<Context>) => void;
  profession: 'guardian' | 'teacher';
  displayName: string;
  journey: AdultJourney;
  changeJourney: () => void;
  logout: () => void;
  profileChanged: () => Promise<void>;
}>({
  value: empty,
  update: () => {},
  profession: 'guardian',
  displayName: '',
  journey: 'guardian',
  changeJourney: () => {},
  logout: () => {},
  profileChanged: async () => {},
});
export function WorkspaceProvider({
  account,
  profession,
  displayName,
  journey,
  changeJourney,
  logout,
  profileChanged,
  children,
}: React.PropsWithChildren<{
  account: string;
  profession: 'guardian' | 'teacher';
  displayName: string;
  journey: AdultJourney;
  changeJourney: () => void;
  logout: () => void;
  profileChanged: () => Promise<void>;
}>) {
  const [value, setValue] = useState(empty);
  const touched = useRef(false);
  const previousProfession = useRef(profession);
  useEffect(() => {
    if (previousProfession.current !== profession) {
      previousProfession.current = profession;
      touched.current = true;
      setValue(empty);
      void AsyncStorage.setItem('eleva-workspace:' + account, JSON.stringify(empty));
    }
  }, [profession, account]);
  useEffect(() => {
    let alive = true;
    void AsyncStorage.getItem('eleva-workspace:' + account).then((raw) => {
      if (alive && raw && !touched.current) {
        try {
          setValue({ ...empty, ...JSON.parse(raw) });
        } catch {
          /* Ignore malformed UI preferences. */
        }
      }
    });
    return () => {
      alive = false;
    };
  }, [account]);
  function update(patch: Partial<Context>) {
    if (
      (patch.schoolId !== undefined && patch.schoolId !== value.schoolId) ||
      (patch.classroomId !== undefined && patch.classroomId !== value.classroomId)
    )
      invalidateCache();
    touched.current = true;
    setValue((current) => {
      const next = { ...current, ...patch };
      void AsyncStorage.setItem('eleva-workspace:' + account, JSON.stringify(next));
      return next;
    });
  }
  return (
    <State.Provider
      value={{
        value,
        update,
        profession,
        displayName,
        journey,
        changeJourney,
        logout,
        profileChanged,
      }}
    >
      {children}
    </State.Provider>
  );
}
export const useWorkspace = () => useContext(State);
