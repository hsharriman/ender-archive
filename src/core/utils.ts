import { StepProps } from "./types/stepTypes";
import { Obj, SVGModes, TickStatus, TickType } from "./types/types";

export const getId = (objectType: Obj, label: string, tickNumber?: number) => {
  if (objectType === Obj.Angle || objectType === Obj.EqualAngleTick) {
    const endPts = [label[0], label[2]].sort().toString().replaceAll(",", "");
    label = `${label[1]}-${endPts}`;
  } else {
    label = Array.from(label).sort().toString().replaceAll(",", "");
  }
  let id = `${objectType}.${label}`;
  return tickNumber ? `${id}.${tickNumber}` : id;
};

export const tickStatusFromMode = (mode: SVGModes) => {
  if (mode === SVGModes.Inconsistent) {
    return TickStatus.Unmet;
  }
  return TickStatus.Correct;
};

export const highlightAngleReason = (
  props: StepProps,
  label: string,
  mode: SVGModes,
  tickType: TickType,
  num: number = 1
) => {
  const { ctx, frame } = props;
  const tick1 = ctx.getAngle(label).getPrevTick(frame);
  const numTick = tick1 ? tick1.num : num;
  ctx
    .getAngle(label)
    .addTick(
      frame,
      tickType,
      tickStatusFromMode(mode),
      tickType === Obj.RightTick ? undefined : numTick
    )
    .mode(frame, mode);
};

export const highlightSegmentReason = (
  props: StepProps,
  label: string,
  mode: SVGModes,
  tickType: TickType,
  num: number = 1
) => {
  const { ctx, frame } = props;
  const tick1 = ctx.getSegment(label).getPrevTick(frame);
  ctx
    .getSegment(label)
    .addTick(frame, tickType, tickStatusFromMode(mode), tick1 ? tick1.num : num)
    .mode(frame, mode);
};

// https://stackoverflow.com/questions/9960908/permutations-in-javascript
export const permutator = (inputArr: string[]): string[] => {
  let result: string[] = [];
  const permute = (arr: string[], m: string = "") => {
    if (arr.length === 0) {
      result.push(m);
    } else {
      for (let i = 0; i < arr.length; i++) {
        let curr = arr.slice(); // copy arr
        let next = curr.splice(i, 1);
        permute(curr.slice(), m + next);
      }
    }
  };
  permute(inputArr);
  return result;
};
