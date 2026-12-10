import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import Tooltip from "../Tooltip/Tooltip";
import UserMenu from "./components/UserMenu";
import styles from "./Header.module.css";

const Header: React.FC = () => {
	const { theme, toggleTheme } = useTheme();
	const auth = useAuth();

	return (
		<header>
			<Link to="/" replace className={styles.titleLogo}>
				linguaflux
			</Link>
			<div className={styles.headerControls}>
				<button className={styles.themeSwitcher} onClick={toggleTheme}>
					{theme == "light" ? "☀️" : "🌙"}
				</button>
				{auth.isAuth && <UserMenu />}
			</div>
		</header>
	);
};

export default Header;
