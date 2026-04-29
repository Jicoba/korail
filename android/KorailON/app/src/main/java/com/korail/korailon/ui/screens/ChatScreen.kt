package com.korail.korailon.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Send
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ChatScreen(modifier: Modifier = Modifier) {
    var message by remember { mutableStateOf("") }
    var chatHistory by remember { mutableStateOf(listOf(
        ChatMessage("안녕하세요! 코레일 AI 도우미입니다. 무엇을 도와드릴까요?", false)
    )) }

    Column(modifier = modifier.fillMaxSize().padding(16.dp)) {
        LazyColumn(modifier = Modifier.weight(1f)) {
            items(chatHistory) { chat ->
                ChatBubble(chat)
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            OutlinedTextField(
                value = message,
                onValueChange = { message = it },
                modifier = Modifier.weight(1f),
                placeholder = { Text("메시지를 입력하세요...") }
            )
            IconButton(
                onClick = {
                    if (message.isNotBlank()) {
                        chatHistory = chatHistory + ChatMessage(message, true)
                        // Mock AI Response
                        chatHistory = chatHistory + ChatMessage("코레일톡 앱 또는 광역정보 홈페이지에서 확인 가능합니다.", false)
                        message = ""
                    }
                }
            ) {
                Icon(Icons.Default.Send, contentDescription = "Send")
            }
        }
    }
}

@Composable
fun ChatBubble(chat: ChatMessage) {
    val bubbleColor = if (chat.isUser) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant
    val textColor = if (chat.isUser) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurfaceVariant

    Row(
        modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
        horizontalArrangement = if (chat.isUser) Arrangement.End else Arrangement.Start
    ) {
        Surface(
            color = bubbleColor,
            shape = RoundedCornerShape(12.dp),
            modifier = Modifier.widthIn(max = 280.dp)
        ) {
            Text(
                text = chat.message,
                color = textColor,
                modifier = Modifier.padding(12.dp)
            )
        }
    }
}

data class ChatMessage(val message: String, val isUser: Boolean)
