import { useState, useEffect } from 'react';

export interface AssistConfig {
  enabled: boolean;
  size: number;
  opacity: number;
  color: 'white' | 'blue' | 'purple' | 'orange' | 'green';
}

let assistConfig: AssistConfig = {
  enabled: false,
  size: 60,
  opacity: 0.5,
  color: 'white',
};

const listeners = new Set<(config: AssistConfig) => void>();

export const getAssistConfig = () => ({ ...assistConfig });

export const setAssistConfig = (newConfig: Partial<AssistConfig>) => {
  assistConfig = { ...assistConfig, ...newConfig };
  listeners.forEach(l => l({ ...assistConfig }));
};

export const useAssistConfig = () => {
  const [config, setConfig] = useState<AssistConfig>({ ...assistConfig });

  useEffect(() => {
    const handleUpdate = (val: AssistConfig) => setConfig(val);
    listeners.add(handleUpdate);
    return () => {
      listeners.delete(handleUpdate);
    };
  }, []);

  return [config, setAssistConfig] as const;
};
