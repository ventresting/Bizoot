import { createContext, PropsWithChildren, useContext, useMemo } from "react";
import { useColorScheme } from "react-native";

import { AppTheme, createTheme } from "@/theme/tokens";

const fallbackTheme = createTheme("light");
const ThemeContext = createContext<AppTheme>(fallbackTheme);

export function ThemeProvider({ children }: PropsWithChildren) {
  const colorScheme = useColorScheme();
  const theme = useMemo(
    () => createTheme(colorScheme === "dark" ? "dark" : "light"),
    [colorScheme]
  );

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
