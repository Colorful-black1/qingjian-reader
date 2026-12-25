package io.legado.app.ui.main.home

import androidx.annotation.Keep
import io.legado.app.data.appDb
import io.legado.app.data.entities.BookSource
import io.legado.app.data.entities.SearchBook
import io.legado.app.model.webBook.WebBook
import io.legado.app.utils.GSON
import io.legado.app.utils.printOnDebug
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import splitties.init.appCtx
import java.io.File

/**
 * 首页排行榜：按 男/女频道 × 热门/必读 拉取书源榜单并本地缓存 12 小时。
 * 刷新失败时保留上一次成功缓存，供离线时展示断联前最新榜单。
 */
object HomeRanking {

    const val SECTION_HOT = "hot"
    const val SECTION_MUST = "must"
    const val GENDER_MALE = "male"
    const val GENDER_FEMALE = "female"

    const val REFRESH_INTERVAL_MS = 12L * 60 * 60 * 1000
    private const val CACHE_FILE_NAME = "qingjian_home_rank.json"

    @Keep
    private data class RankSpec(
        val sourceUrl: String,
        val url: String,
    )

    @Keep
    data class RankTarget(
        val sourceUrl: String,
        val url: String,
    )

    @Keep
    data class Cache(
        val entries: Map<String, Entry>? = null,
    )

    @Keep
    data class Entry(
        val updatedAt: Long = 0L,
        val sourceUrl: String = "",
        val sourceName: String = "",
        val url: String = "",
        val books: List<RankBook> = emptyList(),
    )

    @Keep
    data class RankBook(
        val name: String = "",
        val author: String = "",
        val coverUrl: String = "",
        val intro: String = "",
        val kind: String = "",
        val wordCount: String = "",
        val lastChapter: String = "",
        val bookUrl: String = "",
        val origin: String = "",
        val originName: String = "",
    )

    private val specs: Map<String, List<RankSpec>> = mapOf(
        key(GENDER_MALE, SECTION_HOT) to listOf(
            RankSpec(
                sourceUrl = "https://bookshelf.html5.qq.com",
                url = "/qbread/api/rank/list?groupid=1505&start={{page}}&count=20&sub=",
            ),
            RankSpec(
                sourceUrl = "https://pre-api.tuishujun.com",
                url = "https://pre-api.tuishujun.com/api/listBookRank?rank_type=new_book&first_type_id=1&second_type_id=0&page={{page}}&pageSize=10",
            ),
        ),
        key(GENDER_FEMALE, SECTION_HOT) to listOf(
            RankSpec(
                sourceUrl = "https://bookshelf.html5.qq.com",
                url = "/qbread/api/rank/list?groupid=1524&start={{page}}&count=20&sub=",
            ),
            RankSpec(
                sourceUrl = "https://pre-api.tuishujun.com",
                url = "https://pre-api.tuishujun.com/api/listBookRank?rank_type=new_book&first_type_id=2&second_type_id=0&page={{page}}&pageSize=10",
            ),
        ),
        key(GENDER_MALE, SECTION_MUST) to listOf(
            RankSpec(
                sourceUrl = "https://bookshelf.html5.qq.com",
                url = "/qbread/api/rank/list?groupid=1501&start={{page}}&count=20&sub=",
            ),
            RankSpec(
                sourceUrl = "https://pre-api.tuishujun.com",
                url = "https://pre-api.tuishujun.com/api/listBookRank?rank_type=new_book&first_type_id=1&second_type_id=0&page={{page}}&pageSize=10",
            ),
        ),
        key(GENDER_FEMALE, SECTION_MUST) to listOf(
            RankSpec(
                sourceUrl = "https://bookshelf.html5.qq.com",
                url = "/qbread/api/rank/list?groupid=1523&start={{page}}&count=20&sub=",
            ),
            RankSpec(
                sourceUrl = "https://pre-api.tuishujun.com",
                url = "https://pre-api.tuishujun.com/api/listBookRank?rank_type=new_book&first_type_id=2&second_type_id=0&page={{page}}&pageSize=10",
            ),
        ),
    )

    private val cacheFile by lazy { File(appCtx.filesDir, CACHE_FILE_NAME) }
    private var loaded = false
    private var cache = Cache()

    fun key(gender: String, section: String): String = "${gender}_${section}"

    @Synchronized
    fun cachedEntries(): Map<String, Entry> = ensureLoaded().entries.orEmpty()

    @Synchronized
    fun getEntry(key: String): Entry? = ensureLoaded().entries?.get(key)

    fun isStale(entry: Entry?, now: Long = System.currentTimeMillis()): Boolean {
        if (entry == null || entry.books.isEmpty() || entry.updatedAt <= 0L) return true
        // 系统时间被调早时按过期处理，避免长期不刷新
        if (entry.updatedAt > now + 5 * 60 * 1000L) return true
        return now - entry.updatedAt >= REFRESH_INTERVAL_MS
    }

