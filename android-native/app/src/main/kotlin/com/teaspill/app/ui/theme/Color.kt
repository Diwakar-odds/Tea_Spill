package com.teaspill.app.ui.theme

import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color

// Hybrid App Palette (from css/index.css)
val BgPrimary = Color(0xFF0A0A0F)
val BgSecondary = Color(0xFF12121A)
val BgCard = Color(0xFF16161F)
val BgCardHover = Color(0xFF1C1C28)
val BgElevated = Color(0xFF1E1E2A)
val BgInput = Color(0xFF1A1A26)

val BorderSubtle = Color(0x14FFFFFF) // rgba(255, 255, 255, 0.08)
val BorderDefault = Color(0x26FFFFFF) // rgba(255, 255, 255, 0.15)

val TextPrimary = Color(0xFFF0F0F5)
val TextSecondary = Color(0xFF9494A8)
val TextTertiary = Color(0xFF6B6B80)
val TextMuted = Color(0xFF4A4A5E)

// Brand Accents
val TeaAmber = Color(0xFFF59E0B)
val TeaAmberBright = Color(0xFFFBBF24)
val TeaAmberSoft = Color(0x1FF59E0B)
val TeaPurple = Color(0xFF7C3AED)
val TeaRose = Color(0xFFF43F5E)
val TeaEmerald = Color(0xFF10B981)
val TeaSky = Color(0xFF0EA5E9)

// Temperature Colors
val TempCold = Color(0xFF60A5FA)
val TempWarm = Color(0xFFFBBF24)
val TempHot = Color(0xFFF97316)
val TempFire = Color(0xFFEF4444)
val TempNuclear = Color(0xFFDC2626)

// Signature Tea Spill Gradients
val TeaSpillGradient = Brush.horizontalGradient(
  listOf(
    Color(0xFFF59E0B),
    Color(0xFFEC4899),
    Color(0xFF8B5CF6)
  )
)

val AmberCardGradient = Brush.verticalGradient(
  listOf(
    Color(0x33F59E0B),
    Color(0x1116161F)
  )
)
