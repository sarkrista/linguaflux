import type { ReactNode } from "react";
import { useState } from "react";
import { Modal } from "@/components/Modal/Modal";
import { ModalContext } from "../contexts/ModalContext";

interface Props {
	children: ReactNode;
}

export const ModalProvider: React.FC<Props> = ({ children }) => {
	const [modalContent, setModalContent] = useState<ReactNode | null>(null);
	const [onAccept, setOnAccept] = useState<(() => Promise<void>) | null>(null);
	const [onDecline, setOnDecline] = useState<(() => Promise<void>) | null>(
		null,
	);
	const [onDirtyDecline, setOnDirtyDecline] = useState<
		(() => Promise<void>) | null
	>();
	const [loadingMsg, setLoadingMsg] = useState<string>("");
	const [loading, setLoading] = useState<boolean>(false);
	const [title, setTitle] = useState<string>("");
	const [acceptButtonText, setAcceptButtonText] = useState<string>("Accept");
	const [declineButtonText, setDeclineButtonText] = useState<string>("Decline");
	const [showAcceptButton, setShowAcceptButton] = useState<boolean>(true);
	const [showDeclineButton, setShowDeclineButton] = useState<boolean>(true);
	const [showCloseButton, setShowCloseButton] = useState<boolean>(true);
	const [icon, setIcon] = useState<string>("");
	const [isDirty, setIsDirty] = useState<boolean>(false);

	const open = <T,>(
		content: (close: (data: T) => void) => ReactNode,
	): Promise<T> => {
		return new Promise<T>((resolve) => {
			setModalContent(content(resolve));
		});
	};

	const close = () => {
		setModalContent(null);
		setOnAccept(null);
		setOnDecline(null);
		setTitle("");
		setLoading(false);
		setLoadingMsg("");
		setIcon("");
		setIsDirty(false);
		setOnDirtyDecline(null);
		setAcceptButtonText("Accept");
		setDeclineButtonText("Decline");
		setShowAcceptButton(true);
		setShowDeclineButton(true);
		setShowCloseButton(true);
	};

	const block = (loadingMsg: string) => {
		setLoading(true);
		setLoadingMsg(loadingMsg);
	};

	const unblock = () => {
		setLoading(false);
		setLoadingMsg("");
	};

	const handleDecline = async () => {
		if (isDirty && onDirtyDecline) {
			onDirtyDecline();
			setIsDirty(false);
			return;
		}

		if (loading)
            return;

		await onDecline?.();
		close();
	};

	const handleAccept = async () => {
		if (isDirty) setIsDirty(false);

		if (loading)
            return;

		await onAccept?.();
	};

	return (
		<ModalContext.Provider
			value={{
				open,
				close,
				block,
				unblock,
				setTitle,
				setIcon,
				setIsDirty,
				setAcceptButtonText,
				setDeclineButtonText,
				setShowAcceptButton,
				setShowDeclineButton,
				setShowCloseButton,
				setAccept: (cb) => setOnAccept(() => cb),
				setDecline: (cb) => setOnDecline(() => cb),
				setDirtyDecline: (cb) => setOnDirtyDecline(() => cb),
			}}
		>
			{modalContent && (
				<Modal
					icon={icon}
					loading={loading}
					loadingMsg={loadingMsg}
					title={title}
					onAccept={handleAccept}
					onDecline={handleDecline}
					isDirty={isDirty}
					acceptButtonText={acceptButtonText}
					declineButtonText={declineButtonText}
					showAcceptButton={showAcceptButton}
					showDeclineButton={showDeclineButton}
					showCloseButton={showCloseButton}
				>
					{modalContent}
				</Modal>
			)}
			{children}
		</ModalContext.Provider>
	);
};
