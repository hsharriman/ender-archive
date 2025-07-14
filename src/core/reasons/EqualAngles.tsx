import { makeStepMeta } from "../../theorems/utils";
import { angleStr, resizedStrs } from "../geometryText";
import { StepFocusProps, StepMeta, StepProps } from "../types/stepTypes";
import { Obj, Reason, SVGModes, TickStatus } from "../types/types";
import { highlightAngleReason, tickStatusFromMode } from "../utils";

export class EqualAngles {
  static additions = (
    props: StepFocusProps,
    [a1, a2]: [string, string],
    numTicks = 1
  ) => {
    const a1a = props.ctx.getAngle(a1);
    const a2a = props.ctx.getAngle(a2);

    const lastTick = a1a.getPrevTick(props.frame);
    const lastTick2 = a2a.getPrevTick(props.frame);

    a1a
      .addTick(
        props.frame,
        Obj.EqualAngleTick,
        tickStatusFromMode(props.mode),
        lastTick && lastTick.status === TickStatus.Correct
          ? lastTick.num
          : numTicks
      )
      .mode(props.frame, props.mode);
    a2a
      .addTick(
        props.frame,
        Obj.EqualAngleTick,
        tickStatusFromMode(props.mode),
        lastTick2 && lastTick2.status === TickStatus.Correct
          ? lastTick2.num
          : numTicks
      )
      .mode(props.frame, props.mode);
  };
  static text =
    ([a1, a2]: [string, string]) =>
    (isActive: boolean) => {
      return (
        <span>
          {angleStr(a1)}
          {resizedStrs.congruent}
          {angleStr(a2)}
        </span>
      );
    };
  static highlight = (
    props: StepProps,
    [a1, a2]: [string, string],
    mode: SVGModes,
    num: number = 1
  ) => {
    highlightAngleReason(props, a1, mode, Obj.EqualAngleTick, num);
    highlightAngleReason(props, a2, mode, Obj.EqualAngleTick, num);
  };
}

export const EqualAngleStep = (
  [a1, a2]: [string, string],
  reason: Reason,
  step: StepMeta,
  num?: number,
  dependsOn?: string[]
) => {
  return makeStepMeta({
    reason,
    dependsOn,
    prevStep: step,
    additions: (props: StepFocusProps) =>
      EqualAngles.additions(props, [a1, a2], num),
    text: EqualAngles.text([a1, a2]),
    staticText: () => EqualAngles.text([a1, a2])(true),
  });
};
