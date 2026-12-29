package vn.bu.app;

import java.io.IOException;

/** Giải nén FLAC 16 bit, 1 hoặc 2 kênh, theo RFC 9639. Trả lại đúng từng mẫu; tệp hỏng thì báo lỗi, không phát âm sai. */
final class Flac {
    private final byte[] b;
    private int p, rate, ch;
    private long acc;          // các bit đã nạp, nằm ở phía thấp
    private int bits;          // số bit còn trong acc
    private int total;

    Flac(byte[] data) { b = data; }

    static boolean is(byte[] b) { return b.length > 42 && b[0] == 'f' && b[1] == 'L' && b[2] == 'a' && b[3] == 'C'; }

    short[] samples() throws IOException {
        try { return decode(); } catch (IndexOutOfBoundsException e) { throw new IOException("Tệp FLAC bị hụt", e); }
    }

    byte[] wav() throws IOException {
        short[] s = samples(); int n = s.length * 2; byte[] w = new byte[44 + n];
        tag(w, 0, "RIFF"); le(w, 4, 36 + n, 4); tag(w, 8, "WAVEfmt "); le(w, 16, 16, 4); le(w, 20, 1, 2); le(w, 22, ch, 2);
        le(w, 24, rate, 4); le(w, 28, rate * ch * 2, 4); le(w, 32, ch * 2, 2); le(w, 34, 16, 2); tag(w, 36, "data"); le(w, 40, n, 4);
        for (int i = 0; i < s.length; i++) { w[44 + 2 * i] = (byte) s[i]; w[45 + 2 * i] = (byte) (s[i] >> 8); }
        return w;
    }

    private static void tag(byte[] w, int o, String s) { for (int i = 0; i < s.length(); i++) w[o + i] = (byte) s.charAt(i); }
    private static void le(byte[] w, int o, int v, int n) { for (int i = 0; i < n; i++) w[o + i] = (byte) (v >> 8 * i); }

    private short[] decode() throws IOException {
        p = 4;
        for (boolean last = false; !last; ) {
            int h = b[p] & 255, len = (b[p + 1] & 255) << 16 | (b[p + 2] & 255) << 8 | b[p + 3] & 255; p += 4; last = h >= 128;
            if ((h & 127) == 0) {
                int q = p + 10; rate = (b[q] & 255) << 12 | (b[q + 1] & 255) << 4 | (b[q + 2] & 255) >> 4;
                ch = ((b[q + 2] >> 1) & 7) + 1; int bps = ((b[q + 2] & 1) << 4 | (b[q + 3] & 255) >> 4) + 1;
                total = (b[q + 4] & 255) << 24 | (b[q + 5] & 255) << 16 | (b[q + 6] & 255) << 8 | b[q + 7] & 255;
                if (bps != 16 || ch > 2 || total <= 0 || (b[q + 3] & 15) != 0) throw new IOException("Kiểu FLAC không hỗ trợ");
            }
            p += len;
        }
        short[] out = new short[total * ch]; int[][] d = new int[2][65536]; int at = 0;
        while (at < total) {
            int start = p; bits = 0; acc = 0;
            if (get(14) != 0x3ffe) throw new IOException("Mất nhịp khung FLAC");
            get(2); int bs = get(4), sr = get(4), as = get(4); get(4);
            int u = get(8); for (int m = 64; u >= 192 && (u & m) != 0; m >>= 1) get(8);
            int n = bs == 1 ? 192 : bs < 6 ? 576 << bs - 2 : bs == 6 ? get(8) + 1 : bs == 7 ? get(16) + 1 : 256 << bs - 8;
            if (sr == 12) get(8); else if (sr > 12) get(16);
            get(8);
            if (as > 10 || (as < 8 ? as + 1 : 2) != ch) throw new IOException("Kênh FLAC không khớp");
            for (int c = 0; c < ch; c++) sub(d[c], n, 16 + (as == 8 && c == 1 || as == 9 && c == 0 || as == 10 && c == 1 ? 1 : 0));
            p -= bits / 8; bits = 0; acc = 0;
            if (crc(start, p) != ((b[p] & 255) << 8 | b[p + 1] & 255)) throw new IOException("Khung FLAC sai mã kiểm tra");
            p += 2;
            n = Math.min(n, total - at);
            if (ch == 1) for (int i = 0; i < n; i++) out[at + i] = (short) d[0][i];
            else for (int i = 0; i < n; i++) {
                int l = d[0][i], r = d[1][i];
                if (as == 8) r = l - r; else if (as == 9) l += r; else if (as == 10) { int m = l << 1 | r & 1; l = m + r >> 1; r = m - r >> 1; }
                out[2 * (at + i)] = (short) l; out[2 * (at + i) + 1] = (short) r;
            }
            at += n;
        }
        return out;
    }

