import { createContext } from "react";
import type { PopupStatus } from "@/types/popup";

export type ShowPopup = (
	text: string,
	status: PopupStatus,
	displayTime?: number,
) => void;

export const PopupContext = createContext<ShowPopup | null>(null);
