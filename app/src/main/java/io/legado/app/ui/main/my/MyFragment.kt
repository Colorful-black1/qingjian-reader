package io.legado.app.ui.main.my

import android.os.Bundle
import android.view.View
import androidx.core.view.updatePadding
import androidx.lifecycle.lifecycleScope
import io.legado.app.BuildConfig
import io.legado.app.R
import io.legado.app.base.BaseFragment
import io.legado.app.databinding.FragmentMyBinding
import io.legado.app.help.config.AppConfig
import io.legado.app.help.config.ThemeConfig
import io.legado.app.lib.dialogs.alert
import io.legado.app.ui.about.ReadRecordActivity
import io.legado.app.ui.about.checkAppUpdate
import io.legado.app.ui.book.bookmark.AllBookmarkActivity
import io.legado.app.ui.book.source.manage.BookSourceActivity
import io.legado.app.ui.config.ConfigActivity
import io.legado.app.ui.config.ConfigTag
import io.legado.app.ui.main.MainFragmentInterface
import io.legado.app.ui.settings.SettingsActivity
import io.legado.app.utils.dpToPx
import io.legado.app.utils.share
import io.legado.app.utils.startActivity
import io.legado.app.utils.statusBarHeight
import io.legado.app.utils.toastOnUi
import io.legado.app.utils.viewbindingdelegate.viewBinding
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.util.Locale

/**
 * 我的（青简）
 */
class MyFragment() : BaseFragment(R.layout.fragment_my), MainFragmentInterface {

    constructor(position: Int) : this() {
        val bundle = Bundle()
        bundle.putInt("position", position)
        arguments = bundle
    }

    override val position: Int? get() = arguments?.getInt("position")

    private val binding by viewBinding(FragmentMyBinding::bind)
    private var updatingSwitch = false

    override fun onFragmentCreated(view: View, savedInstanceState: Bundle?) {
        binding.myContent.updatePadding(top = requireContext().statusBarHeight + 6.dpToPx())

        binding.btnSettings.setOnClickListener { startActivity<SettingsActivity>() }
        binding.llBookmark.setOnClickListener { startActivity<AllBookmarkActivity>() }
        binding.llRecord.setOnClickListener { startActivity<ReadRecordActivity>() }
        binding.llSource.setOnClickListener { startActivity<BookSourceActivity>() }
        binding.llBackup.setOnClickListener {
            startActivity<ConfigActivity> {
                putExtra("configTag", ConfigTag.BACKUP_CONFIG)
            }
        }
        binding.llClearCache.setOnClickListener { confirmClearCache() }
        binding.tvVersion.text = getString(R.string.version_name, BuildConfig.VERSION_NAME)
        binding.llCheckUpdate.setOnClickListener { checkAppUpdate() }
        binding.llDarkMode.setOnClickListener { binding.swDark.toggle() }
        binding.llShare.setOnClickListener {
            requireContext().share(
                getString(R.string.app_share_description),
                getString(R.string.app_name)
            )
        }
        updateDarkSwitch()
    }

    override fun onViewStateRestored(savedInstanceState: Bundle?) {
        super.onViewStateRestored(savedInstanceState)
        // 视图状态恢复可能会改写开关状态，监听需在恢复完成后注册，避免误把主题切回旧状态。
        binding.swDark.setOnCheckedChangeListener { _, isChecked ->
            if (updatingSwitch) return@setOnCheckedChangeListener
            AppConfig.isNightTheme = isChecked
            ThemeConfig.applyDayNight(requireContext())
        }
        updateDarkSwitch()
    }

    override fun onResume() {
        super.onResume()
        if (view != null) {
            updateDarkSwitch()
            updateCacheSize()
        }
    }

    private fun updateDarkSwitch() {
        updatingSwitch = true
        binding.swDark.isChecked = AppConfig.isNightTheme
        updatingSwitch = false
    }

    private fun updateCacheSize() {
        val context = requireContext()
        viewLifecycleOwner.lifecycleScope.launch {
            val size = withContext(Dispatchers.IO) { cacheSizeBytes(context) }
            binding.tvCacheSize.text = formatSize(size)
        }
    }

    private fun cacheSizeBytes(context: android.content.Context): Long {
        val dirs = listOfNotNull(
            context.cacheDir,
            context.externalCacheDir,
            context.codeCacheDir
        )
        var total = 0L
        dirs.forEach { dir ->
            runCatching {
                if (dir.exists()) {
                    dir.walkTopDown().forEach { file ->
                        if (file.isFile) total += file.length()
                    }
                }
            }
        }
        return total
    }

    private fun formatSize(bytes: Long): String {
        return when {
            bytes <= 0 -> "0 B"
            bytes < 1024 -> "$bytes B"
            bytes < 1024 * 1024 -> String.format(Locale.US, "%.1f KB", bytes / 1024.0)
            else -> String.format(Locale.US, "%.1f MB", bytes / (1024.0 * 1024.0))
        }
    }

    private fun clearCacheDirs() {
        val context = requireContext()
        listOfNotNull(context.cacheDir, context.externalCacheDir, context.codeCacheDir).forEach { dir ->
            runCatching {
                dir.listFiles()?.forEach { it.deleteRecursively() }
            }
        }
    }

    private fun confirmClearCache() {
        alert(R.string.clear_cache, R.string.my_cache_confirm) {
            positiveButton(R.string.ok) {
                viewLifecycleOwner.lifecycleScope.launch {
                    withContext(Dispatchers.IO) { clearCacheDirs() }
                    updateCacheSize()
                    toastOnUi(R.string.my_cache_cleared)
                }
            }
            negativeButton(R.string.cancel) {}
        }
    }
}
