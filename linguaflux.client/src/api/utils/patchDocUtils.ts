import type { OperationType, PatchOperation } from "@/types/api";

export function objectToPatchDoc(op: OperationType, obj: Record<string, any>): PatchOperation[] {
    return Object.entries(obj).flatMap(([key, value]): PatchOperation[] => {
        if (value === undefined) {
            return [];
        }
        
        return [{ op: op, path: `/${key}`, value }];
    });
}
