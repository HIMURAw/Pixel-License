"""Pixel License: Python client (bots, game servers, tools). Standard library only.

    from pixel_license import require_license
    require_license("http://YOUR_SERVER_IP:3000/check", "my-bot")
"""
import sys
import time
import urllib.parse
import urllib.request


def check(url: str, product: str, timeout: float = 10) -> str:
    """Returns "VALID", "INVALID" or "ERROR"."""
    full = f"{url}?{urllib.parse.urlencode({'product': product})}"
    try:
        with urllib.request.urlopen(full, timeout=timeout) as resp:
            return resp.read().decode().strip()
    except OSError:
        return "ERROR"


def require_license(url: str, product: str, attempts: int = 5) -> None:
    """Exits the program unless the license is valid."""
    for attempt in range(1, attempts + 1):
        status = check(url, product)
        if status == "VALID":
            return
        if status == "INVALID":
            sys.exit(f"[License] no license for {product}")
        time.sleep(5 * attempt)
    sys.exit("[License] license server unreachable")
