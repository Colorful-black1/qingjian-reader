package io.legado.app.help.update

import androidx.annotation.Keep
import com.google.gson.annotations.SerializedName
import io.legado.app.BuildConfig
import io.legado.app.R
import io.legado.app.exception.NoStackTraceException
import io.legado.app.help.coroutine.Coroutine
import io.legado.app.help.http.newCallResponse
import io.legado.app.help.http.okHttpClient
import io.legado.app.help.http.text
import io.legado.app.utils.GSON
import io.legado.app.utils.fromJsonObject
import kotlinx.coroutines.CoroutineScope
import splitties.init.appCtx
import java.time.Instant

private val RELEASE_VERSION_REGEX = Regex("""^\d+(?:\.\d+)+$""")

/**
 * 青简 GitHub Releases 更新检查。
 *
 * Release 由仓库 [REPO] 的 Actions 自动构建并发布，资产命名为 `qingjian-<version>.apk`。
 */
@Keep
@Suppress("unused")
object AppUpdateGitHub : AppUpdate.AppUpdateInterface {

    const val REPO = "Colorful-black1/qingjian-reader"
    const val LATEST_RELEASE_URL = "https://api.github.com/repos/$REPO/releases/latest"

    override fun check(scope: CoroutineScope): Coroutine<AppUpdate.UpdateInfo> {
        return Coroutine.async(scope) {
            val response = okHttpClient.newCallResponse {
                url(LATEST_RELEASE_URL)
                header("Accept", "application/vnd.github+json")
                header("User-Agent", "qingjian-reader/${BuildConfig.VERSION_NAME}")
            }
            if (!response.isSuccessful) {
                val message = when (response.code) {
                    403, 429 -> "检查更新失败：请求过于频繁，请稍后再试（${response.code}）"
                    404 -> "检查更新失败：未找到发布版本"
                    else -> "检查更新失败（HTTP ${response.code}）"
                }
                response.close()
                throw NoStackTraceException(message)
            }
            val body = response.use { it.body.text() }
            if (body.isBlank()) {
                throw NoStackTraceException("获取新版本信息失败")
            }
            val release = GSON.fromJsonObject<QingjianRelease>(body).getOrElse {
                throw NoStackTraceException("解析新版本信息失败")
            }
            parseUpdateInfo(release, BuildConfig.VERSION_NAME)
                ?: throw NoStackTraceException(appCtx.getString(R.string.check_update_latest))
        }.timeout(15_000)
    }
}

@Keep
data class QingjianRelease(
    @SerializedName("tag_name")
    val tagName: String = "",
    val name: String = "",
    val body: String? = null,
    @SerializedName("published_at")
    val publishedAt: String? = null,
    @SerializedName("html_url")
    val htmlUrl: String? = null,
    val assets: List<QingjianAsset>? = null,
    val draft: Boolean = false,
    val prerelease: Boolean = false
)

@Keep
data class QingjianAsset(
    val name: String = "",
    @SerializedName("browser_download_url")
    val downloadUrl: String = "",
    val size: Long = 0L,
    @SerializedName("content_type")
    val contentType: String = ""
)

/**
 * 将 release.tag_name（如 `v1.0.1`）规范化为纯数字版本号 `1.0.1`。
 */
internal fun normalizeReleaseVersion(tagName: String): String? {
    val value = tagName.trim()
        .removePrefix("v")
        .removePrefix("V")
        .trim()
    return value.takeIf { RELEASE_VERSION_REGEX.matches(value) }
}

/**
 * 数字分段比较版本号，`1.10.0 > 1.9.0`；缺失段按 0 处理。
 */
internal fun compareAppVersions(left: String, right: String): Int {
    val leftParts = parseVersionParts(left)
    val rightParts = parseVersionParts(right)
    if (leftParts.isEmpty() || rightParts.isEmpty()) {
        return left.removePrefix("v").compareTo(right.removePrefix("v"))
    }
    repeat(maxOf(leftParts.size, rightParts.size)) { index ->
        val comparison = leftParts.getOrElse(index) { 0 }.compareTo(rightParts.getOrElse(index) { 0 })
        if (comparison != 0) return comparison
    }
    return 0
}

private fun parseVersionParts(version: String): List<Int> {
    val normalized = normalizeReleaseVersion(version) ?: return emptyList()
    return normalized.split('.').mapNotNull { it.toIntOrNull() }
}

internal fun selectQingjianApk(assets: List<QingjianAsset>?): QingjianAsset? {
    val apkAssets = assets.orEmpty().filter {
        it.name.endsWith(".apk", ignoreCase = true) && it.downloadUrl.isNotBlank()
    }
    return apkAssets.firstOrNull { it.name.startsWith("qingjian", ignoreCase = true) }
        ?: apkAssets.firstOrNull()
}

private fun parsePublishedAt(value: String?): Long {
    if (value.isNullOrBlank()) return 0L
    return runCatching { Instant.parse(value).toEpochMilli() }.getOrDefault(0L)
}

/**
 * 解析 GitHub Release，返回可用更新；已是最新版本或预发布版本返回 null。
 */
internal fun parseUpdateInfo(
    release: QingjianRelease,
    currentVersionName: String
): AppUpdate.UpdateInfo? {
    if (release.draft || release.prerelease) return null
    val versionName = normalizeReleaseVersion(release.tagName)
        ?: throw NoStackTraceException("新版本号格式错误")
    if (compareAppVersions(versionName, currentVersionName) <= 0) return null
    val asset = selectQingjianApk(release.assets)
        ?: throw NoStackTraceException("新版本未提供可用的安装包")
    return AppUpdate.UpdateInfo(
        versionName = versionName,
        updateLog = release.body?.takeIf { it.isNotBlank() } ?: "暂无更新说明",
        downloadUrl = asset.downloadUrl,
        fileName = asset.name,
        size = asset.size,
        createdAt = parsePublishedAt(release.publishedAt),
        htmlUrl = release.htmlUrl.orEmpty()
    )
}
