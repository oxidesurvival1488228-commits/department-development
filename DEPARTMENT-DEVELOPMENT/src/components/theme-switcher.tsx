'use client';
import { useTheme } from "@/components/theme-provider";
export function ThemeSwitcher(){const {theme,setTheme}=useTheme();return <label className="theme-switch">Тема <select value={theme} onChange={e=>setTheme(e.target.value as typeof theme)}><option value="DEPARTMENT">Department</option><option value="DARK">Dark</option><option value="BLACK">Black</option><option value="WHITE">White</option></select></label>}
