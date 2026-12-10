import type { ReactNode } from "react";
import styles from "./Modal.module.css";

interface ModalProps {
	children: ReactNode;
	title: string;
	acceptButtonText: string;
	declineButtonText: string;
	showAcceptButton: boolean;
	showDeclineButton: boolean;
	showCloseButton: boolean;
	onAccept?: (() => Promise<void>) | null;
	onDecline?: (() => Promise<void>) | null;
	loading: boolean;
	loadingMsg: string;
	icon?: string;
	isDirty?: boolean;
}

export const Modal: React.FC<ModalProps> = ({
	children,
	title,
	onAccept,
	onDecline,
	acceptButtonText,
	declineButtonText,
	showAcceptButton,
	showDeclineButton,
	showCloseButton,
	loading,
	loadingMsg,
	icon,
	isDirty,
}) => {
	const handleAccept = async () => {
		await onAccept?.();
	};

	const handleDecline = async () => {
		await onDecline?.();
	};

	return (
		<fieldset
			disabled={loading}
			className={`${styles.overlay} ${loading ? styles.blocked : ""}`}
			onClick={handleDecline}
		>
			<div
				className={styles.modalContainer}
				onClick={(e) => {
					e.stopPropagation();
				}}
			>
				<div className={styles.header}>
					<div>
						<span
							className={`${styles.icon} ${loading ? styles.loadingIcon : ""}`}
						>
							{loading ? "⌛" : icon}
						</span>
						<label
							className={`${styles.title} ${isDirty && styles.dirtyTitle}`}
						>
							{loading ? loadingMsg : title}
						</label>
					</div>
					{showCloseButton && (
						<button className={styles.closeBtn} onClick={handleDecline}>
							❌
						</button>
					)}
				</div>
				{children}
				<div className={styles.controlButtons}>
					{showAcceptButton && (
						<button
							type="button"
							className={styles.acceptBtn}
							onClick={handleAccept}
						>
							{acceptButtonText}
						</button>
					)}
					{showDeclineButton && (
						<button
							type="button"
							className={styles.declineBtn}
							onClick={handleDecline}
						>
							{declineButtonText}
						</button>
					)}
				</div>
			</div>
		</fieldset>
	);
};
