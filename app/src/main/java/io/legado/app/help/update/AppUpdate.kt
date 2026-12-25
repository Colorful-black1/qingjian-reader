package io.legado.app.help.update

import io.legado.app.help.coroutine.Coroutine
import kotlinx.coroutines.CoroutineScope

object AppUpdate {

    val gitHubUpdate: AppUpdateInterface by lazy {
        AppUpdateGitHub
    }

    fun isIgnoredVersion(versionName: String, ignoredVersion: String?): Boolean =
        versionName == ignoredVersion

    data class UpdateInfo(
        val versionName: String,
        val updateLog: String,
        val downloadUrl: String,
        val fileName: String,
        val size: Long = 0L,
        val createdAt: Long = 0L,
        val htmlUrl: String = ""
    )

    interface AppUpdateInterface {
        fun check(scope: CoroutineScope): Coroutine<UpdateInfo>
    }

}
