package com.teaspill.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.ui.Modifier
import com.teaspill.app.ui.screens.MainScreen
import com.teaspill.app.ui.theme.BgPrimary
import com.teaspill.app.ui.theme.SpillWiseTheme

class MainActivity : ComponentActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    enableEdgeToEdge()
    setContent {
      SpillWiseTheme(darkTheme = true) {
        Surface(
          modifier = Modifier.fillMaxSize(),
          color = BgPrimary
        ) {
          MainScreen()
        }
      }
    }
  }
}
