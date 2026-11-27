package com.teaspill.app.model

import kotlinx.serialization.Serializable

@Serializable
data class Comment(
  val id: String,
  val spillId: String,
  val alias: String,
  val aliasEmoji: String = "👤",
  val body: String,
  val timeAgo: String = "Just now",
  val likes: Int = 0,
  val isLikedByMe: Boolean = false,
  val isOp: Boolean = false
)

@Serializable
data class Spill(
  val id: String,
  val title: String,
  val body: String,
  val categoryId: String = "crush",
  val categoryName: String = "Crush & Dating",
  val categoryEmoji: String = "💘",
  val collegeId: String = "vit",
  val collegeName: String = "VIT Vellore",
  val alias: String = "Anonymous Fox",
  val aliasEmoji: String = "🦊",
  val timeAgo: String = "Just now",
  val tempLabel: String = "🔥 Fire",
  val tempColorHex: Long = 0xFFEF4444,
  val selfDestruct: Boolean = false,
  val reactionsCount: Int = 0,
  val isLikedByMe: Boolean = false,
  val isSavedByMe: Boolean = false,
  val comments: List<Comment> = emptyList()
)

data class Category(
  val id: String,
  val emoji: String,
  val name: String
)

data class College(
  val id: String,
  val name: String,
  val city: String,
  val state: String,
  val icon: String,
  val verified: Boolean = true,
  val activeSpills: Int = 0,
  val studentCount: String = "12k+"
)

data class ChatThread(
  val id: String,
  val title: String,
  val icon: String,
  val lastMessage: String,
  val timeAgo: String,
  val unreadCount: Int = 0,
  val isGroup: Boolean = true
)

data class UserProfile(
  val id: String = "user_anon_8492",
  val alias: String = "DeluluPanda",
  val aliasEmoji: String = "👻",
  val collegeName: String = "VIT Vellore",
  val department: String = "CSE · 3rd Year",
  val karmaPoints: Int = 420,
  val spillsCount: Int = 12,
  val reactionsCount: Int = 89,
  val isVerified: Boolean = true
)
