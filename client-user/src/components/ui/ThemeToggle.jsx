import { motion } from "framer-motion";
import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "../../context/ThemeProvider";

const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    if (theme === "dark") setTheme("light");
    else if (theme === "light") setTheme("system");
    else setTheme("dark");
  };

  return (
    <motion.button
      onClick={toggleTheme}
      className="relative flex h-10 w-10 items-center justify-center rounded-xl glass-button group overflow-hidden"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      aria-label="Toggle theme"
    >
      {/* Background glow effect on hover */}
      <div className="absolute inset-0 bg-brand-cyan/20 opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-100" />
      
      <motion.div
        initial={false}
        animate={{
          rotate: theme === "dark" ? 0 : theme === "light" ? 90 : 180,
          scale: 1,
        }}
        transition={{ type: "spring", stiffness: 200, damping: 10 }}
        className="relative z-10"
      >
        {theme === "dark" && <Moon className="h-5 w-5 text-brand-cyan" />}
        {theme === "light" && <Sun className="h-5 w-5 text-brand-indigo" />}
        {theme === "system" && <Monitor className="h-5 w-5 text-text-subtle" />}
      </motion.div>
    </motion.button>
  );
};

export default ThemeToggle;
