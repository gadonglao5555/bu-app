package vn.bu.app;

import android.content.ContentValues;
import android.content.Context;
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
import android.security.keystore.KeyPermanentlyInvalidatedException;
import android.security.keystore.KeyProperties;
import android.speech.tts.TextToSpeech;
import android.util.Base64;
import android.view.WindowManager;

import androidx.annotation.NonNull;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import androidx.fragment.app.FragmentActivity;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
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
 * Cầu nối gốc của Bự:
 *  - Cảm biến tiệm cận (proximity sensor) để đếm chống đẩy khi máy đặt dưới đất.
 *  - Khoá vân tay: BiometricPrompt + khoá AES trong Android Keystore (chip bảo mật).
 *    Vân tay KHÔNG BAO GIỜ rời máy; ứng dụng chỉ nhận "khoá Keystore đã được phép giải mã".
 *  - Đọc số rep bằng giọng nói tiếng Việt (TextToSpeech), giữ màn hình sáng, lưu tệp sao lưu.
 */
@CapacitorPlugin(name = "BuNative")
public class BuNativePlugin extends Plugin implements SensorEventListener {
    private static final String KEY_ALIAS = "bu_bio_key_v1";
    private static final String PREFS = "bu_bio";

    private SensorManager sm;
    private Sensor prox;
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private int ttsLang = TextToSpeech.LANG_NOT_SUPPORTED;

    @Override
    public void load() {
        sm = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
        if (sm != null) prox = sm.getDefaultSensor(Sensor.TYPE_PROXIMITY);
        tts = new TextToSpeech(getContext(), status -> {
            ttsReady = status == TextToSpeech.SUCCESS;
            if (ttsReady) ttsLang = tts.setLanguage(new Locale("vi", "VN"));
        });
    }

    @Override
    protected void handleOnDestroy() {
        if (sm != null) sm.unregisterListener(this);
        if (tts != null) tts.shutdown();
    }

    // ---------- Thông tin ----------
    @PluginMethod
    public void info(PluginCall call) {
        JSObject r = new JSObject();
        r.put("sdk", Build.VERSION.SDK_INT);
        r.put("model", Build.MANUFACTURER + " " + Build.MODEL);
        r.put("proximity", prox != null);
        if (prox != null) { r.put("proxName", prox.getName()); r.put("proxMax", prox.getMaximumRange()); }
        r.put("ttsReady", ttsReady);
        r.put("ttsVi", ttsLang >= TextToSpeech.LANG_AVAILABLE);
        call.resolve(r);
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
        tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "bu");
        r.put("ok", true);
        r.put("vi", ttsLang >= TextToSpeech.LANG_AVAILABLE);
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

