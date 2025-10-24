import type { ReactNode } from "react";
import { Header } from "../Header/Header";
import { PopupProvider } from "@/providers/PopupProvider";
import { ModalProvider } from "@/providers/ModalProvider";
import styles from './Layout.module.css';

export const Layout: React.FC<{ children: ReactNode }> = ({ children }) => {
    return (
        <PopupProvider>
            <ModalProvider>
                <Header />
                <div className={styles.layoutContainer}>
                    {children}
                </div>
            </ModalProvider>
        </PopupProvider>
    );
}