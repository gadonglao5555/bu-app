package vn.bu.app;

import android.content.Context;
import android.content.pm.PackageManager;
import android.content.res.AssetManager;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.security.MessageDigest;
import java.util.HashMap;
import java.util.Map;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/**
 * Kho tiếng: các bài thiền có lời dẫn không kèm trong tệp cài đặt để tệp cài nhỏ, thêm vào sau.
 * Nguồn: app Xi đang cài trên máy, hoặc tệp .zip / .apk người dùng chọn. Tệp nào cũng phải khớp mã SHA-256 ghi trong
 * tieng.json (chỉ có ở bản cài riêng), nên tiếng thêm vào luôn đúng từng byte.
 */
final class SoundStore {
    private static final String XI = "com.nguyenlong.xikebacau", LIST = "tieng.json";

    private SoundStore() { }

    static File file(Context c, String name) { return new File(new File(c.getFilesDir(), "tieng"), name); }

    private static JSONArray packs(Context c) throws IOException, JSONException {
        try (InputStream in = c.getAssets().open(LIST)) {
            ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[8192]; int n;
            while ((n = in.read(b)) > 0) o.write(b, 0, n);
            return new JSONArray(o.toString("UTF-8"));
        }
    }

    /** Bản cài đầy đủ đã kèm đủ tiếng nên không có danh sách, và app ẩn Kho tiếng */
    static boolean hasList(Context c) { try { c.getAssets().open(LIST).close(); return true; } catch (IOException e) { return false; } }

    static boolean has(Context c, String name) {
        if (file(c, name).isFile()) return true;
        try { c.getAssets().open(name).close(); return true; } catch (IOException e) { return false; }
    }

    private static AssetManager xi(Context c) {
        try { return c.createPackageContext(XI, 0).getAssets(); } catch (PackageManager.NameNotFoundException | SecurityException e) { return null; }
    }

    static JSONObject state(Context c) throws JSONException {
        JSONArray a; try { a = packs(c); } catch (IOException e) { a = new JSONArray(); }
        for (int i = 0; i < a.length(); i++) {
            JSONObject p = a.getJSONObject(i); String f = p.getString("tep"); p.put("co", has(c, f));
            JSONArray ph = p.getJSONArray("phan"); int n = 0; for (int k = 0; k < ph.length(); k++) if (file(c, f + "." + (k + 1)).isFile()) n++;
            p.put("daCo", n); p.put("soPhan", ph.length()); p.remove("phan"); p.remove("goc"); p.remove("nen");
        }
        return new JSONObject().put("goi", a).put("xi", xi(c) != null);
    }

    /** Lấy từ app Xi đang cài. Trả số tệp tiếng mới. */
    static synchronized int fromXi(Context c) throws IOException, JSONException {
        AssetManager a = xi(c); if (a == null) throw new IOException("Máy này không có app Xi"); int n = 0, bad = 0;
        JSONArray P = packs(c);
        for (int i = 0; i < P.length(); i++) {
            String f = P.getJSONObject(i).getString("tep"); if (has(c, f)) continue;
            try (InputStream in = a.open(f)) { if (take(c, wanted(P), f, in)) n++; else bad++; } catch (java.io.FileNotFoundException e) { bad++; }
        }
        if (n == 0 && bad > 0) throw new IOException("App Xi trên máy là bản khác, tiếng không khớp");
        return n;
    }

    /** Lấy từ một tệp .zip tải ở trang tải, hoặc chính tệp Xi.apk. Trả số tệp nhận được (kể cả một phần của bài dài). */
    static synchronized int fromZip(Context c, InputStream src) throws IOException, JSONException {
        Map<String, String> w = wanted(packs(c)); int n = 0;
        try (ZipInputStream z = new ZipInputStream(src)) {
            for (ZipEntry e; (e = z.getNextEntry()) != null; ) {
                String f = e.getName(); if (f.startsWith("assets/")) f = f.substring(7);
                if (w.containsKey(f) && !has(c, f) && take(c, w, f, z)) n++;
            }
        }
        join(c); return n;
    }

    /** tên tệp -> các mã SHA-256 được nhận */
    private static Map<String, String> wanted(JSONArray P) throws JSONException {
        Map<String, String> w = new HashMap<>();
        for (int i = 0; i < P.length(); i++) {
            JSONObject p = P.getJSONObject(i); String f = p.getString("tep"); w.put(f, p.getString("goc") + " " + p.getString("nen"));
            JSONArray ph = p.getJSONArray("phan"); for (int k = 0; k < ph.length(); k++) w.put(f + "." + (k + 1), ph.getString(k));
        }
        return w;
    }

    private static boolean take(Context c, Map<String, String> w, String f, InputStream in) throws IOException {
        File t = file(c, f + ".tam"); t.getParentFile().mkdirs();
        try {
            String h = copy(in, t); if (!w.get(f).contains(h)) return false;
            if (!t.renameTo(file(c, f))) throw new IOException("Không ghi được vào bộ nhớ máy");
            return true;
        } finally { t.delete(); }
    }

    private static String copy(InputStream in, File t) throws IOException {
        MessageDigest d; try { d = MessageDigest.getInstance("SHA-256"); } catch (java.security.NoSuchAlgorithmException e) { throw new IOException(e); }
        try (OutputStream o = new FileOutputStream(t)) { byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) { o.write(b, 0, n); d.update(b, 0, n); } }
        StringBuilder s = new StringBuilder(); for (byte x : d.digest()) s.append(String.format("%02x", x)); return s.toString();
    }

    /** Bài dài được chia nhiều phần cho dễ tải: đủ phần thì ghép lại và kiểm tra lần nữa. */
    private static void join(Context c) throws IOException, JSONException {
        JSONArray P = packs(c);
        for (int i = 0; i < P.length(); i++) {
            JSONObject p = P.getJSONObject(i); int m = p.getJSONArray("phan").length(); String f = p.getString("tep"); if (m == 0 || file(c, f).isFile()) continue;
            boolean all = true; for (int k = 1; k <= m; k++) all &= file(c, f + "." + k).isFile();
            if (!all) continue;
            java.util.Vector<InputStream> v = new java.util.Vector<>(); for (int k = 1; k <= m; k++) v.add(new FileInputStream(file(c, f + "." + k)));
            boolean ok; try (InputStream in = new java.io.SequenceInputStream(v.elements())) { ok = take(c, wanted(P), f, in); }
            for (int k = 1; k <= m; k++) file(c, f + "." + k).delete();
            if (!ok) throw new IOException("Ghép các phần không khớp, hãy tải lại");
        }
    }
}
