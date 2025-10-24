import { useContext } from "react";
import { PopupContext } from "@/contexts/PopupContext";

export const usePopupMessages = () => {
    const showPopup = useContext(PopupContext);

    if (!showPopup) {
        throw new Error('usePopup must be used inside PopupProvider');
    }

    return showPopup;
}

export default usePopupMessages;