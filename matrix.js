// Both styles use square LEDs. Grow the dropdown for tall grids instead of
// shrinking the cells until they overlap or disappear.
export function drawMatrix(
  SVG,
  matrix,
  color,
  { gap, radius, className, offClass },
) {
  const { rows } = matrix
  // A standard 5×5 grid uses four gap units per LED. Larger grids
  // shrink to a readable minimum, then expand their container.
  const size = gap * Math.max(2, Math.min(4, Math.floor(25 / rows.length) - 1))
  const pitch = size + gap
  const el = SVG.el("g", color ? { fill: inkFor(color) } : { class: className })
  rows.forEach((row, y) => {
    row.forEach((on, x) => {
      el.appendChild(
        SVG.el("rect", {
          x: x * pitch,
          y: y * pitch,
          width: size,
          height: size,
          rx: radius,
          class: on ? null : offClass,
          "stroke-width": 0,
          opacity: on || offClass ? 1 : 0.2,
        }),
      )
    })
  })
  return {
    el,
    width: rows[0].length * pitch - gap,
    height: rows.length * pitch - gap,
  }
}

// Custom block colors bypass the theme. Pick light or dark LEDs for #rgb / #rrggbb.
function inkFor(color) {
  const hex =
    color.length === 4 ? color.slice(1).replace(/./g, "$&$&") : color.slice(1)
  const [r, g, b] = hex.match(/../g).map(pair => parseInt(pair, 16))
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? "#000" : "#fff"
}
