package com.teaspill.app.data

import com.teaspill.app.model.Category
import com.teaspill.app.model.ChatThread
import com.teaspill.app.model.College
import com.teaspill.app.model.Comment
import com.teaspill.app.model.Spill
import com.teaspill.app.model.UserProfile
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.util.UUID

class SpillRepository {
  private val _spills = MutableStateFlow<List<Spill>>(initialSpills())
  val spills: StateFlow<List<Spill>> = _spills.asStateFlow()

  private val _user = MutableStateFlow(UserProfile())
  val user: StateFlow<UserProfile> = _user.asStateFlow()

  val categories = listOf(
    Category("all", "✨", "All"),
    Category("crush", "💘", "Crush & Dating"),
    Category("hostel", "🏠", "Hostel Life"),
    Category("professor", "👨‍🏫", "Professors"),
    Category("exam", "📝", "Exams & Grades"),
    Category("placement", "💼", "Placements"),
    Category("canteen", "🍛", "Canteen & Food"),
    Category("festival", "🎉", "Festivals"),
    Category("confession", "💌", "Confessions"),
    Category("hacks", "💡", "Hacks & Tips"),
    Category("memes", "😂", "Memes"),
    Category("rant", "😤", "Rants"),
    Category("wholesome", "🥰", "Wholesome")
  )

  val dailyChallenge = "What's the most unbelievable thing that happened in your college this week? 🍵"

  val colleges = listOf(
    College("vit", "VIT Vellore", "Vellore", "Tamil Nadu", "🏫", true, 1420, "32k+"),
    College("iitb", "IIT Bombay", "Mumbai", "Maharashtra", "🏛️", true, 980, "11k+"),
    College("du", "Delhi University (DU)", "New Delhi", "Delhi", "📚", true, 845, "130k+"),
    College("iitd", "IIT Delhi", "New Delhi", "Delhi", "🏛️", true, 730, "10k+"),
    College("bits", "BITS Pilani", "Pilani", "Rajasthan", "⚡", true, 610, "9k+"),
    College("dtu", "DTU Delhi", "New Delhi", "Delhi", "🎓", true, 490, "14k+"),
    College("srm", "SRM University", "Chennai", "Tamil Nadu", "🏫", true, 410, "20k+"),
    College("nsut", "NSUT Delhi", "New Delhi", "Delhi", "🎓", true, 380, "12k+"),
    College("manipal", "Manipal University", "Manipal", "Karnataka", "🏫", true, 310, "18k+")
  )

  val chatThreads = listOf(
    ChatThread("c1", "VIT Whisper Hub 🍵", "🏫", "Hostel 3 mess food update: special dinner tonight!", "2m ago", 3, true),
    ChatThread("c2", "Night Owls Club 🦉", "🌙", "Kal library 4 baje tak open rahegi ya nahi?", "15m ago", 1, true),
    ChatThread("c3", "Anonymous Fox", "🦊", "Hey, saw your placement tea post! Can you DM company name?", "1h ago", 0, false),
    ChatThread("c4", "DU Campus Drama 🎭", "📚", "North Campus cafe debate is trending lol", "3h ago", 0, true)
  )

  fun toggleLike(spillId: String) {
    val current = _spills.value.toMutableList()
    val idx = current.indexOfFirst { it.id == spillId }
    if (idx != -1) {
      val item = current[idx]
      val nextLiked = !item.isLikedByMe
      val nextCount = if (nextLiked) item.reactionsCount + 1 else (item.reactionsCount - 1).coerceAtLeast(0)
      current[idx] = item.copy(isLikedByMe = nextLiked, reactionsCount = nextCount)
      _spills.value = current

      val delta = if (nextLiked) 1 else -1
      _user.value = _user.value.copy(karmaPoints = (_user.value.karmaPoints + delta).coerceAtLeast(0))
    }
  }

  fun toggleSave(spillId: String) {
    val current = _spills.value.toMutableList()
    val idx = current.indexOfFirst { it.id == spillId }
    if (idx != -1) {
      val item = current[idx]
      current[idx] = item.copy(isSavedByMe = !item.isSavedByMe)
      _spills.value = current
    }
  }

  fun addComment(spillId: String, text: String, alias: String = "Anon Student", emoji: String = "🦊") {
    if (text.isBlank()) return
    val current = _spills.value.toMutableList()
    val idx = current.indexOfFirst { it.id == spillId }
    if (idx != -1) {
      val item = current[idx]
      val newComment = Comment(
        id = UUID.randomUUID().toString(),
        spillId = spillId,
        alias = alias,
        aliasEmoji = emoji,
        body = text.trim(),
        timeAgo = "Just now",
        likes = 0,
        isLikedByMe = false
      )
      current[idx] = item.copy(comments = item.comments + newComment)
      _spills.value = current
      _user.value = _user.value.copy(karmaPoints = _user.value.karmaPoints + 2)
    }
  }

  fun toggleCommentLike(spillId: String, commentId: String) {
    val current = _spills.value.toMutableList()
    val spillIdx = current.indexOfFirst { it.id == spillId }
    if (spillIdx != -1) {
      val spill = current[spillIdx]
      val updated = spill.comments.map { c ->
        if (c.id == commentId) {
          val nextLiked = !c.isLikedByMe
          val nextLikes = if (nextLiked) c.likes + 1 else (c.likes - 1).coerceAtLeast(0)
          c.copy(isLikedByMe = nextLiked, likes = nextLikes)
        } else c
      }
      current[spillIdx] = spill.copy(comments = updated)
      _spills.value = current
    }
  }

