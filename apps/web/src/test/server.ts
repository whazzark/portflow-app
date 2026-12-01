import { setupServer } from 'msw/node'

/** The network of the tests: each test declares the responses it needs with `server.use`. */
export const server = setupServer()
