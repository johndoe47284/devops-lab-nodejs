/**
 * Express 4 does not catch errors thrown by async handlers: a rejected promise
 * (MongoDB unreachable, for example) would leave the request hanging. This
 * wrapper passes the error to next(), so the global error handler answers
 * with the usual { error: true, message } JSON.
 */
export function asyncHandler (handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next)
  }
}
