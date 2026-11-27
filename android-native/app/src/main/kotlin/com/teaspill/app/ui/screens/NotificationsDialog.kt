package com.teaspill.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.teaspill.app.ui.theme.*

data class NotificationItem(
  val id: String,
  val icon: String,
  val title: String,
  val timeAgo: String
)

@Composable
fun NotificationsDialog(
  onDismiss: () -> Unit
) {
  val notifications = listOf(
    NotificationItem("1", "❤️", "Someone liked your tea 'Caught Feelings During a Shift'", "5m ago"),
    NotificationItem("2", "💬", "New spicy comment from NightOwl on your post", "25m ago"),
    NotificationItem("3", "🔥", "Your college VIT Vellore reached #1 on the leaderboard!", "2h ago"),
    NotificationItem("4", "🍵", "You earned +15 Karma points today for active discussions", "4h ago")
  )

  Dialog(onDismissRequest = onDismiss) {
    Card(
      modifier = Modifier
        .fillMaxWidth()
        .padding(16.dp),
      shape = RoundedCornerShape(20.dp),
      colors = CardDefaults.cardColors(containerColor = BgCard),
      border = BorderStroke(1.dp, BorderSubtle)
    ) {
      Column(modifier = Modifier.padding(18.dp)) {
        Row(
          modifier = Modifier.fillMaxWidth(),
          horizontalArrangement = Arrangement.SpaceBetween,
          verticalAlignment = Alignment.CenterVertically
        ) {
          Text(text = "🔔 Activity & Alerts", fontWeight = FontWeight.Black, fontSize = 17.sp, color = TextPrimary)
          IconButton(onClick = onDismiss) {
            Icon(Icons.Filled.Close, contentDescription = "Close", tint = TextSecondary)
          }
        }

        Spacer(modifier = Modifier.height(10.dp))

        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
          items(notifications) { notif ->
            Card(
              shape = RoundedCornerShape(12.dp),
              colors = CardDefaults.cardColors(containerColor = BgElevated),
              border = BorderStroke(1.dp, BorderSubtle),
              modifier = Modifier.fillMaxWidth()
            ) {
              Row(
                modifier = Modifier.padding(12.dp),
                verticalAlignment = Alignment.CenterVertically
              ) {
                Box(
                  modifier = Modifier
                    .size(36.dp)
                    .background(BgPrimary, CircleShape),
                  contentAlignment = Alignment.Center
                ) {
                  Text(text = notif.icon, fontSize = 18.sp)
                }
                Spacer(modifier = Modifier.width(12.dp))
                Column(modifier = Modifier.weight(1f)) {
                  Text(text = notif.title, fontSize = 13.sp, color = TextPrimary, lineHeight = 17.sp)
                  Spacer(modifier = Modifier.height(2.dp))
                  Text(text = notif.timeAgo, fontSize = 11.sp, color = TextSecondary)
                }
              }
            }
          }
        }
      }
    }
  }
}
