package vn.bu.app

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.health.connect.client.aggregate.AggregateMetric
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.ActiveCaloriesBurnedRecord
import androidx.health.connect.client.records.DistanceRecord
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.HeartRateRecord
import androidx.health.connect.client.records.OxygenSaturationRecord
import androidx.health.connect.client.records.Record
import androidx.health.connect.client.records.RestingHeartRateRecord
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.request.AggregateGroupByPeriodRequest
import androidx.health.connect.client.request.AggregateRequest
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import java.time.Duration
import java.time.LocalDate
import java.time.Period
import java.time.ZoneId
import kotlin.reflect.KClass

/**
 * Đọc số liệu đồng hồ từ Health Connect (kho dữ liệu sức khoẻ chung của Android).
 * CHỈ ĐỌC, chỉ khi app đang mở, không gửi đi đâu. App nào ghi vào kho cũng được: Huawei Health, Gadgetbridge, Health Sync…
 */
object HealthLink {
    const val PROVIDER = "com.google.android.apps.healthdata"
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private fun perm(c: KClass<out Record>) = HealthPermission.getReadPermission(c)
    private val TYPES: Map<String, KClass<out Record>> = linkedMapOf(
        "steps" to StepsRecord::class, "sleep" to SleepSessionRecord::class, "hr" to HeartRateRecord::class,
        "rest" to RestingHeartRateRecord::class, "km" to DistanceRecord::class, "kcal" to ActiveCaloriesBurnedRecord::class,
        "spo2" to OxygenSaturationRecord::class, "ex" to ExerciseSessionRecord::class)

    interface Done { fun ok(r: JSObject); fun err(e: Exception) }
    private fun run(d: Done, f: suspend () -> JSObject) {
        scope.launch { try { d.ok(f()) } catch (e: Exception) { d.err(e) } }
    }

    private fun status(ctx: Context) = when (HealthConnectClient.getSdkStatus(ctx, PROVIDER)) {
        HealthConnectClient.SDK_AVAILABLE -> "ok"
        HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED -> "install" // chưa cài, hoặc bản quá cũ
        else -> "none"
    }

    @JvmStatic fun state(ctx: Context, d: Done) = run(d) {
        val r = JSObject(); val s = status(ctx); r.put("status", s)
        val g = JSArray()
        if (s == "ok") { val has = HealthConnectClient.getOrCreate(ctx).permissionController.getGrantedPermissions(); TYPES.forEach { (k, c) -> if (perm(c) in has) g.put(k) } }
        r.put("granted", g); r.put("huawei", ctx.packageManager.getLaunchIntentForPackage("com.huawei.health") != null); r
    }

    @JvmStatic fun askIntent(ctx: Context): Intent =
        PermissionController.createRequestPermissionResultContract(PROVIDER).createIntent(ctx, TYPES.values.map { perm(it) }.toSet())

    @JvmStatic fun storeIntent(): Intent =
        Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=$PROVIDER&url=healthconnect%3A%2F%2Fonboarding")).setPackage("com.android.vending")

    @JvmStatic fun manageIntent(ctx: Context): Intent = HealthConnectClient.getHealthConnectManageDataIntent(ctx, PROVIDER)

    private fun appName(ctx: Context, p: String) =
        try { ctx.packageManager.getApplicationLabel(ctx.packageManager.getApplicationInfo(p, 0)).toString() } catch (e: Exception) { p }

