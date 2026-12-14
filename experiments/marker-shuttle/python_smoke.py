"""Optional Python SDK smoke for the local pilot. Never contacts a remote server."""
import asyncio
from hashlib import sha256
from importlib.metadata import version
import json
import sys
from urllib.parse import urlsplit

import httpx
from mcp import ClientSession
from mcp.client.streamable_http import streamable_http_client

TOOL = "chapters_to_marker_shuttle_csv"


async def verify(url):
    parts = urlsplit(url)
    if (parts.scheme != "http" or parts.hostname != "127.0.0.1"
            or parts.path != "/mcp" or parts.port is None or parts.query
            or parts.fragment or parts.username or parts.password):
        raise ValueError("Loopback endpoint required")
    async with httpx.AsyncClient(trust_env=False, timeout=10) as http:
        async with streamable_http_client(url, http_client=http) as (rx, tx, _):
            async with ClientSession(rx, tx) as client:
                info = await client.initialize()
                assert info.protocolVersion == "2025-11-25"
                tools = (await client.list_tools()).tools
                assert len(tools) == 8 and tools[-1].name == TOOL
                result = await client.call_tool(TOOL, {
                    "chapters": "00:00 Giriş\n00:17 Kahkaha",
                    "rate": "29.97", "offsetMs": 30000
                })
                assert not result.isError
                data = result.structuredContent
                assert data == json.loads(result.content[0].text)
                frames = [p["frame"] for p in data["placements"]]
                assert frames == [899, 1409]
                generic = await client.call_tool("chapters_to_csv", {
                    "chapters": "00:00 Giriş\n00:17 Kahkaha"
                })
                assert not generic.isError
                assert generic.structuredContent["csv"] == 'seconds,title\n0,"Giriş"\n17,"Kahkaha"'
                print(json.dumps({
                    "mcp": version("mcp"), "protocol": info.protocolVersion,
                    "tools": len(tools), "genericUnplaced": True, "frames": frames,
                    "csv": sha256(data["csv"].encode()).hexdigest(),
                }))


if __name__ == "__main__":
    asyncio.run(verify(sys.argv[1]))
