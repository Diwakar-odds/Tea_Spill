package com.teaspill.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.teaspill.app.data.SpillRepository
import com.teaspill.app.ui.theme.*

@Composable
fun CreateSpillDialog(
  onDismiss: () -> Unit,
  repository: SpillRepository = SpillRepository.instance
) {
  var title by remember { mutableStateOf("") }
  var body by remember { mutableStateOf("") }
  var selectedCategory by remember { mutableStateOf("crush") }
  var selfDestruct by remember { mutableStateOf(false) }

  val maxTitleLength = 120
  val user by repository.user.collectAsState()

  Dialog(
    onDismissRequest = onDismiss,
    properties = DialogProperties(usePlatformDefaultWidth = false)
  ) {
    Card(
      modifier = Modifier
        .fillMaxWidth(0.95f)
        .padding(16.dp),
      shape = RoundedCornerShape(20.dp),
      colors = CardDefaults.cardColors(containerColor = BgCard),
      border = BorderStroke(1.dp, BorderSubtle)
    ) {
      Column(modifier = Modifier.padding(20.dp)) {
        // Modal Header
        Row(
          modifier = Modifier.fillMaxWidth(),
          horizontalArrangement = Arrangement.SpaceBetween,
          verticalAlignment = Alignment.CenterVertically
        ) {
          Text(
            text = "☕ Spill the Tea",
            fontWeight = FontWeight.Black,
            fontSize = 18.sp,
            color = TextPrimary
          )
          IconButton(onClick = onDismiss) {
            Icon(Icons.Filled.Close, contentDescription = "Close", tint = TextSecondary)
          }
        }

        Spacer(modifier = Modifier.height(10.dp))

        // Profile Autotag Note (from hybrid app)
        Surface(
          shape = RoundedCornerShape(10.dp),
          color = BgElevated,
          border = BorderStroke(1.dp, BorderSubtle),
          modifier = Modifier.fillMaxWidth()
        ) {
          Text(
            text = "📍 Auto-tagging: ${user.collegeName} · ${user.department}",
            fontSize = 12.sp,
            color = TextSecondary,
            modifier = Modifier.padding(10.dp)
          )
        }

        Spacer(modifier = Modifier.height(14.dp))

        // Category Chips Selector
        Text(text = "Category", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = TextPrimary)
        Spacer(modifier = Modifier.height(6.dp))
        Row(
          modifier = Modifier
            .fillMaxWidth()
            .horizontalScroll(rememberScrollState()),
          horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
          repository.categories.filter { it.id != "all" }.forEach { cat ->
            val isSelected = selectedCategory == cat.id
            Surface(
              shape = RoundedCornerShape(20.dp),
              color = if (isSelected) TeaAmber.copy(alpha = 0.2f) else BgElevated,
              border = BorderStroke(1.dp, if (isSelected) TeaAmber else BorderSubtle),
              modifier = Modifier.clickable { selectedCategory = cat.id }
            ) {
              Text(
                text = "${cat.emoji} ${cat.name}",
                fontSize = 11.sp,
                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                color = if (isSelected) TeaAmberBright else TextSecondary,
                modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
              )
            }
          }
        }

        Spacer(modifier = Modifier.height(14.dp))

        // Title Input with Char Counter
        Row(
          modifier = Modifier.fillMaxWidth(),
          horizontalArrangement = Arrangement.SpaceBetween
        ) {
          Text(text = "Title", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = TextPrimary)
          Text(
            text = "${title.length}/$maxTitleLength",
            fontSize = 11.sp,
            color = if (title.length > maxTitleLength) TeaRose else TextSecondary
          )
        }
        Spacer(modifier = Modifier.height(4.dp))
        TextField(
          value = title,
          onValueChange = { if (it.length <= maxTitleLength) title = it },
          placeholder = { Text("Give your tea a catchy title...", color = TextSecondary, fontSize = 13.sp) },
          colors = TextFieldDefaults.colors(
            focusedContainerColor = BgInput,
            unfocusedContainerColor = BgInput,
            focusedTextColor = TextPrimary,
            unfocusedTextColor = TextPrimary,
            focusedIndicatorColor = TeaAmber,
            unfocusedIndicatorColor = Color.Transparent
          ),
          shape = RoundedCornerShape(12.dp),
          modifier = Modifier.fillMaxWidth(),
          singleLine = true
        )

        Spacer(modifier = Modifier.height(12.dp))

        // Body Textarea
        Text(text = "Spill it! 🍵", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = TextPrimary)
        Spacer(modifier = Modifier.height(4.dp))
        TextField(
          value = body,
          onValueChange = { body = it },
          placeholder = { Text("Don't hold back... spill everything...", color = TextSecondary, fontSize = 13.sp) },
          colors = TextFieldDefaults.colors(
            focusedContainerColor = BgInput,
            unfocusedContainerColor = BgInput,
            focusedTextColor = TextPrimary,
            unfocusedTextColor = TextPrimary,
            focusedIndicatorColor = TeaAmber,
            unfocusedIndicatorColor = Color.Transparent
          ),
          shape = RoundedCornerShape(12.dp),
          modifier = Modifier
            .fillMaxWidth()
            .height(120.dp),
          maxLines = 6
        )

        Spacer(modifier = Modifier.height(10.dp))

        // Self Destruct Checkbox
        Row(
          verticalAlignment = Alignment.CenterVertically,
          modifier = Modifier
            .fillMaxWidth()
            .clickable { selfDestruct = !selfDestruct }
            .padding(vertical = 4.dp)
        ) {
          Checkbox(
            checked = selfDestruct,
            onCheckedChange = { selfDestruct = it },
            colors = CheckboxDefaults.colors(
              checkedColor = TeaAmber,
              checkmarkColor = Color.Black
            )
          )
          Spacer(modifier = Modifier.width(6.dp))
          Text(text = "Self-destruct after 24h ⏱️", fontSize = 13.sp, color = TextPrimary)
        }

        Spacer(modifier = Modifier.height(14.dp))

        // Action Buttons
        Row(
          modifier = Modifier.fillMaxWidth(),
          horizontalArrangement = Arrangement.End,
          verticalAlignment = Alignment.CenterVertically
        ) {
          TextButton(onClick = onDismiss) {
            Text("Cancel", color = TextSecondary)
          }
          Spacer(modifier = Modifier.width(8.dp))
          Button(
            onClick = {
              if (title.isNotBlank() && body.isNotBlank()) {
                repository.createSpill(
                  title = title,
                  body = body,
                  categoryId = selectedCategory,
                  collegeName = user.collegeName,
                  selfDestruct = selfDestruct
                )
                onDismiss()
              }
            },
            enabled = title.isNotBlank() && body.isNotBlank(),
            colors = ButtonDefaults.buttonColors(containerColor = TeaAmber),
            shape = RoundedCornerShape(20.dp),
            contentPadding = PaddingValues(horizontal = 20.dp, vertical = 10.dp)
          ) {
            Text("☕ Spill It!", fontWeight = FontWeight.Bold, color = Color.Black)
          }
        }
      }
    }
  }
}
