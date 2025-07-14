import { Content } from "../../core/diagramContent";
import { AspectRatio } from "../../core/diagramSvg/svgTypes";
import { comma } from "../../core/geometryText";
import { CongruentTriangles } from "../../core/reasons/CongruentTriangles";
import { EqualAngles } from "../../core/reasons/EqualAngles";
import { EqualSegments } from "../../core/reasons/EqualSegments";
import { EqualTriangles } from "../../core/reasons/EqualTriangles";
import { Reflexive } from "../../core/reasons/Reflexive";
import {
  StepFocusProps,
  StepMeta,
  StepProps,
} from "../../core/types/stepTypes";
import { LayoutProps, SVGModes, TickStatus } from "../../core/types/types";
import { ReasonsMap } from "../reasons";
import { makeStepMeta } from "../utils";

// const inputStr = ` * From theorem premises:
// A (1, 0) B (10, 9) C (5, 5) D (7, 7) : Points
// BD ⟂ AC [00]
// CD ⟂ AB [01]

//  * Auxiliary Constructions:
// E (6, 10) : Points
// E,D,B are collinear [02]
// C,A,E are collinear [03]

//  * Proof steps:
// 001. B,D,E are collinear [02] & C,A,E are collinear [03] & BD ⟂ AC [00] ⇒  ∠DEC = ∠AEB [04]
// 002. B,D,E are collinear [02] & C,A,E are collinear [03] & BD ⟂ AC [00] ⇒  ∠DEA = ∠CEB [05]
// 003. B,D,E are collinear [02] & AC ⟂ BD [00] ⇒  CA ⟂ ED [06]
// 004. CA ⟂ ED [06] & CD ⟂ AB [01] ⇒  ∠ACD = ∠(ED-AB) [07]
// 005. C,A,E are collinear [03] & E,D,B are collinear [02] & ∠ACD = ∠(ED-AB) [07] ⇒  ∠DCE = ∠ABE [08]
// 006. ∠DEC = ∠AEB [04] & ∠DCE = ∠ABE [08] (Similar Triangles)⇒  DE:AE = CE:EB [09]
// 007. DE:AE = CE:EB [09] & ∠DEA = ∠CEB [05] (Similar Triangles)⇒  ∠DAE = ∠CBE [10]
// 008. DE:AE = CE:EB [09] & ∠DEA = ∠CEB [05] (Similar Triangles)⇒  ∠EDA = ∠ECB [11]
// 009. ∠DAE = ∠CBE [10] & C,A,E are collinear [03] & E,D,B are collinear [02] & ∠EDA = ∠ECB [11] ⇒  AD ⟂ BC`;

const proofStr = `Title: Prove Triangles Congruent (correct)
Premises:
A (5.5, 9) B (2, 3) C (5.5, 1) D (9, 3) : Points
tABC tADC : Triangles
c(AB,AD) [01]
c(aBAC,aDAC) [02]
-> c(tABC,tADC)

Auxiliary:
n/a

Proof Steps:
reflex() -> reflex(AC) [03]
sas([01], [02], [03]) -> c(tABC,tADC) [04]
`;

const regexStepMatch = /\[0*(\d+)\]/;

enum ArgType {
  Angle = "a",
  Segment = "s",
  Triangle = "t",
  Unknown = "?",
}
interface ParseStmt {
  idx: number;
  val: string;
}
interface ParseStep {
  deps: number[];
  reason: string;
  result: ParseStmt;
  idx: number;
}

interface ParsePt {
  coords: [number, number];
  label: string;
}

interface AdditionObj {
  additions: (props: StepFocusProps) => void;
  sticks: number;
  aticks: number;
}

interface StepObj {
  step: StepMeta;
  sticks: number;
  aticks: number;
}

interface SplitStmt {
  stmtType: string;
  stmtArgs: { type: ArgType; val: string }[];
}

const isTriangleArg = (s: SplitStmt, idx: number) => {
  return s.stmtArgs[idx].type === ArgType.Triangle;
};

const isAngleArg = (s: SplitStmt, idx: number) => {
  return s.stmtArgs[idx].type === ArgType.Angle;
};

