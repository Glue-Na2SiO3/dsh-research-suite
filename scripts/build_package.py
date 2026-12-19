#!/usr/bin/env python3
"""Build a local submission package zip from workspace files and inline Markdown."""
import json
import os
import sys
import zipfile


def main():
    try:
        request = json.loads(sys.stdin.buffer.read().decode("utf-8"))
        output = request["output"]
        entries = request.get("entries") or []
        os.makedirs(os.path.dirname(output), exist_ok=True)
        seen = set()
        with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED) as archive:
            for entry in entries:
                arcname = str(entry.get("arcname") or "").replace("\\", "/").lstrip("/")
                if not arcname or ".." in arcname.split("/"):
                    raise ValueError(f"Unsafe package entry name: {arcname!r}")
                if arcname in seen:
                    raise ValueError(f"Duplicate package entry name: {arcname!r}")
                seen.add(arcname)
                if "content" in entry:
                    data = str(entry["content"]).encode("utf-8")
                else:
                    source = (request.get("root") or "") + "/" + str(entry["path"])
                    if not os.path.isfile(source):
                        raise FileNotFoundError(f"Package source missing: {entry['path']}")
                    with open(source, "rb") as handle:
                        data = handle.read()
                archive.writestr(arcname, data)
        result = {"output": output, "bytes": os.path.getsize(output), "entries": len(entries)}
        sys.stdout.buffer.write(json.dumps({"ok": True, "result": result}, ensure_ascii=False).encode("utf-8"))
        return 0
    except Exception as exc:
        payload = {"ok": False, "error": {"code": "PACKAGE_FAILED", "message": str(exc)[:1500]}}
        sys.stdout.buffer.write(json.dumps(payload, ensure_ascii=False).encode("utf-8"))
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
