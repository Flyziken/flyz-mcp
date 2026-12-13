# Registry publishing checklist

Flyz MCP v0.1.0 is a remote, account-free Streamable HTTP server. [Documentation](https://flyz.dev/mcp/) and the production endpoint `https://mcp.flyz.dev/mcp` are live. The official JavaScript and Python SDKs negotiated MCP 2025-11-25 against production. Do not equate the registry schema version with wire-protocol support.

## Official MCP Registry

The repository's [server.json](../server.json) describes the live remote. The proposed canonical name is `dev.flyz/flyz-mcp`. Before submission, prove the domain with the [official DNS or HTTP procedure](https://github.com/modelcontextprotocol/registry/blob/main/docs/modelcontextprotocol-io/authentication.mdx). Only proof material intended to be public belongs in DNS or HTTP; do not commit a private key. A supported alternative namespace is GitHub organization OIDC for this repository; choose one name only. Follow the [official remote-server checklist](https://github.com/modelcontextprotocol/registry/blob/main/docs/modelcontextprotocol-io/remote-servers.mdx).

## Other directories

- [GitHub MCP Registry](https://github.com/mcp): use the live URL, public repo, license, setup instructions and production verification when requesting consideration. GitHub controls selection; don't claim that a GitHub repository is a listing.
- [Glama](https://glama.ai/mcp/servers): look for an existing entry before requesting an import or claiming a listing; select this exact GitHub repository and live remote endpoint. No additional gateway is required.
- [PulseMCP](https://www.pulsemcp.com/submit): check whether submissions are open and whether it already imported the official listing before requesting anything.

No directory submission or namespace proof has been made. Treat a listing as published only after confirming its public URL.
