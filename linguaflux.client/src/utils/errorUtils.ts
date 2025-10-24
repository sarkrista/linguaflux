import type { ShowPopup } from "@/contexts/PopupContext";
import { PopupStatus } from "@/types/popup";

export const showError = (err: any, pMsgs: ShowPopup) => {
    const message = err instanceof Error ? err.message : String(err);
    pMsgs(message, PopupStatus.Error);
}