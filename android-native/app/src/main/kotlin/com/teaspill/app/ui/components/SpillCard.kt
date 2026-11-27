package com.teaspill.app.ui.components

import android.content.Intent
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.BookmarkBorder
import androidx.compose.material.icons.filled.ChatBubbleOutline
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.FavoriteBorder
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.teaspill.app.model.Spill
import com.teaspill.app.ui.theme.*

@Composable
fun SpillCard(
  spill: Spill,
  onLikeClick: () -> Unit,
  onCommentClick: () -> Unit,
  onSaveClick: () -> Unit,
  onCardClick: () -> Unit
) {
  val context = LocalContext.current
  val heartScale by animateFloatAsState(
    targetValue = if (spill.isLikedByMe) 1.25f else 1.0f,
    animationSpec = spring(dampingRatio = 0.4f),
    label = "heartScale"
  )

  Card(
    modifier = Modifier
      .fillMaxWidth()
      .padding(horizontal = 14.dp, vertical = 7.dp)
      .clickable { onCardClick() },
    shape = RoundedCornerShape(16.dp),
    colors = CardDefaults.cardColors(containerColor = BgCard),
    border = BorderStroke(1.dp, BorderSubtle)
  ) {
    Column(modifier = Modifier.padding(16.dp)) {
      // ── Header: Avatar, Author, Subtitle, and Temp Badge ──
      Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
      ) {
        // Avatar circle
        Box(
          modifier = Modifier
            .size(42.dp)
            .background(BgElevated, CircleShape),
          contentAlignment = Alignment.Center
        ) {
          Text(text = spill.aliasEmoji, fontSize = 20.sp)
        }

        Spacer(modifier = Modifier.width(12.dp))

        // Author & Subtitle
        Column(modifier = Modifier.weight(1f)) {
          Text(
            text = spill.alias,
            fontWeight = FontWeight.Bold,
            fontSize = 15.sp,
            color = TextPrimary
          )
          Spacer(modifier = Modifier.height(2.dp))
          Text(
            text = "${spill.timeAgo}${if (spill.selfDestruct) " · ⏱️" else ""} · 🏫 ${spill.collegeName} | ${spill.categoryEmoji} ${spill.categoryName}",
            fontSize = 11.sp,
            color = TextSecondary,
            maxLines = 1
          )
        }

        Spacer(modifier = Modifier.width(8.dp))

        // Temperature Badge
        Surface(
          shape = RoundedCornerShape(20.dp),
          color = Color(spill.tempColorHex).copy(alpha = 0.15f),
          border = BorderStroke(1.dp, Color(spill.tempColorHex).copy(alpha = 0.4f))
        ) {
          Text(
            text = spill.tempLabel,
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            color = Color(spill.tempColorHex),
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
          )
        }
      }

      Spacer(modifier = Modifier.height(14.dp))

      // ── Spill Title ──
      Text(
        text = spill.title,
        style = MaterialTheme.typography.titleMedium,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 17.sp,
        color = TextPrimary,
        lineHeight = 22.sp
      )

      Spacer(modifier = Modifier.height(8.dp))

      // ── Spill Body ──
      Text(
        text = spill.body,
        style = MaterialTheme.typography.bodyMedium,
        color = TextSecondary,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        maxLines = 5
      )

      Spacer(modifier = Modifier.height(16.dp))

      // ── Instagram-Style Actions Footer ──
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
      ) {
        // Left Action Group: Like, Comment, Share
        Row(
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.spacedBy(16.dp)
        ) {
          // Like / Sip Action
          Row(
            modifier = Modifier
              .clickable { onLikeClick() }
              .padding(vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically
          ) {
            Icon(
              imageVector = if (spill.isLikedByMe) Icons.Filled.Favorite else Icons.Filled.FavoriteBorder,
              contentDescription = "Like",
              tint = if (spill.isLikedByMe) TeaRose else TextSecondary,
              modifier = Modifier
                .size(22.dp)
                .scale(heartScale)
            )
            if (spill.reactionsCount > 0) {
              Spacer(modifier = Modifier.width(6.dp))
              Text(
                text = spill.reactionsCount.toString(),
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold,
                color = if (spill.isLikedByMe) TeaRose else TextSecondary
              )
            }
          }

          // Comment Action
          Row(
            modifier = Modifier
              .clickable { onCommentClick() }
              .padding(vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically
          ) {
            Icon(
              imageVector = Icons.Filled.ChatBubbleOutline,
              contentDescription = "Comments",
              tint = TextSecondary,
              modifier = Modifier.size(21.dp)
            )
            if (spill.comments.isNotEmpty()) {
              Spacer(modifier = Modifier.width(6.dp))
              Text(
                text = spill.comments.size.toString(),
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold,
                color = TextSecondary
              )
            }
          }

          // Share Action
          Icon(
            imageVector = Icons.Filled.Share,
            contentDescription = "Share",
            tint = TextSecondary,
            modifier = Modifier
              .size(20.dp)
              .clickable {
                val sendIntent = Intent().apply {
                  action = Intent.ACTION_SEND
                  putExtra(Intent.EXTRA_TEXT, "☕ Read this campus tea: \"${spill.title}\" on Tea Spill!")
                  type = "text/plain"
                }
                context.startActivity(Intent.createChooser(sendIntent, "Share Tea"))
              }
          )
        }

        // Right Action Group: Save and More
        Row(
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
          // Bookmark/Save Action
          Icon(
            imageVector = if (spill.isSavedByMe) Icons.Filled.Bookmark else Icons.Filled.BookmarkBorder,
            contentDescription = "Save",
            tint = if (spill.isSavedByMe) TeaAmber else TextSecondary,
            modifier = Modifier
              .size(22.dp)
              .clickable { onSaveClick() }
          )

          // 3-dots Menu
          Icon(
            imageVector = Icons.Filled.MoreVert,
            contentDescription = "More",
            tint = TextSecondary,
            modifier = Modifier.size(20.dp)
          )
        }
      }
    }
  }
}
