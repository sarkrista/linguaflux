import { useEffect, useState } from "react";
import { useModal } from "@/hooks/useModal";
import usePopupMessages from "@/hooks/usePopupMessages";
import { PopupStatus } from "@/types/popup";
import { showError } from "@/utils/errorUtils";
import styles from "./ConfirmDeleteModal.module.css";

interface NotesModalProps {
	onClose: (res: boolean) => void;
}

const ConfirmDeleteModal: React.FC<NotesModalProps> = ({ onClose }) => {
	const modal = useModal();
	const pMsgs = usePopupMessages();

	useEffect(() => {
		modal.setAccept(async () => {
			modal.block("saving...");

			try {
				onClose(true);
			} catch (err) {
				showError(err, pMsgs);
				onClose(false);
			} finally {
				modal.unblock();
			}
		});
	}, []);

	useEffect(() => {
		modal.setIcon("⚠️");
		modal.setTitle("Confirm Deleting");
		modal.setShowCloseButton(false);
		modal.setAcceptButtonText("Delete");
		modal.setDeclineButtonText("Cancel");
	}, []);

	return (
		<div className={styles.notesContainer}>
			<p>
				You are about to delete your account,
				<br />
				the operation is irreversible.
			</p>
		</div>
	);
};

export default ConfirmDeleteModal;
