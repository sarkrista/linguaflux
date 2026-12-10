import { createContext } from "react";

interface ModalContextType {
	open: <T>(
		content: (close: (data: T) => void) => React.ReactNode,
	) => Promise<T>;
	close: () => void;
	block: (loadingMsg: string) => void;
	unblock: () => void;
	setTitle: (title: string) => void;
	setIcon: (icon: string) => void;
	setAccept: (handler: () => Promise<void>) => void;
	setIsDirty: (value: boolean) => void;
	setDirtyDecline: (handler: () => Promise<void>) => void;
	setDecline: (handler: () => Promise<void>) => void;
	setAcceptButtonText: (value: string) => void;
	setDeclineButtonText: (value: string) => void;
	setShowAcceptButton: (value: boolean) => void;
	setShowDeclineButton: (value: boolean) => void;
	setShowCloseButton: (value: boolean) => void;
}

export const ModalContext = createContext<ModalContextType | null>(null);
