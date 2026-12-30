export type Person = {
  name: string;
  /** Where the drawing sits in crowd-ink.webp: x, y, width, height. Everyone faces right. */
  frame: readonly [number, number, number, number];
  /** The point between the feet, as a share of the width. */
  axis: number;
};

export const ATLAS = { w: 3967, h: 1765 };
/** Height of the tallest drawing; the others are to the same scale. */
export const FULL_HEIGHT = 880;

export const PEOPLE: readonly Person[] = [
  { name: "Doctor", frame: [0, 0, 513, 880], axis: 0.51 },
  { name: "Police officer", frame: [517, 0, 473, 872], axis: 0.5 },
  { name: "Student", frame: [994, 0, 479, 864], axis: 0.5 },
  { name: "Teacher", frame: [1477, 0, 485, 841], axis: 0.53 },
  { name: "Chef", frame: [1966, 0, 481, 849], axis: 0.5 },
  { name: "Site engineer", frame: [2451, 0, 480, 831], axis: 0.5 },
  { name: "Nurse", frame: [2935, 0, 451, 775], axis: 0.5 },
  { name: "Delivery rider", frame: [3390, 0, 483, 800], axis: 0.5 },
  { name: "Lawyer", frame: [0, 884, 464, 843], axis: 0.5 },
  { name: "Firefighter", frame: [468, 884, 501, 877], axis: 0.5 },
  { name: "Tea picker", frame: [973, 884, 450, 802], axis: 0.5 },
  { name: "Photographer", frame: [1427, 884, 492, 859], axis: 0.5 },
  { name: "Pilot", frame: [1923, 884, 574, 857], axis: 0.6 },
  { name: "Musician", frame: [2501, 884, 482, 850], axis: 0.5 },
  { name: "Cricketer", frame: [2987, 884, 489, 838], axis: 0.5 },
  { name: "Mechanic", frame: [3480, 884, 483, 815], axis: 0.5 },
];

/** Who walks in a given place in a given row. A row only repeats someone after everyone has had a turn. */
export const cast = (row: number, place: number) => PEOPLE[(place * 5 + row * 6) % PEOPLE.length];
