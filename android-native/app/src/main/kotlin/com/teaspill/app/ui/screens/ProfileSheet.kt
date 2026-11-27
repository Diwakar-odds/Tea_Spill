package com.teaspill.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.teaspill.app.data.SpillRepository
import com.teaspill.app.model.Spill
import com.teaspill.app.ui.components.SpillCard
import com.teaspill.app.ui.theme.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProfileSheet(
  onDismiss: () -> Unit,
  onOpenReader: (Spill) -> Unit,
  repository: SpillRepository = SpillRepository.instance
) {
  val user by repository.user.collectAsState()
  val spills by repository.spills.collectAsState()
  var selectedTab by remember { mutableStateOf(0) } // 0 = My Spills, 1 = Saved Spills

  val mySpills = remember(spills, user) {
    spills.filter { it.alias == user.alias }
  }

  val savedSpills = remember(spills) {
    spills.filter { it.isSavedByMe }
  }

  ModalBottomSheet(
    onDismissRequest = onDismiss,
    containerColor = BgCard,
    sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
  ) {
    LazyColumn(
      modifier = Modifier
        .fillMaxWidth()
        .fillMaxHeight(0.92f)
        .padding(horizontal = 18.dp)
        .padding(bottom = 20.dp)
    ) {
      item {
        Row(
          modifier = Modifier.fillMaxWidth(),
          horizontalArrangement = Arrangement.SpaceBetween,
          verticalAlignment = Alignment.CenterVertically
        ) {
          Text(text = "👤 Student Profile", fontWeight = FontWeight.Bold, fontSize = 17.sp, color = TextPrimary)
          IconButton(onClick = onDismiss) {
            Icon(Icons.Filled.Close, contentDescription = "Close", tint = TextSecondary)
          }
        }

        Spacer(modifier = Modifier.height(14.dp))

        // Avatar & Info Card
        Card(
          shape = RoundedCornerShape(16.dp),
          colors = CardDefaults.cardColors(containerColor = BgElevated),
          border = BorderStroke(1.dp, BorderSubtle),
          modifier = Modifier.fillMaxWidth()
        ) {
          Column(
            modifier = Modifier.padding(18.dp),
            horizontalAlignment = Alignment.CenterHorizontally
          ) {
            Box(
              modifier = Modifier
                .size(72.dp)
                .background(BgPrimary, CircleShape),
              contentAlignment = Alignment.Center
            ) {
              Text(text = user.aliasEmoji, fontSize = 36.sp)
            }

            Spacer(modifier = Modifier.height(10.dp))

            Row(verticalAlignment = Alignment.CenterVertically) {
              Text(
                text = user.alias,
                fontWeight = FontWeight.Black,
                fontSize = 18.sp,
                color = TextPrimary
              )
              if (user.isVerified) {
                Spacer(modifier = Modifier.width(6.dp))
                Icon(
                  Icons.Filled.CheckCircle,
                  contentDescription = "Verified",
                  tint = TeaSky,
                  modifier = Modifier.size(18.dp)
                )
              }
            }

            Spacer(modifier = Modifier.height(4.dp))

            Text(
              text = "${user.collegeName} · ${user.department}",
              fontSize = 12.sp,
              color = TextSecondary
            )

            Spacer(modifier = Modifier.height(14.dp))

            // Karma Pill
            Surface(
              shape = RoundedCornerShape(20.dp),
              color = TeaAmber.copy(alpha = 0.15f),
              border = BorderStroke(1.dp, TeaAmber.copy(alpha = 0.4f))
            ) {
              Text(
                text = "${user.karmaPoints} 🍵 Karma Points",
                fontSize = 13.sp,
                fontWeight = FontWeight.Bold,
                color = TeaAmberBright,
                modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp)
              )
            }

            Spacer(modifier = Modifier.height(16.dp))

            // Stats Row
            Row(
              modifier = Modifier.fillMaxWidth(),
              horizontalArrangement = Arrangement.SpaceEvenly
            ) {
              Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(text = user.spillsCount.toString(), fontWeight = FontWeight.Black, fontSize = 16.sp, color = TextPrimary)
                Text(text = "Spills", fontSize = 11.sp, color = TextSecondary)
              }
              Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(text = user.reactionsCount.toString(), fontWeight = FontWeight.Black, fontSize = 16.sp, color = TextPrimary)
                Text(text = "Reactions", fontSize = 11.sp, color = TextSecondary)
              }
              Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(text = "24", fontWeight = FontWeight.Black, fontSize = 16.sp, color = TextPrimary)
                Text(text = "Comments", fontSize = 11.sp, color = TextSecondary)
              }
            }
          }
        }

        Spacer(modifier = Modifier.height(18.dp))

        // Tabs: My Spills vs Saved Spills
        Row(
          modifier = Modifier.fillMaxWidth(),
          horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
          Button(
            onClick = { selectedTab = 0 },
            colors = ButtonDefaults.buttonColors(
              containerColor = if (selectedTab == 0) TeaAmber else BgElevated
            ),
            shape = RoundedCornerShape(20.dp),
            modifier = Modifier.weight(1f)
          ) {
            Text(
              text = "My Spills (${mySpills.size})",
              color = if (selectedTab == 0) Color.Black else TextPrimary,
              fontWeight = FontWeight.Bold,
              fontSize = 12.sp
            )
          }

          Button(
            onClick = { selectedTab = 1 },
            colors = ButtonDefaults.buttonColors(
              containerColor = if (selectedTab == 1) TeaAmber else BgElevated
            ),
            shape = RoundedCornerShape(20.dp),
            modifier = Modifier.weight(1f)
          ) {
            Text(
              text = "Saved (${savedSpills.size})",
              color = if (selectedTab == 1) Color.Black else TextPrimary,
              fontWeight = FontWeight.Bold,
              fontSize = 12.sp
            )
          }
        }

        Spacer(modifier = Modifier.height(12.dp))
      }

      val displayList = if (selectedTab == 0) mySpills else savedSpills

      if (displayList.isEmpty()) {
        item {
          Box(
            modifier = Modifier
              .fillMaxWidth()
              .padding(vertical = 30.dp),
            contentAlignment = Alignment.Center
          ) {
            Text(
              text = if (selectedTab == 0) "You haven't spilled any tea yet! 🍵" else "No saved spills found.",
              color = TextSecondary,
              fontSize = 13.sp
            )
          }
        }
      } else {
        items(displayList, key = { it.id }) { spill ->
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
  }
}