    // ---------- Lưu tệp sao lưu vào thư mục Download/Bu ----------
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
                v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Bu");
                Uri uri = getContext().getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                if (uri == null) throw new Exception("Không tạo được tệp");
                try (OutputStream os = getContext().getContentResolver().openOutputStream(uri)) { os.write(data); }
                where = "Download/Bu/" + name;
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
                .setContentTitle(call.getString("title", "Bự"))
                .setContentText(call.getString("body", ""))
                .setContentIntent(pi)
                .setAutoCancel(true);
        try { nm.notify(1, b.build()); call.resolve(); } catch (SecurityException e) { call.reject("Chưa cho phép thông báo"); }
    }

    // ---------- Vân tay: BiometricPrompt + Android Keystore ----------
    private SharedPreferences prefs() { return getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    @PluginMethod
    public void bioStatus(PluginCall call) {
        int s = BiometricManager.from(getContext()).canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_STRONG);
        JSObject r = new JSObject();
        r.put("available", s == BiometricManager.BIOMETRIC_SUCCESS);
        r.put("code", s);
        r.put("enrolled", prefs().contains("ct"));
        call.resolve(r);
    }

    private SecretKey getOrCreateKey(boolean create) throws Exception {
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore");
        ks.load(null);
        if (ks.containsAlias(KEY_ALIAS)) return (SecretKey) ks.getKey(KEY_ALIAS, null);
        if (!create) return null;
        KeyGenParameterSpec.Builder b = new KeyGenParameterSpec.Builder(KEY_ALIAS,
                KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256)
                .setUserAuthenticationRequired(true)
                // thêm/xoá vân tay trong Cài đặt máy => khoá tự vô hiệu, phải bật lại bằng PIN
                .setInvalidatedByBiometricEnrollment(true);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            b.setUserAuthenticationParameters(0, KeyProperties.AUTH_BIOMETRIC_STRONG);
        }
        KeyGenerator kg = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        kg.init(b.build());
        return kg.generateKey();
    }

    private void deleteKey() {
        try { KeyStore ks = KeyStore.getInstance("AndroidKeyStore"); ks.load(null); ks.deleteEntry(KEY_ALIAS); } catch (Exception ignored) { }
        prefs().edit().clear().apply();
    }

    private interface CipherDone { void run(Cipher c) throws Exception; }

    private void prompt(PluginCall call, Cipher cipher, String subtitle, CipherDone done) {
        FragmentActivity act = getActivity();
        act.runOnUiThread(() -> {
            BiometricPrompt.PromptInfo info = new BiometricPrompt.PromptInfo.Builder()
                    .setTitle("Bự")
                    .setSubtitle(subtitle)
                    .setNegativeButtonText("Dùng mã PIN")
                    .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_STRONG)
                    .setConfirmationRequired(false)
                    .build();
            BiometricPrompt bp = new BiometricPrompt(act, ContextCompat.getMainExecutor(act), new BiometricPrompt.AuthenticationCallback() {
                @Override
                public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult result) {
                    try {
                        BiometricPrompt.CryptoObject co = result.getCryptoObject();
                        if (co == null || co.getCipher() == null) { call.reject("Thiếu khoá mã hoá", "NO_CRYPTO"); return; }
                        done.run(co.getCipher());
                    } catch (Exception e) { call.reject("Lỗi giải mã: " + e.getMessage(), "CRYPTO"); }
                }
                @Override
                public void onAuthenticationError(int code, @NonNull CharSequence msg) {
                    call.reject(msg.toString(), "CANCEL_" + code);
                }
            });
            bp.authenticate(info, new BiometricPrompt.CryptoObject(cipher));
        });
    }

    /** Bật vân tay: mã hoá khoá dữ liệu (DEK) bằng khoá Keystore, chỉ mở được sau khi quét vân tay. */
    @PluginMethod
    public void bioEnroll(PluginCall call) {
        String secretB64 = call.getString("secret");
        if (secretB64 == null) { call.reject("Thiếu dữ liệu"); return; }
        try {
            deleteKey();
            SecretKey key = getOrCreateKey(true);
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.ENCRYPT_MODE, key);
            byte[] secret = Base64.decode(secretB64, Base64.NO_WRAP);
            prompt(call, c, "Quét vân tay để bật mở khoá nhanh", cipher -> {
                byte[] ct = cipher.doFinal(secret);
                java.util.Arrays.fill(secret, (byte) 0);
                prefs().edit()
                        .putString("iv", Base64.encodeToString(cipher.getIV(), Base64.NO_WRAP))
                        .putString("ct", Base64.encodeToString(ct, Base64.NO_WRAP))
                        .apply();
                call.resolve();
            });
        } catch (Exception e) {
            call.reject("Không bật được vân tay: " + e.getMessage());
        }
    }

    /** Mở khoá: quét vân tay để Keystore giải mã DEK. */
    @PluginMethod
    public void bioUnlock(PluginCall call) {
        String iv = prefs().getString("iv", null), ct = prefs().getString("ct", null);
        if (iv == null || ct == null) { call.reject("Chưa bật vân tay", "NOT_ENROLLED"); return; }
        try {
            SecretKey key = getOrCreateKey(false);
            if (key == null) { deleteKey(); call.reject("Khoá vân tay không còn", "INVALIDATED"); return; }
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE, key, new GCMParameterSpec(128, Base64.decode(iv, Base64.NO_WRAP)));
            prompt(call, c, "Quét vân tay để mở khoá", cipher -> {
                byte[] pt = cipher.doFinal(Base64.decode(ct, Base64.NO_WRAP));
                JSObject r = new JSObject();
                r.put("secret", Base64.encodeToString(pt, Base64.NO_WRAP));
                java.util.Arrays.fill(pt, (byte) 0);
                call.resolve(r);
            });
        } catch (KeyPermanentlyInvalidatedException e) {
            deleteKey();
            call.reject("Vân tay trên máy đã thay đổi. Hãy mở bằng PIN rồi bật lại vân tay.", "INVALIDATED");
        } catch (Exception e) {
            call.reject("Không mở được: " + e.getMessage());
        }
    }

    @PluginMethod
    public void bioRemove(PluginCall call) {
        deleteKey();
        call.resolve();
    }
}
