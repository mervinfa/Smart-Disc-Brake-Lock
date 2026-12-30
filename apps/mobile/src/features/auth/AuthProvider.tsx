import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase";
import { queryClient } from "@/lib/query-client";

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  configError: string | null;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [configError, setConfigError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | null = null;

    try {
      const supabase = getSupabaseClient();

      void supabase.auth.getSession().then(({ data }) => {
        if (!active) return;
        setSession(data.session ?? null);
        setIsLoading(false);
      });

      const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
        if (!active) return;
        setSession(nextSession);
        setIsLoading(false);
        if (!nextSession) {
          queryClient.clear();
        }
      });

      unsubscribe = () => {
        data.subscription.unsubscribe();
      };
    } catch (err) {
      if (active) {
        setConfigError(
          err instanceof Error ? err.message : "Gagal memuat konfigurasi Supabase."
        );
        setIsLoading(false);
      }
    }

    return () => {
      active = false;
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  async function signOut(): Promise<void> {
    const supabase = getSupabaseClient();
    await supabase.auth.signOut();
    queryClient.clear();
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        isLoading,
        configError,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus dipakai di dalam AuthProvider.");
  }
  return ctx;
}
