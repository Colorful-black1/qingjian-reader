package io.legado.app.ui.about

import androidx.fragment.app.Fragment
import androidx.lifecycle.lifecycleScope
import io.legado.app.R
import io.legado.app.exception.NoStackTraceException
import io.legado.app.help.config.LocalConfig
import io.legado.app.help.update.AppUpdate
import io.legado.app.ui.widget.dialog.WaitDialog
import io.legado.app.utils.showDialogFragment
import io.legado.app.utils.toastOnUi

/**
 * 手动检查更新。
 */
fun Fragment.checkAppUpdate() {
    val context = context ?: return
    val waitDialog = WaitDialog(context)
    waitDialog.show()
    AppUpdate.gitHubUpdate.check(lifecycleScope)
        .onSuccess { updateInfo ->
            LocalConfig.lastCheckUpdate = System.currentTimeMillis()
            waitDialog.dismiss()
            if (!isAdded || childFragmentManager.isStateSaved) return@onSuccess
            if (childFragmentManager.findFragmentByTag(UpdateDialog::class.java.simpleName) != null) {
                return@onSuccess
            }
            showDialogFragment(UpdateDialog(updateInfo))
        }
        .onError { error ->
            waitDialog.dismiss()
            val message = when (error) {
                is NoStackTraceException -> error.localizedMessage
                else -> null
            }
            toastOnUi(message ?: getString(R.string.check_update_failed))
        }
        .onFinally {
            if (waitDialog.isShowing) waitDialog.dismiss()
        }
}
