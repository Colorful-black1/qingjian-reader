package io.legado.app.ui.main.home

import android.view.LayoutInflater
import android.view.ViewGroup
import android.widget.ImageView
import androidx.core.content.ContextCompat
import androidx.recyclerview.widget.RecyclerView
import com.bumptech.glide.load.resource.bitmap.CenterCrop
import com.bumptech.glide.load.resource.bitmap.RoundedCorners
import io.legado.app.R
import io.legado.app.databinding.ItemHomeBookBinding
import io.legado.app.databinding.ItemHomeBookHBinding
import io.legado.app.databinding.ItemHomeTagBinding
import io.legado.app.help.glide.ImageLoader
import io.legado.app.utils.dpToPx

private fun loadHomeCover(image: ImageView, url: String) {
    ImageLoader.load(image.context, url)
        .placeholder(R.drawable.image_cover_default)
        .error(R.drawable.image_cover_default)
        .transform(CenterCrop(), RoundedCorners(4.dpToPx()))
        .into(image)
}

class HomeBookGridAdapter(private val onClick: (HomeBook) -> Unit) :
    RecyclerView.Adapter<HomeBookGridAdapter.VH>() {

    private var items: List<HomeBook> = emptyList()

    fun submit(list: List<HomeBook>) {
        items = list
        notifyDataSetChanged()
    }

    override fun getItemCount(): Int = items.size

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): VH {
        val binding = ItemHomeBookBinding.inflate(
            LayoutInflater.from(parent.context), parent, false
        )
        return VH(binding)
    }

    override fun onBindViewHolder(holder: VH, position: Int) {
        val book = items[position]
        holder.binding.tvTitle.text = book.title
        holder.binding.tvTag.text = "标签：" + book.tag.ifBlank { "其他" }
        holder.binding.tvAuthor.text = "作者：" + book.author.ifBlank { "佚名" }
        loadHomeCover(holder.binding.ivCover, book.cover)
        holder.binding.root.setOnClickListener { onClick(book) }
    }

    class VH(val binding: ItemHomeBookBinding) : RecyclerView.ViewHolder(binding.root)
}

class HomeBookRowAdapter(private val onClick: (HomeBook) -> Unit) :
    RecyclerView.Adapter<HomeBookRowAdapter.VH>() {

    private var items: List<HomeBook> = emptyList()

    fun submit(list: List<HomeBook>) {
        items = list
        notifyDataSetChanged()
    }

    override fun getItemCount(): Int = items.size

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): VH {
        val binding = ItemHomeBookHBinding.inflate(
            LayoutInflater.from(parent.context), parent, false
        )
        return VH(binding)
    }

    override fun onBindViewHolder(holder: VH, position: Int) {
        val book = items[position]
        holder.binding.tvTitle.text = book.title
        holder.binding.tvAuthor.text = book.author.ifBlank { "佚名" }
        loadHomeCover(holder.binding.ivCover, book.cover)
        holder.binding.root.setOnClickListener { onClick(book) }
    }

    class VH(val binding: ItemHomeBookHBinding) : RecyclerView.ViewHolder(binding.root)
}

class HomeTagAdapter(private val onClick: (String?) -> Unit) :
    RecyclerView.Adapter<HomeTagAdapter.VH>() {

    private var tags: List<String> = listOf(ALL_TAG)
    private var selected = 0

    fun submit(list: List<String>) {
        tags = listOf(ALL_TAG) + list
        selected = 0
        notifyDataSetChanged()
    }

    override fun getItemCount(): Int = tags.size

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): VH {
        val binding = ItemHomeTagBinding.inflate(
            LayoutInflater.from(parent.context), parent, false
        )
        return VH(binding)
    }

    override fun onBindViewHolder(holder: VH, position: Int) {
        val tv = holder.binding.tvTag
        val context = tv.context
        val isSelected = position == selected
        tv.text = tags[position]
        tv.setBackgroundResource(
            if (isSelected) R.drawable.bg_home_tag_on else R.drawable.bg_home_tag_off
        )
        tv.setTextColor(
            ContextCompat.getColor(
                context,
                if (isSelected) R.color.qj_selected_text else R.color.qj_text_secondary
            )
        )
        tv.setOnClickListener {
            if (selected != position) {
                val old = selected
                selected = position
                notifyItemChanged(old)
                notifyItemChanged(position)
            }
            onClick(if (position == 0) null else tags[position])
        }
    }

    class VH(val binding: ItemHomeTagBinding) : RecyclerView.ViewHolder(binding.root)

    companion object {
        const val ALL_TAG = "全部"
    }
}
