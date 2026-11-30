import { createContext, useContext } from 'react';
import { Hand } from 'lucide-react-native';
import { IconAction } from '@/shared/ui/IconAction';
export const LibrasContext = createContext({
  open: () => {},
});
export function LibrasAction() {
  const { open } = useContext(LibrasContext);
  return <IconAction icon={Hand} label="Abrir apoio em Libras" onPress={open} />;
}
