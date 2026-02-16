import { createContext } from 'react'

interface ModalContextType {
    open: <T>(content: (close: (data: T) => void) => React.ReactNode) => Promise<T>;
    close: () => void;
    block: (loadingMsg: string) => void;
    unblock: () => void;
    setTitle: (title: string) => void;
    setIcon: (icon: string) => void;
    setAccept: (handler: () => void) => void;
    setDecline: (handler: () => void) => void;
    setIsDirty: (value: boolean) => void;
    setDirtyDecline: (handler: () => void) => void;
}

export const ModalContext = createContext<ModalContextType | null>(null);