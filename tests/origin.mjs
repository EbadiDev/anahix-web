const port = Number(process.env.TEST_PORT || 3001)
if (!Number.isInteger(port) || port < 1 || port > 65535)
  throw Error('Invalid local port')
export const localOrigin = `http://127.0.0.1:${port}`
