#!/usr/bin/env node

import { parseArgs } from 'node:util'

const english = true
const commands = ['modellen', 'model']

const usage = english
  ? 'Usage: stroomscout [--sandbox] <command> [name=value ...]'
  : 'Gebruik: stroomscout [--sandbox] <opdracht> [naam=waarde ...]'
const help = `${usage}

${english ? 'Commands' : 'Opdrachten'}: ${commands.join(', ')}
Example:    stroomscout modellen zoekterm=stekker
Sandbox:    stroomscout --sandbox model slug=demo-vast
Documentation: https://stroomscout.nl/developers#cli
`

async function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: { help: { short: 'h', type: 'boolean' }, sandbox: { type: 'boolean' } },
  })
  const [command, ...parameters] = positionals
  if (values.help || !command) {
    process.stdout.write(help)
    return
  }
  if (!commands.includes(command))
    throw new Error(
      english ? `Unknown command: ${command}. Use --help.` : `Onbekende opdracht: ${command}. Gebruik --help.`,
    )
  const url = new URL(
    `${values.sandbox ? '/sandbox' : ''}/api/v1/${command}`,
    process.env.STROOMSCOUT_URL ?? 'https://stroomscout.nl',
  )
  for (const parameter of parameters) {
    const equals = parameter.indexOf('=')
    if (equals <= 0)
      throw new Error(
        english
          ? `Use name=value for query parameters: ${parameter}`
          : `Gebruik naam=waarde voor queryparameters: ${parameter}`,
      )
    url.searchParams.append(parameter.slice(0, equals), parameter.slice(equals + 1))
  }
  const response = await fetch(url, {
    headers: { Accept: 'application/json, application/problem+json' },
    signal: AbortSignal.timeout(15_000),
  })
  if (!response.ok) {
    const error = await response.json().catch(() => null)
    const retry = response.headers.get('retry-after')
    throw new Error(
      [
        [`HTTP ${response.status}`, error?.code, error?.detail].filter(Boolean).join(' '),
        error?.hint,
        retry && `Retry-After: ${retry}`,
      ]
        .filter(Boolean)
        .join('\n'),
    )
  }
  process.stdout.write(`${JSON.stringify(await response.json(), null, 2)}\n`)
}

main().catch(error => {
  process.stderr.write(`${error.message}\n`)
  process.exitCode = 1
})
