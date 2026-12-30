export type Person = {
  name: string;
  /** Finishes the sentence "On the way …". */
  going: string;
  /** Where the drawing sits in crowd-ink.webp: x, y, width, height. Everyone faces right. */
  frame: readonly [number, number, number, number];
};

export const ATLAS = { w: 3967, h: 1765 };
/** Height of the tallest drawing; the others are to the same scale. */
export const FULL_HEIGHT = 880;

export const PEOPLE: readonly Person[] = [
  { name: "Doctor", going: "to the morning ward round", frame: [0, 0, 513, 880] },
  { name: "Police officer", going: "to the next junction", frame: [517, 0, 473, 872] },
  { name: "Student", going: "to a 9 a.m. lecture, at 9:10", frame: [994, 0, 479, 864] },
  { name: "Teacher", going: "to class 7B, with the marked papers", frame: [1477, 0, 485, 841] },
  { name: "Chef", going: "to the lunch rush", frame: [1966, 0, 481, 849] },
  { name: "Site engineer", going: "to floor 14, stairs only", frame: [2451, 0, 480, 831] },
  { name: "Nurse", going: "to the end of a double shift", frame: [2935, 0, 451, 775] },
  { name: "Delivery rider", going: "to your neighbour, two minutes away", frame: [3390, 0, 483, 800] },
  { name: "Lawyer", going: "to court, rehearsing the opening line", frame: [0, 884, 464, 843] },
  { name: "Firefighter", going: "to wherever everyone else is leaving", frame: [468, 884, 501, 877] },
  { name: "Tea picker", going: "to the top of the estate", frame: [973, 884, 450, 802] },
  { name: "Photographer", going: "to catch the light", frame: [1427, 884, 492, 859] },
  { name: "Pilot", going: "to gate 22, final call", frame: [1923, 884, 574, 857] },
  { name: "Musician", going: "to soundcheck", frame: [2501, 884, 482, 850] },
  { name: "Cricketer", going: "to the crease, seven needed off four", frame: [2987, 884, 489, 838] },
  { name: "Mechanic", going: "to a car that was fine yesterday", frame: [3480, 884, 483, 815] },
];

/** Who walks in a given place in a given row. A row only repeats someone after everyone has had a turn. */
export const cast = (row: number, place: number) => PEOPLE[(place * 5 + row * 6) % PEOPLE.length];
