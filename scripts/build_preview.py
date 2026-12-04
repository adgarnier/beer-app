"""Build the browser-only pub preview for GitHub Pages or local testing."""
import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from beer_app.pub_data import load_pubs  # noqa: E402


def build(destination: Path) -> None:
    """Copy the preview assets and generate its pub data."""
    destination.mkdir(parents=True, exist_ok=True)
    for source in (ROOT / "preview").iterdir():
        if source.is_file():
            shutil.copy2(source, destination / source.name)
    (destination / "pubs.json").write_text(
        json.dumps([pub.as_dict() for pub in load_pubs()], ensure_ascii=False), encoding="utf-8"
    )


if __name__ == "__main__":
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "build" / "preview")
