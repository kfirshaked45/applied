export interface Piece {
  id: number; // starts at 1
  text: string;
}

/**
 * Cuts CV text into numbered pieces, so the AI can say "React, from piece 3".
 *
 * Rules:
 * 1. Every line is its own piece. Blank lines are skipped.
 * 2. A bullet that wraps onto the next line stays one piece.
 *    A blank line or a new bullet ends it.
 * 3. The bullet mark (-, •, *) is not part of the text.
 */
export function splitCv(_text: string): Piece[] {
  throw new Error("splitCv is not written yet");
}
