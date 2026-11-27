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
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.FavoriteBorder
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
import com.teaspill.app.ui.theme.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ReaderSheet(
  spill: Spill,
  onDismiss: () -> Unit,
  repository: SpillRepository = SpillRepository.instance
) {
  var commentText by remember { mutableStateOf("") }
  val currentSpill = repository.spills.collectAsState().value.find { it.id == spill.id } ?: spill

  ModalBottomSheet(
    onDismissRequest = onDismiss,
    containerColor = BgCard,
    sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
  ) {
    Column(
      modifier = Modifier
        .fillMaxWidth()
        .fillMaxHeight(0.92f)
        .padding(bottom = 16.dp)
    ) {
      // Sheet Header
      Row(
        modifier = Modifier
          .fillMaxWidth()
          .padding(horizontal = 18.dp, vertical = 6.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
      ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
          Text(text = "☕ Spill Reader", fontSize = 17.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
        }
        IconButton(onClick = onDismiss) {
          Icon(Icons.Filled.Close, contentDescription = "Close", tint = TextSecondary)
        }
      }

      HorizontalDivider(color = BorderSubtle)

      // Spill & Comments Scrollable List
      LazyColumn(
        modifier = Modifier
          .weight(1f)
          .padding(horizontal = 18.dp)
      ) {
        // Original Spill Detail
        item {
          Column(modifier = Modifier.padding(vertical = 14.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
              Box(
                modifier = Modifier
                  .size(40.dp)
                  .background(BgElevated, CircleShape),
                contentAlignment = Alignment.Center
              ) {
                Text(text = currentSpill.aliasEmoji, fontSize = 20.sp)
              }
              Spacer(modifier = Modifier.width(10.dp))
              Column {
                Text(text = currentSpill.alias, fontWeight = FontWeight.Bold, fontSize = 15.sp, color = TextPrimary)
                Text(
                  text = "${currentSpill.timeAgo} · 🏫 ${currentSpill.collegeName} | ${currentSpill.categoryEmoji} ${currentSpill.categoryName}",
                  fontSize = 11.sp,
                  color = TextSecondary
                )
              }
            }

            Spacer(modifier = Modifier.height(14.dp))

            Text(
              text = currentSpill.title,
              fontWeight = FontWeight.Black,
              fontSize = 18.sp,
              color = TextPrimary,
              lineHeight = 24.sp
            )

            Spacer(modifier = Modifier.height(10.dp))

            Text(
              text = currentSpill.body,
              fontSize = 15.sp,
              color = TextSecondary,
              lineHeight = 22.sp
            )

            Spacer(modifier = Modifier.height(14.dp))

            // Reaction Count Pill
            Row(
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.spacedBy(16.dp)
            ) {
              Row(
                modifier = Modifier.clickable { repository.toggleLike(currentSpill.id) },
                verticalAlignment = Alignment.CenterVertically
              ) {
                Icon(
                  if (currentSpill.isLikedByMe) Icons.Filled.Favorite else Icons.Filled.FavoriteBorder,
                  contentDescription = "Like",
                  tint = if (currentSpill.isLikedByMe) TeaRose else TextSecondary,
                  modifier = Modifier.size(20.dp)
                )
                Spacer(modifier = Modifier.width(6.dp))
                Text(
                  text = "${currentSpill.reactionsCount} reactions",
                  fontSize = 13.sp,
                  color = if (currentSpill.isLikedByMe) TeaRose else TextSecondary,
                  fontWeight = FontWeight.SemiBold
                )
              }
            }

            Spacer(modifier = Modifier.height(16.dp))
            HorizontalDivider(color = BorderSubtle)
            Spacer(modifier = Modifier.height(12.dp))

            Text(
              text = "💬 Comments (${currentSpill.comments.size})",
              fontWeight = FontWeight.Bold,
              fontSize = 15.sp,
              color = TextPrimary
            )
          }
        }

        // Comments List
        if (currentSpill.comments.isEmpty()) {
          item {
            Box(
              modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 30.dp),
              contentAlignment = Alignment.Center
            ) {
              Text(
                text = "No spicy comments yet. Be the first to sip! 🍵",
                fontSize = 13.sp,
                color = TextSecondary
              )
            }
          }
        } else {
          items(currentSpill.comments, key = { it.id }) { comment ->
            Card(
              modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 5.dp),
              shape = RoundedCornerShape(12.dp),
              colors = CardDefaults.cardColors(containerColor = BgElevated),
              border = BorderStroke(1.dp, BorderSubtle)
            ) {
              Column(modifier = Modifier.padding(12.dp)) {
                Row(
                  modifier = Modifier.fillMaxWidth(),
                  horizontalArrangement = Arrangement.SpaceBetween,
                  verticalAlignment = Alignment.CenterVertically
                ) {
                  Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(text = comment.aliasEmoji, fontSize = 16.sp)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                      text = comment.alias,
                      fontWeight = FontWeight.Bold,
                      fontSize = 13.sp,
                      color = TextPrimary
                    )
                  }
                  Text(text = comment.timeAgo, fontSize = 11.sp, color = TextSecondary)
                }

                Spacer(modifier = Modifier.height(6.dp))
                Text(text = comment.body, fontSize = 13.sp, color = TextPrimary, lineHeight = 18.sp)
                Spacer(modifier = Modifier.height(8.dp))

                // Upvote comment
                Row(
                  modifier = Modifier
                    .align(Alignment.End)
                    .clickable { repository.toggleCommentLike(currentSpill.id, comment.id) },
                  verticalAlignment = Alignment.CenterVertically
                ) {
                  Icon(
                    if (comment.isLikedByMe) Icons.Filled.Favorite else Icons.Filled.FavoriteBorder,
                    contentDescription = "Upvote",
                    tint = if (comment.isLikedByMe) TeaRose else TextSecondary,
                    modifier = Modifier.size(16.dp)
                  )
                  if (comment.likes > 0) {
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(
                      text = comment.likes.toString(),
                      fontSize = 12.sp,
                      color = if (comment.isLikedByMe) TeaRose else TextSecondary
                    )
                  }
                }
              }
            }
          }
        }
      }

      // Sticky Bottom Comment Input Bar
      Surface(
        color = BgSecondary,
        border = BorderStroke(1.dp, BorderSubtle),
        modifier = Modifier.fillMaxWidth()
      ) {
        Row(
          modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
          verticalAlignment = Alignment.CenterVertically
        ) {
          TextField(
            value = commentText,
            onValueChange = { commentText = it },
            placeholder = { Text("Add a spicy comment... 🍵", color = TextSecondary, fontSize = 13.sp) },
            colors = TextFieldDefaults.colors(
              focusedContainerColor = BgInput,
              unfocusedContainerColor = BgInput,
              focusedTextColor = TextPrimary,
              unfocusedTextColor = TextPrimary,
              focusedIndicatorColor = Color.Transparent,
              unfocusedIndicatorColor = Color.Transparent
            ),
            shape = RoundedCornerShape(20.dp),
            modifier = Modifier.weight(1f),
            singleLine = true
          )

          Spacer(modifier = Modifier.width(8.dp))

          IconButton(
            onClick = {
              if (commentText.isNotBlank()) {
                repository.addComment(currentSpill.id, commentText)
                commentText = ""
              }
            },
            modifier = Modifier
              .size(42.dp)
              .background(TeaAmber, CircleShape)
          ) {
            Icon(
              Icons.AutoMirrored.Filled.Send,
              contentDescription = "Post Comment",
              tint = Color.Black,
              modifier = Modifier.size(18.dp)
            )
          }
        }
      }
    }
  }
}
