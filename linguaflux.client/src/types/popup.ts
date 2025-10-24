export const PopupStatus = {
    Info: 'info',
    Success: 'success',
    Warning: 'warning',
    Error: 'error'
} as const;

export type PopupStatus = typeof PopupStatus[keyof typeof PopupStatus];

export interface Popup {
    text?: string,
    status: PopupStatus
}