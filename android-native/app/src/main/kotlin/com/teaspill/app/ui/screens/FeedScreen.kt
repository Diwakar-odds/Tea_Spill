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
import androidx.compose.material.icons.filled.ArrowDropDown
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.teaspill.app.data.SpillRepository
import com.teaspill.app.model.Spill
import com.teaspill.app.ui.components.DailyChallengeBanner
import com.teaspill.app.ui.components.SpillCard
import com.teaspill.app.ui.theme.*

@Composable
fun FeedScreen(
  repository: SpillRepository = SpillRepository.instance,
  onOpenReader: (Spill) -> Unit,
  onOpenCreateSpill: () -> Unit
) {
  val spills by repository.spills.collectAsState()
  var selectedCategoryId by remember { mutableStateOf("all") }
  var currentSort by remember { mutableStateOf("🔥 Trending") }
  var sortExpanded by remember { mutableStateOf(false) }

  val sortOptions = listOf("🔥 Trending", "🌶️ Hot", "✨ New", "🏆 Top")

  val filteredSpills = remember(spills, selectedCategoryId, currentSort) {
    val list = if (selectedCategoryId == "all") spills
    else spills.filter { it.categoryId.equals(selectedCategoryId, ignoreCase = true) }

    when (currentSort) {
      "🌶️ Hot", "🔥 Trending" -> list.sortedByDescending { it.reactionsCount }
      "✨ New" -> list
      "🏆 Top" -> list.sortedByDescending { it.reactionsCount + it.comments.size * 2 }
      else -> list
    }
  }

  LazyColumn(
    modifier = Modifier
      .fillMaxSize()
      .background(BgPrimary),
    contentPadding = PaddingValues(bottom = 100.dp)
  ) {
    // 1. Daily Challenge Banner
    item {
      DailyChallengeBanner(
        challengeText = repository.dailyChallenge,
        onAcceptChallenge = onOpenCreateSpill
      )
    }

    // 2. Feed Header with Title & Sort
    item {
      Row(
        modifier = Modifier
          .fillMaxWidth()
          .padding(horizontal = 16.dp, vertical = 8.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.Bottom
      ) {
        Column {
          Text(
            text = "Tea Feed",
            fontWeight = FontWeight.Black,
            fontSize = 24.sp,
            color = TextPrimary
          )
          Text(
            text = "The freshest spills from campuses across India",
            fontSize = 12.sp,
            color = TextSecondary
          )
        }

        // Sort Dropdown Pill
        Box {
          Surface(
            shape = RoundedCornerShape(20.dp),
            color = BgElevated,
            border = BorderStroke(1.dp, BorderSubtle),
            modifier = Modifier.clickable { sortExpanded = true }
          ) {
            Row(
              modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
              verticalAlignment = Alignment.CenterVertically
            ) {
              Text(
                text = currentSort,
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
                color = TextPrimary
              )
              Icon(
                Icons.Filled.ArrowDropDown,
                contentDescription = "Sort",
                tint = TextSecondary,
                modifier = Modifier.size(16.dp)
              )
            }
          }

          DropdownMenu(
            expanded = sortExpanded,
            onDismissRequest = { sortExpanded = false },
            modifier = Modifier.background(BgElevated)
          ) {
            sortOptions.forEach { option ->
              DropdownMenuItem(
                text = { Text(option, color = TextPrimary, fontSize = 13.sp) },
                onClick = {
                  currentSort = option
                  sortExpanded = false
                }
              )
            }
          }
        }
      }
    }

    // 3. Category Filter Chips (Horizontal Scroll)
    item {
      Row(
        modifier = Modifier
          .fillMaxWidth()
          .horizontalScroll(rememberScrollState())
          .padding(horizontal = 14.dp, vertical = 8.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp)
      ) {
        repository.categories.forEach { cat ->
          val isSelected = selectedCategoryId == cat.id
          Surface(
            shape = RoundedCornerShape(20.dp),
            color = if (isSelected) TeaAmber.copy(alpha = 0.2f) else BgElevated,
            border = BorderStroke(
              1.dp,
              if (isSelected) TeaAmber else BorderSubtle
            ),
            modifier = Modifier.clickable { selectedCategoryId = cat.id }
          ) {
            Text(
              text = "${cat.emoji} ${cat.name}",
              fontSize = 12.sp,
              fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
              color = if (isSelected) TeaAmberBright else TextSecondary,
              modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp)
            )
          }
        }
      }
    }

    // 4. Spill Cards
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
