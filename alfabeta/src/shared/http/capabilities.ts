import { useEffect, useState } from 'react';
import { apiBase } from './config';
import { readJson } from './readJson';

export type ServerInfo = {
  environment?: string;
  capabilities?: {
    student_password_login?: boolean;
    presentation_requests?: boolean;
    institution_import?: boolean;
    teacher_import?: boolean;
  };
};

/** What the connected API actually offers, so a newer app never shows entries an older API lacks. */
export async function serverInfo(): Promise<ServerInfo> {
  if (!apiBase) return {};
  try {
    const response = await fetch(apiBase + '/health/ready');
    return response.ok ? ((await readJson(response)) as ServerInfo) : {};
  } catch {
    return {};
  }
}

export function useServerInfo() {
  const [info, setInfo] = useState<ServerInfo | null>(null);
  useEffect(() => {
    let alive = true;
    void serverInfo().then((value) => {
      if (alive) setInfo(value);
    });
    return () => {
      alive = false;
    };
  }, []);
  return info;
}
