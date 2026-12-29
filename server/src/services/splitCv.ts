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
const BULLET = /^[-•*]\s*/; // a bullet mark at the start, plus spaces after it

export function splitCv(text: string): Piece[] {
  const pieces: Piece[] = [];
  let inBullet = false;

  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();

    if (line === "") {
      inBullet = false;
    } else if (BULLET.test(line)) {
      inBullet = true;
      pieces.push({ id: pieces.length + 1, text: line.replace(BULLET, "") });
    } else if (inBullet) {
      pieces[pieces.length - 1].text += " " + line;
    } else {
      pieces.push({ id: pieces.length + 1, text: line });
    }
  }

  return pieces;
}
