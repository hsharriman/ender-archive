import { resizedStrs, segmentStr } from "../geometryText";
import { StepFocusProps, StepProps } from "../types/stepTypes";
import { Obj, SVGModes } from "../types/types";
import { highlightSegmentReason, tickStatusFromMode } from "../utils";

export class ParallelLines {
  static additions = (
    props: StepFocusProps,
    [s1, s2]: [string, string],
    numTicks = 1
  ) => {
    props.ctx
      .getSegment(s1)
      .addTick(
        props.frame,
        Obj.ParallelTick,
        tickStatusFromMode(props.mode),
        numTicks
      )
      .mode(props.frame, props.mode);
    props.ctx
      .getSegment(s2)
      .addTick(
        props.frame,
        Obj.ParallelTick,
        tickStatusFromMode(props.mode),
        numTicks
      )
      .mode(props.frame, props.mode);
  };
  static text =
    ([s1, s2]: [string, string]) =>
    (isActive: boolean) => {
      return (
        <span>
          {segmentStr(s1, isActive)}
          {resizedStrs.parallel}
          {segmentStr(s2, isActive)}
        </span>
      );
    };
  static highlight = (
    props: StepProps,
    [s1, s2]: [string, string],
    mode: SVGModes,
    num: number = 1
  ) => {
    highlightSegmentReason(props, s1, mode, Obj.ParallelTick, num);
    highlightSegmentReason(props, s2, mode, Obj.ParallelTick, num);
  };
}
