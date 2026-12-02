import PropTypes from 'prop-types'

/**
 * The card-catalogue tab divider: a coloured tab that heads a status column
 * or a dashboard figure. Colour carries the status and nothing else.
 */
export default function StatusTab ({ tone, label, count, id, size = 'column', labelAs: Label = 'span' }) {
  return (
    <div className={`tab tab--${tone} tab--${size}`} id={id}>
      <Label className='tab-label'>{label}</Label>
      {count !== undefined && <span className='tab-count'>{count}</span>}
    </div>
  )
}

StatusTab.propTypes = {
  tone: PropTypes.oneOf(['todo', 'in_progress', 'done', 'overdue', 'ink']).isRequired,
  label: PropTypes.string.isRequired,
  count: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  id: PropTypes.string,
  size: PropTypes.oneOf(['column', 'figure']),
  labelAs: PropTypes.oneOf(['span', 'h2'])
}
