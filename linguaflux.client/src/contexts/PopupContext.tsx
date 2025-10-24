import type { PopupStatus } from '@/types/popup';
import { createContext } from 'react'

export type ShowPopup = (text: string, status: PopupStatus, displayTime?: number) => void

export const PopupContext = createContext<ShowPopup | null>(null);