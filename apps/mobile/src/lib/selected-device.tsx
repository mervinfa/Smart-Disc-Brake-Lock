import { createContext, useContext, useState, type ReactNode } from "react";

interface SelectedDeviceContextValue {
  selectedDeviceId: string | null;
  setSelectedDeviceId: (id: string | null) => void;
}

const SelectedDeviceContext = createContext<SelectedDeviceContextValue | null>(null);

export function SelectedDeviceProvider({ children }: { children: ReactNode }) {
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);

  return (
    <SelectedDeviceContext.Provider value={{ selectedDeviceId, setSelectedDeviceId }}>
      {children}
    </SelectedDeviceContext.Provider>
  );
}

export function useSelectedDevice(): SelectedDeviceContextValue {
  const ctx = useContext(SelectedDeviceContext);
  if (!ctx) {
    throw new Error("useSelectedDevice harus dipakai di dalam SelectedDeviceProvider.");
  }
  return ctx;
}