const isSegmentArg = (s: SplitStmt, idx: number) => {
  return s.stmtArgs[idx].type === ArgType.Segment;
};

const isUnknownArg = (s: SplitStmt, idx: number) => {
  return s.stmtArgs[idx].type === ArgType.Unknown;
};

// read one statement such as "B,D,E are collinear [02]"
const parseStmt = (req: string): ParseStmt => {
  const match = req.match(regexStepMatch);
  return {
    idx: match ? parseInt(match[1], 10) : -1,
    val: req.replace(regexStepMatch, "").trim(),
  };
};

const parseGivenStmt = (req: string): ParseStep => {
  const match = req.match(regexStepMatch);
  return {
    idx: match ? parseInt(match[1], 10) : -1,
    result: parseStmt(req.replace(regexStepMatch, "").trim()),
    reason: "given",
    deps: [],
  };
};

// read one line of a proof step
const readStep = (line: string): ParseStep => {
  const substrs = line.split("->");
  const results = substrs[substrs.length - 1].trim(); // c(tABC,tADC) [04]
  const req = substrs[0].trim(); // sas([01], [02], [03])

  // Parse the reason and dependencies
  let reason = "";
  let deps: number[] = [];

  // Check if the format is reason([01], [02], [03]) or reason()
  const reasonMatch = req.match(/^(\w+)\(([^)]*)\)$/);
  if (reasonMatch) {
    reason = reasonMatch[1]; // "sas"
    const depsStr = reasonMatch[2]; // "[01], [02], [03]"

    // Extract dependency indices from the format [01], [02], [03]
    const depMatches = depsStr.match(/\[0*(\d+)\]/g);
    if (depMatches) {
      deps = depMatches.map((match) => {
        const numMatch = match.match(/\[0*(\d+)\]/);
        return numMatch ? parseInt(numMatch[1], 10) : -1;
      });
    }
  } else {
    // Fallback for other formats - try to extract any numbered references
    const depMatches = req.match(/\[0*(\d+)\]/g);
    if (depMatches) {
      deps = depMatches.map((match) => {
        const numMatch = match.match(/\[0*(\d+)\]/);
        return numMatch ? parseInt(numMatch[1], 10) : -1;
      });
    }
  }

  return {
    idx: parseInt(line.split(".")[0].trim()),
    result: parseStmt(results),
    deps: deps,
    reason: reason,
  };
};

// line should contain "Points"
const readPointSetup = (line: string): ParsePt[] => {
  if (!line.includes("Points")) {
    return [];
  }

  // Remove the ": Points" suffix and trim
  const pointsLine = line.replace(": Points", "").trim();

  // Regex to match pattern: <label> (<x>, <y>)
  const regex = /([A-Za-z])\s*\(\s*([^,]+)\s*,\s*([^)]+)\s*\)/g;
  const result: ParsePt[] = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(pointsLine)) !== null) {
    const label = match[1];
    const x = parseFloat(match[2]);
    const y = parseFloat(match[3]);
    result.push({ coords: [x, y], label });
  }
  return result;
};

const readTriangleSetup = (line: string): string[] => {
  if (!line.includes("Triangles")) {
    return [];
  }

  // Remove the ": Triangles" suffix and trim
  const trianglesLine = line.replace(": Triangles", "").trim();

  // Split by whitespace and filter out empty strings
  const triangleParts = trianglesLine
    .split(/\s+/)
    .filter((part) => part.length > 0);

  // Extract triangle names by removing the 't' prefix
  const result: string[] = [];
  for (const part of triangleParts) {
    if (part.startsWith("t") && part.length > 1) {
      result.push(part.substring(1)); // Remove the 't' prefix
    }
  }

  return result;
};

