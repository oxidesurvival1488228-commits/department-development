'use client';
import { createContext, useContext, useEffect, useState } from "react";
type Theme = "WHITE" | "DARK" | "BLACK" | "DEPARTMENT";
const validThemes: Theme[] = ["WHITE", "DARK", "BLACK", "DEPARTMENT"];
const ThemeContext = createContext<{theme:Theme;setTheme:(t:Theme)=>void}>({theme:"DEPARTMENT",setTheme:()=>{}});
export function ThemeProvider({children}:{children:React.ReactNode}) {
  const [theme,setThemeState] = useState<Theme>("DEPARTMENT");
  const [ready,setReady] = useState(false);
  useEffect(()=>{
    const saved=localStorage.getItem("dd-theme") as Theme|null;
    if(saved && validThemes.includes(saved)) setThemeState(saved);
    setReady(true);
  },[]);
  useEffect(()=>{
    document.documentElement.dataset.theme=theme;
    if(ready) localStorage.setItem("dd-theme",theme);
  },[theme,ready]);
  return <ThemeContext.Provider value={{theme,setTheme:setThemeState}}>{children}</ThemeContext.Provider>;
}
export const useTheme = () => useContext(ThemeContext);