package com.teaspill.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val DarkColorScheme = darkColorScheme(
  primary = TeaAmber,
  onPrimary = Color.Black,
  primaryContainer = TeaAmberSoft,
  onPrimaryContainer = TeaAmberBright,
  secondary = TeaRose,
  onSecondary = Color.White,
  tertiary = TeaPurple,
  background = BgPrimary,
  onBackground = TextPrimary,
  surface = BgSecondary,
  onSurface = TextPrimary,
  surfaceVariant = BgElevated,
  onSurfaceVariant = TextSecondary,
  outline = BorderSubtle,
  outlineVariant = BorderDefault
)

@Composable
fun SpillWiseTheme(
  darkTheme: Boolean = true,
  content: @Composable () -> Unit
) {
  MaterialTheme(
    colorScheme = DarkColorScheme,
    typography = Typography,
    content = content
  )
}
