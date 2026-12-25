package io.legado.app.help

import android.content.Context
import splitties.init.appCtx
import java.time.LocalDate

/**
 * 青简：按自然日累计阅读时长（毫秒），用于书架顶部「今日已读」统计。
 */
object ReadTimeStats {
    private const val PREFS_NAME = "qingjian_read_stats"
    private const val KEY_DATE = "date"
    private const val KEY_TODAY_MILLIS = "today_millis"

    @Synchronized
    fun addToday(millis: Long) {
        if (millis <= 0) return
        val prefs = appCtx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val today = LocalDate.now().toString()
        val base = if (prefs.getString(KEY_DATE, null) == today) {
            prefs.getLong(KEY_TODAY_MILLIS, 0L)
        } else {
            0L
        }
        prefs.edit()
            .putString(KEY_DATE, today)
            .putLong(KEY_TODAY_MILLIS, base + millis)
            .apply()
    }

    @Synchronized
    fun todayMillis(): Long {
        val prefs = appCtx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        if (prefs.getString(KEY_DATE, null) != LocalDate.now().toString()) return 0L
        return prefs.getLong(KEY_TODAY_MILLIS, 0L)
    }
}