    /** Số liệu từng ngày (giờ máy) của [n] ngày gần nhất, kể cả hôm nay. */
    @JvmStatic fun read(ctx: Context, n: Int, d: Done) = run(d) {
        val hc = HealthConnectClient.getOrCreate(ctx); val has = hc.permissionController.getGrantedPermissions()
        fun can(c: KClass<out Record>) = perm(c) in has
        val zone = ZoneId.systemDefault(); val today = LocalDate.now(zone); val from = today.minusDays((n - 1).toLong())
        val days = sortedMapOf<LocalDate, JSObject>(); val src = sortedSetOf<String>()
        fun day(k: LocalDate) = days.getOrPut(k) { JSObject() }

        val m = mutableSetOf<AggregateMetric<*>>()
        if (can(StepsRecord::class)) m += StepsRecord.COUNT_TOTAL
        if (can(DistanceRecord::class)) m += DistanceRecord.DISTANCE_TOTAL
        if (can(ActiveCaloriesBurnedRecord::class)) m += ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL
        if (can(HeartRateRecord::class)) m += setOf(HeartRateRecord.BPM_AVG, HeartRateRecord.BPM_MIN, HeartRateRecord.BPM_MAX)
        if (can(RestingHeartRateRecord::class)) m += RestingHeartRateRecord.BPM_AVG
        if (m.isNotEmpty()) {
            // Kho tự gộp để bước chân không bị cộng hai lần khi có nhiều app cùng ghi
            val rows = hc.aggregateGroupByPeriod(AggregateGroupByPeriodRequest(m, TimeRangeFilter.between(from.atStartOfDay(), today.plusDays(1).atStartOfDay()), Period.ofDays(1)))
            for (w in rows) {
                val a = w.result; val v = JSObject()
                a[StepsRecord.COUNT_TOTAL]?.let { v.put("steps", it) }
                a[DistanceRecord.DISTANCE_TOTAL]?.let { v.put("km", it.inKilometers) }
                a[ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL]?.let { v.put("kcal", it.inKilocalories) }
                a[HeartRateRecord.BPM_AVG]?.let { v.put("hr", it) }
                a[HeartRateRecord.BPM_MIN]?.let { v.put("hrMin", it) }
                a[HeartRateRecord.BPM_MAX]?.let { v.put("hrMax", it) }
                a[RestingHeartRateRecord.BPM_AVG]?.let { v.put("rest", it) }
                if (v.length() > 0) { days[w.startTime.toLocalDate()] = v; a.dataOrigins.forEach { src += it.packageName } }
            }
        }
        if (can(SleepSessionRecord::class)) {
            // Giấc ngủ tính cho ngày THỨC DẬY. Nhiều app cùng ghi một đêm thì lấy app ghi được nhiều nhất, không cộng dồn.
            val all = pages(hc, SleepSessionRecord::class, TimeRangeFilter.between(from.minusDays(1).atStartOfDay(zone).toInstant(), today.plusDays(1).atStartOfDay(zone).toInstant()))
            all.groupBy { it.endTime.atZone(zone).toLocalDate() }.filter { it.key >= from }.forEach { (k, list) ->
                val (pkg, s) = list.groupBy { it.metadata.dataOrigin.packageName }.mapValues { sleep(it.value) }.maxBy { it.value.min }
                val v = day(k); v.put("sleep", s.min); if (s.deep + s.rem + s.light > 0) { v.put("deep", s.deep); v.put("rem", s.rem); v.put("light", s.light) }
                v.put("bed", s.from); v.put("wake", s.to); src += pkg
            }
        }
        if (can(OxygenSaturationRecord::class)) {
            pages(hc, OxygenSaturationRecord::class, TimeRangeFilter.between(from.atStartOfDay(zone).toInstant(), today.plusDays(1).atStartOfDay(zone).toInstant()))
                .groupBy { it.time.atZone(zone).toLocalDate() }.forEach { (k, l) -> day(k).put("spo2", l.map { it.percentage.value }.average()); l.forEach { src += it.metadata.dataOrigin.packageName } }
        }
        val ex = JSArray()
        if (can(ExerciseSessionRecord::class)) {
            val m2 = mutableSetOf<AggregateMetric<*>>()
            if (can(DistanceRecord::class)) m2 += DistanceRecord.DISTANCE_TOTAL
            if (can(ActiveCaloriesBurnedRecord::class)) m2 += ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL
            if (can(HeartRateRecord::class)) m2 += setOf(HeartRateRecord.BPM_AVG, HeartRateRecord.BPM_MIN, HeartRateRecord.BPM_MAX)
            for (s in pages(hc, ExerciseSessionRecord::class, TimeRangeFilter.between(from.atStartOfDay(zone).toInstant(), today.plusDays(1).atStartOfDay(zone).toInstant()))) {
                val v = JSObject(); v.put("id", s.metadata.id); v.put("t", s.startTime.toEpochMilli()); v.put("sec", Duration.between(s.startTime, s.endTime).seconds)
                v.put("type", ExerciseSessionRecord.EXERCISE_TYPE_INT_TO_STRING_MAP[s.exerciseType] ?: "other"); s.title?.let { v.put("title", it) }
                if (m2.isNotEmpty() && s.endTime > s.startTime) try { // hụt số phụ của một buổi thì vẫn giữ buổi đó và mọi số liệu khác
                    val a = hc.aggregate(AggregateRequest(m2, TimeRangeFilter.between(s.startTime, s.endTime), setOf(s.metadata.dataOrigin)))
                    a[DistanceRecord.DISTANCE_TOTAL]?.let { v.put("km", it.inKilometers) }
                    a[ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL]?.let { v.put("kcal", it.inKilocalories) }
                    a[HeartRateRecord.BPM_AVG]?.let { v.put("hr", it) }; a[HeartRateRecord.BPM_MIN]?.let { v.put("hrMin", it) }; a[HeartRateRecord.BPM_MAX]?.let { v.put("hrMax", it) }
                } catch (e: Exception) { if (e is kotlinx.coroutines.CancellationException) throw e }
                ex.put(v); src += s.metadata.dataOrigin.packageName
            }
        }
        val out = JSObject(); val dj = JSObject(); days.forEach { (k, v) -> dj.put(k.toString(), v) }
        val sj = JSArray(); src.forEach { sj.put(appName(ctx, it)) }
        out.put("from", from.toString()); out.put("days", dj); out.put("sources", sj); out.put("ex", ex); out
    }

