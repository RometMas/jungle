export interface Position {
  xPercent: number;
  yPercent: number;
}

export const SAFE_POSITIONS: Record<string, Position> = {
  topLeft:      { xPercent: 18, yPercent: 20 },
  topCenter:    { xPercent: 50, yPercent: 18 },
  topRight:     { xPercent: 82, yPercent: 20 },
  midLeft:      { xPercent: 15, yPercent: 48 },
  center:       { xPercent: 50, yPercent: 50 },
  midRight:     { xPercent: 85, yPercent: 48 },
  bottomLeft:   { xPercent: 18, yPercent: 78 },
  bottomCenter: { xPercent: 50, yPercent: 82 },
  bottomRight:  { xPercent: 82, yPercent: 78 },
};

export const POSITION_KEYS = Object.keys(SAFE_POSITIONS);
