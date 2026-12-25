package io.legado.app.ui.settings

import android.os.Bundle
import io.legado.app.R
import io.legado.app.base.BaseActivity
import io.legado.app.databinding.ActivitySettingsBinding
import io.legado.app.utils.viewbindingdelegate.viewBinding

/**
 * 设置（青简）：承载 Legado 原 pref_main 设置项
 */
class SettingsActivity : BaseActivity<ActivitySettingsBinding>() {

    override val binding by viewBinding(ActivitySettingsBinding::inflate)

    override fun onActivityCreated(savedInstanceState: Bundle?) {
        val tag = "settingsFragment"
        var fragment = supportFragmentManager.findFragmentByTag(tag)
        if (fragment == null) fragment = SettingsFragment()
        supportFragmentManager.beginTransaction()
            .replace(R.id.fl_settings, fragment, tag)
            .commit()
    }
}
