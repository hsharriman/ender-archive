import { Content } from "../../core/diagramContent";
import { AspectRatio } from "../../core/diagramSvg/svgTypes";
import { comma } from "../../core/geometryText";
import { CongruentTriangles } from "../../core/reasons/CongruentTriangles";
import { EqualAngles } from "../../core/reasons/EqualAngles";
import { EqualSegments } from "../../core/reasons/EqualSegments";
import { EqualTriangles } from "../../core/reasons/EqualTriangles";
import {
  StepFocusProps,
  StepMeta,
  StepProps,
} from "../../core/types/stepTypes";
import { LayoutProps, SVGModes } from "../../core/types/types";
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
A (x,y) B (x,y) C (x,y) D (x,y) : Points
tABC tADC : Triangles
c(AB,AD) [01]
c(aBAC,aDAC) [02]
-> c(tABC,tADC)

Auxiliary:
n/a

Proof Steps:
reflex() -> c(AC) [03]
sas([01], [02], [03]) -> c(tABC,tADC) [04]
`;

const regexStepMatch = /\[0*(\d+)\]/;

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

// read one statement such as "B,D,E are collinear [02]"
const parseStmt = (req: string): ParseStmt => {
  const match = req.match(regexStepMatch);
  return {
    idx: match ? parseInt(match[1], 10) : -1,
    val: req.replace(regexStepMatch, "").trim(),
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

  // Check if the format is reason([01], [02], [03])
  const reasonMatch = req.match(/^(\w+)\(([^)]+)\)$/);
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
  const regex = /([A-Za-z])\s*\(\s*(\d+)\s*,\s*(\d+)\s*\)/g;
  const result: ParsePt[] = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(line)) !== null) {
    const label = match[1];
    const x = parseInt(match[2], 10);
    const y = parseInt(match[3], 10);
    result.push({ coords: [x, y], label });
  }
  return result;
};

const readTriangleSetup = (line: string): string[] => {
  const regex = /\ba([A-Z]{3})\b/g;
  const result: string[] = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(line)) !== null) {
    const label = match[1];
    result.push(label);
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
  for (const rawLine in lines) {
    const line = rawLine.trim();
    // skip empty lines
    if (line === "") {
      continue;
    } else if (line.toLowerCase().includes("title")) {
      title = line.replace("Title:", "").trim();
    } else if (line.toLowerCase().includes("premises")) {
      section = "premises";
    } else if (line.toLowerCase().includes("auxiliary")) {
      section = "auxiliary";
    } else if (line.toLowerCase().includes("proof steps")) {
      section = "proofSteps";
    } else if (line.startsWith("->")) {
      prove = parseStmt(line.replace("->", ""));
    } else if (section === "premises") {
      premises.push(line);
    } else if (section === "auxiliary") {
      auxiliary.push(line);
    } else if (section === "proofSteps") {
      proofSteps.push(line);
    }
  }
  const parsedSteps = proofSteps.map((stepLine) => readStep(stepLine));
  const parsedPoints = premises
    .concat(auxiliary)
    .filter((line) => line.includes("Points"))
    .flatMap((line) => readPointSetup(line));

  const parsedTriangles = premises
    .concat(auxiliary)
    .filter((line) => line.includes("Triangles"))
    .flatMap((line) => readTriangleSetup(line));

  const parsedGivens = premises
    .concat(auxiliary)
    .filter((line) => !line.includes("Points") && !line.includes("Triangles"))
    .flatMap((line) => parseStmt(line));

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
  // TODO need a function that converts a statement into a stepmeta

  parsedGivens.forEach((stmt) => {
    // function to read each statement and determine
    const stmtType = stmt.val.split("(")[0].trim();
    const stmtArgs = stmt.val
      .split("(")[1]
      .replace(")", "")[0]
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
        const stmtType = stmt.val.split("(")[0].trim();
        const stmtArgs = stmt.val
          .split("(")[1]
          .replace(")", "")[0]
          .split(",")
          .map((s) => s.trim());
        let frag: JSX.Element = <></>;
        if (stmtType === "c") {
          // TODO more robust type checking
          if (stmtArgs[0].startsWith("t")) {
            frag = EqualTriangles.text([stmtArgs[0], stmtArgs[1]])(isActive);
          } else if (stmtArgs[0].startsWith("a")) {
            frag = EqualAngles.text([stmtArgs[0], stmtArgs[1]])(isActive);
          } else if (stmtArgs[0].length === 2) {
            frag = EqualSegments.text([stmtArgs[0], stmtArgs[1]])(isActive);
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
        const stmtType = stmt.val.split("(")[0].trim();
        const stmtArgs = stmt.val
          .split("(")[1]
          .replace(")", "")[0]
          .split(",")
          .map((s) => s.trim());
        if (stmtType === "c") {
          // TODO more robust type checking
          if (stmtArgs[0].startsWith("t")) {
            return EqualTriangles.additions(props, [stmtArgs[0], stmtArgs[1]]);
          } else if (stmtArgs[0].startsWith("a")) {
            return EqualAngles.additions(props, [stmtArgs[0], stmtArgs[1]]);
          } else if (stmtArgs[0].length === 2) {
            return EqualSegments.additions(props, [stmtArgs[0], stmtArgs[1]]);
          }
        }
      });
    },
  });

  const proves: StepMeta = makeStepMeta({
    text: stmtToText(prove),
    additions: stmtToAdditions(prove),
    highlight: stmtToHighlight(prove),
  });

  parsedSteps.forEach((step, idx) => {
    if (idx === 0) {
      steps.push(makeStep(step));
    } else {
      steps.push(makeStep(step, steps[idx - 1]));
    }
  });
  // return steps;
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
  return makeStepMeta({
    reason: ReasonsMap.get(step.reason), // TODO convert to Reasons
    dependsOn: step.deps.map((dep) => dep.toString()),
    prevStep: prevStep,
    additions: stmtToAdditions(step.result),
    text: stmtToText(step.result),
    highlight: stmtToHighlight(step.result),
  });
};

/* 
const step7: StepMeta = makeStepMeta({
  reason: Reasons.ConverseAltInteriorAngs, // TODO automatic
  dependsOn: ["6"], // TODO search of prev steps?
  prevStep: step6, // TODO automatic
  additions: (props: StepFocusProps) => { // TODO additions + text should be same?
    ParallelLines.additions(props, ["AC", "BD"]);
  },
  text: ParallelLines.text(["AC", "BD"]),
  highlight: (props: StepProps) => { // TODO how to handle this?
    EqualAngles.highlight(props, ["CAM", "DBM"], SVGModes.ReliesOn, 2);
    props.ctx.getSegment("AB").mode(props.frame, SVGModes.ReliesOn);
  },
});

*/

const stmtToHighlight = (stmt: ParseStmt) => {
  return (props: StepProps) => {
    const stmtType = stmt.val.split("(")[0].trim();
    const stmtArgs = stmt.val
      .split("(")[1]
      .replace(")", "")[0]
      .split(",")
      .map((s) => s.trim());
    if (stmtType === "c") {
      // TODO more robust type checking
      if (stmtArgs[0].startsWith("t")) {
        CongruentTriangles.congruentLabel(
          props,
          [stmtArgs[0], stmtArgs[1]],
          SVGModes.ReliesOn
        );
      } else if (stmtArgs[0].startsWith("a")) {
        return EqualAngles.highlight(
          props,
          [stmtArgs[0], stmtArgs[1]],
          SVGModes.ReliesOn
        );
      } else if (stmtArgs[0].length === 2) {
        return EqualSegments.highlight(
          props,
          [stmtArgs[0], stmtArgs[1]],
          SVGModes.ReliesOn
        );
      }
    } else if (stmtType === "reflex") {
      return EqualSegments.highlight(
        props,
        [stmtArgs[0], stmtArgs[1]],
        SVGModes.ReliesOn
      );
    } else if (stmtType === "sas") {
      return CongruentTriangles.congruentLabel(
        props,
        [stmtArgs[0], stmtArgs[1]],
        SVGModes.ReliesOn
      );
    }
  };
};

const stmtToAdditions = (stmt: ParseStmt) => {
  return (props: StepFocusProps) => {
    const stmtType = stmt.val.split("(")[0].trim();
    const stmtArgs = stmt.val
      .split("(")[1]
      .replace(")", "")[0]
      .split(",")
      .map((s) => s.trim());
    if (stmtType === "c") {
      // TODO more robust type checking
      if (stmtArgs[0].startsWith("t")) {
        return CongruentTriangles.congruentLabel(
          props,
          [stmtArgs[0], stmtArgs[1]],
          props.mode
        );
      } else if (stmtArgs[0].startsWith("a")) {
        return EqualAngles.additions(props, [stmtArgs[0], stmtArgs[1]]);
      } else if (stmtArgs[0].length === 2) {
        return EqualSegments.additions(props, [stmtArgs[0], stmtArgs[1]]);
      }
    } else if (stmtType === "reflex") {
      // TODO numTicks auto-detect
      return EqualSegments.additions(props, [stmtArgs[0], stmtArgs[1]]);
    } else if (stmtType === "sas") {
      return CongruentTriangles.congruentLabel(
        props,
        [stmtArgs[0], stmtArgs[1]],
        props.mode
      );
    }
  };
};

const stmtToText = (stmt: ParseStmt) => {
  return (isActive: boolean) => {
    const stmtType = stmt.val.split("(")[0].trim();
    const stmtArgs = stmt.val
      .split("(")[1]
      .replace(")", "")[0]
      .split(",")
      .map((s) => s.trim());
    let frag: JSX.Element = <></>;
    if (stmtType === "c") {
      // TODO more robust type checking
      if (stmtArgs[0].startsWith("t")) {
        frag = EqualTriangles.text([stmtArgs[0], stmtArgs[1]])(isActive);
      } else if (stmtArgs[0].startsWith("a")) {
        frag = EqualAngles.text([stmtArgs[0], stmtArgs[1]])(isActive);
      } else if (stmtArgs[0].length === 2) {
        frag = EqualSegments.text([stmtArgs[0], stmtArgs[1]])(isActive);
      }
    } else if (stmtType === "reflex") {
      return EqualSegments.text([stmtArgs[0], stmtArgs[1]])(isActive);
    } else if (stmtType === "sas") {
      return EqualTriangles.text([stmtArgs[0], stmtArgs[1]])(isActive);
    }
    return frag;
  };
};

export const p1Steps: LayoutProps = readStr(proofStr);
