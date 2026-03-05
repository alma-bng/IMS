"use client"

import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Sun, Moon, Laptop } from "lucide-react"

export function ThemeSwitcher() {
  const { setTheme, theme } = useTheme()

  return (
    <div className="flex gap-2">
      <Button variant={theme === 'light' ? 'default' : 'outline'} onClick={() => setTheme("light")}>
        <Sun className="mr-2 h-4 w-4" />
        Light
      </Button>
      <Button variant={theme === 'dark' ? 'default' : 'outline'} onClick={() => setTheme("dark")}>
        <Moon className="mr-2 h-4 w-4" />
        Dark
      </Button>
       <Button variant={theme === 'system' ? 'default' : 'outline'} onClick={() => setTheme("system")}>
        <Laptop className="mr-2 h-4 w-4" />
        System
      </Button>
    </div>
  )
}
