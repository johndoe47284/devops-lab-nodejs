import PropTypes from 'prop-types'

/** Loading, error and empty states: the screen is never left blank. */
export default function Notice ({ kind, children, onRetry }) {
  return (
    <div className={`notice notice--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      <p>{children}</p>
      {onRetry && <button type='button' className='button button--quiet' onClick={onRetry}>Try again</button>}
    </div>
  )
}

Notice.propTypes = {
  kind: PropTypes.oneOf(['loading', 'error', 'empty']).isRequired,
  children: PropTypes.node.isRequired,
  onRetry: PropTypes.func
}
