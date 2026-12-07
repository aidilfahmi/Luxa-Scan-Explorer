import json
import sys
from pathlib import Path
from urllib.error import URLError
from urllib.request import Request, urlopen


REQUIRED_FIELDS = {
    "id": str,
    "name": str,
    "chainId": str,
    "prefix": str,
    "denom": str,
    "display": str,
    "decimals": int,
    "lcd": str,
    "rpc": str,
}


def check_endpoint(url: str, timeout: int = 6) -> bool:
    try:
        req = Request(url, headers={"User-Agent": "LUXA-Explorer-Validator/1.0"})
        with urlopen(req, timeout=timeout) as resp:
            return 200 <= resp.status < 500
    except URLError:
        return False
    except Exception:
        return False


def main() -> int:
    root = Path(__file__).resolve().parent.parent
    chains_path = root / "chains.json"
    public_dir = root / "public"

    if not chains_path.exists():
        print("ERROR: chains.json not found.")
        return 1

    try:
        chains = json.loads(chains_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        print(f"ERROR: Invalid JSON in chains.json: {exc}")
        return 1

    if not isinstance(chains, list) or not chains:
        print("ERROR: chains.json must be a non-empty list.")
        return 1

    errors: list[str] = []
    seen_chain_ids: set[str] = set()

    for idx, chain in enumerate(chains):
        if not isinstance(chain, dict):
            errors.append(f"Item #{idx} is not an object.")
            continue

        chain_label = chain.get("id") or f"index {idx}"

        chain_id = chain.get("chainId")
        if isinstance(chain_id, str) and chain_id.strip():
            if chain_id in seen_chain_ids:
                errors.append(f"[{chain_label}] Duplicate chainId '{chain_id}' is not allowed.")
            else:
                seen_chain_ids.add(chain_id)

        for field, expected_type in REQUIRED_FIELDS.items():
            val = chain.get(field)
            if field not in chain or not isinstance(val, expected_type) or (
                expected_type is str and not val.strip()
            ):
                errors.append(
                    f"[{chain_label}] Missing or invalid '{field}' (expected {expected_type.__name__})."
                )

        if isinstance(chain.get("decimals"), int) and chain["decimals"] < 0:
            errors.append(f"[{chain_label}] 'decimals' cannot be negative.")

        logo = chain.get("logo")
        if isinstance(logo, str) and logo.startswith("/"):
            logo_file = public_dir / logo.lstrip("/")
            if not logo_file.exists():
                errors.append(f"[{chain_label}] Logo file missing on disk: {logo}")

        for endpoint_key in ("rpc", "lcd"):
            url = chain.get(endpoint_key)
            if isinstance(url, str) and url.startswith("http"):
                if not check_endpoint(url):
                    print(f"WARN [{chain_label}] {endpoint_key.upper()} unreachable right now: {url}")

    if errors:
        print("Validation failed:")
        for err in errors:
            print(f"  - {err}")
        return 1

    print(f"OK: Validated {len(chains)} chains in chains.json.")
    return 0


if __name__ == "__main__":
    sys.exit(main())