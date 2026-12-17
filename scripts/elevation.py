"""Lossless terrain grid shared with src/elevation.ts. Units are centimetres."""
import gzip
import numpy as np


def write_heights(path, grid):
    # A steady slope has a near-zero second difference. Zigzag puts these
    # small signed values in the low byte and lets gzip compress the high
    # bytes together, while keeping the decoder's scratch space to one row.
    d = grid.astype('<i2')
    d[:, 1:] -= d[:, :-1]
    d[1:] -= d[:-1]
    zigzag = ((d << 1) ^ (d >> 15)).view('<u2')
    planes = zigzag.view('u1').reshape(*grid.shape, 2).transpose(0, 2, 1)
    path.write_bytes(gzip.compress(b'OSU2' + planes.tobytes(), compresslevel=7, mtime=0))


def read_heights(path, rows, columns):
    with gzip.open(path) as stream:
        if stream.read(4) != b'OSU2':
            raise ValueError('Unexpected elevation grid version')
        planes = np.frombuffer(stream.read(), dtype='u1').reshape(rows, 2, columns)
    codes = planes[:, 0] | (planes[:, 1].astype(np.uint16) << 8)
    d = (codes >> 1) ^ (-(codes & 1))
    return d.cumsum(axis=0, dtype=np.uint16).cumsum(axis=1, dtype=np.uint16)
