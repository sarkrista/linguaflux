import { useState } from "react";
import type { ReactNode } from 'react';
import { ModalContext } from "../contexts/ModalContext";
import { Modal } from "@/components/Modal/Modal";

interface Props {
    children: ReactNode;
}

export const ModalProvider: React.FC<Props> = ({ children }) => {
    const [modalContent, setModalContent] = useState<ReactNode | null>(null);
    const [onAccept, setOnAccept] = useState<(() => void) | null>(null);
    const [onDecline, setOnDecline] = useState<(() => void) | null>(null);
    const [loadingMsg, setLoadingMsg] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [title, setTitle] = useState<string>('');
    const [icon, setIcon] = useState<string>('');
    const [isDirty, setIsDirty] = useState<boolean>(false);
    const [onDirtyDecline, setOnDirtyDecline] = useState<(() => void) | null>();

    const open = <T,>(content: (close: (data: T) => void) => ReactNode): Promise<T> => {
        return new Promise<T>((resolve) => {
            setModalContent(content(resolve));
        })
    }

    const close = () => {
        setModalContent(null);
        setOnAccept(null);
        setOnDecline(null);
        setTitle('');
        setLoading(false);
        setLoadingMsg('');
        setIcon('');
        setIsDirty(false);
        setOnDirtyDecline(null);
    };

    const block = (loadingMsg: string) => {
        setLoading(true);
        setLoadingMsg(loadingMsg);
    }

    const unblock = () => {
        setLoading(false);
        setLoadingMsg('');
    }

    const handleDecline = () => {
        if (isDirty && onDirtyDecline) {
            onDirtyDecline();
            setIsDirty(false);
            return;
        }

        onDecline?.();
    };

    const handleAccept = () => {
        if (isDirty)
            setIsDirty(false);

        onAccept?.();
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
                setDirtyDecline: (cb) => setOnDirtyDecline(() => cb),
                setAccept: (cb) => setOnAccept(() => cb),
                setDecline: (cb) => setOnDecline(() => cb),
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
                    onDirtyDecline={onDirtyDecline}
                >
                    {modalContent}
                </Modal>
            )}
            {children}
        </ModalContext.Provider >
    );
};