const readStr = (input: string): LayoutProps => {
  let section = "";
  let title = "";
  const [premises, auxiliary, proofSteps]: string[][] = [[], [], []];
  let prove: ParseStmt = { idx: -1, val: "" };
  const lines = input.split(/\r?\n/);
  const steps: StepMeta[] = [];

  console.log("=== PARSING INPUT ===");
  console.log("Raw input:", input);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    console.log("Processing line:", line);
    // skip empty lines
    if (line === "") {
      continue;
    } else if (line.toLowerCase().includes("title")) {
      title = line.replace("Title:", "").trim();
      console.log("Found title:", title);
      continue;
    } else if (line.toLowerCase().includes("premises")) {
      section = "premises";
      console.log("Entering PREMISES section");
      continue;
    } else if (line.toLowerCase().includes("auxiliary")) {
      section = "auxiliary";
      console.log("Entering AUXILIARY section");
      continue;
    } else if (line.toLowerCase().includes("proof steps")) {
      section = "proofSteps";
      console.log("Entering PROOF STEPS section");
      continue;
    } else if (line.startsWith("->")) {
      prove = parseStmt(line.replace("->", ""));
      console.log("Found prove statement:", prove);
      continue;
    }

    if (section === "premises") {
      premises.push(line);
      console.log("Added to premises:", line);
    } else if (section === "auxiliary" && !line.toLowerCase().includes("n/a")) {
      auxiliary.push(line);
      console.log("Added to auxiliary:", line);
    } else if (section === "proofSteps") {
      proofSteps.push(line);
      console.log("Added to proofSteps:", line);
    }
  }

  console.log("=== PARSED SECTIONS ===");
  console.log("Premises:", premises);
  console.log("Auxiliary:", auxiliary);
  console.log("Proof Steps:", proofSteps);
  console.log("Prove:", prove);

  const parsedSteps = proofSteps.map((stepLine) => readStep(stepLine));
  const parsedPoints = premises
    .concat(auxiliary)
    .map((line) => readPointSetup(line))
    .flat();

  const parsedTriangles = premises
    .concat(auxiliary)
    .map((line) => readTriangleSetup(line))
    .flat();

  const parsedGivens = premises
    .concat(auxiliary)
    .filter((line) => !line.includes("Points") && !line.includes("Triangles"))
    .map((line) => parseGivenStmt(line));

  console.log("=== PARSED RESULTS ===");
  console.log("Parsed Steps:", parsedSteps);
  console.log("Parsed Points:", parsedPoints);
  console.log("Parsed Triangles:", parsedTriangles);
  console.log("Parsed Givens:", parsedGivens);

  // build stepmeta
  const baseContent = () => {
    let ctx = new Content();
    ctx.addPoints(
      parsedPoints.map((pt) => {
        return { pt: pt.coords, label: pt.label, offset: [5, 5] };
      })
    );

    ctx.addTriangles(
      parsedTriangles.map((tr) => {
        return { pts: tr, label: tr };
      })
    );

    ctx.setAspect(AspectRatio.Landscape);
    return ctx;
  };

  let [numAngTicks, numSegTicks] = [0, 0];
  parsedGivens.forEach((stmt) => {
    // function to read each statement and determine
    const stmtType = stmt.result.val.split("(")[0].trim();
    const stmtArgs = stmt.result.val
      .split("(")[1]
      .replace(")", "")
      .split(",")
      .map((s) => s.trim());
    if (stmtType === "c") {
      // TODO more robust type checking
      if (stmtArgs[0].startsWith("t")) {
      } else if (stmtArgs[0].startsWith("a")) {
      } else if (stmtArgs[0].length === 2) {
      }
    }
  });

  const givens: StepMeta = makeStepMeta({
    text: (isActive: boolean) => {
      const strs: JSX.Element[] = parsedGivens.map((stmt, idx) => {
        const s = splitStmt(stmt.result);
        let frag: JSX.Element = <></>;
        if (s.stmtType === "c") {
          // TODO more robust type checking
          if (isTriangleArg(s, 0)) {
            frag = EqualTriangles.text([s.stmtArgs[0].val, s.stmtArgs[1].val])(
              isActive
            );
          } else if (isAngleArg(s, 0)) {
            frag = EqualAngles.text([s.stmtArgs[0].val, s.stmtArgs[1].val])(
              isActive
            );
          } else if (isSegmentArg(s, 0)) {
            frag = EqualSegments.text([s.stmtArgs[0].val, s.stmtArgs[1].val])(
              isActive
            );
          }
        }
        if (idx < parsedGivens.length - 1) {
          frag = (
            <span>
              {frag} {comma}
            </span>
          );
        }
        return frag;
      });
      return <span>{strs}</span>;
    },
    additions: (props: StepFocusProps) => {
      parsedPoints.forEach((pt) => {
        props.ctx.getPoint(pt.label).mode(props.frame, props.mode);
      });
      parsedTriangles.forEach((tr) => {
        props.ctx.getTriangle(tr).mode(props.frame, props.mode);
      });

      parsedGivens.forEach((stmt) => {
        stmtToAdditions(stmt.result)(props);
      });
    },
  });

  let adds = stmtToAdditions(prove);
  const proves: StepMeta = makeStepMeta({
    text: stmtToText(prove),
    prevStep: givens,
    additions: adds,
    highlight: stmtToHighlight(prove), // TODO highlights refer to previous steps so ticks need to be dealt w more intelligently
  });

  parsedGivens.concat(parsedSteps).forEach((step, idx) => {
    if (idx === 0) {
      steps.push(makeStep(step, givens));
    } else {
      steps.push(makeStep(step, steps[idx - 1]));
    }
  });

  return {
    name: title,
    baseContent,
    givens,
    proves: proves,
    steps: steps,
    title,
  };
};

