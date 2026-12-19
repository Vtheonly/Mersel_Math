#!/usr/bin/env python3
"""Extract the file implementations embedded in input.md into a project tree.

Expected Markdown format:

    #### `relative/path/to/file.ext` _(modified or new)_

    ```language
    ... complete file contents ...
    ```

The script writes each fenced block to its named relative path. Existing files
are backed up under .split_backups/ before being replaced. It also repairs the
long-division HTML continuation block in the supplied document, where a second
fenced snippet was accidentally embedded inside the first file's fence.

Usage:
    python split_markdown_files.py
    python split_markdown_files.py --input /path/to/input.md
    python split_markdown_files.py --root /path/to/project --dry-run
"""

from __future__ import annotations

import argparse
import os
import re
import shutil
import sys
import tempfile
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path, PurePosixPath
from typing import Sequence

# The path supplied with the request. A sibling input.md is used as a fallback
# so the script remains portable when moved together with the Markdown file.
DEFAULT_INPUT = Path("/home/mersel/Desktop/Mersel_Math/input.md")

FILE_HEADING_RE = re.compile(r"^####\s+`([^`]+)`(?:\s+.*)?$")
FENCE_START_RE = re.compile(r"^\s*(`{3,}|~{3,})(.*)$")


@dataclass(frozen=True)
class FileSection:
    path: PurePosixPath
    content: str
    language: str
    heading_line: int


def choose_default_input() -> Path:
    """Prefer the user's specified path, then input.md beside this script."""
    if DEFAULT_INPUT.is_file():
        return DEFAULT_INPUT

    sibling = Path(__file__).resolve().with_name("input.md")
    if sibling.is_file():
        return sibling

    return DEFAULT_INPUT


def is_fence_close(
    line: str, fence_char: str, fence_length: int, *, exact: bool = False
) -> bool:
    """Return True for a closing fence matching the opening fence.

    `exact=True` is used for the nested continuation snippet so the enclosing
    four-backtick fence is not mistaken for its three-backtick close.
    """
    stripped = line.strip()
    if not stripped or stripped[0] != fence_char:
        return False
    run = len(stripped) - len(stripped.lstrip(fence_char))
    length_matches = run == fence_length if exact else run >= fence_length
    return length_matches and not stripped[run:].strip()


def safe_relative_path(raw_path: str, line_number: int) -> PurePosixPath:
    """Validate a Markdown path before using it as a filesystem destination."""
    normalized = raw_path.strip().replace("\\", "/")
    path = PurePosixPath(normalized)

    if not normalized or path.is_absolute() or any(part in {"", ".", ".."} for part in path.parts):
        raise ValueError(
            f"Unsafe output path on line {line_number}: {raw_path!r}. "
            "Only normal relative project paths are allowed."
        )
    if path.parts and re.match(r"^[A-Za-z]:", path.parts[0]):
        raise ValueError(f"Windows absolute path is not allowed on line {line_number}: {raw_path!r}")

    return path


