import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import type { Theme } from "../contexts/ThemeContext";
import { ThemeContext } from "../contexts/ThemeContext";

interface Props {
	children: ReactNode;
}

export const ThemeProvider: React.FC<Props> = ({ children }) => {
	const [theme, setTheme] = useState<Theme>(() => {
		const savedTheme = localStorage.getItem("theme") as Theme | null;
		if (savedTheme)
            return savedTheme;

		if (window.matchMedia("(prefers-color-scheme: dark)").matches)
			return "dark";

		return "light";
	});

	const toggleTheme = () => {
		setTheme((prev) => (prev === "light" ? "dark" : "light"));
	};

	useEffect(() => {
		localStorage.setItem("theme", theme);
		document.documentElement.setAttribute("data-theme", theme);
	}, [theme]);

	return (
		<ThemeContext.Provider value={{ theme, toggleTheme }}>
			{children}
		</ThemeContext.Provider>
	);
};
