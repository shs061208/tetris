export const COLS = 10;
export const ROWS = 20;
export const INITIAL_SPEED = 500;
export const MIN_SPEED = 100;
export const SPEED_INCREMENT = 50;

export type ShapeType = 'I' | 'J' | 'L' | 'O' | 'S' | 'T' | 'Z';

export interface Piece {
  pos: { x: number; y: number };
  shape: number[][];
  type: ShapeType;
}

export const TETROMINOS: Record<ShapeType, { shape: number[][]; color: string }> = {
  I: {
    shape: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    color: 'I',
  },
  J: {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: 'J',
  },
  L: {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: 'L',
  },
  O: {
    shape: [
      [1, 1],
      [1, 1],
    ],
    color: 'O',
  },
  S: {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
    color: 'S',
  },
  T: {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: 'T',
  },
  Z: {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
    color: 'Z',
  },
};

export function randomTetromino(): Piece {
  const keys = Object.keys(TETROMINOS) as ShapeType[];
  const type = keys[Math.floor(Math.random() * keys.length)];
  return {
    pos: { x: Math.floor(COLS / 2) - 1, y: 0 },
    shape: TETROMINOS[type].shape,
    type,
  };
}

export function rotate(matrix: number[][]): number[][] {
  const result = matrix[0].map((_, index) =>
    matrix.map(col => col[index]).reverse()
  );
  return result;
}

export function checkCollision(piece: Piece, board: (string | null)[][], move: { x: number; y: number }): boolean {
  for (let y = 0; y < piece.shape.length; y++) {
    for (let x = 0; x < piece.shape[y].length; x++) {
      if (piece.shape[y][x] !== 0) {
        const newX = piece.pos.x + x + move.x;
        const newY = piece.pos.y + y + move.y;

        if (
          newX < 0 ||
          newX >= COLS ||
          newY >= ROWS ||
          (newY >= 0 && board[newY][newX] !== null)
        ) {
          return true;
        }
      }
    }
  }
  return false;
}