def repair_embedded_continuation(path: PurePosixPath, content: str) -> str:
    """Repair the nested continuation snippet used for the long-division HTML.

    In the supplied Markdown, the first HTML block is opened with four
    backticks. Its tail contains explanatory prose and a nested three-backtick
    continuation snippet. Reconstruct the file by keeping the original HTML up
    to its final <script> opening tag, then adding the continuation snippet's
    contents (without its duplicate <script> tag).
    """
    lines = content.splitlines()
    continuation_heading = re.compile(
        r"^\s*####\s+`([^`]+)`.*\bcontinuation\b", re.IGNORECASE
    )
    heading_index = next(
        (i for i, line in enumerate(lines) if continuation_heading.match(line)),
        None,
    )
    if heading_index is None:
        return content

    marker_index = next(
        (
            i
            for i, line in enumerate(lines[:heading_index])
            if "Continuing directly from the closing" in line
        ),
        None,
    )
    if marker_index is None:
        raise ValueError(
            f"Found a continuation heading for {path}, but could not find its explanatory marker."
        )

    continuation_path_match = continuation_heading.match(lines[heading_index])
    if continuation_path_match:
        continuation_path = PurePosixPath(continuation_path_match.group(1))
        if continuation_path != path:
            raise ValueError(
                f"Continuation path {continuation_path} does not match enclosing file {path}."
            )

    # Find the nested continuation fence following the embedded heading.
    opening_index = None
    fence_char = ""
    fence_length = 0
    language = ""
    for i in range(heading_index + 1, len(lines)):
        match = FENCE_START_RE.match(lines[i])
        if match:
            fence = match.group(1)
            fence_char = fence[0]
            fence_length = len(fence)
            language = match.group(2).strip()
            opening_index = i
            break

    if opening_index is None:
        raise ValueError(f"Could not find the nested code fence for continuation of {path}.")

    closing_index = next(
        (
            i
            for i in range(opening_index + 1, len(lines))
            if is_fence_close(lines[i], fence_char, fence_length, exact=True)
        ),
        None,
    )
    if closing_index is None:
        # In this particular source, the enclosing four-backtick fence closes
        # the outer HTML block while the inner three-backtick fence is left
        # unterminated. Since `content` already excludes the outer close, the
        # remainder of the content is the intended continuation snippet.
        closing_index = len(lines)

    continuation_lines = lines[opening_index + 1 : closing_index]
    if continuation_lines and continuation_lines[0].strip() == "<script>":
        continuation_lines = continuation_lines[1:]

    # The line immediately before the embedded prose is a partial JavaScript
    # line (`document.getElement...`). Keep the preceding <script> opener only.
    prefix = lines[:marker_index]
    if not prefix or prefix[-1].strip() != "<script>":
        raise ValueError(
            f"Could not safely repair {path}: expected the original HTML to end at a <script> tag."
        )

    repaired = prefix + continuation_lines
    return "\n".join(repaired).rstrip() + "\n"


def extract_sections(markdown: str) -> list[FileSection]:
    """Parse file headings and their immediately-following fenced code blocks."""
    lines = markdown.splitlines()
    sections: list[FileSection] = []
    seen: dict[PurePosixPath, int] = {}
    i = 0

    while i < len(lines):
        heading_match = FILE_HEADING_RE.match(lines[i])
        if not heading_match:
            i += 1
            continue

        heading_line = i + 1
        relative_path = safe_relative_path(heading_match.group(1), heading_line)

        # Find the first code fence after the heading, allowing blank lines and
        # short explanatory text, but never crossing into another file heading.
        opening_index = None
        fence_char = ""
        fence_length = 0
        language = ""
        j = i + 1
        while j < len(lines):
            if FILE_HEADING_RE.match(lines[j]) or re.match(r"^#{1,3}\s", lines[j]):
                break
            fence_match = FENCE_START_RE.match(lines[j])
            if fence_match:
                fence = fence_match.group(1)
                fence_char = fence[0]
                fence_length = len(fence)
                language = fence_match.group(2).strip()
                opening_index = j
                break
            j += 1

        if opening_index is None:
            raise ValueError(
                f"No fenced code block found for {relative_path} (heading line {heading_line})."
            )

        closing_index = next(
            (
                k
                for k in range(opening_index + 1, len(lines))
                if is_fence_close(lines[k], fence_char, fence_length)
            ),
            None,
        )
        if closing_index is None:
            raise ValueError(
                f"Unclosed code fence for {relative_path} (heading line {heading_line})."
            )

        code_lines = lines[opening_index + 1 : closing_index]
        content = "\n".join(code_lines).rstrip() + "\n"
        content = repair_embedded_continuation(relative_path, content)

        if relative_path in seen:
            raise ValueError(
                f"Duplicate file section for {relative_path} on lines "
                f"{seen[relative_path]} and {heading_line}. Refusing to overwrite one section silently."
            )
        seen[relative_path] = heading_line
        sections.append(FileSection(relative_path, content, language, heading_line))

        # Skip the entire outer block. Nested Markdown-like text inside it is
        # intentionally treated as content, not as another top-level section.
        i = closing_index + 1

    if not sections:
        raise ValueError("No file sections were found. Expected headings like: #### `src/App.tsx` _(new)_.")

    return sections


