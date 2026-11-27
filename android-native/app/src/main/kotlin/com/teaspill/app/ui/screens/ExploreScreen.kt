package com.teaspill.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.teaspill.app.data.SpillRepository
import com.teaspill.app.model.Spill
import com.teaspill.app.ui.components.SpillCard
import com.teaspill.app.ui.theme.*

@Composable
fun ExploreScreen(
  repository: SpillRepository = SpillRepository.instance,
  onOpenReader: (Spill) -> Unit
) {
  var searchQuery by remember { mutableStateOf("") }
  val spills by repository.spills.collectAsState()

  val trendingTags = listOf("#Placement2026", "#HostelMessDrama", "#MidtermsChaos", "#SACStarNight", "#LibraryCrush")

  val filteredSpills = remember(spills, searchQuery) {
    if (searchQuery.isBlank()) spills
    else spills.filter {
      it.title.contains(searchQuery, ignoreCase = true) ||
      it.body.contains(searchQuery, ignoreCase = true) ||
      it.collegeName.contains(searchQuery, ignoreCase = true)
    }
  }

  LazyColumn(
    modifier = Modifier
      .fillMaxSize()
      .background(BgPrimary),
    contentPadding = PaddingValues(bottom = 100.dp)
  ) {
    // 1. Search Bar
    item {
      Box(modifier = Modifier.padding(14.dp)) {
        TextField(
          value = searchQuery,
          onValueChange = { searchQuery = it },
          placeholder = { Text("Search spills, tags, colleges...", color = TextSecondary, fontSize = 13.sp) },
          leadingIcon = { Icon(Icons.Filled.Search, contentDescription = "Search", tint = TextSecondary) },
          colors = TextFieldDefaults.colors(
            focusedContainerColor = BgCard,
            unfocusedContainerColor = BgCard,
            focusedTextColor = TextPrimary,
            unfocusedTextColor = TextPrimary,
            focusedIndicatorColor = TeaAmber,
            unfocusedIndicatorColor = androidx.compose.ui.graphics.Color.Transparent
          ),
          shape = RoundedCornerShape(14.dp),
          modifier = Modifier.fillMaxWidth(),
          singleLine = true
        )
      }
    }

    // 2. Trending Hashtags
    item {
      Column(modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp)) {
        Text(
          text = "🔥 Trending Campus Topics",
          fontWeight = FontWeight.Bold,
          fontSize = 15.sp,
          color = TextPrimary
        )
        Spacer(modifier = Modifier.height(10.dp))
        Row(
          modifier = Modifier.horizontalScroll(rememberScrollState()),
          horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
          trendingTags.forEach { tag ->
            Surface(
              shape = RoundedCornerShape(20.dp),
              color = TeaPurple.copy(alpha = 0.15f),
              border = BorderStroke(1.dp, TeaPurple.copy(alpha = 0.3f)),
              modifier = Modifier.clickable { searchQuery = tag.replace("#", "") }
            ) {
              Text(
                text = tag,
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold,
                color = TeaPurple,
                modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
              )
            }
          }
        }
      }
    }

    // 3. Campus Leaderboard (from hybrid app)
    item {
      Column(modifier = Modifier.padding(14.dp)) {
        Text(
          text = "🏆 Most Active Campuses",
          fontWeight = FontWeight.Bold,
          fontSize = 15.sp,
          color = TextPrimary
        )
        Spacer(modifier = Modifier.height(10.dp))

        repository.colleges.take(4).forEachIndexed { index, college ->
          Card(
            modifier = Modifier
              .fillMaxWidth()
              .padding(vertical = 4.dp),
            shape = RoundedCornerShape(12.dp),
            colors = CardDefaults.cardColors(containerColor = BgCard),
            border = BorderStroke(1.dp, BorderSubtle)
          ) {
            Row(
              modifier = Modifier.padding(12.dp),
              verticalAlignment = Alignment.CenterVertically
            ) {
              Text(
                text = "#${index + 1}",
                fontWeight = FontWeight.Black,
                fontSize = 16.sp,
                color = if (index == 0) TeaAmber else TextSecondary,
                modifier = Modifier.width(32.dp)
              )
              Text(text = college.icon, fontSize = 20.sp)
              Spacer(modifier = Modifier.width(10.dp))
              Column(modifier = Modifier.weight(1f)) {
                Text(
                  text = college.name,
                  fontWeight = FontWeight.Bold,
                  fontSize = 14.sp,
                  color = TextPrimary
                )
                Text(
                  text = "${college.city}, ${college.state}",
                  fontSize = 11.sp,
                  color = TextSecondary
                )
              }
              Text(
                text = "${college.activeSpills} 🍵",
                fontWeight = FontWeight.Bold,
                fontSize = 13.sp,
                color = TeaAmber
              )
            }
          }
        }
      }
    }

    // 4. Explore Results / Trending Spills
    item {
      Text(
        text = if (searchQuery.isBlank()) "⚡ Top Campus Spills" else "Search Results",
        fontWeight = FontWeight.Bold,
        fontSize = 15.sp,
        color = TextPrimary,
        modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp)
      )
    }

    items(filteredSpills, key = { it.id }) { spill ->
      SpillCard(
        spill = spill,
        onLikeClick = { repository.toggleLike(spill.id) },
        onCommentClick = { onOpenReader(spill) },
        onSaveClick = { repository.toggleSave(spill.id) },
        onCardClick = { onOpenReader(spill) }
      )
    }
  }
}
