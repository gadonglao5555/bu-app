package vn.bu.app;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;

/**
 * Cầu nối tới bộ bài thở có tiếng dẫn (Wim Hof, Thở 4 thì, Ánh sáng, Thiền). Bộ này chỉ có trong bản cài riêng
 * của chủ app, không nằm trong kho mã công khai; bản không có thì available() trả false và app dùng bài thở tự làm.
 */
public final class BreathLink {
    static final String SCREEN = "com.nguyenlong.xikebacau.MainActivity";
    private static final String BASE = "https://appassets.androidplatform.net/index.html";
    private static final String[] LOGS = {"du-lieu/buoi.txt", "may/LongBrightSide/bam-gio/tho4thi/buoi-di.txt", "thien/so.txt", "du-lieu/nin-vui.txt"};
    private static final String[] KEYS = {"wim", "box", "med", "hold"};

    private static volatile String next = "";

    private BreathLink() { }

    static String takeNext() { String n = next; next = ""; return n; }

    static boolean available() {
        try { Class.forName(SCREEN, false, BreathLink.class.getClassLoader()); return true; } catch (Throwable t) { return false; }
    }

    static void open(Activity a, String man) {
        a.startActivity(new Intent().setClassName(a, SCREEN).putExtra("man", man));
    }

    /** Màn thở gọi hàm này khi nạp trang: mở đúng bài đã chọn; mở từ thông báo thì theo bài đang chạy. */
    public static String url(Activity a, WebView w) {
        Sound.init(a);
        w.addJavascriptInterface(new Back(a), "IK");
        Intent i = a.getIntent();
        String man = i == null ? null : i.getStringExtra("man");
        if (man == null && i != null) man = i.getBooleanExtra("moTho4", false) ? "tho4" : i.getBooleanExtra("moThien", false) ? "thien" : null;
        return BASE + "#" + (man != null && man.matches("[a-z0-9]{2,12}") ? man : "chinh");
    }

    /** Nội dung thô các sổ buổi tập của bộ bài thở (chỉ đọc). */
    static String[][] logs(Context c) {
        String[][] r = new String[KEYS.length][2];
        for (int k = 0; k < KEYS.length; k++) {
            r[k][0] = KEYS[k]; r[k][1] = "";
            File f = new File(c.getFilesDir(), LOGS[k]);
            if (!f.isFile() || f.length() > 4 << 20) continue;
            try (FileInputStream in = new FileInputStream(f)) {
                ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; int n;
                while ((n = in.read(b)) > 0) o.write(b, 0, n);
                r[k][1] = o.toString("UTF-8");
            } catch (Exception ignored) { }
        }
        return r;
    }

    public static final class Back {
        private final Activity a;
        Back(Activity a) { this.a = a; }
        @JavascriptInterface public void ve() { a.runOnUiThread(a::finish); }
        /** Tệp tiếng này đã có trong máy chưa */
        @JavascriptInterface public boolean co(String tep) { return SoundStore.has(a, tep); }
        /** Về I-KHOE và mở Kho tiếng */
        @JavascriptInterface public void kho() { next = "kho"; ve(); }
    }
}
