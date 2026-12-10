export interface ApiResponse<T = null> {
	success: boolean;
	message?: string;
	errorMessage?: string;
	data?: T;
}

export enum HTTP_METHOD {
	GET = "GET",
	POST = "POST",
	PUT = "PUT",
	PATCH = "PATCH",
	DELETE = "DELETE",
}

export const OperationType = {
	Add: "add",
	Replace: "replace",
	Remove: "remove",
} as const;

export type OperationType = (typeof OperationType)[keyof typeof OperationType];

export type PatchOperation = {
	op: OperationType;
	path: string;
	value?: unknown;
};
