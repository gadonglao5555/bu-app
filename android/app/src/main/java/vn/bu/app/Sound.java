package vn.bu.app;

import android.content.Context;
import android.content.res.AssetFileDescriptor;
import android.content.res.AssetManager;
import android.os.ParcelFileDescriptor;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;

/**
 * Âm thanh của bộ bài thở được nén FLAC (nén không mất dữ liệu) để tệp cài đặt nhẹ hơn.
 * Tệp trong gói giữ nguyên tên cũ (.pcm, .wav); đọc qua đây thì nhận lại đúng từng byte của tệp gốc.
 */
public final class Sound {
    private static Context app;

    private Sound() { }

    static void init(Context c) { app = c.getApplicationContext(); }

    /** Toàn bộ mẫu 16 bit của một tệp .pcm */
    public static short[] pcm(Context c, String name) throws IOException {
        init(c); byte[] b = raw(c.getAssets(), name);
        if (Flac.is(b)) return new Flac(b).samples();
        short[] s = new short[b.length / 2];
        for (int i = 0; i < s.length; i++) s[i] = (short) (b[2 * i] & 255 | b[2 * i + 1] << 8);
        return s;
    }

    public static InputStream open(AssetManager a, String name) throws IOException {
        if (!name.endsWith(".wav")) return a.open(name);
        byte[] b = raw(a, name);
        return new ByteArrayInputStream(Flac.is(b) ? new Flac(b).wav() : b);
    }

    /** MediaPlayer cần tệp thật: giải nén một lần vào bộ nhớ đệm. */
    public static AssetFileDescriptor openFd(AssetManager a, String name) throws IOException {
        if (name.startsWith("thien/")) {
            File k = SoundStore.file(context(), name);
            return k.isFile() ? new AssetFileDescriptor(ParcelFileDescriptor.open(k, ParcelFileDescriptor.MODE_READ_ONLY), 0, k.length()) : a.openFd(name);
        }
        if (!name.endsWith(".wav")) return a.openFd(name);
        byte[] b = raw(a, name);
        if (!Flac.is(b)) return a.openFd(name);
        File d = new File(context().getCacheDir(), "am"), f = new File(d, Integer.toHexString(java.util.Arrays.hashCode(b)) + "-" + b.length + ".wav");
        synchronized (Sound.class) {
            if (!f.isFile()) {
                d.mkdirs(); File t = File.createTempFile("tam", null, d);
                try (FileOutputStream o = new FileOutputStream(t)) { o.write(new Flac(b).wav()); }
                if (!t.renameTo(f)) throw new IOException("Không ghi được " + f);
            }
            return new AssetFileDescriptor(ParcelFileDescriptor.open(f, ParcelFileDescriptor.MODE_READ_ONLY), 0, f.length());
        }
    }

    private static Context context() throws IOException {
        if (app != null) return app;
        try { // dịch vụ có thể được Android dựng lại khi chưa mở màn nào
            java.lang.reflect.Field f = Class.forName("com.nguyenlong.xikebacau.TepMay").getDeclaredField("ctx"); f.setAccessible(true);
            return app = ((Context) f.get(null)).getApplicationContext();
        } catch (Exception e) { throw new IOException("Chưa có Context", e); }
    }

    private static byte[] raw(AssetManager a, String name) throws IOException {
        File k = name.endsWith(".pcm") ? SoundStore.file(context(), name) : null;
        try (InputStream in = k != null && k.isFile() ? new java.io.FileInputStream(k) : a.open(name)) {
            ByteArrayOutputStream o = new ByteArrayOutputStream(Math.max(1024, in.available())); byte[] b = new byte[65536]; int n;
            while ((n = in.read(b)) > 0) o.write(b, 0, n);
            return o.toByteArray();
        }
    }
}
