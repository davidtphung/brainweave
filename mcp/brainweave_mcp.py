#!/usr/bin/env python3
"""Brainweave MCP server: lets an AI agent read the map of what has been measured in the brain.

One file, Python 3.9 or later, nothing to install. It speaks the Model Context Protocol over standard input and
output, runs on your own machine, and only reads. By default it fetches from the public site.

  Claude Code:  claude mcp add brainweave -- python3 /path/to/brainweave_mcp.py
  Other apps:   {"mcpServers": {"brainweave": {"command": "python3", "args": ["/path/to/brainweave_mcp.py"]}}}

  --site URL       read another copy of the site
  --folder PATH    read a built site from disk instead, with no network
"""
import json
import sys
import urllib.parse
import urllib.request
from pathlib import Path

SITE = "https://brainweave.davidtphung.com"
VERSIONS = ("2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05")
INSTRUCTIONS = (
    "Read-only access to Brainweave, a map of what has been measured in the brain. Every value has a flag: MEASURED, "
    "PREDICTED, MODELED or GAP. Say which when you repeat one, name the species, and cite the source in its provenance. "
    "Animal data is not evidence about people, and nothing here is medical advice. If a search finds nothing, the map "
    "does not hold it: check list_gaps and coverage before saying that it does not exist.")


class Problem(Exception):
    """A mistake the caller can fix. Its text goes back to the agent."""


class Reader:
    def __init__(self, site=SITE, folder=None):
        self.site, self.folder, self.kept = site.rstrip("/"), Path(folder) if folder else None, {}

    def get(self, path):
        if path not in self.kept:
            if self.folder:
                raw = (self.folder / path).read_bytes()
            else:
                request = urllib.request.Request(f"{self.site}/{path}", headers={"User-Agent": "brainweave-mcp/1"})
                with urllib.request.urlopen(request, timeout=30) as r:
                    raw = r.read()
            if len(self.kept) > 40:
                self.kept.clear()
            self.kept[path] = json.loads(raw)
        return self.kept[path]

    def api(self, name):
        return self.get(f"api/v1/{name}.json")


def bucket(record_id):
    h = 0x811C9DC5
    for b in record_id.encode("utf-8"):
        h = (h ^ b) * 0x01000193 & 0xFFFFFFFF
    return f"{h % 256:02x}"


def search(data, query, flag=None, scale=None, limit=20):
    words = query.lower().split()
    if not words:
        raise Problem("query is empty")
    hits = []
    for rid, label, f, s, system in data.api("search")["rows"]:
        text = f"{label} {rid}".lower()
        if all(w in text for w in words) and flag in (None, f) and scale in (None, s):
            low = label.lower()
            hits.append((low != query.lower(), not low.startswith(query.lower()), len(label), rid, label, f, s, system))
    hits.sort()
    return {"found": len(hits), "results": [dict(zip(("id", "label", "flag", "scale", "system"), h[3:])) for h in hits[:limit]]}


def get_record(data, id):
    found = data.get(f"data/rec/{bucket(id)}.json").get(id)
    if found is None:
        raise Problem(f"no record {id!r}. Use search_records to find an id")
    return found


def coverage(data, scale=None, species=None, status=None):
    cov = data.api("coverage")
    cells = [c for c in cov["cells"] if scale in (None, c["scale"]) and species in (None, c["species"])
             and status in (None, c["status"])]
    return {"legend": cov["legend"], "cells_found": len(cells), "cells": cells}


def list_gaps(data, kind="gaps"):
    return data.api("gaps")[kind]


def list_sources(data):
    return data.api("sources")


def about(data):
    return {**data.api("index"), "systems": data.api("systems")}


def loom_status(data, log_lines=10):
    s = dict(data.api("loom"))
    s["log"] = s["log"][:log_lines]
    return s


def _tool(run, description, properties=None, required=()):
    return {"run": run, "description": description,
            "inputSchema": {"type": "object", "properties": properties or {}, "required": list(required), "additionalProperties": False}}


FLAG = {"type": "string", "enum": ["MEASURED", "PREDICTED", "MODELED", "GAP"]}
SCALE = {"type": "string", "enum": ["L0", "L1", "L2", "L3", "L4", "L5", "L6", "L7", "T"],
         "description": "L0 whole brain, L1 regions, L2 tracts, L3 circuits, L4 cells, L5 synapses, L6 molecules, L7 atoms, T time"}
