import { customerSession } from '../../../src/infrastructure/auth/customer-session'
import { getCustomer, applyCustomerAction } from '../../../src/application/customer'

export const dynamic = 'force-dynamic'

function send(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } })
}

export async function GET() {
  const { repo, user } = await customerSession()
  return send(await getCustomer(repo, user))
}

const status = { invalid: 400, signin: 401, conflict: 409 }
export async function POST(req: Request) {
  if (
    req.headers.get('content-type') !== 'application/json' ||
    req.headers.get('x-saaj-store') !== '1' ||
    req.headers.get('sec-fetch-site') === 'cross-site'
  )
    return send({ error: 'Unsupported request' }, 403)
  const body = await req.text()
  if (body.length > 8192) return send({ error: 'Too many items' }, 413)
  let data: unknown
  try {
    data = JSON.parse(body)
  } catch {
    return send({ error: 'Invalid data' }, 400)
  }
  const { repo, user } = await customerSession()
  const result = await applyCustomerAction(repo, user, data)
  return 'error' in result ? send({ error: result.error }, status[result.reason]) : send(result)
}
