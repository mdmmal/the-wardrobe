#!/usr/bin/env python3
"""Build an owner-only release recovery archive from two verified bundles.
No Git writes, hosting, publishing, or wardrobe data. Use ignored local space.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import zipfile

NAMES = sorted(('index.html', 'app-shell.txt', 'icon-180.png', 'icon-192.png',
                'icon-512.png', 'manifest.webmanifest', 'sw.js'))
OLD_COMMIT = '665496c56d46ac51e45041bbbad4f6a8210bc519'
OLD_BUILD = '41741e1e150cfb7ebd54'
OLD_INDEX = '7073392ebb5475bcd8a0f7bbe9197eb3548eab8a3be9801ef5d15663464f4b49'


def digest(data):
    return hashlib.sha256(data).hexdigest()


def load(folder):
    paths = sorted(folder.iterdir(), key=lambda p: p.name)
    if [p.name for p in paths] != NAMES or not all(p.is_file() and not p.is_symlink() for p in paths):
        raise ValueError('Release must contain exactly seven regular files, no QA, art packs or data')
    files = {p.name: p.read_bytes() for p in paths}
    shell = files['index.html']
    if shell != files['app-shell.txt']:
        raise ValueError('Shell copies differ')
    if (b"const NAME='wardrobe-v1-local'" not in shell
            or b'globalThis.WardrobeApprovedArtPacks=[];' not in shell
            or any(x in shell for x in (b'wardrobe-v1-intake-qa-', b'wardrobe-v1-pwa-qa', b'TEST_ART_PACK', b'WRDBQ001'))):
        raise ValueError('Not an approved default production bundle')
    build = re.search(rb'name="wardrobe-release" content="([a-f0-9]{20})"', shell)
    worker = files['sw.js']
    if not build or b"const BUILD='" + build[1] + b"'" not in worker:
        raise ValueError('Release/worker build ID differs')
    match = re.search(rb'^const DIGESTS=(.*);$', worker, re.M)
    if not match:
        raise ValueError('Missing worker digest map')
    hashes = {n: digest(b) for n, b in files.items()}
    if json.loads(match[1]) != {n: h for n, h in hashes.items() if n not in ('index.html', 'sw.js')}:
        raise ValueError('Worker digest map does not match exact files')
    return files, build[1].decode(), hashes


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--prior', required=True, type=Path, help='Pinned v3 app/dist/release')
    p.add_argument('--current', required=True, type=Path, help='Current default app/dist/release')
    p.add_argument('--commit', required=True, help='Exact current application source commit')
    p.add_argument('--evidence', required=True, type=Path, help='Passing exact-release native rehearsal JSON')
    p.add_argument('--output', required=True, type=Path, help='New private ZIP outside the tracked repo')
    args = p.parse_args()
    if not re.fullmatch(r'[a-f0-9]{40}', args.commit):
        p.error('Supply a complete source commit SHA')
    if args.output.exists() or args.output.suffix != '.zip':
        p.error('Output must be a new ZIP; do not overwrite an earlier release archive')
    prior, old_build, old_hashes = load(args.prior)
    current, build, hashes = load(args.current)
    if old_build != OLD_BUILD or old_hashes['index.html'] != OLD_INDEX or build == old_build:
        p.error('Pinned v3 bundle not reproduced or candidate is not distinct')
    evidence = json.loads(args.evidence.read_text())
    if (evidence.get('status') != 'pass' or evidence.get('errors') != []
            or len(evidence.get('checks', [])) != 8 or not evidence.get('browserVersion')
            or evidence.get('prior') != {'build': old_build, 'hashes': old_hashes}
            or evidence.get('current') != {'build': build, 'hashes': hashes}):
        p.error('Native rehearsal evidence must pass for these exact two bundles')
    entries = {}
    releases = {}
    for key, files, identity, sha, commit in (
        ('prior-v3-reference-only', prior, old_build, old_hashes, OLD_COMMIT),
        ('current-candidate', current, build, hashes, args.commit)):
        releases[key] = {'sourceCommit': commit, 'build': identity,
                         'files': {n: {'bytes': len(files[n]), 'sha256': sha[n]} for n in NAMES}}
        entries.update({f'{key}/{n}': files[n] for n in NAMES})
    entries['manifest.json'] = (json.dumps({'format': 'wardrobe-private-release-archive-v1',
        'scope': 'Static owner-only reference and candidate. No wardrobe records or backups. Not deployed.',
        'releases': releases, 'nativeRehearsal': {'browser': evidence['browserVersion'],
        'binary': evidence['binary'], 'checks': len(evidence['checks']), 'status': 'pass'},
        'nativeEvidenceSHA256': digest(args.evidence.read_bytes())}, indent=2, sort_keys=True)+'\n').encode()
    entries['release-native-evidence.json'] = args.evidence.read_bytes()
    entries['READ-ME-FIRST.txt'] = f"""THE WARDROBE — PRIVATE STATIC RELEASE RECOVERY ARCHIVE
Not a wardrobe-data backup. Do not publish, send to a public host, or commit this ZIP.
The current candidate build {build} was rehearsed on disposable Chromium.
Actual owner iPhone/garments, authenticated hosting, WebKit and hosted CI remain unverified.
The prior v3 build {old_build} is reference only: never downgrade an existing origin
after protected writes (prepared photos, compact-only capacity or feedback).
If the app refuses a record, do not reset, clear site data, edit the record marker,
or remove the Home Screen app. Recover with a compatible current/fixed release.
Keep independent original photos and private backups from before and after upgrading.
Verify each file's SHA-256 against manifest.json. The file manifest documents exact
bytes, not a cryptographic signature or independent hosting/access guarantee.
The native evidence is synthetic, not the actual owner's data or phone.
Serve ONLY the seven files inside current-candidate/ on an approved private stable
origin after authorization and release/device acceptance. Never serve this archive
or its parent directory, the old reference folder, evidence or backups.
For a computer-only local check, extract current-candidate and serve that directory
on 127.0.0.1; local test data will stay in the test origin, not the deployed one.
""".encode()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    # Deterministic member ordering, timestamps and permissions; no local paths.
    with zipfile.ZipFile(args.output, 'x', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for name, data in sorted(entries.items()):
            info = zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100600 << 16
            info.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(info, data, compresslevel=9)
    with zipfile.ZipFile(args.output) as z:
        if z.testzip() is not None or z.namelist() != sorted(entries) or any(z.read(n) != b for n, b in entries.items()):
            raise ValueError('Archive failed byte-exact readback')
    print(json.dumps({'archive': args.output.name, 'bytes': args.output.stat().st_size,
                      'sha256': digest(args.output.read_bytes()), 'members': len(entries),
                      'priorBuild': old_build, 'currentBuild': build}, indent=2))


if __name__ == '__main__':
    main()