def resolve_destination(root: Path, relative_path: PurePosixPath) -> Path:
    """Resolve a destination and ensure it stays inside the selected project root."""
    root_resolved = root.resolve()
    destination = (root_resolved / Path(*relative_path.parts)).resolve()
    if destination != root_resolved and root_resolved not in destination.parents:
        raise ValueError(f"Output path escapes the project root: {relative_path}")
    return destination


def atomic_write(destination: Path, content: str) -> None:
    """Write a UTF-8 file atomically in its destination directory."""
    destination.parent.mkdir(parents=True, exist_ok=True)
    temp_name = None
    try:
        with tempfile.NamedTemporaryFile(
            mode="w",
            encoding="utf-8",
            newline="\n",
            dir=destination.parent,
            prefix=f".{destination.name}.",
            suffix=".tmp",
            delete=False,
        ) as temporary:
            temp_name = temporary.name
            temporary.write(content)
            temporary.flush()
            os.fsync(temporary.fileno())
        os.replace(temp_name, destination)
    finally:
        if temp_name and os.path.exists(temp_name):
            os.unlink(temp_name)


def write_sections(
    sections: Sequence[FileSection],
    root: Path,
    *,
    dry_run: bool = False,
    make_backups: bool = True,
) -> tuple[int, int, int]:
    """Create/update extracted files, backing up changed existing files."""
    root.mkdir(parents=True, exist_ok=True)
    timestamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    backup_root = root / ".split_backups" / timestamp

    created = updated = unchanged = 0
    for section in sections:
        destination = resolve_destination(root, section.path)
        exists = destination.is_file()

        if exists:
            try:
                old_content = destination.read_text(encoding="utf-8")
            except UnicodeDecodeError as exc:
                raise ValueError(f"Existing file is not UTF-8 text: {destination}") from exc
            if old_content == section.content:
                unchanged += 1
                print(f"UNCHANGED  {section.path}")
                continue

            action = "UPDATE"
            if make_backups and not dry_run:
                backup_path = backup_root / Path(*section.path.parts)
                backup_path.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(destination, backup_path)
        else:
            action = "CREATE"

        print(f"{action:10} {section.path}")
        if not dry_run:
            atomic_write(destination, section.content)

        if exists:
            updated += 1
        else:
            created += 1

    if make_backups and not dry_run and backup_root.exists():
        print(f"\nBackups saved to: {backup_root}")

    return created, updated, unchanged


def build_argument_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Split the code-file sections in input.md into their project files."
    )
    parser.add_argument(
        "--input",
        type=Path,
        default=choose_default_input(),
        help="Source Markdown file (default: the supplied Mersel Math input.md).",
    )
    parser.add_argument(
        "--root",
        type=Path,
        default=None,
        help="Project root for extracted paths (default: the input file's directory).",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="List files that would be created or updated without writing anything.",
    )
    parser.add_argument(
        "--no-backup",
        action="store_true",
        help="Do not back up existing files before replacing them.",
    )
    return parser


def main(argv: Sequence[str] | None = None) -> int:
    parser = build_argument_parser()
    args = parser.parse_args(argv)
    source = args.input.expanduser().resolve()

    if not source.is_file():
        parser.error(
            f"Input file not found: {source}\n"
            "Pass its location with --input, for example: --input ./input.md"
        )

    root = (args.root.expanduser() if args.root else source.parent).resolve()

    try:
        markdown = source.read_text(encoding="utf-8")
        sections = extract_sections(markdown)
        print(f"Found {len(sections)} file sections in {source}\n")
        created, updated, unchanged = write_sections(
            sections,
            root,
            dry_run=args.dry_run,
            make_backups=not args.no_backup,
        )
    except (OSError, UnicodeError, ValueError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1

    operation = "would be written" if args.dry_run else "written"
    print(
        f"\nDone: {created} created, {updated} updated, {unchanged} unchanged. "
        f"{created + updated} file(s) {operation}."
    )
    if args.dry_run:
        print("Dry run only: no files were changed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