const makeStep = (step: ParseStep, prevStep?: StepMeta): StepMeta => {
  const adds = stmtToAdditions(step.result);
  return makeStepMeta({
    reason: ReasonsMap.get(step.reason), // TODO convert to Reasons
    dependsOn: step.deps.map((dep) => dep.toString()),
    prevStep: prevStep,
    additions: adds,
    text: stmtToText(step.result),
    highlight: stmtToHighlight(step.result),
  });
};

const stmtToHighlight = (stmt: ParseStmt) => {
  return (props: StepProps) => {
    const s = splitStmt(stmt);
    if (s.stmtType === "c") {
      // TODO more robust type checking
      if (isTriangleArg(s, 0)) {
        CongruentTriangles.congruentLabel(
          props,
          [s.stmtArgs[0].val, s.stmtArgs[1].val],
          SVGModes.ReliesOn
        );
      } else if (isAngleArg(s, 0)) {
        // if angles already have tick marks of type Correct, then reuse those. otherwise, add a tick\
        const lastTick = props.ctx
          .getAngle(s.stmtArgs[0].val)
          .getPrevTick(props.frame);
        console.log(s.stmtArgs[0].val, "lastTick", props.frame, lastTick);
        const isCorrect = lastTick && lastTick.status === TickStatus.Correct;
        if (!isCorrect) {
          props.ctx.addAngTickCount();
        }
        return EqualAngles.highlight(
          props,
          [s.stmtArgs[0].val, s.stmtArgs[1].val],
          SVGModes.ReliesOn,
          isCorrect ? lastTick.num : props.ctx.getAngTickCount()
        );
      } else if (isSegmentArg(s, 0)) {
        const lastTick = props.ctx
          .getSegment(s.stmtArgs[0].val)
          .getPrevTick(props.frame);
        const isCorrect = lastTick && lastTick.status === TickStatus.Correct;
        if (!isCorrect) {
          props.ctx.addSegTickCount();
        }
        return EqualSegments.highlight(
          props,
          [s.stmtArgs[0].val, s.stmtArgs[1].val],
          SVGModes.ReliesOn,
          isCorrect ? lastTick.num : props.ctx.getSegTickCount()
        );
      }
    } else if (s.stmtType === "reflex") {
      return Reflexive.highlight(props, s.stmtArgs[0].val, SVGModes.ReliesOn);
    } else if (s.stmtType === "sas") {
      return CongruentTriangles.congruentLabel(
        props,
        [s.stmtArgs[0].val, s.stmtArgs[1].val],
        SVGModes.ReliesOn
      );
    }
  };
};

