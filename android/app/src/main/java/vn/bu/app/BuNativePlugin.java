package vn.bu.app;

import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.speech.tts.TextToSpeech;
import android.util.Base64;
import android.view.WindowManager;


import androidx.activity.result.ActivityResult;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import java.util.Locale;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/**
 * Cầu nối gốc của I-KHOE:
 *  - Cảm biến tiệm cận (proximity sensor) để đếm chống đẩy khi máy đặt dưới đất.
 *  - Cảm biến ánh sáng (đo liên tục) để đếm khi máy đặt trước mặt.
 *  - Khoá máy: khoá dữ liệu được bọc bởi Android Keystore, không cần PIN/vân tay.
 *  - Đọc số rep bằng giọng nói tiếng Việt (TextToSpeech), giữ màn hình sáng, lưu tệp sao lưu.
 */
@CapacitorPlugin(name = "BuNative")
public class BuNativePlugin extends Plugin implements SensorEventListener {

    private SensorManager sm;
    private Sensor prox, light;
    private final SensorEventListener lightL = new SensorEventListener() {
        @Override public void onSensorChanged(SensorEvent e) {
            JSObject r = new JSObject(); r.put("lux", e.values[0]); r.put("t", System.currentTimeMillis());
            notifyListeners("light", r);
        }
        @Override public void onAccuracyChanged(Sensor s, int a) { }
    };
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private int ttsLang = TextToSpeech.LANG_NOT_SUPPORTED;

    @Override
    public void load() {
        sm = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
        if (sm != null) { prox = sm.getDefaultSensor(Sensor.TYPE_PROXIMITY); light = sm.getDefaultSensor(Sensor.TYPE_LIGHT); }
        tts = new TextToSpeech(getContext(), status -> {
            ttsReady = status == TextToSpeech.SUCCESS;
            if (ttsReady) ttsLang = tts.setLanguage(new Locale("vi", "VN"));
        });
    }

    @Override
    protected void handleOnDestroy() {
        if (sm != null) { sm.unregisterListener(this); sm.unregisterListener(lightL); }
        if (tts != null) tts.shutdown();
    }