    /**
     * 依次尝试主源、备源；成功后写入缓存并返回，全部失败返回 null（调用方保留旧缓存）。
     */
    suspend fun refresh(gender: String, section: String, force: Boolean = false): Entry? {
        val entryKey = key(gender, section)
        val current = getEntry(entryKey)
        if (!force && !isStale(current)) return current
        val candidates = specs[entryKey].orEmpty()
        for (spec in candidates) {
            val source = withContext(Dispatchers.IO) {
                runCatching { appDb.bookSourceDao.getBookSource(spec.sourceUrl) }.getOrNull()
            } ?: continue
            if (!source.enabled) continue
            val searchBooks = withContext(Dispatchers.IO) {
                runCatching { WebBook.exploreBookAwait(source, spec.url, 1) }
                    .onFailure { it.printOnDebug() }
                    .getOrNull()
            } ?: continue
            val books = searchBooks.mapNotNull { it.toRankBook(source) }
                .filter { it.name.isNotBlank() && it.bookUrl.isNotBlank() }
                .distinctBy { it.bookUrl }
            if (books.isEmpty()) continue
            val entry = Entry(
                updatedAt = System.currentTimeMillis(),
                sourceUrl = spec.sourceUrl,
                sourceName = source.bookSourceName,
                url = spec.url,
                books = books,
            )
            putEntry(entryKey, entry)
            return entry
        }
        return null
    }

    /**
     * 解析「更多」页应打开的榜单入口；优先使用上次成功抓取的源。
     */
    fun resolveMoreTarget(gender: String, section: String): RankTarget? {
        val entryKey = key(gender, section)
        val candidates = ArrayList<RankTarget>()
        getEntry(entryKey)?.let { entry ->
            if (entry.sourceUrl.isNotBlank() && entry.url.isNotBlank()) {
                candidates.add(RankTarget(entry.sourceUrl, entry.url))
            }
        }
        specs[entryKey].orEmpty().forEach {
            candidates.add(RankTarget(it.sourceUrl, it.url))
        }
        for (candidate in candidates) {
            val source = runCatching {
                appDb.bookSourceDao.getBookSource(candidate.sourceUrl)
            }.getOrNull()
            if (source != null && source.enabled) return candidate
        }
        return null
    }

    @Synchronized
    private fun ensureLoaded(): Cache {
        if (!loaded) {
            loaded = true
            val file = cacheFile
            if (file.exists()) {
                cache = runCatching {
                    GSON.fromJson(file.readText(Charsets.UTF_8), Cache::class.java)
                }.getOrNull() ?: Cache()
            }
        }
        return cache
    }

    @Synchronized
    private fun putEntry(key: String, entry: Entry) {
        val current = ensureLoaded()
        val map = LinkedHashMap(current.entries.orEmpty())
        map[key] = entry
        val updated = Cache(map)
        cache = updated
        runCatching {
            val tmp = File(cacheFile.parentFile, cacheFile.name + ".tmp")
            tmp.writeText(GSON.toJson(updated), Charsets.UTF_8)
            if (!tmp.renameTo(cacheFile)) {
                cacheFile.writeText(GSON.toJson(updated), Charsets.UTF_8)
                tmp.delete()
            }
        }.onFailure {
            it.printOnDebug()
        }
    }

    private fun SearchBook.toRankBook(source: BookSource): RankBook? {
        if (bookUrl.isBlank()) return null
        return RankBook(
            name = name,
            author = author.trim().removePrefix("@").trim(),
            coverUrl = coverUrl.orEmpty(),
            intro = intro.orEmpty(),
            kind = kind.orEmpty(),
            wordCount = wordCount.orEmpty(),
            lastChapter = latestChapterTitle.orEmpty(),
            bookUrl = bookUrl,
            origin = origin.ifBlank { source.bookSourceUrl },
            originName = originName.ifBlank { source.bookSourceName },
        )
    }
}

internal fun formatRankTag(kind: String): String =
    kind.split('\n', ',')
        .map { it.trim() }
        .filter { it.isNotEmpty() }
        .take(2)
        .joinToString(" · ")

internal fun HomeRanking.Entry.toHomeBooks(): List<HomeBook> = books.map { book ->
    HomeBook(
        title = book.name,
        author = book.author,
        tag = formatRankTag(book.kind),
        desc = book.intro,
        cover = book.coverUrl,
        bookUrl = book.bookUrl,
        origin = book.origin,
        originName = book.originName,
        intro = book.intro,
        kind = book.kind,
        wordCount = book.wordCount,
        latestChapter = book.lastChapter,
    )
}

internal fun HomeBook.toSearchBook(): SearchBook = SearchBook(
    bookUrl = bookUrl,
    origin = origin,
    originName = originName.ifBlank { origin },
    name = title,
    author = author,
    kind = kind.ifBlank { tag }.ifBlank { null },
    coverUrl = cover.ifBlank { null },
    intro = intro.ifBlank { desc }.ifBlank { null },
    wordCount = wordCount.ifBlank { null },
    latestChapterTitle = latestChapter.ifBlank { null },
)
