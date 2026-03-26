export function formatCurrency(value: number): string {
	return new Intl.NumberFormat("en-US", {
		currency: "USD",
		maximumFractionDigits: value >= 10 ? 2 : 4,
		style: "currency",
	}).format(value);
}

export function formatCompactNumber(value: number): string {
	return new Intl.NumberFormat("en-US", {
		maximumFractionDigits: 1,
		notation: "compact",
	}).format(value);
}

export function formatDefaultParameter(value: unknown): string {
	if (typeof value === "number") return `${value}`;
	if (typeof value === "boolean") return value ? "true" : "false";
	return "n/a";
}

export function formatPerMillionCost(value: number | null): string {
	if (value == null) return "n/a";
	return `${formatCurrency(value)} / 1M`;
}

export function toInputValue(value: number | null | undefined): string {
	return value == null ? "" : `${value}`;
}
