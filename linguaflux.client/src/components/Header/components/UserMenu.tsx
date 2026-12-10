import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "@/api/auth";
import { useAuth } from "@/hooks/useAuth";
import { useModal } from "@/hooks/useModal";
import usePopupMessages from "@/hooks/usePopupMessages";
import { PopupStatus } from "@/types/popup";
import styles from "./UserMenu.module.css";

const UserMenu: React.FC = () => {
	const navigate = useNavigate();
	const auth = useAuth();
	const pMsgs = usePopupMessages();

	const modal = useModal();

	const [opened, setOpened] = useState(false);

	const menuRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
				setOpened(false);
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	const handleLogout = async () => {
		await logout();
		auth.logout();
		pMsgs("Logged out successfully!", PopupStatus.Success);
		navigate("/auth", {
			replace: true,
		});
	};

	return (
		<div
			style={{
				position: "relative",
				display: "inline-block",
			}}
		>
			<button
				className={styles.accountContainer}
				onClick={() => {
					setOpened(!opened);
				}}
			>
				🐸
			</button>
			{opened && (
				<div
					ref={menuRef}
					className={styles.menu}
					style={{
						position: "absolute",
						top: "95%",
						left: "-17%",
						background: "var(--bg-color)",
						boxShadow: "0 2px 5px #0004",
						zIndex: 1000,
					}}
				>
					<button
						className={styles.menuItem}
						onClick={() => {
							navigate("/settings", {
								replace: true,
							});
							setOpened(false);
						}}
					>
						Settings
					</button>
					<button
						className={styles.menuItem}
						onClick={() => {
							handleLogout();
							setOpened(false);
						}}
					>
						Logout
					</button>
				</div>
			)}
		</div>
	);
};

export default UserMenu;
