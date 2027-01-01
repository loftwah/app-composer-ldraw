/**
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @param {{stroke?: string, fill?: string, fillStyle?: string, strokeWidth?: number, strokeStyle?: string, roundness?: boolean | {type: 3}, customData?: Record<string, string | boolean>}} [options]
 */
export function rect(id, x, y, width, height, options = {}) {
  return {
    id,
    type: "rectangle",
    x,
    y,
    width,
    height,
    strokeColor: options.stroke ?? "#1D2330",
    backgroundColor: options.fill ?? "transparent",
    fillStyle: options.fillStyle ?? "solid",
    strokeWidth: options.strokeWidth ?? 1.5,
    strokeStyle: options.strokeStyle ?? "solid",
    roughness: 0,
    roundness: options.roundness === false ? null : { type: 3 },
    opacity: 100,
    ...(options.customData ? { customData: options.customData } : {}),
  };
}

/**
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {string} value
 * @param {{size?: number, color?: string}} [options]
 */
export function text(id, x, y, value, options = {}) {
  return {
    id,
    type: "text",
    x,
    y,
    text: value,
    fontSize: options.size ?? 16,
    fontFamily: 5,
    strokeColor: options.color ?? "#1D2330",
    textAlign: "left",
    verticalAlign: "top",
    opacity: 100,
  };
}

/**
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @param {{stroke?: string, strokeWidth?: number}} [options]
 */
export function line(id, x, y, width, height, options = {}) {
  return {
    id,
    type: "line",
    x,
    y,
    width,
    height,
    points: [
      [0, 0],
      [width, height],
    ],
    strokeColor: options.stroke ?? "#D6D3D1",
    strokeWidth: options.strokeWidth ?? 1,
    strokeStyle: "solid",
    roughness: 0,
    opacity: 100,
  };
}

/**
 * @param {string} id
 * @param {number} x1
 * @param {number} y1
 * @param {number} x2
 * @param {number} y2
 * @param {{stroke?: string, strokeWidth?: number}} [options]
 */
export function arrow(id, x1, y1, x2, y2, options = {}) {
  const left = Math.min(x1, x2);
  const top = Math.min(y1, y2);
  return {
    id,
    type: "arrow",
    x: left,
    y: top,
    width: Math.abs(x2 - x1),
    height: Math.abs(y2 - y1),
    points: [
      [x1 - left, y1 - top],
      [x2 - left, y2 - top],
    ],
    strokeColor: options.stroke ?? "#FC5B05",
    strokeWidth: options.strokeWidth ?? 1.5,
    strokeStyle: "solid",
    roughness: 0,
    endArrowhead: "arrow",
    startArrowhead: null,
    opacity: 100,
  };
}
