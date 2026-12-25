package io.legado.app.ui.main.home

import android.content.res.AssetManager
import android.os.Bundle
import android.view.View
import androidx.core.content.ContextCompat
import androidx.core.view.isVisible
import androidx.core.view.updatePadding
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.GridLayoutManager
import androidx.recyclerview.widget.LinearLayoutManager
import io.legado.app.R
import io.legado.app.base.BaseFragment
import io.legado.app.data.appDb
import io.legado.app.databinding.FragmentHomeBinding
import io.legado.app.ui.book.explore.ExploreShowActivity
import io.legado.app.ui.book.info.BookInfoActivity
import io.legado.app.ui.book.search.SearchActivity
import io.legado.app.ui.main.MainFragmentInterface
import io.legado.app.utils.GSON
import io.legado.app.utils.startActivity
import io.legado.app.utils.statusBarHeight
import io.legado.app.utils.toastOnUi
import io.legado.app.utils.viewbindingdelegate.viewBinding
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * 书城首页（青简复刻）
 */
class HomeFragment() : BaseFragment(R.layout.fragment_home), MainFragmentInterface {

    constructor(position: Int) : this() {
        val bundle = Bundle()
        bundle.putInt("position", position)
        arguments = bundle
    }

    override val position: Int? get() = arguments?.getInt("position")

    private val binding by viewBinding(FragmentHomeBinding::bind)
    private val gridAdapter by lazy { HomeBookGridAdapter { openBook(it) } }
    private val hotAdapter by lazy { HomeBookRowAdapter { openBook(it) } }
    private val mustAdapter by lazy { HomeBookRowAdapter { openBook(it) } }
    private val tagAdapter by lazy { HomeTagAdapter { tag -> onTagSelected(tag) } }

    private val booksByGender = HashMap<String, List<HomeBook>>()
    private val tagsByGender = HashMap<String, List<String>>()
    private val rankBooks = HashMap<String, List<HomeBook>>()
    private var gender = "male"
    private var currentTag: String? = null
    private var batch = 0

    override fun onFragmentCreated(view: View, savedInstanceState: Bundle?) {
        binding.headerContent.updatePadding(top = requireContext().statusBarHeight)

        binding.rvHomeTags.layoutManager =
            LinearLayoutManager(requireContext(), LinearLayoutManager.HORIZONTAL, false)
        binding.rvHomeTags.adapter = tagAdapter
        binding.rvHomeBooks.layoutManager = GridLayoutManager(requireContext(), 3)
        binding.rvHomeBooks.adapter = gridAdapter
        binding.rvHomeBooks.isNestedScrollingEnabled = false
        binding.rvHotBooks.layoutManager =
            LinearLayoutManager(requireContext(), LinearLayoutManager.HORIZONTAL, false)
        binding.rvHotBooks.adapter = hotAdapter
        binding.rvMustBooks.layoutManager =
            LinearLayoutManager(requireContext(), LinearLayoutManager.HORIZONTAL, false)
        binding.rvMustBooks.adapter = mustAdapter

        binding.tvSegMale.setOnClickListener { switchGender("male") }
        binding.tvSegFemale.setOnClickListener { switchGender("female") }
        binding.layoutSearch.setOnClickListener { SearchActivity.start(requireContext(), null) }
        binding.llChangeBatch.setOnClickListener { changeBatch() }
        binding.tvHotMore.setOnClickListener {
            openMore(HomeRanking.SECTION_HOT, R.string.home_hot_recommend)
        }
        binding.tvMustMore.setOnClickListener {
            openMore(HomeRanking.SECTION_MUST, R.string.home_must_read)
        }

        upSeg()
        loadData()
    }

    private fun loadData() {
        val assets = requireContext().applicationContext.assets
        viewLifecycleOwner.lifecycleScope.launch {
            val result = withContext(Dispatchers.IO) {
                runCatching {
                    booksByGender["male"] = readBooks(assets, "home/books_male.json")
                    booksByGender["female"] = readBooks(assets, "home/books_female.json")
                    tagsByGender["male"] = readTags(assets, "home/tags_male.json")
                    tagsByGender["female"] = readTags(assets, "home/tags_female.json")
                    HomeRanking.cachedEntries()
                }
            }
            result.onSuccess { entries ->
                applyRankEntries(entries)
                upTags()
                upBooks()
                refreshRankings()
            }.onFailure {
                toastOnUi("书城数据加载失败")
            }
        }
    }

    private fun applyRankEntries(entries: Map<String, HomeRanking.Entry>) {
        rankBooks.clear()
        entries.forEach { (key, entry) ->
            val books = entry.toHomeBooks()
            if (books.isNotEmpty()) rankBooks[key] = books
        }
    }

    private fun readBooks(assets: AssetManager, path: String): List<HomeBook> {
        val text = assets.open(path).bufferedReader().use { it.readText() }
        return GSON.fromJson(text, Array<HomeBook>::class.java)?.toList() ?: emptyList()
    }

    private fun readTags(assets: AssetManager, path: String): List<String> {
        val text = assets.open(path).bufferedReader().use { it.readText() }
        return GSON.fromJson(text, Array<String>::class.java)?.toList() ?: emptyList()
    }