    private void sub(int[] s, int n, int bps) throws IOException {
        get(1); int t = get(6), w = 0;
        if (get(1) == 1) { w = 1; while (get(1) == 0) w++; }
        bps -= w;
        if (t == 0) { int v = signed(bps); for (int i = 0; i < n; i++) s[i] = v; }
        else if (t == 1) for (int i = 0; i < n; i++) s[i] = signed(bps);
        else if (t >= 8 && t <= 12) {
            int o = t - 8; for (int i = 0; i < o; i++) s[i] = signed(bps);
            residual(s, n, o);
            switch (o) {
                case 1: for (int i = 1; i < n; i++) s[i] += s[i - 1]; break;
                case 2: for (int i = 2; i < n; i++) s[i] += 2 * s[i - 1] - s[i - 2]; break;
                case 3: for (int i = 3; i < n; i++) s[i] += 3 * s[i - 1] - 3 * s[i - 2] + s[i - 3]; break;
                case 4: for (int i = 4; i < n; i++) s[i] += 4 * s[i - 1] - 6 * s[i - 2] + 4 * s[i - 3] - s[i - 4]; break;
                default:
            }
        } else if (t >= 32) {
            int o = t - 31; for (int i = 0; i < o; i++) s[i] = signed(bps);
            int prec = get(4) + 1, sh = signed(5); if (prec == 16 || sh < 0) throw new IOException("Hệ số FLAC sai");
            int[] q = new int[o]; for (int i = 0; i < o; i++) q[i] = signed(prec);
            residual(s, n, o);
            for (int i = o; i < n; i++) { long a = 0; for (int j = 0; j < o; j++) a += (long) q[j] * s[i - 1 - j]; s[i] += (int) (a >> sh); }
        } else throw new IOException("Khối FLAC lạ");
        if (w > 0) for (int i = 0; i < n; i++) s[i] <<= w;
    }

    private void residual(int[] s, int n, int o) throws IOException {
        int m = get(2), pb = m == 0 ? 4 : 5; if (m > 1) throw new IOException("Phần dư FLAC lạ");
        int po = get(4), i = o;
        for (int k = 0; k < 1 << po; k++) {
            int r = get(pb), end = (n >> po) * (k + 1);
            if (r == (1 << pb) - 1) { int e = get(5); for (; i < end; i++) s[i] = e == 0 ? 0 : signed(e); }
            else for (; i < end; i++) {
                int q = 0;
                while (true) {
                    if (bits == 0) fill();
                    long x = acc << 64 - bits; int z = Math.min(bits, x == 0 ? 64 : Long.numberOfLeadingZeros(x));
                    q += z; bits -= z; if (bits > 0) { bits--; break; }
                }
                int v = q << r | (r == 0 ? 0 : get(r)); s[i] = v >>> 1 ^ -(v & 1);
            }
        }
    }

    private void fill() { while (bits <= 48) { acc = acc << 8 | (p < b.length ? b[p] & 255 : 0); p++; bits += 8; if (p > b.length + 16) throw new IndexOutOfBoundsException(); } }
    private int get(int n) { if (bits < n) fill(); bits -= n; return (int) (acc >>> bits & (1L << n) - 1); }
    private int signed(int n) { if (n == 0) return 0; int v = get(n); return v << 32 - n >> 32 - n; }

    private static final int[] T = new int[256];
    static { for (int i = 0; i < 256; i++) { int c = i << 8; for (int k = 0; k < 8; k++) c = c << 1 ^ ((c & 0x8000) != 0 ? 0x8005 : 0); T[i] = c & 0xffff; } }
    private int crc(int a, int z) { int c = 0; for (; a < z; a++) c = c << 8 & 0xffff ^ T[c >> 8 ^ b[a] & 255]; return c; }
}
