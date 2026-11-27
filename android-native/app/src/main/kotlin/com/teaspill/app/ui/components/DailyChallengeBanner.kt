package com.teaspill.app.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.teaspill.app.ui.theme.*

@Composable
fun DailyChallengeBanner(
  challengeText: String,
  onAcceptChallenge: () -> Unit
) {
  Card(
    modifier = Modifier
      .fillMaxWidth()
      .padding(horizontal = 14.dp, vertical = 8.dp),
    shape = RoundedCornerShape(16.dp),
    colors = CardDefaults.cardColors(containerColor = BgCard),
    border = BorderStroke(1.dp, TeaAmber.copy(alpha = 0.25f))
  ) {
    Box(
      modifier = Modifier
        .fillMaxWidth()
        .background(AmberCardGradient)
        .padding(16.dp)
    ) {
      Column {
        Surface(
          shape = RoundedCornerShape(20.dp),
          color = TeaAmber.copy(alpha = 0.15f),
          border = BorderStroke(1.dp, TeaAmber.copy(alpha = 0.4f))
        ) {
          Text(
            text = "☕ Daily Tea Challenge",
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            color = TeaAmberBright,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
          )
        }

        Spacer(modifier = Modifier.height(10.dp))

        Text(
          text = challengeText,
          style = MaterialTheme.typography.bodyMedium,
          fontWeight = FontWeight.SemiBold,
          color = TextPrimary,
          fontSize = 14.sp,
          lineHeight = 20.sp
        )

        Spacer(modifier = Modifier.height(12.dp))

        Button(
          onClick = onAcceptChallenge,
          colors = ButtonDefaults.buttonColors(containerColor = TeaAmber),
          shape = RoundedCornerShape(20.dp),
          contentPadding = PaddingValues(horizontal = 16.dp, vertical = 6.dp),
          modifier = Modifier.align(Alignment.End)
        ) {
          Text(
            text = "Accept Challenge →",
            color = Color.Black,
            fontSize = 12.sp,
            fontWeight = FontWeight.Bold
          )
        }
      }
    }
  }
}
