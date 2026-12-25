package io.legado.app.ui.book.read

import android.content.Context
import android.database.ContentObserver
import android.net.Uri
import android.provider.Settings
import android.view.WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE
import io.legado.app.constant.PreferKey
import io.legado.app.help.config.AppConfig
import io.legado.app.utils.buildMainHandler
import io.legado.app.utils.getPrefBoolean
import io.legado.app.utils.putPrefBoolean

/**
 * 阅读页屏幕亮度控制。
 *
 * 亮度调节入口在界面（Aa）面板中，自动亮度与手动亮度共用同一套窗口亮度逻辑。
 */
internal class ReadBrightnessController(
    private val activity: ReadBookActivity
) {
    private var contentObserver: ContentObserver? = null

    fun isAuto(): Boolean = activity.getPrefBoolean(PreferKey.brightnessAuto, true)

    fun setAuto(auto: Boolean) {
        activity.putPrefBoolean(PreferKey.brightnessAuto, auto)
        apply()
    }

    fun apply() {
        setScreenBrightness(AppConfig.readBrightness.toFloat())
    }

    fun preview(value: Int) {
        setScreenBrightness(value.toFloat())
    }

    fun save(value: Int) {
        AppConfig.readBrightness = value
    }

    fun dispose() {
        unregisterContentObserver()
    }

    private fun setScreenBrightness(value: Float) {
        val window = activity.window ?: return
        fun setBrightness(value: Float) {
            val params = window.attributes
            params.screenBrightness = value
            window.attributes = params
        }
        val autoBrightness = BRIGHTNESS_OVERRIDE_NONE
        if (isAuto() || value == autoBrightness) {
            unregisterContentObserver()
            setBrightness(autoBrightness)
            return
        }
        val brightness = if (value < 1f) 0.004f else value / 255f
        var isSunMax = false
        if (brightness == 1f) {
            val sysBrightness = getCurrentBrightness(activity)
            if (sysBrightness == 255) {
                isSunMax = true
            }
        }
        if (isSunMax) {
            unregisterContentObserver()
            contentObserver = object : ContentObserver(buildMainHandler()) {
                override fun onChange(selfChange: Boolean, uri: Uri?) {
                    super.onChange(selfChange, uri)
                    val observer = contentObserver ?: return
                    if (uri == Settings.System.getUriFor(Settings.System.SCREEN_BRIGHTNESS)) {
                        val sysBrightness = getCurrentBrightness(activity)
                        if (sysBrightness < 200) {
                            setBrightness(brightness)
                            if (observer === contentObserver) unregisterContentObserver()
                        } else if (sysBrightness < 255) {
                            setBrightness(brightness)
                        } else {
                            setBrightness(autoBrightness)
                        }
                    }
                }
            }
            val brightnessUri = Settings.System.getUriFor(Settings.System.SCREEN_BRIGHTNESS)
            activity.contentResolver.registerContentObserver(
                brightnessUri,
                false,
                contentObserver!!
            )
            setBrightness(autoBrightness)
        } else {
            unregisterContentObserver()
            setBrightness(brightness)
        }
    }

    private fun unregisterContentObserver() {
        contentObserver?.let {
            activity.contentResolver.unregisterContentObserver(it)
        }
        contentObserver = null
    }

    /**
     * 获取系统亮度值
     */
    private fun getCurrentBrightness(context: Context): Int {
        return try {
            Settings.System.getInt(
                context.contentResolver,
                Settings.System.SCREEN_BRIGHTNESS
            )
        } catch (_: Settings.SettingNotFoundException) {
            -1
        }
    }
}
