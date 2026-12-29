package vn.bu.app;

import android.app.Activity;
import android.os.Bundle;
import android.widget.ScrollView;
import android.widget.TextView;

/** Health Connect mở màn này khi người dùng bấm "chính sách quyền riêng tư" ở hộp xin quyền. */
public class HealthPrivacyActivity extends Activity {
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setTitle(R.string.app_name);
        TextView t = new TextView(this); int p = (int) (24 * getResources().getDisplayMetrics().density);
        t.setPadding(p, p * 2, p, p); t.setTextSize(17); t.setTextColor(0xFF10291D); t.setLineSpacing(0, 1.3f); t.setText(R.string.health_privacy);
        ScrollView s = new ScrollView(this); s.setBackgroundColor(0xFFF8FCF7); s.setFitsSystemWindows(true); s.addView(t); setContentView(s);
    }
}
