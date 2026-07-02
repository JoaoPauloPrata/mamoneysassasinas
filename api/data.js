import { list, put } from '@vercel/blob'

const BLOB_KEY = 'phrase-tracker/data.json'
const EMPTY = { coworkers: [], phrases: [] }

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  try {
    if (req.method === 'GET') {
      const { blobs } = await list({ prefix: BLOB_KEY, limit: 1 })
      if (blobs.length === 0) return res.status(200).json(EMPTY)
      // Cache-busting query param: the blob CDN would otherwise serve a
      // stale copy of the overwritten file for up to a minute.
      const resp = await fetch(`${blobs[0].url}?t=${Date.now()}`, { cache: 'no-store' })
      if (!resp.ok) return res.status(200).json(EMPTY)
      return res.status(200).json(await resp.json())
    }

    if (req.method === 'POST') {
      const body = req.body
      if (!body || !Array.isArray(body.coworkers) || !Array.isArray(body.phrases)) {
        return res.status(400).json({ error: 'Expected { coworkers: [], phrases: [] }' })
      }
      await put(BLOB_KEY, JSON.stringify({ coworkers: body.coworkers, phrases: body.phrases }), {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json',
        cacheControlMaxAge: 60,
      })
      return res.status(200).json({ ok: true })
    }

    res.setHeader('Allow', 'GET, POST')
    return res.status(405).json({ error: 'Method not allowed' })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
