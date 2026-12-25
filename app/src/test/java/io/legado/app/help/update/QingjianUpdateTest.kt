package io.legado.app.help.update

import io.legado.app.exception.NoStackTraceException
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.Instant

class QingjianUpdateTest {

    @Test
    fun `release tag version is normalized and validated`() {
        assertEquals("1.0.1", normalizeReleaseVersion("v1.0.1"))
        assertEquals("1.2.0", normalizeReleaseVersion("1.2.0"))
        assertEquals("2.0", normalizeReleaseVersion("V2.0"))
        assertNull(normalizeReleaseVersion("beta"))
        assertNull(normalizeReleaseVersion("v1.0.1-beta"))
        assertNull(normalizeReleaseVersion(""))
    }

    @Test
    fun `versions are compared numerically by segment`() {
        assertTrue(compareAppVersions("1.10.0", "1.9.0") > 0)
        assertTrue(compareAppVersions("1.0.1", "1.0.0") > 0)
        assertTrue(compareAppVersions("1.0.0", "1.0.1") < 0)
        assertEquals(0, compareAppVersions("1.0", "1.0.0"))
        assertEquals(0, compareAppVersions("v1.2.3", "1.2.3"))
        assertTrue(compareAppVersions("2.0.0", "1.99.99") > 0)
    }

    @Test
    fun `release asset selection prefers qingjian apk`() {
        val other = asset("other.apk")
        val qingjian = asset("qingjian-1.0.1.apk")
        assertEquals(qingjian, selectQingjianApk(listOf(asset("notes.txt"), other, qingjian)))
        assertEquals(other, selectQingjianApk(listOf(asset("notes.txt"), other)))
        assertNull(selectQingjianApk(listOf(asset("notes.txt"))))
        assertNull(selectQingjianApk(null))
    }

    @Test
    fun `newer published release produces update info`() {
        val publishedAt = "2026-12-25T12:00:00Z"
        val info = parseUpdateInfo(
            release(
                tagName = "v1.0.1",
                body = "修复若干问题\n- 改进更新体验",
                publishedAt = publishedAt
            ),
            "1.0.0"
        )
        assertEquals("1.0.1", info?.versionName)
        assertEquals("修复若干问题\n- 改进更新体验", info?.updateLog)
        assertEquals("qingjian-1.0.1.apk", info?.fileName)
        assertEquals("https://github.com/Colorful-black1/qingjian-reader/releases/download/v1.0.1/qingjian-1.0.1.apk", info?.downloadUrl)
        assertEquals(Instant.parse(publishedAt).toEpochMilli(), info?.createdAt)
        assertEquals("https://github.com/Colorful-black1/qingjian-reader/releases/tag/v1.0.1", info?.htmlUrl)
        assertEquals(31_300_000L, info?.size)
    }

    @Test
    fun `up to date and prerelease releases do not produce update`() {
        assertNull(parseUpdateInfo(release(tagName = "v1.0.0"), "1.0.0"))
        assertNull(parseUpdateInfo(release(tagName = "v0.9.9"), "1.0.0"))
        assertNull(parseUpdateInfo(release(tagName = "v1.1.0", prerelease = true), "1.0.0"))
        assertNull(parseUpdateInfo(release(tagName = "v1.1.0", draft = true), "1.0.0"))
    }

    @Test
    fun `missing notes and assets are handled`() {
        val info = parseUpdateInfo(
            release(tagName = "v1.0.1", body = null, htmlUrl = null),
            "1.0.0"
        )
        assertEquals("暂无更新说明", info?.updateLog)
        assertEquals("", info?.htmlUrl)
        assertThrows(NoStackTraceException::class.java) {
            parseUpdateInfo(release(tagName = "v1.0.0-bad"), "1.0.0")
        }
        assertThrows(NoStackTraceException::class.java) {
            parseUpdateInfo(
                release(tagName = "v1.0.1", assets = listOf(asset("notes.txt"))),
                "1.0.0"
            )
        }
    }

    @Test
    fun `ignored version matches exact version only`() {
        assertTrue(AppUpdate.isIgnoredVersion("1.0.1", "1.0.1"))
        assertFalse(AppUpdate.isIgnoredVersion("1.0.1", "1.0.0"))
        assertFalse(AppUpdate.isIgnoredVersion("1.0.1", null))
        assertEquals(
            "https://api.github.com/repos/Colorful-black1/qingjian-reader/releases/latest",
            AppUpdateGitHub.LATEST_RELEASE_URL
        )
    }

    private fun asset(
        name: String,
        size: Long = 31_300_000L
    ) = QingjianAsset(
        name = name,
        downloadUrl = if (name.endsWith(".apk")) {
            val version = "1.0.1"
            "https://github.com/Colorful-black1/qingjian-reader/releases/download/v$version/$name"
        } else {
            "https://example.com/$name"
        },
        size = size,
        contentType = if (name.endsWith(".apk")) "application/vnd.android.package-archive" else "text/plain"
    )

    private fun release(
        tagName: String,
        body: String? = "更新说明",
        publishedAt: String = "2026-12-25T12:00:00Z",
        htmlUrl: String? = if (tagName.startsWith("v")) {
            "https://github.com/Colorful-black1/qingjian-reader/releases/tag/$tagName"
        } else {
            null
        },
        assets: List<QingjianAsset>? = listOf(
            asset("qingjian-${tagName.removePrefix("v")}.apk")
        ),
        draft: Boolean = false,
        prerelease: Boolean = false
    ) = QingjianRelease(
        tagName = tagName,
        name = "青简 $tagName",
        body = body,
        publishedAt = publishedAt,
        htmlUrl = htmlUrl,
        assets = assets,
        draft = draft,
        prerelease = prerelease
    )
}
