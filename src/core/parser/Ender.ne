@preprocessor typescript

# Lexer
@{%
  
import moo from "moo";

export const basicSymbols: moo.Rules = {
  ws: /[ \t]+/,
  nl: { match: /\r\n|\r|\n/, lineBreaks: true },
  rarrow: "->",
  lparen: "(",
  rparen: ")",
  comma: ",",
  float_literal:
    /[+-]?(?:\d+(?:[.]\d*)?(?:[eE][+-]?\d+)?|[.]\d+(?:[eE][+-]?\d+)?)/,
  comment: /\/\/.*?$/,
  multiline_comment: {
    match: /\/\*(?:[\s\S]*?)\*\//,
    lineBreaks: true,
  },
  stepNumber: /\[0*(\d+)\]/,
  triangle: /^t_([A-Z]{3})$/,
  angle: /^a_([A-Z]{3})$/,
  segment: /^([A-Z]{2})$/,
  point: /^([A-Z]{1})$/,
  coordinate: /^\((-?\d+(\.\d+)?),\s*(-?\d+(\.\d+)?)\)$/,
  dot: ".",
  lbracket: "[",
  rbracket: "]",
  lbrace: "{",
  rbrace: "}",
  assignment: "=",
  plus: "+",
  exp: "^",
  minus: "-",
  multiply: "*",
  divide: "/",
  colon: ":",
  semi: ";",
  question: "?",
};

const lexer = moo.compile({
  ...basicSymbols,
  identifier: {
    match: /[A-z_][A-Za-z_0-9]*/,
    type: moo.keywords({
      // NOTE: the next line add type annotation keywords into the keyword set and thereby forbidding users to use keywords like `shape`
      // "type-keyword": styleTypes,
      premises: "premises",
      auxiliary: "auxiliary",
      steps: "steps",
      points: "pt",
      triangles: "tri",
      segments: "seg",
      angles: "ang",
    }),
  },
});

const nodeData = { nodeType: "Proof" as const };

%} # end of lexer

@lexer lexer