    // ---------- Thông tin ----------
    @PluginMethod
    public void info(PluginCall call) {
        JSObject r = new JSObject();
        r.put("sdk", Build.VERSION.SDK_INT);
        r.put("release", Build.VERSION.RELEASE);
        try { r.put("app", getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0).versionName); } catch (Exception e) { }
        r.put("model", Build.MANUFACTURER + " " + Build.MODEL);
        r.put("soc", Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ? Build.SOC_MANUFACTURER + " " + Build.SOC_MODEL : Build.HARDWARE);
        android.app.ActivityManager am = (android.app.ActivityManager) getContext().getSystemService(Context.ACTIVITY_SERVICE);
        if (am != null) {
            android.app.ActivityManager.MemoryInfo mi = new android.app.ActivityManager.MemoryInfo();
            am.getMemoryInfo(mi);
            r.put("ramMb", mi.totalMem / 1048576);
        }
        if (light != null) r.put("lightName", light.getName());
        r.put("proximity", prox != null);
        r.put("light", light != null);
        if (prox != null) { r.put("proxName", prox.getName()); r.put("proxMax", prox.getMaximumRange()); }
        r.put("ttsReady", ttsReady);
        r.put("ttsVi", ttsLang >= TextToSpeech.LANG_AVAILABLE);
        call.resolve(r);
    }

    // Mở trang cài đặt của app (pin, thông báo): ColorOS hay chặn app chạy nền
    @PluginMethod
    public void openAppSettings(PluginCall call) {
        try {
            android.content.Intent i = new android.content.Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                    Uri.parse("package:" + getContext().getPackageName()));
            getActivity().startActivity(i);
            call.resolve();
        } catch (Exception e) { call.reject("Không mở được cài đặt: " + e.getMessage()); }
    }

    // ---------- Bộ bài thở có tiếng dẫn (chỉ có trong bản cài riêng) ----------
    @PluginMethod
    public void openBreath(PluginCall call) {
        if (!BreathLink.available()) { call.reject("Bản này không kèm bộ bài thở có tiếng dẫn"); return; }
        try { BreathLink.open(getActivity(), call.getString("screen", "chinh")); call.resolve(); }
        catch (Exception e) { call.reject("Không mở được bài thở: " + e.getMessage()); }
    }

    @PluginMethod
    public void breathLogs(PluginCall call) {
        JSObject r = new JSObject();
        boolean ok = BreathLink.available();
        r.put("available", ok); r.put("next", BreathLink.takeNext()); r.put("packs", SoundStore.hasList(getContext()));
        if (ok) for (String[] kv : BreathLink.logs(getContext())) r.put(kv[0], kv[1]);
        call.resolve(r);
    }

    // ---------- Kho tiếng ----------
    @PluginMethod
    public void sounds(PluginCall call) {
        try { call.resolve(JSObject.fromJSONObject(SoundStore.state(getContext()))); } catch (Exception e) { call.reject(e.getMessage()); }
    }

    @PluginMethod
    public void soundsFromXi(PluginCall call) {
        new Thread(() -> { try { call.resolve(new JSObject().put("n", SoundStore.fromXi(getContext()))); } catch (Exception e) { call.reject(e.getMessage()); } }, "tieng").start();
    }

    @PluginMethod
    public void soundsPick(PluginCall call) {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        startActivityForResult(call, i, "soundsPicked");
    }

    @ActivityCallback
    private void soundsPicked(PluginCall call, ActivityResult res) {
        if (call == null) return;
        Intent d = res.getData(); java.util.List<Uri> u = new java.util.ArrayList<>();
        if (res.getResultCode() == android.app.Activity.RESULT_OK && d != null) {
            if (d.getClipData() != null) for (int k = 0; k < d.getClipData().getItemCount(); k++) u.add(d.getClipData().getItemAt(k).getUri());
            else if (d.getData() != null) u.add(d.getData());
        }
        if (u.isEmpty()) { call.resolve(new JSObject().put("n", -1)); return; }
        notifyListeners("soundsBusy", new JSObject());
        new Thread(() -> {
            int n = 0;
            try {
                for (Uri x : u) try (java.io.InputStream in = getContext().getContentResolver().openInputStream(x)) { n += SoundStore.fromZip(getContext(), in); }
                call.resolve(new JSObject().put("n", n));
            } catch (Exception e) { call.reject(e.getMessage()); }
        }, "tieng").start();
    }

    // ---------- Đồng hồ, qua Health Connect (HealthLink.kt) ----------
    private HealthLink.Done done(PluginCall call) {
        return new HealthLink.Done() {
            @Override public void ok(JSObject r) { call.resolve(r); }
            @Override public void err(Exception e) { call.reject(e.getMessage() == null ? e.toString() : e.getMessage()); }
        };
    }
    @PluginMethod
    public void healthState(PluginCall call) { HealthLink.state(getContext(), done(call)); }

    @PluginMethod
    public void healthRead(PluginCall call) { HealthLink.read(getContext(), Math.max(1, Math.min(30, call.getInt("days", 7))), done(call)); }

    @PluginMethod
    public void healthAsk(PluginCall call) {
        try { startActivityForResult(call, HealthLink.askIntent(getContext()), "healthAsked"); } catch (Exception e) { call.reject("Không mở được hộp xin quyền của Health Connect"); }
    }
    @ActivityCallback
    private void healthAsked(PluginCall call, ActivityResult r) { if (call != null) HealthLink.state(getContext(), done(call)); }

    // what: store = trang cài Health Connect, manage = màn quản lý của Health Connect, huawei = app Huawei Health
    @PluginMethod
    public void healthOpen(PluginCall call) {
        String w = call.getString("what", "manage");
        try {
            Intent i = "store".equals(w) ? HealthLink.storeIntent() : "huawei".equals(w) ? getContext().getPackageManager().getLaunchIntentForPackage("com.huawei.health") : HealthLink.manageIntent(getContext());
            if (i == null) { call.reject("Máy này chưa cài Huawei Health"); return; }
            getActivity().startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); call.resolve();
        } catch (Exception e) { call.reject("store".equals(w) ? "Không mở được Google Play. Hãy tìm Health Connect trong Google Play." : "Không mở được"); }
    }

    // ---------- Cảm biến tiệm cận ----------
    @PluginMethod
    public void startProximity(PluginCall call) {
        JSObject r = new JSObject();
        if (prox == null || sm == null) { r.put("available", false); call.resolve(r); return; }
        sm.unregisterListener(this);
        sm.registerListener(this, prox, SensorManager.SENSOR_DELAY_GAME);
        r.put("available", true);
        r.put("max", prox.getMaximumRange());
        r.put("name", prox.getName());
        call.resolve(r);
    }

    @PluginMethod
    public void stopProximity(PluginCall call) {
        if (sm != null) sm.unregisterListener(this);
        call.resolve();
    }

    // ---------- Cảm biến ánh sáng (đo liên tục, nhạy hơn tiệm cận khi máy đặt trước mặt) ----------
    @PluginMethod
    public void startLight(PluginCall call) {
        JSObject r = new JSObject();
        if (light == null || sm == null) { r.put("available", false); call.resolve(r); return; }
        sm.unregisterListener(lightL);
        sm.registerListener(lightL, light, SensorManager.SENSOR_DELAY_GAME);
        r.put("available", true); r.put("name", light.getName()); r.put("max", light.getMaximumRange());
        call.resolve(r);
    }

    @PluginMethod
    public void stopLight(PluginCall call) {
        if (sm != null) sm.unregisterListener(lightL);
        call.resolve();
    }

    @Override
    public void onSensorChanged(SensorEvent e) {
        if (e.sensor.getType() != Sensor.TYPE_PROXIMITY) return;
        float d = e.values[0], max = e.sensor.getMaximumRange();
        JSObject r = new JSObject();
        r.put("distance", d);
        r.put("max", max);
        r.put("near", d < max);
        r.put("t", System.currentTimeMillis());
        notifyListeners("proximity", r);
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) { }

    // ---------- Giọng nói ----------
    @PluginMethod
    public void speak(PluginCall call) {
        String text = call.getString("text", "");
        JSObject r = new JSObject();
        if (!ttsReady || tts == null) { r.put("ok", false); call.resolve(r); return; }
        tts.setSpeechRate(call.getFloat("rate", 1.05f));
        tts.setPitch(call.getFloat("pitch", 1.0f));
        String vn = call.getString("voice", "");
        if (vn != null && !vn.isEmpty() && tts.getVoices() != null) {
            for (android.speech.tts.Voice v : tts.getVoices()) if (v.getName().equals(vn)) { tts.setVoice(v); break; }
        } else if (ttsReady) tts.setLanguage(new Locale("vi", "VN"));
        android.os.Bundle params = new android.os.Bundle();
        params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, Math.max(0f, Math.min(1f, call.getFloat("volume", 1f))));
        tts.speak(text, call.getBoolean("queue", false) ? TextToSpeech.QUEUE_ADD : TextToSpeech.QUEUE_FLUSH, params, "bu");
        r.put("ok", true);
        r.put("vi", ttsLang >= TextToSpeech.LANG_AVAILABLE);
        call.resolve(r);
    }

    @PluginMethod
    public void voices(PluginCall call) {
        com.getcapacitor.JSArray arr = new com.getcapacitor.JSArray();
        if (ttsReady && tts.getVoices() != null) {
            for (android.speech.tts.Voice v : tts.getVoices()) {
                if (!"vi".equals(v.getLocale().getLanguage())) continue;
                JSObject o = new JSObject();
                o.put("name", v.getName());
                o.put("network", v.isNetworkConnectionRequired());
                o.put("installed", !v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED));
                arr.put(o);
            }
        }
        JSObject r = new JSObject(); r.put("voices", arr); r.put("ready", ttsReady); r.put("engine", tts != null ? tts.getDefaultEngine() : "");
        call.resolve(r);
    }

    // ---------- Giữ màn hình sáng ----------
    @PluginMethod
    public void keepAwake(PluginCall call) {
        boolean on = Boolean.TRUE.equals(call.getBoolean("on", true));
        getActivity().runOnUiThread(() -> {
            if (on) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            call.resolve();
        });
    }

    // ---------- Lưu tệp sao lưu vào thư mục Download/I-KHOE ----------
    @PluginMethod
    public void saveFile(PluginCall call) {
        String name = call.getString("name", "bu-backup.json").replaceAll("[^A-Za-z0-9._-]", "_");
        byte[] data = call.getString("text", "").getBytes(StandardCharsets.UTF_8);
        try {
            String where;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues v = new ContentValues();
                v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                v.put(MediaStore.MediaColumns.MIME_TYPE, "application/json");
                v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/I-KHOE");
                Uri uri = getContext().getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                if (uri == null) throw new Exception("Không tạo được tệp");
                try (OutputStream os = getContext().getContentResolver().openOutputStream(uri)) { os.write(data); }
                where = "Download/I-KHOE/" + name;
            } else {
                File dir = getContext().getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                File f = new File(dir, name);
                try (FileOutputStream os = new FileOutputStream(f)) { os.write(data); }
                where = f.getAbsolutePath();
            }
            JSObject r = new JSObject(); r.put("path", where); call.resolve(r);
        } catch (Exception e) {
            call.reject("Không lưu được tệp: " + e.getMessage());
        }
    }

    // ---------- Thông báo nhắc tập ----------
    @PluginMethod
    public void notify(PluginCall call) {
        Context ctx = getContext();
        android.app.NotificationManager nm = (android.app.NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            nm.createNotificationChannel(new android.app.NotificationChannel("remind", "Nhắc tập", android.app.NotificationManager.IMPORTANCE_DEFAULT));
        }
        android.content.Intent open = ctx.getPackageManager().getLaunchIntentForPackage(ctx.getPackageName());
        android.app.PendingIntent pi = android.app.PendingIntent.getActivity(ctx, 0, open, android.app.PendingIntent.FLAG_IMMUTABLE);
        androidx.core.app.NotificationCompat.Builder b = new androidx.core.app.NotificationCompat.Builder(ctx, "remind")
                .setSmallIcon(android.R.drawable.ic_popup_reminder)
                .setContentTitle(call.getString("title", "I-KHOE"))
                .setContentText(call.getString("body", ""))
                .setContentIntent(pi)
                .setAutoCancel(true);
        try { nm.notify(1, b.build()); call.resolve(); } catch (SecurityException e) { call.reject("Chưa cho phép thông báo"); }
    }

    // ---------- Khoá máy (không cần PIN/vân tay) ----------
    // Khoá dữ liệu 256-bit ngẫu nhiên, được mã hoá bằng khoá AES trong Android Keystore (không xuất ra được).
    private static final String DEV_ALIAS = "bu_device_key_v1";
    private static final String DEV_PREFS = "bu_dev";

    private SecretKey deviceWrapKey() throws Exception {
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore");
        ks.load(null);
        if (ks.containsAlias(DEV_ALIAS)) return (SecretKey) ks.getKey(DEV_ALIAS, null);
        KeyGenerator kg = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        kg.init(new KeyGenParameterSpec.Builder(DEV_ALIAS, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256)
                .build());
        return kg.generateKey();
    }

    @PluginMethod
    public void deviceKey(PluginCall call) {
        try {
            SharedPreferences sp = getContext().getSharedPreferences(DEV_PREFS, Context.MODE_PRIVATE);
            SecretKey wk = deviceWrapKey();
            byte[] raw;
            if (sp.contains("ct")) {
                Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
                c.init(Cipher.DECRYPT_MODE, wk, new GCMParameterSpec(128, Base64.decode(sp.getString("iv", ""), Base64.NO_WRAP)));
                raw = c.doFinal(Base64.decode(sp.getString("ct", ""), Base64.NO_WRAP));
            } else {
                raw = new byte[32];
                new java.security.SecureRandom().nextBytes(raw);
                Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
                c.init(Cipher.ENCRYPT_MODE, wk);
                byte[] ct = c.doFinal(raw);
                sp.edit().putString("iv", Base64.encodeToString(c.getIV(), Base64.NO_WRAP))
                        .putString("ct", Base64.encodeToString(ct, Base64.NO_WRAP)).commit();
            }
            JSObject r = new JSObject();
            r.put("key", Base64.encodeToString(raw, Base64.NO_WRAP));
            java.util.Arrays.fill(raw, (byte) 0);
            call.resolve(r);
        } catch (Exception e) {
            call.reject("Không mở được khoá máy: " + e.getMessage());
        }
    }
}
