package com.teaspill.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.teaspill.app.data.SpillRepository
import com.teaspill.app.ui.theme.*

@Composable
fun CollegesScreen(
  repository: SpillRepository = SpillRepository.instance
) {
  var searchQuery by remember { mutableStateOf("") }
  var selectedState by remember { mutableStateOf("All") }

  val states = listOf("All", "Delhi", "Maharashtra", "Tamil Nadu", "Rajasthan", "Karnataka")

  val filteredColleges = remember(repository.colleges, searchQuery, selectedState) {
    repository.colleges.filter {
      (searchQuery.isBlank() || it.name.contains(searchQuery, ignoreCase = true) || it.city.contains(searchQuery, ignoreCase = true)) &&
      (selectedState == "All" || it.state.contains(selectedState, ignoreCase = true))
    }
  }

  LazyColumn(
    modifier = Modifier
      .fillMaxSize()
      .background(BgPrimary),
    contentPadding = PaddingValues(bottom = 100.dp)
  ) {
    // Header
    item {
      Column(modifier = Modifier.padding(14.dp)) {
        Text(
          text = "Campus Directory",
          fontWeight = FontWeight.Black,
          fontSize = 24.sp,
          color = TextPrimary
        )
        Text(
          text = "Find gossip, placement stats & reviews from 350+ campuses",
          fontSize = 12.sp,
          color = TextSecondary
        )
      }
    }

    // Search Bar
    item {
      Box(modifier = Modifier.padding(horizontal = 14.dp, vertical = 4.dp)) {
        TextField(
          value = searchQuery,
          onValueChange = { searchQuery = it },
          placeholder = { Text("Search colleges or city (e.g. VIT, IIT, DU)...", color = TextSecondary, fontSize = 13.sp) },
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

    // State Filter Chips
    item {
      Row(
        modifier = Modifier
          .fillMaxWidth()
          .horizontalScroll(rememberScrollState())
          .padding(horizontal = 14.dp, vertical = 8.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp)
      ) {
        states.forEach { state ->
          val isSelected = selectedState == state
          Surface(
            shape = RoundedCornerShape(20.dp),
            color = if (isSelected) TeaAmber.copy(alpha = 0.2f) else BgElevated,
            border = BorderStroke(1.dp, if (isSelected) TeaAmber else BorderSubtle),
            modifier = Modifier.clickable { selectedState = state }
          ) {
            Text(
              text = state,
              fontSize = 12.sp,
              fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
              color = if (isSelected) TeaAmberBright else TextSecondary,
              modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp)
            )
          }
        }
      }
    }

    // College Cards
    items(filteredColleges, key = { it.id }) { college ->
      Card(
        modifier = Modifier
          .fillMaxWidth()
          .padding(horizontal = 14.dp, vertical = 6.dp),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = BgCard),
        border = BorderStroke(1.dp, BorderSubtle)
      ) {
        Row(
          modifier = Modifier.padding(16.dp),
          verticalAlignment = Alignment.CenterVertically
        ) {
          // Icon Box
          Box(
            modifier = Modifier
              .size(48.dp)
              .background(BgElevated, CircleShape),
            contentAlignment = Alignment.Center
          ) {
            Text(text = college.icon, fontSize = 24.sp)
          }

          Spacer(modifier = Modifier.width(14.dp))

          // College Details
          Column(modifier = Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
              Text(
                text = college.name,
                fontWeight = FontWeight.Bold,
                fontSize = 15.sp,
                color = TextPrimary
              )
              if (college.verified) {
                Spacer(modifier = Modifier.width(4.dp))
                Icon(
                  Icons.Filled.CheckCircle,
                  contentDescription = "Verified",
                  tint = TeaSky,
                  modifier = Modifier.size(15.dp)
                )
              }
            }

            Spacer(modifier = Modifier.height(2.dp))

            Text(
              text = "${college.city}, ${college.state}",
              fontSize = 12.sp,
              color = TextSecondary
            )

            Spacer(modifier = Modifier.height(4.dp))

            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
              Text(
                text = "👥 ${college.studentCount} Students",
                fontSize = 11.sp,
                color = TextTertiary
              )
              Text(
                text = "🍵 ${college.activeSpills} Spills",
                fontSize = 11.sp,
                fontWeight = FontWeight.SemiBold,
                color = TeaAmber
              )
            }
          }
        }
      }
    }
  }
}
