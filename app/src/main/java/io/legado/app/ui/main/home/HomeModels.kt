package io.legado.app.ui.main.home

import androidx.annotation.Keep

@Keep
data class HomeBook(
    val title: String = "",
    val author: String = "",
    val tag: String = "",
    val desc: String = "",
    val cover: String = "",
    // 排行榜书籍用于直接打开详情页，内置静态数据为空时仍走搜索
    val bookUrl: String = "",
    val origin: String = "",
    val originName: String = "",
    val intro: String = "",
    val kind: String = "",
    val wordCount: String = "",
    val latestChapter: String = ""
)
