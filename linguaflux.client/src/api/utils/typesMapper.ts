export function dotNetTicksToDate(ticks: string | number | bigint): Date {
    const t = BigInt(ticks);
    const ms = (t - 621355968000000000n) / 10000n;

    return new Date(Number(ms));
}
