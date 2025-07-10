import { StepFocusProps, StepProps } from "../types/stepTypes";
import { Obj, SVGModes } from "../types/types";
import { highlightAngleReason } from "../utils";
import { BaseAngle } from "./BaseAngle";
import { RightAngle } from "./RightAngle";

export class EqualRightAngles {
  private static equalNinety = " = 90° = ";
  static additions = (props: StepFocusProps, [a1, a2]: [string, string]) => {
    RightAngle.additions({ ...props }, a1);
    RightAngle.additions({ ...props, mode: props.mode }, a2);
  };
  static text =
    ([a1, a2]: [string, string]) =>
    (isActive: boolean) => {
      return (
        <span>
          {BaseAngle.text(a1)(isActive)}
          {this.equalNinety}
          {BaseAngle.text(a2)(isActive)}
        </span>
      );
    };
  static highlight = (
    props: StepProps,
    [a1, a2]: [string, string],
    mode: SVGModes
  ) => {
    highlightAngleReason(props, a1, mode, Obj.RightTick);
    highlightAngleReason(props, a2, mode, Obj.RightTick);
  };
}
