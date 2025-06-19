export const Reasons = {
  Empty: { title: "", body: "", src: "" },
  Given: { title: "Given", body: "", src: "" },
  SAS: {
    title: "SAS Triangle Congruence",
    body: "Side-Angle-Side (SAS) Congruence. If two sides and the included angle of each triangle are congruent to each other, then the triangles are congruent.",
    src: "sas",
  },
  CPCTC: {
    title: "CPCTC",
    body: "Corresponding Parts of Congruent Triangles are Congruent (CPCTC). If two triangles are congruent, then their corresponding angles and sides are also congruent.",
    src: "cpctc",
  },
  VerticalAngles: {
    title: "Vertical Angles Theorem",
    body: "If two lines intersect then the angles that are opposite from each other are congruent.",
    src: "vertang",
  },
  ConverseAltInteriorAngs: {
    title: "Alternate Interior Angles (Converse)",
    body: "If a transversal (a line that crosses two or more lines) forms opposite interior angles that are congruent, then the two lines it intersects with are parallel to each other.",
    src: "altint-c",
  },
  AlternateInteriorAngles: {
    title: "Alternate Interior Angles Theorem",
    body: "If two parallel lines are cut by a transversal (a line that crosses two or more lines), then the formed alternate interior angles are congruent.",
    src: "altint",
  },
  PerpendicularLines: {
    title: "Def. Perpendicular Lines",
    body: "If two lines meet at 90°, then they are perpendicular.",
    src: "perp",
  },
  Reflexive: {
    title: "Reflexive Property",
    body: "Any geometric figure is congruent with itself.",
    src: "reflex",
  },
  ASA: {
    title: "ASA Triangle Congruence",
    body: "Angle-Side-Angle (ASA) Triangle Congruence. If two triangles have two congruent angles and one included congruent side, then the triangles are congruent.",
    src: "asa",
  },
  Midpoint: {
    title: "Def. Midpoint",
    body: "The point that is halfway between two endpoints of a segment.",
    src: "midpt",
  },
  ConverseMidpoint: {
    title: "Def. Midpoint (Converse)",
    body: "If two subsections of a line are congruent, then the point dividing those subsections is the midpoint.",
    src: "midpt-c",
  },
  CongAdjAngles: {
    title: "Congruent Adjacent Angles",
    body: "If two lines are perpendicular, then the formed adjacent angles are congruent. Each angle is 90°.",
    src: "congadjang",
  },
  Rectangle: {
    title: "Def. Rectangle",
    body: "A rectangle is a type of parallelogram that has four right angles. The opposite sides of a rectangle are equal in length.",
    src: "rect",
  },
  Isosceles: {
    title: "Def. Isosceles Triangle",
    body: "An isosceles triangle is a triangle with two congruent sides.",
    src: "isos",
  },
  Parallelogram: {
    title: "Def. Parallelogram",
    body: "A parallelogram is a quadrilateral with opposite sides that are parallel. The opposite sides of a parallelogram are equal in length.",
    src: "parallelogram",
  },
  RHL: {
    title: "RHL Triangle Congruence",
    body: "Right-Hypotenuse-Leg (RHL) Triangle Congruence. If two right triangles have a hypotenuse and a leg that are congruent to each other, then the triangles are congruent.",
    src: "rhl",
  },
  SSS: {
    title: "SSS Triangle Congruence",
    body: "Side-Side-Side (SSS) Triangle Congruence. If two triangles have three sides that are congruent to each other, then the triangles are congruent.",
    src: "sss",
  },
  AAS: {
    title: "AAS Triangle Congruence",
    body: "Angle-Angle-Side (AAS) Triangle Congruence. If a pair of triangles have two angles and one adjacent side that are congruent to each other, then the triangles are congruent.",
    src: "aas",
  },
  Bisector: {
    title: "Def. Angle Bisector",
    body: "A line that splits an angle into two equal parts.",
    src: "angbisect",
  },
  Quadrilateral: {
    title: "Def. Quadrilateral",
    body: "Any four-sided polygon.",
    src: "quad",
  },
};

