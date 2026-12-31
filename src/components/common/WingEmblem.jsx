const wingAsset = '/angelicpicks-wings.svg'

function WingEmblem({ className = '' }) {
  return (
    <svg
      className={`wing-emblem ${className}`.trim()}
      viewBox="0 0 120 80"
      aria-hidden="true"
      focusable="false"
    >
      <use
        className="wing-emblem__left"
        href={`${wingAsset}#wing-left`}
      />
      <use
        className="wing-emblem__right"
        href={`${wingAsset}#wing-right`}
      />
      <use
        className="wing-emblem__core"
        href={`${wingAsset}#wing-core`}
      />
    </svg>
  )
}

export default WingEmblem
