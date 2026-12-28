# Stroomscout CLI

Search the [Stroomscout](https://stroomscout.nl) catalog of home batteries sold in the Netherlands. Find plug-in and permanently installed systems, compare capacity and price per kWh, and check a model’s power limits, backup power and Home Assistant support.

- Read-only access without an API key or account
- Node.js 22 or later, with no runtime dependencies
- JSON on stdout and errors on stderr, with a nonzero exit code on failure
- Two fictional models for repeatable tests with `--sandbox`

## Install and quickstart

Run a search for plug-in batteries directly with npx.

```sh
npx -y @stroomscout/cli modellen zoekterm=stekker
```

Or install the CLI globally and try a sample model.

```sh
npm install -g @stroomscout/cli
stroomscout --sandbox model slug=demo-stekker
```

The example returns a 2 kWh battery with a fictional price of €800 (€400/kWh) and a socket power limit of 800 W. Omit `--sandbox` to query the live catalog.

## Commands

| Command | Parameters | Result |
| --- | --- | --- |
| `modellen` | Optional `zoekterm` | An object with a `modellen` array. Search by brand, model or type. Returns up to 25 checked models. If `ingekort` is true, narrow the query by brand or model. |
| `model` | Required `slug` | One model with prices, power limits, warranty, battery chemistry, integration support and a source URL. |

Pass parameters as `name=value`. Run `stroomscout --help` for the command list. Commands and JSON field names are in Dutch.

## Examples

Find permanently installed systems and look up the first result using [jq](https://jqlang.org/).

```sh
slug=$(stroomscout modellen zoekterm=vast | jq -r '.modellen[0].slug // empty')
if [ -n "$slug" ]; then
  stroomscout model slug="$slug"
fi
```

List plug-in batteries with a known shop price, sorted by euros per kWh.

```sh
stroomscout modellen zoekterm=stekker | jq '
  .modellen
  | map(select(.prijs_soort == "winkelprijs" and .eur_per_kwh != null))
  | sort_by(.eur_per_kwh)
  | .[] | {merk, model, capaciteit_kwh, prijs_eur, eur_per_kwh, url}'
```

Test how your application handles an unknown price. The fixed system in the sandbox returns `null` for `prijs_eur`.

```sh
stroomscout --sandbox model slug=demo-vast
```

## Reading prices

Check `prijs_soort` before comparing prices. A `winkelprijs` is a shop price, a `richtprijs` is an estimate including installation, and `excl-installatie` excludes installation. A missing value (`null`) is unknown. Use `gecontroleerd` for the check date and follow `url` to verify the current offer.

The API allows 60 requests per minute per IP address. REST and MCP share 600 points per hour per IP for live catalog queries. Each search uses 25 points and each detail lookup uses 3. On HTTP 429, wait the number of seconds shown in `Retry-After` before retrying.

## Connect an MCP client

Connect to `https://stroomscout.nl/mcp` over Streamable HTTP. Use `zoek_thuisbatterijen` to find models and pass a result’s slug to `model_details`.

## Links and open data

- [CLI and API documentation](https://stroomscout.nl/developers#cli) and [OpenAPI specification](https://stroomscout.nl/openapi.json)
- [Dutch home battery market figures](https://stroomscout.nl/cijfers) and [CSV download](https://stroomscout.nl/cijfers/csv)
- [Price collection and calculation methodology](https://stroomscout.nl/methodiek)

## License

The Stroomscout CLI and documentation are licensed under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). Credit [Tech by Build](https://techbybuild.com) for the CLI.

The aggregate market figures by battery type are available under CC BY 4.0. All rights are reserved for new editions of the detailed model catalog. Earlier CC BY 4.0 grants remain in effect. When reusing the figures, credit [Stroomscout.nl](https://stroomscout.nl/cijfers), link to the license and indicate any changes.

Example attribution: [Stroomscout.nl, Thuisbatterijen in cijfers](https://stroomscout.nl/cijfers), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Filtered to plug-in batteries.
