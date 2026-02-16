import { useState, type ReactNode } from "react"
import { PopupContainer } from "@/components/Popup/PopupContainer"
import { PopupMessage } from "@/components/Popup/PopupMessage"
import { PopupContext } from "@/contexts/PopupContext"
import type { Popup, PopupStatus } from "@/types/popup"

interface Props {
    children: ReactNode;
}

export const PopupProvider: React.FC<Props> = ({ children }) => {
    const [popups, setPopups] = useState<{ id: string, popup: Popup }[]>([]);

    const showPopup = (text: string, status: PopupStatus, displayTime: number = 3000) => {
        const id = crypto.randomUUID();
        setPopups(prev => [...prev, {
            id: id,
            popup: {
                text: text,
                status: status
            }
        }]);

        setTimeout(() => {
            setPopups(prev => prev.filter(p => p.id !== id))
        }, displayTime)
    }

    return (
        <PopupContext.Provider value={showPopup}>
            <PopupContainer>
                {popups.map(item => (
                    <PopupMessage
                        key={item.id}
                        text={item.popup.text}
                        status={item.popup.status}
                    />
                ))}
            </PopupContainer>
            {children}
        </PopupContext.Provider>
    )
}