TOOLS = {
    "about": _tool(about, "What the map holds, how fresh it is, its rules, and the brains and samples in it. Start here."),
    "search_records": _tool(search, "Find regions, cells, experiments, samples or molecules by words in their name.",
                            {"query": {"type": "string"}, "flag": FLAG, "scale": SCALE,
                             "limit": {"type": "integer", "minimum": 1, "maximum": 100}}, ["query"]),
    "get_record": _tool(get_record, "Everything on record about one id: values, uncertainty, method, source, license and links.",
                        {"id": {"type": "string"}}, ["id"]),
    "coverage": _tool(coverage, "What kinds of data exist at each scale and species, and what nobody has assessed.",
                      {"scale": SCALE, "species": {"type": "string", "enum": ["human", "mouse", "zebrafish", "fly", "other"]},
                       "status": {"type": "string", "enum": ["INGESTED", "PARTIAL", "AVAILABLE", "LISTED", "CONTROLLED", "GAP", "UNKNOWN"]}}),
    "list_gaps": _tool(list_gaps, "What does not exist, what authors call unknown, where sources disagree, or missing alignments.",
                       {"kind": {"type": "string", "enum": ["gaps", "unknowns", "contradictions", "missing_transforms"]}}),
    "list_sources": _tool(list_sources, "Every ingested source with its license and citation."),
    "loom_status": _tool(loom_status, "The project's self-improvement loop: goals, bets, record and recent log.",
                         {"log_lines": {"type": "integer", "minimum": 0, "maximum": 60}}),
}


def check(schema, args):
    """The few JSON Schema rules the tools above use."""
    if not isinstance(args, dict):
        raise Problem("arguments must be an object")
    for name in schema["required"]:
        if name not in args:
            raise Problem(f"missing argument: {name}")
    for name, value in args.items():
        rule = schema["properties"].get(name)
        if rule is None:
            raise Problem(f"unknown argument: {name}")
        if rule["type"] == "string" and not isinstance(value, str) or \
                rule["type"] == "integer" and (not isinstance(value, int) or isinstance(value, bool)):
            raise Problem(f"{name} must be {'text' if rule['type'] == 'string' else 'a whole number'}")
        if "enum" in rule and value not in rule["enum"]:
            raise Problem(f"{name} must be one of: {', '.join(rule['enum'])}")
        if rule["type"] == "integer" and not rule["minimum"] <= value <= rule["maximum"]:
            raise Problem(f"{name} must be from {rule['minimum']} to {rule['maximum']}")


def answer(data, message):
    """The reply to one JSON-RPC message, or None when it needs none."""
    if not isinstance(message, dict) or message.get("jsonrpc") != "2.0" or not isinstance(message.get("method"), str):
        return _error(message.get("id") if isinstance(message, dict) else None, -32600, "not a JSON-RPC 2.0 request")
    if "id" not in message:
        return None  # a notification
    method, params, mid = message["method"], message.get("params") or {}, message["id"]
    if method == "initialize":
        asked = params.get("protocolVersion")
        return _result(mid, {"protocolVersion": asked if asked in VERSIONS else VERSIONS[0], "capabilities": {"tools": {}},
                             "serverInfo": {"name": "brainweave", "title": "Brainweave", "version": "1.0.0"},
                             "instructions": INSTRUCTIONS})
    if method == "ping":
        return _result(mid, {})
    if method == "tools/list":
        return _result(mid, {"tools": [
            {"name": n, "description": t["description"], "inputSchema": t["inputSchema"],
             "annotations": {"readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False}}
            for n, t in TOOLS.items()]})
    if method == "tools/call":
        tool = TOOLS.get(params.get("name"))
        if tool is None:
            return _error(mid, -32602, f"unknown tool: {params.get('name')}")
        try:
            args = params.get("arguments") or {}
            check(tool["inputSchema"], args)
            text, bad = json.dumps(tool["run"](data, **args), ensure_ascii=False), False
        except Problem as e:
            text, bad = str(e), True
        except (OSError, ValueError, KeyError) as e:
            text, bad = f"could not read the map: {type(e).__name__}: {e}", True
        return _result(mid, {"content": [{"type": "text", "text": text}], "isError": bad})
    return _error(mid, -32601, f"unknown method: {method}")


def _result(mid, result):
    return {"jsonrpc": "2.0", "id": mid, "result": result}


def _error(mid, code, text):
    return {"jsonrpc": "2.0", "id": mid, "error": {"code": code, "message": text}}


def serve(data, source, out):
    for line in source:
        if not line.strip():
            continue
        try:
            reply = answer(data, json.loads(line))
        except ValueError:
            reply = _error(None, -32700, "not valid JSON")
        if reply is not None:
            out.write(json.dumps(reply, ensure_ascii=False) + "\n")
            out.flush()


def main(argv):
    site, folder, args = SITE, None, list(argv)
    while args:
        option = args.pop(0)
        if option == "--site" and args:
            site = args.pop(0)
            if urllib.parse.urlsplit(site).scheme not in ("http", "https"):
                sys.exit("--site must start with http:// or https://")
        elif option == "--folder" and args:
            folder = args.pop(0)
        else:
            sys.exit(__doc__)
    for stream in (sys.stdin, sys.stdout):
        stream.reconfigure(encoding="utf-8")
    serve(Reader(site, folder), sys.stdin, sys.stdout)


if __name__ == "__main__":
    main(sys.argv[1:])
