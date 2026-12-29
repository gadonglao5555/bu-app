package vn.bu.app;

import android.os.Bundle;
import android.webkit.WebView;

import androidx.activity.OnBackPressedCallback;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(BuNativePlugin.class);
        super.onCreate(savedInstanceState);
        // Capacitor không tự xử lý nút Back: hỏi app.js, ở màn chính thì cất app xuống nền (buổi tập đang chạy không bị tắt)
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView w = getBridge() == null ? null : getBridge().getWebView();
                if (w == null) { moveTaskToBack(true); return; }
                w.evaluateJavascript("window.ikBack ? window.ikBack() : 'x'", r -> { if (r == null || r.contains("x") || "null".equals(r)) moveTaskToBack(true); });
            }
        });
    }
}