    private fun filteredBooks(): List<HomeBook> {
        val list = booksByGender[gender] ?: return emptyList()
        val tag = currentTag ?: return list
        return list.filter { it.tag == tag }
    }

    private fun upTags() {
        tagAdapter.submit(tagsByGender[gender] ?: emptyList())
        currentTag = null
        batch = 0
    }

    private fun upBooks() {
        val filtered = filteredBooks()
        val pages = (filtered.size + PAGE_SIZE - 1) / PAGE_SIZE
        if (pages <= 0 || batch >= pages) batch = 0
        val grid = if (filtered.isEmpty()) {
            emptyList()
        } else {
            filtered.drop(batch * PAGE_SIZE).take(PAGE_SIZE)
        }
        gridAdapter.submit(grid)
        binding.tvEmptyBooks.isVisible = filtered.isEmpty()
        binding.rvHomeBooks.isVisible = filtered.isNotEmpty()

        val all = booksByGender[gender] ?: emptyList()
        val hot = rankBooks[HomeRanking.key(gender, HomeRanking.SECTION_HOT)]
            ?.takeIf { it.isNotEmpty() } ?: all.take(8)
        val must = rankBooks[HomeRanking.key(gender, HomeRanking.SECTION_MUST)]
            ?.takeIf { it.isNotEmpty() } ?: all.drop(8).take(8)
        hotAdapter.submit(hot.take(8))
        mustAdapter.submit(must.take(8))
    }

    private fun refreshRankings() {
        val requestGender = gender
        for (section in listOf(HomeRanking.SECTION_HOT, HomeRanking.SECTION_MUST)) {
            val key = HomeRanking.key(requestGender, section)
            if (!HomeRanking.isStale(HomeRanking.getEntry(key))) continue
            viewLifecycleOwner.lifecycleScope.launch {
                val entry = withContext(Dispatchers.IO) {
                    HomeRanking.refresh(requestGender, section)
                } ?: return@launch
                val books = entry.toHomeBooks()
                if (books.isEmpty()) return@launch
                rankBooks[key] = books
                if (gender == requestGender) upBooks()
            }
        }
    }

    private fun upSeg() {
        val isMale = gender == "male"
        val context = requireContext()
        binding.tvSegMale.setBackgroundResource(
            if (isMale) R.drawable.bg_seg_left_on else R.drawable.bg_seg_left_off
        )
        binding.tvSegFemale.setBackgroundResource(
            if (isMale) R.drawable.bg_seg_right_off else R.drawable.bg_seg_right_on
        )
        binding.tvSegMale.setTextColor(
            ContextCompat.getColor(
                context,
                if (isMale) R.color.qj_selected_text else R.color.qj_gold_deep
            )
        )
        binding.tvSegFemale.setTextColor(
            ContextCompat.getColor(
                context,
                if (isMale) R.color.qj_gold_deep else R.color.qj_selected_text
            )
        )
    }

    private fun switchGender(newGender: String) {
        if (gender == newGender) return
        gender = newGender
        currentTag = null
        batch = 0
        upSeg()
        upTags()
        upBooks()
        refreshRankings()
    }

    private fun onTagSelected(tag: String?) {
        currentTag = tag
        batch = 0
        upBooks()
    }

    private fun changeBatch() {
        val filtered = filteredBooks()
        val pages = (filtered.size + PAGE_SIZE - 1) / PAGE_SIZE
        if (pages <= 1) {
            toastOnUi("没有更多推荐了")
            return
        }
        batch = (batch + 1) % pages
        upBooks()
    }

    private fun openBook(book: HomeBook) {
        if (book.bookUrl.isBlank() || book.origin.isBlank()) {
            SearchActivity.start(requireContext(), book.title)
            return
        }
        viewLifecycleOwner.lifecycleScope.launch {
            val opened = withContext(Dispatchers.IO) {
                runCatching {
                    if (!appDb.bookSourceDao.has(book.origin)) {
                        false
                    } else {
                        appDb.searchBookDao.insert(book.toSearchBook())
                        true
                    }
                }.getOrDefault(false)
            }
            if (!opened) {
                SearchActivity.start(requireContext(), book.title)
                return@launch
            }
            startActivity<BookInfoActivity> {
                putExtra("name", book.title)
                putExtra("author", book.author)
                putExtra("bookUrl", book.bookUrl)
            }
        }
    }

    private fun openMore(section: String, titleRes: Int) {
        val requestGender = gender
        viewLifecycleOwner.lifecycleScope.launch {
            val target = withContext(Dispatchers.IO) {
                HomeRanking.resolveMoreTarget(requestGender, section)
            }
            if (target == null) {
                SearchActivity.start(requireContext(), null)
                return@launch
            }
            startActivity<ExploreShowActivity> {
                putExtra("exploreName", getString(titleRes))
                putExtra("sourceUrl", target.sourceUrl)
                putExtra("exploreUrl", target.url)
            }
        }
    }

    fun scrollToTop() {
        binding.nsHome.smoothScrollTo(0, 0)
    }

    companion object {
        private const val PAGE_SIZE = 6
    }
}
