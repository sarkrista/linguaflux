import type { ReactNode } from "react";
import { ModalProvider } from "@/providers/ModalProvider";
import { PopupProvider } from "@/providers/PopupProvider";
import Header from "../Header/Header";
import styles from "./Layout.module.css";

export const Layout: React.FC<{ children: ReactNode }> = ({ children }) => {
	return (
		<PopupProvider>
			<ModalProvider>
				<Header />
				<div className={styles.layoutContainer}>{children}</div>
			</ModalProvider>
		</PopupProvider>
	);
};
