import { useTransform, type MotionValue } from "motion/react";

/**
 * A scroll-linked value held flat outside its range. Motion runs these as native scroll-driven
 * animations, which ease back towards the start beyond the last keyframe, so every range is
 * padded out to cover the whole scroll, from 0 to 1.
 */
export function useRange<T extends number | string>(p: MotionValue<number>, input: number[], output: T[]) {
  const i = [...input],
    o = [...output];
  if (i[0] > 0) {
    i.unshift(0);
    o.unshift(o[0]);
  }
  if (i[i.length - 1] < 1) {
    i.push(1);
    o.push(o[o.length - 1]);
  }
  return useTransform(p, i, o);
}