  fun createSpill(title: String, body: String, categoryId: String, collegeName: String, selfDestruct: Boolean) {
    if (title.isBlank() || body.isBlank()) return
    val cat = categories.find { it.id == categoryId } ?: categories[1]
    val newSpill = Spill(
      id = UUID.randomUUID().toString(),
      title = title.trim(),
      body = body.trim(),
      categoryId = cat.id,
      categoryName = cat.name,
      categoryEmoji = cat.emoji,
      collegeName = collegeName,
      alias = _user.value.alias,
      aliasEmoji = _user.value.aliasEmoji,
      timeAgo = "Just now",
      tempLabel = "🔥 Fire",
      tempColorHex = 0xFFEF4444,
      selfDestruct = selfDestruct,
      reactionsCount = 1,
      isLikedByMe = true,
      comments = emptyList()
    )
    _spills.value = listOf(newSpill) + _spills.value
    _user.value = _user.value.copy(
      spillsCount = _user.value.spillsCount + 1,
      karmaPoints = _user.value.karmaPoints + 5
    )
  }

  private fun initialSpills(): List<Spill> {
    return listOf(
      Spill(
        id = "spill-1",
        title = "Caught Feelings During a Random Shift in SAC 👀",
        body = "An anonymous person kept dropping small kind gestures in shared spaces. A subtle inside joke started showing up in common chats every day. Then both sides pretended nothing happened and became extra formal. No names shared, but the tension was very real!",
        categoryId = "crush",
        categoryName = "Crush & Dating",
        categoryEmoji = "💘",
        collegeId = "vit",
        collegeName = "VIT Vellore",
        alias = "DeluluPanda",
        aliasEmoji = "🐼",
        timeAgo = "18m ago",
        tempLabel = "🔥 Fire",
        tempColorHex = 0xFFEF4444,
        reactionsCount = 168,
        isLikedByMe = false,
        comments = listOf(
          Comment(
            id = "c1",
            spillId = "spill-1",
            alias = "SipMaster",
            aliasEmoji = "☕",
            body = "Bhai SAC mein kaunsa wing? Asking for a friend 😂",
            timeAgo = "10m ago",
            likes = 24,
            isLikedByMe = true
          ),
          Comment(
            id = "c2",
            spillId = "spill-1",
            alias = "HostelWatcher",
            aliasEmoji = "🦉",
            body = "This sounds dramatic but 100% believable. Spill part 2 please!",
            timeAgo = "5m ago",
            likes = 9,
            isLikedByMe = false
          )
        )
      ),
      Spill(
        id = "spill-2",
        title = "Midnight Corridor talent contest triggered total chaos 🎸",
        body = "A normal night turned loud when someone started an acoustic guitar battle between 2nd and 3rd floor. Warden arrived with a stern face, listened for 2 minutes, laughed, and asked for one more Bollywood song before lights out!",
        categoryId = "hostel",
        categoryName = "Hostel Life",
        categoryEmoji = "🏠",
        collegeId = "iitb",
        collegeName = "IIT Bombay",
        alias = "ChaosGremlin",
        aliasEmoji = "👻",
        timeAgo = "1h ago",
        tempLabel = "🌶️ Hot",
        tempColorHex = 0xFFF97316,
        selfDestruct = true,
        reactionsCount = 312,
        isLikedByMe = true,
        comments = listOf(
          Comment(
            id = "c3",
            spillId = "spill-2",
            alias = "WingLeader",
            aliasEmoji = "🎸",
            body = "Warden sir rocks! Hostel 12 was shaking haha.",
            timeAgo = "30m ago",
            likes = 45,
            isLikedByMe = true
          )
        )
      ),
      Spill(
        id = "spill-3",
        title = "Secret tip for getting day-scholar cafeteria passes without queue 🍛",
        body = "Order on the token machine between 1:45 PM and 2:05 PM when the faculty batch finishes lunch. The counter switches fresh batches of chole bhature without any wait time!",
        categoryId = "hacks",
        categoryName = "Hacks & Tips",
        categoryEmoji = "💡",
        collegeId = "du",
        collegeName = "Delhi University",
        alias = "FoodNinja",
        aliasEmoji = "🐱",
        timeAgo = "3h ago",
        tempLabel = "☕ Warm",
        tempColorHex = 0xFFFBBF24,
        reactionsCount = 94,
        isLikedByMe = false,
        comments = emptyList()
      ),
      Spill(
        id = "spill-4",
        title = "Tier-1 Tech Company placement round question leak discussion 💼",
        body = "Day 1 shortlist was based mostly on the hidden system design edge case question rather than DP hard. Make sure to prepare cache invalidation scenarios for tomorrow's panel!",
        categoryId = "placement",
        categoryName = "Placements",
        categoryEmoji = "💼",
        collegeId = "dtu",
        collegeName = "DTU Delhi",
        alias = "CodeSamurai",
        aliasEmoji = "🥷",
        timeAgo = "5h ago",
        tempLabel = "☢️ Nuclear",
        tempColorHex = 0xFFDC2626,
        reactionsCount = 520,
        isLikedByMe = true,
        comments = listOf(
          Comment(
            id = "c4",
            spillId = "spill-4",
            alias = "Grind247",
            aliasEmoji = "💻",
            body = "Confirmed! My interviewer spent 25 mins solely on Redis eviction policies.",
            timeAgo = "2h ago",
            likes = 88,
            isLikedByMe = false
          )
        )
      )
    )
  }

  companion object {
    val instance = SpillRepository()
  }
}