const stmtToAdditions = (
  stmt: ParseStmt
): ((props: StepFocusProps) => void) => {
  return (props: StepFocusProps) => {
    const s = splitStmt(stmt);
    if (s.stmtType === "c") {
      // TODO more robust type checking
      if (isTriangleArg(s, 0)) {
        return CongruentTriangles.congruentLabel(
          props,
          [s.stmtArgs[0].val, s.stmtArgs[1].val],
          props.mode
        );
      } else if (isAngleArg(s, 0)) {
        // if angles already have tick marks of type Correct, then reuse those. otherwise, add a tick\
        const lastTick = props.ctx
          .getAngle(s.stmtArgs[0].val)
          .getPrevTick(props.frame);
        console.log(s.stmtArgs[0].val, "lastTick", props.frame, lastTick);
        const isCorrect = lastTick && lastTick.status === TickStatus.Correct;
        if (!isCorrect) {
          props.ctx.addAngTickCount();
        }
        return EqualAngles.additions(
          props,
          [s.stmtArgs[0].val, s.stmtArgs[1].val],
          isCorrect ? lastTick.num : props.ctx.getAngTickCount()
        );
      } else if (isSegmentArg(s, 0)) {
        const lastTick = props.ctx
          .getSegment(s.stmtArgs[0].val)
          .getPrevTick(props.frame);
        const isCorrect = lastTick && lastTick.status === TickStatus.Correct;
        if (!isCorrect) {
          props.ctx.addSegTickCount();
        }
        return EqualSegments.additions(
          props,
          [s.stmtArgs[0].val, s.stmtArgs[1].val],
          isCorrect ? lastTick.num : props.ctx.getSegTickCount()
        );
      } else {
        props.ctx.addSegTickCount();
        return EqualSegments.additions(
          props,
          [s.stmtArgs[0].val, s.stmtArgs[1].val],
          props.ctx.getSegTickCount()
        );
      }
    } else if (s.stmtType === "reflex") {
      props.ctx.addSegTickCount();
      return Reflexive.additions(
        props,
        s.stmtArgs[0].val,
        props.ctx.getSegTickCount()
      );
    } else if (s.stmtType === "sas") {
      return CongruentTriangles.congruentLabel(
        props,
        [s.stmtArgs[0].val, s.stmtArgs[1].val],
        props.mode
      );
    }
  };
};

const stmtToText = (stmt: ParseStmt) => {
  return (isActive: boolean) => {
    const s = splitStmt(stmt);
    let frag: JSX.Element = <></>;
    if (s.stmtType === "c") {
      // TODO more robust type checking
      if (isTriangleArg(s, 0)) {
        frag = EqualTriangles.text([s.stmtArgs[0].val, s.stmtArgs[1].val])(
          isActive
        );
      } else if (isAngleArg(s, 0)) {
        frag = EqualAngles.text([s.stmtArgs[0].val, s.stmtArgs[1].val])(
          isActive
        );
      } else if (isSegmentArg(s, 0)) {
        frag = EqualSegments.text([s.stmtArgs[0].val, s.stmtArgs[1].val])(
          isActive
        );
      }
    } else if (s.stmtType === "reflex") {
      frag = Reflexive.text(s.stmtArgs[0].val)(isActive);
    } else if (s.stmtType === "sas") {
      frag = EqualTriangles.text([s.stmtArgs[0].val, s.stmtArgs[1].val])(
        isActive
      );
    }
    return frag;
  };
};

const splitStmt = (stmt: ParseStmt): SplitStmt => {
  const stmtType = stmt.val.split("(")[0].trim();
  const stmtArgs = stmt.val
    .split("(")[1]
    .replace(")", "")
    .split(",")
    .map((s) => s.trim());

  const args = stmtArgs.map((s) => {
    if (s.startsWith("a") && s.length === 4) {
      return { type: ArgType.Angle, val: s.substring(1) };
    } else if (s.startsWith("t") && s.length === 4) {
      return { type: ArgType.Triangle, val: s.substring(1) };
    } else if (s.length === 2) {
      return { type: ArgType.Segment, val: s };
    } else {
      return { type: ArgType.Unknown, val: s };
    }
  });
  return {
    stmtType,
    stmtArgs: args,
  };
};

export const p1Steps: LayoutProps = readStr(proofStr);