export const ReasonsMap: Map<string, { title: string; body: string }> = new Map(
  [
    ["empty", { title: "", body: "" }],
    ["given", { title: "Given", body: "" }],
    [
      "sas",
      {
        title: "SAS Triangle Congruence",
        body: "Side-Angle-Side (SAS) Congruence. If two sides and the included angle of each triangle are congruent to each other, then the triangles are congruent.",
      },
    ],
    [
      "cpctc",
      {
        title: "CPCTC",
        body: "Corresponding Parts of Congruent Triangles are Congruent (CPCTC). If two triangles are congruent, then their corresponding angles and sides are also congruent.",
      },
    ],
    [
      "vertang",
      {
        title: "Vertical Angles Theorem",
        body: "If two lines intersect then the angles that are opposite from each other are congruent.",
      },
    ],
    [
      "altint-c",
      {
        title: "Alternate Interior Angles (Converse)",
        body: "If a transversal (a line that crosses two or more lines) forms opposite interior angles that are congruent, then the two lines it intersects with are parallel to each other.",
      },
    ],
    [
      "altint",
      {
        title: "Alternate Interior Angles Theorem",
        body: "If two parallel lines are cut by a transversal (a line that crosses two or more lines), then the formed alternate interior angles are congruent.",
      },
    ],
    [
      "perp",
      {
        title: "Def. Perpendicular Lines",
        body: "If two lines meet at 90°, then they are perpendicular.",
      },
    ],
    [
      "reflex",
      {
        title: "Reflexive Property",
        body: "Any geometric figure is congruent with itself.",
      },
    ],
    [
      "asa",
      {
        title: "ASA Triangle Congruence",
        body: "Angle-Side-Angle (ASA) Triangle Congruence. If two triangles have two congruent angles and one included congruent side, then the triangles are congruent.",
      },
    ],
    [
      "midpt",
      {
        title: "Def. Midpoint",
        body: "The point that is halfway between two endpoints of a segment.",
      },
    ],
    [
      "midpt-c",
      {
        title: "Def. Midpoint (Converse)",
        body: "If two subsections of a line are congruent, then the point dividing those subsections is the midpoint.",
      },
    ],
    [
      "congadjang",
      {
        title: "Congruent Adjacent Angles",
        body: "If two lines are perpendicular, then the formed adjacent angles are congruent. Each angle is 90°.",
      },
    ],
    [
      "rect",
      {
        title: "Def. Rectangle",
        body: "A rectangle is a type of parallelogram that has four right angles. The opposite sides of a rectangle are equal in length.",
      },
    ],
    [
      "isos",
      {
        title: "Def. Isosceles Triangle",
        body: "An isosceles triangle is a triangle with two congruent sides.",
      },
    ],
    [
      "parallelogram",
      {
        title: "Def. Parallelogram",
        body: "A parallelogram is a quadrilateral with opposite sides that are parallel. The opposite sides of a parallelogram are equal in length.",
      },
    ],
    [
      "rhl",
      {
        title: "RHL Triangle Congruence",
        body: "Right-Hypotenuse-Leg (RHL) Triangle Congruence. If two right triangles have a hypotenuse and a leg that are congruent to each other, then the triangles are congruent.",
      },
    ],
    [
      "sss",
      {
        title: "SSS Triangle Congruence",
        body: "Side-Side-Side (SSS) Triangle Congruence. If two triangles have three sides that are congruent to each other, then the triangles are congruent.",
      },
    ],
    [
      "aas",
      {
        title: "AAS Triangle Congruence",
        body: "Angle-Angle-Side (AAS) Triangle Congruence. If a pair of triangles have two angles and one adjacent side that are congruent to each other, then the triangles are congruent.",
      },
    ],
    [
      "angbisect",
      {
        title: "Def. Angle Bisector",
        body: "A line that splits an angle into two equal parts.",
      },
    ],
    [
      "quad",
      {
        title: "Def. Quadrilateral",
        body: "Any four-sided polygon.",
      },
    ],
  ]
);
