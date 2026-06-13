import { isPreviewMode, supabase } from "@/lib/supabase";

export interface AuthCredentials {
  email: string;
  password: string;
}

export const authService = {
  async signIn({ email, password }: AuthCredentials) {
    if (!supabase) {
      if (isPreviewMode) {
        return { session: null, user: null };
      }

      throw new Error("Supabase is not configured yet. Add your environment variables to continue.");
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw error;
    }

    return data;
  },

  async signUp({ email, password }: AuthCredentials) {
    if (!supabase) {
      if (isPreviewMode) {
        return { session: null, user: null };
      }

      throw new Error("Supabase is not configured yet. Add your environment variables to continue.");
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      throw error;
    }

    return data;
  },

  async signOut() {
    if (!supabase) {
      return;
    }

    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }
  },

  async signInWithApple() {
    throw new Error("Apple sign-in is not configured yet.");
  },

  async signInWithGoogle() {
    throw new Error("Google sign-in is not configured yet.");
  },
};
