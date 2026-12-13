"""Loopback only. Install mcp==1.29.0 in a separate QA environment."""
import asyncio
import subprocess
import sys
from urllib.parse import urlsplit

import httpx
from mcp import ClientSession
from mcp.client.streamable_http import streamable_http_client


async def exercise(url):
    parts = urlsplit(url)
    if parts.scheme != "http" or parts.hostname != "127.0.0.1" or parts.path != "/mcp":
        raise ValueError("Only http://127.0.0.1:PORT/mcp supported")
    async with httpx.AsyncClient(trust_env=False, timeout=10) as http:
        async with streamable_http_client(url, http_client=http) as (rx, tx, _):
            async with ClientSession(rx, tx) as client:
                info = await client.initialize()
                assert info.protocolVersion == "2025-11-25"
                tools = (await client.list_tools()).tools
                assert len(tools) == 7 and all(t.outputSchema for t in tools)
                result = await client.call_tool("timecode_to_frames", {
                    "rate": "29.97", "timecode": "01:00:00;00", "dropFrame": True})
                assert not result.isError and result.structuredContent["frames"] == 107892
                example = await client.call_tool("fixturekit_audit_example", {"sample": "json-clean"})
                assert example.structuredContent["expectedExitCode"] == 0
                print(info.protocolVersion, len(tools), "tools; DF 107892, synthetic JSON PASS")


if __name__ == "__main__":
    if len(sys.argv) == 2:
        asyncio.run(exercise(sys.argv[1]))
    else:
        with subprocess.Popen(["node", "scripts/local-http.js"], stdout=subprocess.PIPE, text=True) as server:
            try:
                asyncio.run(exercise(server.stdout.readline().strip()))
            finally:
                server.terminate()
