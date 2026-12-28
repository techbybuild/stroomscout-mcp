# Stroomscout MCP

[![techbybuild/stroomscout-mcp MCP server](https://glama.ai/mcp/servers/techbybuild/stroomscout-mcp/badges/score.svg)](https://glama.ai/mcp/servers/techbybuild/stroomscout-mcp)

Give your AI assistant access to [Stroomscout](https://stroomscout.nl), a Dutch comparison site for home batteries. Search for plug-in and permanently installed systems, compare prices per kWh, and check power limits, backup power and Home Assistant support.

- Two read-only tools, with no API key or account required
- Connect directly over Streamable HTTP or use this zero-dependency stdio bridge with Node.js 22 or later
- Both options use the same live catalog of models with checked specifications

## Connect over Streamable HTTP

If your client supports remote MCP servers, use `https://stroomscout.nl/mcp`. For example, in Claude Code run:

```sh
claude mcp add --transport http stroomscout https://stroomscout.nl/mcp
```

## Connect over stdio

For a client that starts local processes, add the following entry to your MCP configuration. The bridge forwards MCP messages to Stroomscout over HTTPS. It needs an internet connection and does not store a local copy of the catalog.

```json
{
  "mcpServers": {
    "stroomscout": {
      "command": "npx",
      "args": ["-y", "@stroomscout/mcp"]
    }
  }
}
```

Restart your client and check that both tools appear. Choose one connection method to avoid duplicate tools.

## Read-only tools

| Tool | Arguments | What it returns |
| --- | --- | --- |
| `zoek_thuisbatterijen` | Optional `zoekterm` | Search by brand, model or type. Use `stekker` for plug-in batteries or `vast` for installed systems. Returns up to 25 checked models. If `ingekort` is true, narrow the query by brand or model. |
| `model_details` | Required `slug` from a search result | Capacity, price, price per kWh, power limits, warranty, battery chemistry, backup power, Home Assistant support and a source link. |

Tool names and result fields are in Dutch. For example, call `zoek_thuisbatterijen` with `{"zoekterm":"stekker"}`, then pass the exact `slug` of a matching battery to `model_details`.

## Example prompts

- Find three plug-in batteries with at least 2 kWh of storage. Rank those with known shop prices by euros per kWh and link to each model.
- Which of those batteries support Home Assistant? Distinguish missing information from an explicit lack of support.
- Compare two installed systems. Show capacity in kWh and power in W, and tell me whether the quoted prices include installation.

## Reading prices

Check `prijs_soort` before comparing amounts. A `winkelprijs` is a shop price, a `richtprijs` is an estimate including installation, and `excl-installatie` excludes installation. A value of `null` means unknown. Include the check date (`gecontroleerd`) and model link (`url`) when quoting a price.

The server allows 60 requests per minute per IP address. REST and MCP share 600 points per hour per IP for live catalog queries. Each search uses 25 points and each detail lookup uses 3. If you receive HTTP 429, wait the number of seconds in `Retry-After` before trying again.

## Links and open data

- [MCP setup and API documentation](https://stroomscout.nl/developers#mcp) and [server card](https://stroomscout.nl/.well-known/mcp/server-card.json)
- [Stroomscout CLI](https://www.npmjs.com/package/@stroomscout/cli) for terminal queries and scripts
- [Dutch home battery market figures](https://stroomscout.nl/cijfers) and [CSV download](https://stroomscout.nl/cijfers/csv)
- [Price collection and calculation methodology](https://stroomscout.nl/methodiek)

## License

The Stroomscout MCP bridge and documentation are licensed under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). Credit [Tech by Build](https://techbybuild.com) for the bridge.

The aggregate market figures by battery type are available under CC BY 4.0. All rights are reserved for new editions of the detailed model catalog. Earlier CC BY 4.0 grants remain in effect. When reusing the figures, credit [Stroomscout.nl](https://stroomscout.nl/cijfers), link to the license and indicate any changes.

Example attribution: [Stroomscout.nl, Thuisbatterijen in cijfers](https://stroomscout.nl/cijfers), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Filtered to plug-in batteries.
