/**
 * TSL Color — Reusable color manipulation functions as TSL Fn() nodes.
 *
 * cosinePalette: IQ's classic a + b * cos(2π(c*t + d)) technique.
 * @see https://iquilezles.org/articles/palettes/
 */

import { Fn } from "three/tsl";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- TSL Node types are incomplete
type TslNode = any;

export const cosinePalette = Fn(
	([t, a, b, c, d]: [TslNode, TslNode, TslNode, TslNode, TslNode]) => {
		return a.add(
			b.mul(
				c
					.mul(t)
					.add(d)
					.mul(Math.PI * 2)
					.cos(),
			),
		);
	},
);
