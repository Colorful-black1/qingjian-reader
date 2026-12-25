package io.legado.app.ui.settings

import android.os.Bundle
import androidx.preference.Preference
import io.legado.app.R
import io.legado.app.constant.EventBus
import io.legado.app.constant.PreferKey
import io.legado.app.help.config.ThemeConfig
import io.legado.app.lib.prefs.NameListPreference
import io.legado.app.lib.prefs.SwitchPreference
import io.legado.app.lib.prefs.fragment.PreferenceFragment
import io.legado.app.service.McpService
import io.legado.app.service.WebService
import io.legado.app.ui.about.AboutActivity
import io.legado.app.ui.about.ReadRecordActivity
import io.legado.app.ui.autoTask.AutoTaskActivity
import io.legado.app.ui.book.bookmark.AllBookmarkActivity
import io.legado.app.ui.book.source.manage.BookSourceActivity
import io.legado.app.ui.book.toc.rule.TxtTocRuleActivity
import io.legado.app.ui.config.ConfigActivity
import io.legado.app.ui.config.ConfigTag
import io.legado.app.ui.dict.rule.DictRuleActivity
import io.legado.app.ui.file.FileManageActivity
import io.legado.app.ui.replace.ReplaceRuleActivity
import io.legado.app.utils.observeEventSticky
import io.legado.app.utils.putPrefBoolean
import io.legado.app.utils.startActivity

/**
 * 设置页（沿用 Legado 原生设置能力）
 */
class SettingsFragment : PreferenceFragment() {

    override fun onCreatePreferences(savedInstanceState: Bundle?, rootKey: String?) {
        putPrefBoolean(PreferKey.webService, WebService.isRun)
        putPrefBoolean(PreferKey.mcpService, McpService.isRun)
        addPreferencesFromResource(R.xml.pref_main)
        findPreference<Preference>("myMore")?.isVisible = false

        findPreference<SwitchPreference>(PreferKey.webService)?.let { web ->
            web.setOnPreferenceChangeListener { _, enabled ->
                val context = requireContext()
                if (enabled == true) WebService.start(context) else WebService.stop(context)
                true
            }
        }
        observeEventSticky<String>(EventBus.WEB_SERVICE) {
            findPreference<SwitchPreference>(PreferKey.webService)?.let {
                it.isChecked = WebService.isRun
                it.summary = if (WebService.isRun) {
                    WebService.hostAddress
                } else {
                    getString(R.string.web_service_desc)
                }
            }
        }

        findPreference<SwitchPreference>(PreferKey.mcpService)?.let {
            it.setOnPreferenceChangeListener { _, enabled ->
                val context = requireContext()
                if (enabled == true) McpService.start(context) else McpService.stop(context)
                true
            }
            it.isChecked = McpService.isRun
            it.summary = if (McpService.isRun) {
                McpService.hostAddress
            } else {
                getString(R.string.mcp_service_desc)
            }
        }
        observeEventSticky<String>(EventBus.MCP_SERVICE) {
            findPreference<SwitchPreference>(PreferKey.mcpService)?.let {
                it.isChecked = McpService.isRun
                it.summary = if (McpService.isRun) {
                    McpService.hostAddress
                } else {
                    getString(R.string.mcp_service_desc)
                }
            }
        }

        findPreference<NameListPreference>(PreferKey.themeMode)?.let {
            it.setOnPreferenceChangeListener { _, _ ->
                view?.post { ThemeConfig.applyDayNight(requireContext()) }
                true
            }
        }
    }

    override fun onPreferenceTreeClick(preference: Preference): Boolean {
        when (preference.key) {
            "bookSourceManage" -> startActivity<BookSourceActivity>()
            "autoTaskManage" -> startActivity<AutoTaskActivity>()
            "replaceManage" -> startActivity<ReplaceRuleActivity>()
            "dictRuleManage" -> startActivity<DictRuleActivity>()
            "txtTocRuleManage" -> startActivity<TxtTocRuleActivity>()
            "bookmark" -> startActivity<AllBookmarkActivity>()
            "setting" -> startActivity<ConfigActivity> {
                putExtra("configTag", ConfigTag.OTHER_CONFIG)
            }
            "web_dav_setting" -> startActivity<ConfigActivity> {
                putExtra("configTag", ConfigTag.BACKUP_CONFIG)
            }
            "theme_setting" -> startActivity<ConfigActivity> {
                putExtra("configTag", ConfigTag.THEME_CONFIG)
            }
            "fileManage" -> startActivity<FileManageActivity>()
            "readRecord" -> startActivity<ReadRecordActivity>()
            "about" -> startActivity<AboutActivity>()
            "exit" -> requireActivity().finish()
        }
        return super.onPreferenceTreeClick(preference)
    }
}
