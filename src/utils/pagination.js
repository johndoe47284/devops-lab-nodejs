export const DEFAULT_PAGE_SIZE = 20
export const MAX_PAGE_SIZE = 100

function parsePositiveInteger (value, name) {
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) {
    return { error: `${name} must be a positive integer` }
  }

  const parsed = Number(value)
  if (!Number.isSafeInteger(parsed)) {
    return { error: `${name} must be a positive integer` }
  }
  return { value: parsed }
}

export function parsePagination (query) {
  const hasPage = query.page !== undefined
  const hasLimit = query.limit !== undefined
  if (!hasPage && !hasLimit) return null

  const pageResult = hasPage ? parsePositiveInteger(query.page, 'page') : { value: 1 }
  if (pageResult.error) return pageResult

  const limitResult = hasLimit
    ? parsePositiveInteger(query.limit, 'limit')
    : { value: DEFAULT_PAGE_SIZE }
  if (limitResult.error) return limitResult
  if (limitResult.value > MAX_PAGE_SIZE) {
    return { error: `limit must not exceed ${MAX_PAGE_SIZE}` }
  }

  return { page: pageResult.value, limit: limitResult.value }
}

export function paginateItems (items, { page, limit }) {
  const total = items.length
  const start = (page - 1) * limit

  return {
    data: items.slice(start, start + limit),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  }
}
