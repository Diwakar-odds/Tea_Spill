package com.teaspill.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ChatBubbleOutline
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Menu
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Search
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
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MainScreen(
  repository: SpillRepository = SpillRepository.instance
) {
  var selectedTab by remember { mutableStateOf(0) } // 0=Feed, 1=Explore, 2=Spill, 3=Colleges, 4=Chat
  val drawerState = rememberDrawerState(initialValue = DrawerValue.Closed)
  val scope = rememberCoroutineScope()

  var activeReaderSpill by remember { mutableStateOf<Spill?>(null) }
  var showCreateDialog by remember { mutableStateOf(false) }
  var showProfileSheet by remember { mutableStateOf(false) }
  var showNotificationsDialog by remember { mutableStateOf(false) }

  val user by repository.user.collectAsState()

  ModalNavigationDrawer(
    drawerState = drawerState,
    drawerContent = {
      ModalDrawerSheet(
        drawerContainerColor = BgSecondary,
        drawerContentColor = TextPrimary,
        modifier = Modifier.width(280.dp)
      ) {
        Column(modifier = Modifier.padding(20.dp)) {
          // Drawer Header / Logo
          Row(verticalAlignment = Alignment.CenterVertically) {
            Text(text = "☕", fontSize = 28.sp)
            Spacer(modifier = Modifier.width(10.dp))
            Text(
              text = "Tea Spill",
              fontWeight = FontWeight.Black,
              fontSize = 22.sp,
              color = TeaAmber
            )
          }

          Spacer(modifier = Modifier.height(6.dp))
          Text(text = "India's Campus Gossip Platform", fontSize = 12.sp, color = TextSecondary)

          Spacer(modifier = Modifier.height(24.dp))
          HorizontalDivider(color = BorderSubtle)
          Spacer(modifier = Modifier.height(16.dp))

          // Navigation Links
          NavigationDrawerItem(
            label = { Text("🏠 Feed", fontWeight = FontWeight.SemiBold) },
            selected = selectedTab == 0,
            onClick = {
              selectedTab = 0
              scope.launch { drawerState.close() }
            },
            colors = NavigationDrawerItemDefaults.colors(
              selectedContainerColor = TeaAmber.copy(alpha = 0.15f),
              selectedTextColor = TeaAmberBright,
              unselectedTextColor = TextPrimary
            ),
            shape = RoundedCornerShape(12.dp)
          )

          NavigationDrawerItem(
            label = { Text("🔍 Explore", fontWeight = FontWeight.SemiBold) },
            selected = selectedTab == 1,
            onClick = {
              selectedTab = 1
              scope.launch { drawerState.close() }
            },
            colors = NavigationDrawerItemDefaults.colors(
              selectedContainerColor = TeaAmber.copy(alpha = 0.15f),
              selectedTextColor = TeaAmberBright,
              unselectedTextColor = TextPrimary
            ),
            shape = RoundedCornerShape(12.dp)
          )

          NavigationDrawerItem(
            label = { Text("🏫 Colleges", fontWeight = FontWeight.SemiBold) },
            selected = selectedTab == 3,
            onClick = {
              selectedTab = 3
              scope.launch { drawerState.close() }
            },
            colors = NavigationDrawerItemDefaults.colors(
              selectedContainerColor = TeaAmber.copy(alpha = 0.15f),
              selectedTextColor = TeaAmberBright,
              unselectedTextColor = TextPrimary
            ),
            shape = RoundedCornerShape(12.dp)
          )

          NavigationDrawerItem(
            label = { Text("💬 Messages", fontWeight = FontWeight.SemiBold) },
            selected = selectedTab == 4,
            onClick = {
              selectedTab = 4
              scope.launch { drawerState.close() }
            },
            colors = NavigationDrawerItemDefaults.colors(
              selectedContainerColor = TeaAmber.copy(alpha = 0.15f),
              selectedTextColor = TeaAmberBright,
              unselectedTextColor = TextPrimary
            ),
            shape = RoundedCornerShape(12.dp)
          )

          Spacer(modifier = Modifier.weight(1f))

          // Spill Tea Big Button
          Button(
            onClick = {
              scope.launch { drawerState.close() }
              showCreateDialog = true
            },
            colors = ButtonDefaults.buttonColors(containerColor = TeaAmber),
            shape = RoundedCornerShape(20.dp),
            modifier = Modifier.fillMaxWidth()
          ) {
            Text("☕ Spill Tea", color = Color.Black, fontWeight = FontWeight.Bold)
          }

          Spacer(modifier = Modifier.height(14.dp))

          // Profile Row in Drawer
          Card(
            shape = RoundedCornerShape(12.dp),
            colors = CardDefaults.cardColors(containerColor = BgElevated),
            border = BorderStroke(1.dp, BorderSubtle),
            modifier = Modifier
              .fillMaxWidth()
              .clickable {
                scope.launch { drawerState.close() }
                showProfileSheet = true
              }
          ) {
            Row(
              modifier = Modifier.padding(12.dp),
              verticalAlignment = Alignment.CenterVertically
            ) {
              Text(text = user.aliasEmoji, fontSize = 24.sp)
              Spacer(modifier = Modifier.width(10.dp))
              Column {
                Text(text = user.alias, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = TextPrimary)
                Text(text = "${user.karmaPoints} 🍵", fontSize = 11.sp, color = TeaAmber)
              }
            }
          }
        }
      }
    }
  ) {
    Scaffold(
      containerColor = BgPrimary,
      // ── Top Bar (Mobile) matching app.html ──
      topBar = {
        TopAppBar(
          colors = TopAppBarDefaults.topAppBarColors(containerColor = BgSecondary),
          navigationIcon = {
            IconButton(onClick = { scope.launch { drawerState.open() } }) {
              Icon(Icons.Filled.Menu, contentDescription = "Menu", tint = TextPrimary)
            }
          },
          title = {
            Row(
              verticalAlignment = Alignment.CenterVertically,
              modifier = Modifier.clickable { selectedTab = 0 }
            ) {
              Text(text = "☕", fontSize = 20.sp)
              Spacer(modifier = Modifier.width(6.dp))
              Text(
                text = "Tea Spill",
                fontWeight = FontWeight.Black,
                fontSize = 19.sp,
                color = TeaAmber
              )
            }
          },
          actions = {
            // Notification Bell with Badge
            Box(contentAlignment = Alignment.TopEnd) {
              IconButton(onClick = { showNotificationsDialog = true }) {
                Icon(
                  Icons.Filled.Notifications,
                  contentDescription = "Activity",
                  tint = TextPrimary,
                  modifier = Modifier.size(22.dp)
                )
              }
              Box(
                modifier = Modifier
                  .padding(top = 10.dp, end = 10.dp)
                  .size(8.dp)
                  .background(TeaRose, CircleShape)
              )
            }

            // Profile Button
            IconButton(onClick = { showProfileSheet = true }) {
              Surface(
                shape = CircleShape,
                color = BgElevated,
                border = BorderStroke(1.dp, BorderSubtle),
                modifier = Modifier.size(32.dp)
              ) {
                Box(contentAlignment = Alignment.Center) {
                  Text(text = user.aliasEmoji, fontSize = 16.sp)
                }
              }
            }
          }
        )
      },

      // ── Mobile Bottom Navigation Bar matching app.html (5 tabs) ──
      bottomBar = {
        NavigationBar(
          containerColor = BgSecondary,
          tonalElevation = 8.dp,
          modifier = Modifier.height(70.dp)
        ) {
          // Tab 0: Feed
          NavigationBarItem(
            selected = selectedTab == 0,
            onClick = { selectedTab = 0 },
            icon = { Icon(Icons.Filled.Home, contentDescription = "Feed") },
            label = { Text("Feed", fontSize = 10.sp, fontWeight = FontWeight.Bold) },
            colors = NavigationBarItemDefaults.colors(
              selectedIconColor = TeaAmber,
              selectedTextColor = TeaAmber,
              unselectedIconColor = TextSecondary,
              unselectedTextColor = TextSecondary,
              indicatorColor = Color.Transparent
            )
          )

          // Tab 1: Explore
          NavigationBarItem(
            selected = selectedTab == 1,
            onClick = { selectedTab = 1 },
            icon = { Icon(Icons.Filled.Search, contentDescription = "Explore") },
            label = { Text("Explore", fontSize = 10.sp, fontWeight = FontWeight.Bold) },
            colors = NavigationBarItemDefaults.colors(
              selectedIconColor = TeaAmber,
              selectedTextColor = TeaAmber,
              unselectedIconColor = TextSecondary,
              unselectedTextColor = TextSecondary,
              indicatorColor = Color.Transparent
            )
          )

          // Center Tab: Elevated ☕ Spill Button
          NavigationBarItem(
            selected = false,
            onClick = { showCreateDialog = true },
            icon = {
              Box(
                modifier = Modifier
                  .size(48.dp)
                  .background(TeaAmber, CircleShape),
                contentAlignment = Alignment.Center
              ) {
                Text(text = "☕", fontSize = 22.sp)
              }
            },
            label = { Text("Spill", fontSize = 10.sp, fontWeight = FontWeight.Bold) },
            colors = NavigationBarItemDefaults.colors(
              unselectedTextColor = TextSecondary,
              indicatorColor = Color.Transparent
            )
          )

          // Tab 3: Colleges
          NavigationBarItem(
            selected = selectedTab == 3,
            onClick = { selectedTab = 3 },
            icon = { Icon(Icons.Filled.School, contentDescription = "Colleges") },
            label = { Text("Colleges", fontSize = 10.sp, fontWeight = FontWeight.Bold) },
            colors = NavigationBarItemDefaults.colors(
              selectedIconColor = TeaAmber,
              selectedTextColor = TeaAmber,
              unselectedIconColor = TextSecondary,
              unselectedTextColor = TextSecondary,
              indicatorColor = Color.Transparent
            )
          )

          // Tab 4: Chat
          NavigationBarItem(
            selected = selectedTab == 4,
            onClick = { selectedTab = 4 },
            icon = { Icon(Icons.Filled.ChatBubbleOutline, contentDescription = "Chat") },
            label = { Text("Chat", fontSize = 10.sp, fontWeight = FontWeight.Bold) },
            colors = NavigationBarItemDefaults.colors(
              selectedIconColor = TeaAmber,
              selectedTextColor = TeaAmber,
              unselectedIconColor = TextSecondary,
              unselectedTextColor = TextSecondary,
              indicatorColor = Color.Transparent
            )
          )
        }
      }
    ) { innerPadding ->
      Box(
        modifier = Modifier
          .fillMaxSize()
          .padding(innerPadding)
      ) {
        when (selectedTab) {
          0 -> FeedScreen(
            repository = repository,
            onOpenReader = { activeReaderSpill = it },
            onOpenCreateSpill = { showCreateDialog = true }
          )
          1 -> ExploreScreen(
            repository = repository,
            onOpenReader = { activeReaderSpill = it }
          )
          3 -> CollegesScreen(repository = repository)
          4 -> ChatScreen(repository = repository)
          else -> FeedScreen(
            repository = repository,
            onOpenReader = { activeReaderSpill = it },
            onOpenCreateSpill = { showCreateDialog = true }
          )
        }
      }
    }
  }

  // ── Overlay Dialogs & Sheets ──
  if (activeReaderSpill != null) {
    ReaderSheet(
      spill = activeReaderSpill!!,
      onDismiss = { activeReaderSpill = null },
      repository = repository
    )
  }

  if (showCreateDialog) {
    CreateSpillDialog(
      onDismiss = { showCreateDialog = false },
      repository = repository
    )
  }

  if (showProfileSheet) {
    ProfileSheet(
      onDismiss = { showProfileSheet = false },
      onOpenReader = {
        showProfileSheet = false
        activeReaderSpill = it
      },
      repository = repository
    )
  }

  if (showNotificationsDialog) {
    NotificationsDialog(onDismiss = { showNotificationsDialog = false })
  }
}
