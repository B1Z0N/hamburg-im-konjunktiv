#!/usr/bin/env python3
"""Compress public/data images to WebP and split+quantize details.bin.gz by tile."""
import concurrent.futures
import gzip
import json
import os
import struct
import subprocess
import tempfile
from pathlib import Path

DATA = Path('public/data')


def run_cwebp(src: Path, dst: Path, quality: int, max_dim: int | None = None):
    cmd = ['cwebp', '-quiet', '-q', str(quality), '-m', '6']
    if max_dim:
        # Query dimensions via magick identify
        out = subprocess.check_output(['magick', 'identify', '-format', '%w %h', str(src)], text=True).strip()
        w, h = map(int, out.split())
        if max(w, h) > max_dim:
            if w >= h:
                cmd += ['-resize', str(max_dim), '0']
            else:
                cmd += ['-resize', '0', str(max_dim)]
    cmd += [str(src), '-o', str(dst)]
    subprocess.run(cmd, check=True)


def convert_jpg_file(jpg: Path):
    name = jpg.name
    if name == 'paving-normal.jpg':
        q, max_dim = 88, None
    elif name == 'paving.jpg':
        q, max_dim = 82, None
    elif name.startswith('horizon-'):
        q, max_dim = 76, None
    elif name.startswith('guide-'):
        q, max_dim = 78, None
    else:
        q, max_dim = 78, None
    dst = jpg.with_suffix('.webp')
    run_cwebp(jpg, dst, q, max_dim)
    old_sz = jpg.stat().st_size
    new_sz = dst.stat().st_size
    jpg.unlink()
    return name, old_sz, new_sz


def optimize_details():
    details_json = DATA / 'details.json'
    details_gz = DATA / 'details.bin.gz'
    if not details_gz.exists():
        print('details.bin.gz already split/removed, skipping.')
        return 0, 0

    old_sz = details_gz.stat().st_size
    entries = json.loads(details_json.read_text())
    raw = gzip.decompress(details_gz.read_bytes())

    def process_entry(d):
        off = d['offset']
        jpg_len = d['jpg']
        count = d['count']
        jpg_bytes = raw[off:off + jpg_len]
        geo_bytes = raw[off + jpg_len:off + jpg_len + count * 20]

        with tempfile.TemporaryDirectory() as td:
            src = Path(td) / 'in.jpg'
            dst = Path(td) / 'out.webp'
            src.write_bytes(jpg_bytes)
            run_cwebp(src, dst, quality=76, max_dim=2048)
            webp_bytes = dst.read_bytes()

        # Unpack float32 (x, y, z, u, v) * count and quantize to uint16
        floats = struct.unpack(f'<{count * 5}f', geo_bytes)
        xs = floats[0::5]
        ys = floats[1::5]
        zs = floats[2::5]
        us = floats[3::5]
        vs = floats[4::5]
        min_x, max_x = min(xs), max(xs)
        min_y, max_y = min(ys), max(ys)
        min_z, max_z = min(zs), max(zs)
        min_u, max_u = min(us), max(us)
        min_v, max_v = min(vs), max(vs)

        sx = (max_x - min_x) / 65535.0 if max_x > min_x else 1.0
        sy = (max_y - min_y) / 65535.0 if max_y > min_y else 1.0
        sz = (max_z - min_z) / 65535.0 if max_z > min_z else 1.0
        su = (max_u - min_u) / 65535.0 if max_u > min_u else 1.0
        sv = (max_v - min_v) / 65535.0 if max_v > min_v else 1.0

        qvals = [0] * (count * 5)
        for i in range(count):
            base = i * 5
            qvals[base] = min(65535, max(0, round((xs[i] - min_x) / sx)))
            qvals[base + 1] = min(65535, max(0, round((ys[i] - min_y) / sy)))
            qvals[base + 2] = min(65535, max(0, round((zs[i] - min_z) / sz)))
            qvals[base + 3] = min(65535, max(0, round((us[i] - min_u) / su)))
            qvals[base + 4] = min(65535, max(0, round((vs[i] - min_v) / sv)))

        qgeo = struct.pack(f'<{count * 5}H', *qvals)
        tile_u, tile_v = d['entry'][2], d['entry'][3]
        chunk_name = f'details_{tile_u}_{tile_v}'
        bounds = [round(v, 6) for v in (min_x, min_y, min_z, sx, sy, sz, min_u, min_v, su, sv)]
        return {
            'id': d['id'],
            'entry': d['entry'],
            'count': count,
            'chunk': chunk_name,
            'bounds': bounds,
            'webp_bytes': webp_bytes,
            'qgeo': qgeo,
        }

    with concurrent.futures.ThreadPoolExecutor(max_workers=os.cpu_count() or 4) as ex:
        processed = list(ex.map(process_entry, entries))

    chunks = {}
    new_entries = []
    for item in processed:
        cname = item['chunk']
        buf = chunks.setdefault(cname, bytearray())
        offset = len(buf)
        webp_len = len(item['webp_bytes'])
        buf.extend(item['webp_bytes'])
        # Align uint16 geometry to 2-byte boundary
        pad = offset + webp_len
        if pad & 1:
            buf.append(0)
        buf.extend(item['qgeo'])
        new_entries.append({
            'id': item['id'],
            'chunk': cname,
            'offset': offset,
            'webp': webp_len,
            'count': item['count'],
            'bounds': item['bounds'],
            'entry': item['entry'],
        })

    new_total = 0
    for cname, buf in sorted(chunks.items()):
        out_path = DATA / f'{cname}.bin.gz'
        compressed = gzip.compress(bytes(buf), compresslevel=9)
        out_path.write_bytes(compressed)
        new_total += len(compressed)
        print(f'  {out_path.name}: {len(compressed)/1e6:.2f} MB')

    details_json.write_text(json.dumps(new_entries, separators=(',', ':')))
    details_gz.unlink()
    return old_sz, new_total


def main():
    jpgs = sorted(DATA.glob('*.jpg'))
    print(f'Converting {len(jpgs)} JPEG files to WebP...')
    with concurrent.futures.ThreadPoolExecutor(max_workers=os.cpu_count() or 4) as ex:
        results = list(ex.map(convert_jpg_file, jpgs))
    jpg_old = sum(r[1] for r in results)
    jpg_new = sum(r[2] for r in results)
    print(f'Images: {jpg_old/1e6:.2f} MB -> {jpg_new/1e6:.2f} MB ({(1 - jpg_new/jpg_old)*100:.1f}% reduction)')

    print('Optimizing and splitting details.bin.gz...')
    d_old, d_new = optimize_details()
    if d_old:
        print(f'Details: {d_old/1e6:.2f} MB -> {d_new/1e6:.2f} MB ({(1 - d_new/d_old)*100:.1f}% reduction)')

    total = sum(p.stat().st_size for p in DATA.rglob('*') if p.is_file())
    print(f'NEW TOTAL public/data: {total/1e6:.2f} MB')


if __name__ == '__main__':
    main()
