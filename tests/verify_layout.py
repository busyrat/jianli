"""Compare two local PDF files without logging their contents."""
import argparse
import logging
import unicodedata
import pdfplumber


def lines(page):
    groups = []
    for char in sorted(page.chars, key=lambda c: c["top"]):
        if char["size"] < 2 or char["text"].isspace():
            continue
        if not groups or char["top"] - groups[-1][0]["top"] > 3:
            groups.append([])
        groups[-1].append(char)
    for group in groups:
        group.sort(key=lambda c: c["x0"])
        text = "".join(unicodedata.normalize("NFKC", c["text"]) for c in group)
        yield text, group[0]["top"]


def compare(source, exported):
    with pdfplumber.open(source) as ref, pdfplumber.open(exported) as actual:
        assert len(ref.pages) == len(actual.pages), "Pagination changed"
        for i, (original, result) in enumerate(zip(ref.pages, actual.pages), 1):
            assert abs(original.width - result.width) < 0.5
            assert abs(original.height - result.height) < 0.5
            a, b = list(lines(original)), list(lines(result))
            assert len(a) == len(b), f"Page {i} line count changed"
            offsets = []
            for j, ((left, y), (right, z)) in enumerate(zip(a, b), 1):
                assert left == right, f"Page {i} line {j} text or wrapping changed"
                offsets.append(abs(y - z))
            error = max(offsets, default=0)
            print(f"Page {i}, {len(a)} lines, max vertical offset {error:.3f} pt")
            assert error <= 2, f"Page {i} exceeds 2 pt tolerance"


if __name__ == "__main__":
    logging.getLogger("pdfminer").setLevel(logging.ERROR)
    parser = argparse.ArgumentParser()
    parser.add_argument("source")
    parser.add_argument("exported")
    args = parser.parse_args()
    compare(args.source, args.exported)