    private suspend fun <T : Record> pages(hc: HealthConnectClient, c: KClass<T>, t: TimeRangeFilter): List<T> {
        val l = mutableListOf<T>(); var p: String? = null
        do { val r = hc.readRecords(ReadRecordsRequest(c, t, pageToken = p)); l += r.records; p = r.pageToken } while (!p.isNullOrEmpty() && l.size < 50000)
        return l
    }

    private class Sleep(val min: Long, val deep: Long, val rem: Long, val light: Long, val from: Long, val to: Long)
    private fun sleep(list: List<SleepSessionRecord>): Sleep {
        var tot = 0L; var deep = 0L; var rem = 0L; var light = 0L; var end = 0L
        val awake = setOf(SleepSessionRecord.STAGE_TYPE_AWAKE, SleepSessionRecord.STAGE_TYPE_AWAKE_IN_BED, SleepSessionRecord.STAGE_TYPE_OUT_OF_BED)
        var big: SleepSessionRecord? = null
        for (s in list.sortedBy { it.startTime }) {
            if (s.startTime.toEpochMilli() < end) continue // trùng giờ với giấc đã tính
            end = s.endTime.toEpochMilli(); tot += Duration.between(s.startTime, s.endTime).seconds
            if (big == null || Duration.between(s.startTime, s.endTime) > Duration.between(big.startTime, big.endTime)) big = s
            for (g in s.stages) { val q = Duration.between(g.startTime, g.endTime).seconds
                when (g.stage) { in awake -> tot -= q; SleepSessionRecord.STAGE_TYPE_DEEP -> deep += q; SleepSessionRecord.STAGE_TYPE_REM -> rem += q; SleepSessionRecord.STAGE_TYPE_LIGHT -> light += q } }
        }
        return Sleep(tot / 60, deep / 60, rem / 60, light / 60, big!!.startTime.toEpochMilli(), big.endTime.toEpochMilli())
    }
}
