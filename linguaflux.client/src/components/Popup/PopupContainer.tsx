import type React from "react";
import type { ReactNode } from "react";
import styles from "./PopupContainer.module.css";

export const PopupContainer: React.FC<{ children: ReactNode }> = ({
	children,
}) => {
	return <div className={styles.popupContainer}>{children}</div>;
};
