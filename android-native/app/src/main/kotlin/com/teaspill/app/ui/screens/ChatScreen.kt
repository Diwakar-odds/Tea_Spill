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
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.teaspill.app.data.SpillRepository
import com.teaspill.app.model.ChatThread
import com.teaspill.app.ui.theme.*

@Composable
fun ChatScreen(
  repository: SpillRepository = SpillRepository.instance
) {
  var activeThread by remember { mutableStateOf<ChatThread?>(null) }
  var chatMessageText by remember { mutableStateOf("") }
  var threadMessages by remember {
    mutableStateOf(
      listOf(
        "Hostel 3 mess food update: special dinner tonight!" to "2m ago",
        "Really? What's on the menu?" to "1m ago",
        "Gulab jamun and paneer tikka lol!" to "Just now"
      )
    )
  }

  if (activeThread != null) {
    // Interactive Chat Window
    Column(
      modifier = Modifier
        .fillMaxSize()
        .background(BgPrimary)
    ) {
      // Chat Header
      Surface(
        color = BgSecondary,
        border = BorderStroke(1.dp, BorderSubtle),
        modifier = Modifier.fillMaxWidth()
      ) {
        Row(
          modifier = Modifier.padding(16.dp),
          verticalAlignment = Alignment.CenterVertically
        ) {
          Text(
            text = "← Back",
            fontSize = 14.sp,
            fontWeight = FontWeight.Bold,
            color = TeaAmber,
            modifier = Modifier.clickable { activeThread = null }
          )
          Spacer(modifier = Modifier.width(16.dp))
          Text(text = activeThread!!.icon, fontSize = 22.sp)
          Spacer(modifier = Modifier.width(8.dp))
          Column {
            Text(
              text = activeThread!!.title,
              fontWeight = FontWeight.Bold,
              fontSize = 15.sp,
              color = TextPrimary
            )
            Text(
              text = "Anonymous Chat",
              fontSize = 11.sp,
              color = TextSecondary
            )
          }
        }
      }

      // Messages List
      LazyColumn(
        modifier = Modifier
          .weight(1f)
          .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
      ) {
        items(threadMessages) { (msg, time) ->
          Card(
            shape = RoundedCornerShape(12.dp),
            colors = CardDefaults.cardColors(containerColor = BgCard),
            border = BorderStroke(1.dp, BorderSubtle),
            modifier = Modifier.fillMaxWidth(0.85f)
          ) {
            Column(modifier = Modifier.padding(12.dp)) {
              Text(text = msg, color = TextPrimary, fontSize = 14.sp)
              Spacer(modifier = Modifier.height(4.dp))
              Text(
                text = time,
                fontSize = 10.sp,
                color = TextSecondary,
                modifier = Modifier.align(Alignment.End)
              )
            }
          }
        }
      }

      // Sticky Chat Input Bar
      Surface(
        color = BgSecondary,
        border = BorderStroke(1.dp, BorderSubtle),
        modifier = Modifier.fillMaxWidth()
      ) {
        Row(
          modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
          verticalAlignment = Alignment.CenterVertically
        ) {
          TextField(
            value = chatMessageText,
            onValueChange = { chatMessageText = it },
            placeholder = { Text("Send an anonymous whisper...", color = TextSecondary, fontSize = 13.sp) },
            colors = TextFieldDefaults.colors(
              focusedContainerColor = BgInput,
              unfocusedContainerColor = BgInput,
              focusedTextColor = TextPrimary,
              unfocusedTextColor = TextPrimary,
              focusedIndicatorColor = androidx.compose.ui.graphics.Color.Transparent,
              unfocusedIndicatorColor = androidx.compose.ui.graphics.Color.Transparent
            ),
            shape = RoundedCornerShape(20.dp),
            modifier = Modifier.weight(1f),
            singleLine = true
          )

          Spacer(modifier = Modifier.width(8.dp))

          IconButton(
            onClick = {
              if (chatMessageText.isNotBlank()) {
                threadMessages = threadMessages + (chatMessageText.trim() to "Just now")
                chatMessageText = ""
              }
            },
            modifier = Modifier
              .size(44.dp)
              .background(TeaAmber, CircleShape)
          ) {
            Icon(
              Icons.AutoMirrored.Filled.Send,
              contentDescription = "Send",
              tint = androidx.compose.ui.graphics.Color.Black,
              modifier = Modifier.size(20.dp)
            )
          }
        }
      }
    }
  } else {
    // Threads List
    LazyColumn(
      modifier = Modifier
        .fillMaxSize()
        .background(BgPrimary),
      contentPadding = PaddingValues(bottom = 100.dp)
    ) {
      item {
        Column(modifier = Modifier.padding(14.dp)) {
          Text(
            text = "Campus Whispers",
            fontWeight = FontWeight.Black,
            fontSize = 24.sp,
            color = TextPrimary
          )
          Text(
            text = "Anonymous DMs and private campus chat rooms",
            fontSize = 12.sp,
            color = TextSecondary
          )
        }
      }

      items(repository.chatThreads, key = { it.id }) { thread ->
        Card(
          modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 14.dp, vertical = 6.dp)
            .clickable { activeThread = thread },
          shape = RoundedCornerShape(16.dp),
          colors = CardDefaults.cardColors(containerColor = BgCard),
          border = BorderStroke(1.dp, BorderSubtle)
        ) {
          Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
          ) {
            Box(
              modifier = Modifier
                .size(46.dp)
                .background(BgElevated, CircleShape),
              contentAlignment = Alignment.Center
            ) {
              Text(text = thread.icon, fontSize = 22.sp)
            }

            Spacer(modifier = Modifier.width(14.dp))

            Column(modifier = Modifier.weight(1f)) {
              Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
              ) {
                Text(
                  text = thread.title,
                  fontWeight = FontWeight.Bold,
                  fontSize = 15.sp,
                  color = TextPrimary
                )
                Text(
                  text = thread.timeAgo,
                  fontSize = 11.sp,
                  color = TextSecondary
                )
              }

              Spacer(modifier = Modifier.height(4.dp))

              Text(
                text = thread.lastMessage,
                fontSize = 13.sp,
                color = TextSecondary,
                maxLines = 1
              )
            }

            if (thread.unreadCount > 0) {
              Spacer(modifier = Modifier.width(8.dp))
              Box(
                modifier = Modifier
                  .size(22.dp)
                  .background(TeaRose, CircleShape),
                contentAlignment = Alignment.Center
              ) {
                Text(
                  text = thread.unreadCount.toString(),
                  color = androidx.compose.ui.graphics.Color.White,
                  fontSize = 11.sp,
                  fontWeight = FontWeight.Bold
                )
              }
            }
          }
        }
      }
    }
  }
}
