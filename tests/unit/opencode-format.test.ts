import { describe, expect, it } from "vitest";

import {
	formatCompactNumber,
	formatCurrency,
	formatDefaultParameter,
	formatPerMillionCost,
	toInputValue,
} from "$lib/opencode/format";

describe("OpenCode format helpers", () => {
	it("formats currency with compact precision rules", () => {
		expect(formatCurrency(0.1234)).toBe("$0.1234");
		expect(formatCurrency(12.3456)).toBe("$12.35");
	});

	it("formats compact numbers for dashboard summaries", () => {
		expect(formatCompactNumber(1530)).toBe("1.5K");
	});

	it("formats default parameter values safely", () => {
		expect(formatDefaultParameter(42)).toBe("42");
		expect(formatDefaultParameter(true)).toBe("true");
		expect(formatDefaultParameter("x")).toBe("n/a");
	});

	it("formats per-million costs and nullable input values", () => {
		expect(formatPerMillionCost(1.25)).toBe("$1.25 / 1M");
		expect(formatPerMillionCost(null)).toBe("n/a");
		expect(toInputValue(3.5)).toBe("3.5");
		expect(toInputValue(null)).toBe("");
	});
});
